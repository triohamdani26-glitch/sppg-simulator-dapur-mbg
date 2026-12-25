import Phaser from 'phaser';
import { haptics } from './HapticsHelper';

export interface TouchGestureCallbacks {
  onTap: (worldX: number, worldY: number) => void;
  onDoubleTap: (worldX: number, worldY: number) => void;
  onLongPress: (worldX: number, worldY: number, screenX: number, screenY: number) => void;
  onBuildDragStart?: (worldX: number, worldY: number) => boolean;
  onBuildDragMove?: (worldX: number, worldY: number) => void;
  onBuildDragEnd?: (worldX: number, worldY: number) => void;
}

/**
 * Tahap 6: Mobile-First Touch Camera & Gesture Controller
 * - Cleanly separates camera drag (>12px) from tap selection
 * - Double tap centers & gently zooms onto tapped object
 * - Two-finger pinch-in / pinch-out around pinch center
 * - Long press (>=480ms stationary) opens contextual action menu + haptic
 * - Build Mode drag-and-drop for relocating kitchen equipment
 */
export class TouchCameraController {
  private scene: Phaser.Scene;
  private cam: Phaser.Cameras.Scene2D.Camera;
  private cb: TouchGestureCallbacks;

  public minZoom = 0.58;
  public maxZoom = 1.85;
  public buildMode = false;

  private activePointers = new Map<number, Phaser.Input.Pointer>();
  private isDraggingCamera = false;
  private isPinching = false;
  private isBuildDragging = false;
  private downPos = { x: 0, y: 0, time: 0 };
  private lastDragPos = { x: 0, y: 0 };
  private velocity = { x: 0, y: 0 };
  private lastTap = { time: 0, x: 0, y: 0 };
  private pinchStartDist = 0;
  private pinchStartZoom = 1;
  private longPressTimer: Phaser.Time.TimerEvent | null = null;
  private longPressTriggered = false;
  private readonly DRAG_THRESHOLD_PX = 12;

  constructor(scene: Phaser.Scene, worldBounds: Phaser.Geom.Rectangle, callbacks: TouchGestureCallbacks) {
    this.scene = scene;
    this.cam = scene.cameras.main;
    this.cb = callbacks;

    this.cam.setBounds(worldBounds.x, worldBounds.y, worldBounds.width, worldBounds.height);
    this.scene.input.addPointer(2); // Support multi-touch (up to 3 pointers)

    this.bindEvents();
  }

  private clearLongPress() {
    if (this.longPressTimer) {
      this.longPressTimer.remove(false);
      this.longPressTimer = null;
    }
  }

  private bindEvents() {
    this.scene.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this.activePointers.set(p.id, p);
      this.velocity.x = 0;
      this.velocity.y = 0;

      if (this.activePointers.size >= 2) {
        // Enter pinch mode & cancel any single-finger drag/tap/long-press
        this.clearLongPress();
        this.isPinching = true;
        this.isDraggingCamera = false;
        this.isBuildDragging = false;
        const pts = Array.from(this.activePointers.values());
        this.pinchStartDist = Phaser.Math.Distance.Between(pts[0].x, pts[0].y, pts[1].x, pts[1].y);
        this.pinchStartZoom = this.cam.zoom;
        return;
      }

      this.isPinching = false;
      this.isDraggingCamera = false;
      this.longPressTriggered = false;
      this.downPos = { x: p.x, y: p.y, time: performance.now() };
      this.lastDragPos = { x: p.x, y: p.y };

      const wp = this.cam.getWorldPoint(p.x, p.y);
      if (this.buildMode && this.cb.onBuildDragStart?.(wp.x, wp.y)) {
        this.isBuildDragging = true;
        haptics.tap();
        return;
      }

      this.clearLongPress();
      this.longPressTimer = this.scene.time.delayedCall(480, () => {
        if (!this.isDraggingCamera && !this.isPinching && !this.isBuildDragging && this.activePointers.size === 1) {
          this.longPressTriggered = true;
          const lwp = this.cam.getWorldPoint(p.x, p.y);
          haptics.medium();
          this.cb.onLongPress(lwp.x, lwp.y, p.x, p.y);
        }
      });
    });

    this.scene.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.activePointers.has(p.id)) return;
      this.activePointers.set(p.id, p);

      if (this.isPinching && this.activePointers.size >= 2) {
        const pts = Array.from(this.activePointers.values());
        const dist = Phaser.Math.Distance.Between(pts[0].x, pts[0].y, pts[1].x, pts[1].y);
        if (this.pinchStartDist > 8) {
          const nextZoom = Phaser.Math.Clamp(this.pinchStartZoom * (dist / this.pinchStartDist), this.minZoom, this.maxZoom);
          this.cam.setZoom(nextZoom);
        }
        return;
      }

      if (this.isBuildDragging) {
        const wp = this.cam.getWorldPoint(p.x, p.y);
        this.cb.onBuildDragMove?.(wp.x, wp.y);
        return;
      }

      const movedTotal = Phaser.Math.Distance.Between(this.downPos.x, this.downPos.y, p.x, p.y);
      if (!this.isDraggingCamera && movedTotal > this.DRAG_THRESHOLD_PX) {
        this.isDraggingCamera = true;
        this.clearLongPress();
      }

      if (this.isDraggingCamera) {
        const dx = (p.x - this.lastDragPos.x) / this.cam.zoom;
        const dy = (p.y - this.lastDragPos.y) / this.cam.zoom;
        this.cam.scrollX -= dx;
        this.cam.scrollY -= dy;
        this.velocity.x = -dx * 0.72;
        this.velocity.y = -dy * 0.72;
        this.lastDragPos = { x: p.x, y: p.y };
      }
    });

    const handleUp = (p: Phaser.Input.Pointer) => {
      this.clearLongPress();
      this.activePointers.delete(p.id);

      if (this.isBuildDragging) {
        this.isBuildDragging = false;
        const wp = this.cam.getWorldPoint(p.x, p.y);
        this.cb.onBuildDragEnd?.(wp.x, wp.y);
        haptics.tap();
        return;
      }

      if (this.isPinching) {
        if (this.activePointers.size === 0) this.isPinching = false;
        return;
      }

      const elapsed = performance.now() - this.downPos.time;
      const moved = Phaser.Math.Distance.Between(this.downPos.x, this.downPos.y, p.x, p.y);

      if (!this.isDraggingCamera && !this.longPressTriggered && moved <= this.DRAG_THRESHOLD_PX && elapsed < 420) {
        const now = performance.now();
        const wp = this.cam.getWorldPoint(p.x, p.y);
        const dtTap = now - this.lastTap.time;
        const distTap = Phaser.Math.Distance.Between(this.lastTap.x, this.lastTap.y, p.x, p.y);

        if (dtTap < 310 && distTap < 40) {
          this.lastTap.time = 0;
          haptics.tap();
          this.focusOn(wp.x, wp.y, Math.min(1.42, Math.max(this.cam.zoom, 1.18)));
          this.cb.onDoubleTap(wp.x, wp.y);
        } else {
          this.lastTap = { time: now, x: p.x, y: p.y };
          haptics.tap();
          this.cb.onTap(wp.x, wp.y);
        }
      }

      this.isDraggingCamera = false;
    };

    this.scene.input.on('pointerup', handleUp);
    this.scene.input.on('pointerupoutside', handleUp);

    // Optional browser mouse wheel zoom for desktop testing
    this.scene.input.on('wheel', (_p: Phaser.Input.Pointer, _go: unknown, _dx: number, dy: number) => {
      const next = Phaser.Math.Clamp(this.cam.zoom - dy * 0.0009, this.minZoom, this.maxZoom);
      this.cam.setZoom(next);
    });
  }

  public focusOn(worldX: number, worldY: number, zoom?: number) {
    this.velocity.x = 0;
    this.velocity.y = 0;
    this.cam.pan(worldX, worldY, 360, 'Cubic.easeOut');
    if (zoom !== undefined) {
      this.cam.zoomTo(Phaser.Math.Clamp(zoom, this.minZoom, this.maxZoom), 360, 'Cubic.easeOut');
    }
  }

  public update() {
    if (!this.isDraggingCamera && !this.isPinching) {
      if (Math.abs(this.velocity.x) > 0.15 || Math.abs(this.velocity.y) > 0.15) {
        this.cam.scrollX += this.velocity.x;
        this.cam.scrollY += this.velocity.y;
        this.velocity.x *= 0.88;
        this.velocity.y *= 0.88;
      } else {
        this.velocity.x = 0;
        this.velocity.y = 0;
      }
    }
  }
}
