import Phaser from 'phaser';
import {
  SimulationEngine,
  createInitialState,
  type GameSettings,
  type GameState,
  type PlacedEquipment,
  type StaffMember,
} from '../engine/SimulationEngine';
import { TouchCameraController } from '../engine/TouchCameraController';
import { saveManager } from '../engine/SaveManager';
import { audio } from '../audio/AudioManager';
import { haptics } from '../engine/HapticsHelper';
import { EQUIPMENT_CATALOG } from '../data/gameData';
import { HudController, type SelectedEntity } from '../ui/HudController';

interface WorkerActor {
  uid: string;
  sprite: Phaser.GameObjects.Sprite;
  homeX: number;
  homeY: number;
  targetX: number;
  targetY: number;
  waitTimer: number;
  role: StaffMember['role'];
}

interface VehicleActor {
  kind: 'mbg' | 'supplier';
  sprite: Phaser.GameObjects.Image;
  progress: number;
  phase: 'outbound' | 'pause' | 'return';
  pauseTimer: number;
  portions: number;
  labelText: Phaser.GameObjects.Text;
}

const WORLD_CX = 960;
const WORLD_CY = 540;

const ROOM_ZONES: Record<StaffMember['room'], { x: number; y: number; rx: number; ry: number }> = {
  dapur: { x: WORLD_CX - 102, y: WORLD_CY - 96, rx: 58, ry: 28 },
  gudang: { x: WORLD_CX + 112, y: WORLD_CY - 82, rx: 56, ry: 28 },
  pemorsian: { x: WORLD_CX - 208, y: WORLD_CY + 24, rx: 56, ry: 26 },
  pencucian: { x: WORLD_CX - 34, y: WORLD_CY + 72, rx: 46, ry: 24 },
  kantor: { x: WORLD_CX + 188, y: WORLD_CY + 14, rx: 42, ry: 22 },
  kurir: { x: WORLD_CX + 45, y: WORLD_CY + 128, rx: 58, ry: 20 },
};

export class GameScene extends Phaser.Scene {
  public sim!: SimulationEngine;
  public settings!: GameSettings;
  public cameraCtrl!: TouchCameraController;
  public hud!: HudController;

  private equipSprites = new Map<string, Phaser.GameObjects.Image>();
  private steamEmitters = new Map<string, Phaser.GameObjects.Particles.ParticleEmitter>();
  private workerActors = new Map<string, WorkerActor>();
  private ambientActors: Array<{ sprite: Phaser.GameObjects.Sprite; ax: number; ay: number; bx: number; by: number; t: number }> = [];
  private activeVehicles: VehicleActor[] = [];
  private expansionSprites: Phaser.GameObjects.Image[] = [];
  private clickableBuildings: Array<{ id: string; name: string; desc: string; x: number; y: number; r: number; drawer: string }> = [];

  private dayNightTint!: Phaser.GameObjects.Rectangle;
  private rainEmitter: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
  private selectionRing!: Phaser.GameObjects.Ellipse;
  private draggedEquipUid: string | null = null;

  private simAccumulatorMs = 0;
  private readonly FIXED_STEP_MS = 100; // 10 Hz decoupled simulation
  private uiRefreshAccumMs = 0;
  private unsubSim: (() => void) | null = null;
  private initialStateArg: GameState | null = null;

  constructor() {
    super('GameScene');
  }

  init(data?: { initialState?: GameState }) {
    this.initialStateArg = data?.initialState || null;
  }

  create() {
    this.settings = saveManager.loadSettings();
    audio.enabled = this.settings.audioEnabled;
    haptics.enabled = this.settings.hapticsEnabled;

    const state = this.initialStateArg || createInitialState(saveManager.getLastSlotId());
    this.sim = new SimulationEngine(state);

    this.cameras.main.setBackgroundColor('#4e7d3c');

    // 1. Build 2.5D Isometric World & Surrounding Indonesian Landmarks
    this.buildWorldEnvironment();
    this.syncExpansionsVisuals();

    // 2. Spawn Initial Placed Equipment & Staff
    for (const eq of this.sim.state.equipment) this.spawnEquipmentSprite(eq);
    for (const st of this.sim.state.staff) this.spawnWorkerActor(st);

    // 3. Selection Highlight Halo
    this.selectionRing = this.add.ellipse(0, 0, 74, 38, 0xfbbf24, 0.22).setStrokeStyle(3, 0xfbbf24, 0.95).setVisible(false).setDepth(295);

    // 4. Day-Night Atmospheric Tint & Tropical Rain System (oversized so zoomed 20:9 never clips)
    this.dayNightTint = this.add.rectangle(-2000, -1500, 6000, 4500, 0x0f172a, 0).setOrigin(0).setScrollFactor(0).setDepth(820);
    this.setupWeatherFX();

    // 5. Stage 6: Mobile Touch Camera & Gesture Controller
    const bounds = new Phaser.Geom.Rectangle(180, 60, 1560, 960);
    this.cameraCtrl = new TouchCameraController(this, bounds, {
      onTap: (wx, wy) => this.handleWorldTap(wx, wy, false),
      onDoubleTap: (wx, wy) => this.handleWorldTap(wx, wy, false),
      onLongPress: (wx, wy) => this.handleWorldTap(wx, wy, true),
      onBuildDragStart: (wx, wy) => this.startEquipDrag(wx, wy),
      onBuildDragMove: (wx, wy) => this.moveEquipDrag(wx, wy),
      onBuildDragEnd: (wx, wy) => this.endEquipDrag(wx, wy),
    });
    const fitZoom = () => Phaser.Math.Clamp(this.scale.height / 660, 0.66, 1.05);
    this.cameras.main.centerOn(WORLD_CX, WORLD_CY + 10);
    this.cameras.main.setZoom(fitZoom());
    this.scale.on('resize', () => {
      this.cameras.main.setZoom(fitZoom());
    });

    // 6. Subscribe to Simulation Visual Events
    this.unsubSim = this.sim.subscribe((ev) => {
      if (ev.type === 'equipment_added') {
        this.spawnEquipmentSprite(ev.equip, true);
        audio.playCash();
      } else if (ev.type === 'staff_hired') {
        this.spawnWorkerActor(ev.staff, true);
        audio.playSuccess();
      } else if (ev.type === 'supplier_arrive') {
        this.spawnVehicle('supplier', ev.qty);
        audio.playHorn();
      } else if (ev.type === 'van_dispatch') {
        this.spawnVehicle('mbg', ev.portions);
        audio.playHorn();
      } else if (ev.type === 'tier_upgraded') {
        this.syncExpansionsVisuals();
        audio.playSuccess();
      } else if (ev.type === 'autosave_needed') {
        saveManager.saveSlot(this.sim.state.slotId, this.sim.state);
      } else if (ev.type === 'dynamic_event') {
        audio.playAlert();
      } else if (ev.type === 'day_complete') {
        audio.playSuccess();
      }
      this.hud?.handleSimEvent(ev);
    });

    // 7. Mount Mobile-First Landscape HUD Controller
    this.hud = new HudController(this, this.sim, this.settings, {
      onToggleBuildMode: (active) => {
        this.cameraCtrl.buildMode = active;
        if (!active) this.draggedEquipUid = null;
      },
      onResetCamera: () => {
        this.cameraCtrl.focusOn(WORLD_CX, WORLD_CY + 10, this.scale.width < 900 ? 0.85 : 1.0);
      },
      onSettingsChanged: (newSettings) => {
        this.settings = newSettings;
        saveManager.saveSettings(newSettings);
        audio.enabled = newSettings.audioEnabled;
        haptics.enabled = newSettings.hapticsEnabled;
        this.applyGraphicsQuality();
      },
      onReturnToMenu: async () => {
        await saveManager.saveSlot(this.sim.state.slotId, this.sim.state);
        this.cleanupScene();
        this.scene.start('MainMenuScene');
      },
    });

    this.applyGraphicsQuality();
    this.events.once('shutdown', () => this.cleanupScene());
  }

  private buildWorldEnvironment() {
    // 1. Isometric Lush Tropical Grass & Asphalt Road Grid (seamless Indonesian neighborhood)
    this.cameras.main.setBackgroundColor('#5c8d40');
    for (let r = -4; r <= 4; r++) {
      for (let c = -5; c <= 5; c++) {
        const sx = WORLD_CX + (c - r) * 118;
        const sy = WORLD_CY + (c + r) * 59;
        let key = 'tile_courtyard';
        if (r === 2 && c === 2) key = 'tile_jalan_cross';
        else if (r === 2) key = 'tile_jalan_ne';
        else if (c === 2 && r >= 2) key = 'tile_jalan_nw';
        this.add.image(sx, sy, key).setScale(0.86).setDepth(sy - 800);
      }
    }

    // 2. Surrounding Authentic Indonesian Buildings
    const landmarks: Array<{
      id: string; key: string; name: string; desc: string; x: number; y: number; sc: number; depth: number; drawer: string;
    }> = [
      {
        id: 'sekolah', key: 'building_sekolah_indonesia', name: 'SDN Nusantara (Sekolah Penerima)',
        desc: 'Sekolah tujuan distribusi ompreng MBG setiap hari.', x: WORLD_CX + 430, y: WORLD_CY - 125, sc: 0.64, depth: 185, drawer: 'distribusi',
      },
      {
        id: 'pasar', key: 'building_pasar_tradisional', name: 'Pasar Rakyat Tradisional',
        desc: 'Pemasok daging ayam, bumbu, tahu tempe, dan susu lokal.', x: WORLD_CX - 460, y: WORLD_CY + 135, sc: 0.61, depth: 430, drawer: 'pasar',
      },
      {
        id: 'kebun', key: 'building_peternakan_kebun', name: 'Kebun & Peternakan Lokal',
        desc: 'Sumber beras, telur, sayuran segar, dan buah lokal.', x: WORLD_CX + 445, y: WORLD_CY + 160, sc: 0.61, depth: 450, drawer: 'pasar',
      },
      {
        id: 'permukiman', key: 'building_permukiman', name: 'Permukiman Warga Sekitar',
        desc: 'Tempat tinggal keluarga siswa & pekerja dapur SPPG.', x: WORLD_CX - 445, y: WORLD_CY - 165, sc: 0.58, depth: 145, drawer: 'pekerja',
      },
    ];
    for (const lm of landmarks) {
      this.add.image(lm.x, lm.y, lm.key).setScale(lm.sc).setDepth(lm.depth);
      this.clickableBuildings.push({ id: lm.id, name: lm.name, desc: lm.desc, x: lm.x, y: lm.y, r: 95, drawer: lm.drawer });
    }

    // 3. Centerpiece: High-Detail Illustrated SPPG Cutaway Compound Building
    this.add.image(WORLD_CX - 12, WORLD_CY - 28, 'sppg_building_cutaway').setScale(0.76).setDepth(260);
    // Decorative static food/tray props inside cutaway so kitchen immediately reads alive
    this.add.image(WORLD_CX - 165, WORLD_CY - 82, 'sppg_objects', 'obj_makanan_matang').setScale(0.30).setDepth(300 + (WORLD_CY - 82) * 0.5);
    this.add.image(WORLD_CX - 220, WORLD_CY + 44, 'sppg_objects', 'obj_ompreng_isi').setScale(0.24).setDepth(300 + (WORLD_CY + 44) * 0.5);
    this.add.image(WORLD_CX + 115, WORLD_CY - 55, 'sppg_objects', 'obj_bahan_pangan').setScale(0.32).setDepth(300 + (WORLD_CY - 55) * 0.5);
    this.add.image(WORLD_CX - 15, WORLD_CY + 78, 'sppg_objects', 'obj_ompreng_kosong').setScale(0.24).setDepth(300 + (WORLD_CY + 78) * 0.5);

    // 4. Lush Tropical Banana & Mango Trees framing the neighborhood
    const trees: Array<[string, number, number, number]> = [
      ['prop_tree_banana', WORLD_CX - 335, WORLD_CY - 18, 0.58],
      ['prop_tree_mango', WORLD_CX + 255, WORLD_CY - 178, 0.62],
      ['prop_tree_banana', WORLD_CX + 265, WORLD_CY + 78, 0.56],
      ['prop_tree_mango', WORLD_CX - 260, WORLD_CY - 220, 0.58],
      ['prop_tree_banana', WORLD_CX + 595, WORLD_CY - 42, 0.56],
      ['prop_tree_mango', WORLD_CX - 590, WORLD_CY - 40, 0.58],
      ['prop_tree_banana', WORLD_CX - 185, WORLD_CY + 245, 0.54],
      ['prop_tree_mango', WORLD_CX + 245, WORLD_CY + 275, 0.56],
      ['prop_tree_banana', WORLD_CX + 45, WORLD_CY - 285, 0.54],
    ];
    for (const [frame, x, y, sc] of trees) {
      this.add.image(x, y, 'sppg_objects', frame).setScale(sc).setDepth(280 + y * 0.45);
    }

    // 5. Ambient Living Town Characters (Pedagang, Petani, Guru, Siswa!)
    const ambientDefs: Array<[string, number, number, number, number, number]> = [
      ['pedagang', WORLD_CX - 430, WORLD_CY + 175, WORLD_CX - 395, WORLD_CY + 155, 0.44],
      ['petani', WORLD_CX + 415, WORLD_CY + 185, WORLD_CX + 462, WORLD_CY + 165, 0.44],
      ['guru', WORLD_CX + 405, WORLD_CY - 75, WORLD_CX + 440, WORLD_CY - 60, 0.44],
      ['siswa', WORLD_CX + 455, WORLD_CY - 55, WORLD_CX + 485, WORLD_CY - 72, 0.42],
      ['siswa', WORLD_CX + 382, WORLD_CY - 52, WORLD_CX + 412, WORLD_CY - 38, 0.42],
    ];
    for (const [cid, ax, ay, bx, by, sc] of ambientDefs) {
      const spr = this.add.sprite(ax, ay, `char_${cid}`).setScale(sc).setDepth(340 + ay * 0.5);
      spr.play(`anim_${cid}`);
      this.ambientActors.push({ sprite: spr, ax, ay, bx, by, t: Math.random() * 2 });
    }
  }

  /** Visually expands the SPPG compound whenever the player upgrades tier (300 -> 750 -> 1500 -> 2500 -> 3000 -> Multi-SPPG)! */
  private syncExpansionsVisuals() {
    for (const s of this.expansionSprites) s.destroy();
    this.expansionSprites = [];
    const tier = this.sim.state.tier;
    if (tier >= 2) {
      // Expanded Food Storage Wing
      this.expansionSprites.push(this.add.image(WORLD_CX + 165, WORLD_CY - 225, 'room_gudang_pangan').setScale(0.54).setDepth(215));
    }
    if (tier >= 3) {
      // Expanded Industrial Kitchen Wing
      this.expansionSprites.push(this.add.image(WORLD_CX - 235, WORLD_CY - 215, 'room_dapur_utama').setScale(0.56).setDepth(210));
    }
    if (tier >= 4) {
      // Expanded Cleanroom Portioning Wing
      this.expansionSprites.push(this.add.image(WORLD_CX - 340, WORLD_CY - 75, 'room_pemorsian').setScale(0.52).setDepth(245));
    }
    if (tier >= 5) {
      // Expanded Washing + Office Wing
      this.expansionSprites.push(this.add.image(WORLD_CX + 280, WORLD_CY - 12, 'room_pencucian').setScale(0.52).setDepth(250));
      this.expansionSprites.push(this.add.image(WORLD_CX + 260, WORLD_CY + 125, 'room_kantor_pengelola').setScale(0.48).setDepth(270));
    }
  }

  private spawnEquipmentSprite(eq: PlacedEquipment, popIn = false) {
    const img = this.add.image(eq.x, eq.y, 'sppg_objects', eq.type).setScale(0.37).setDepth(300 + eq.y * 0.5);
    this.equipSprites.set(eq.uid, img);

    if (popIn) {
      img.setScale(0.1);
      this.tweens.add({ targets: img, scale: 0.37, duration: 340, ease: 'Back.easeOut' });
      this.spawnFloatingText(eq.x, eq.y - 26, '+ Peralatan Baru!', '#4ade80');
    }

    // Cooking steam VFX on stoves & rice steamers; water splash on dishwashing sink
    if (eq.type === 'equip_kompor_industri' || eq.type === 'equip_penanak_nasi') {
      const em = this.add.particles(eq.x - 4, eq.y - 20, 'fx_steam', {
        speedY: { min: -26, max: -12 },
        speedX: { min: -7, max: 8 },
        scale: { start: 0.22, end: 0.85 },
        alpha: { start: 0.48, end: 0 },
        lifespan: 1700,
        frequency: 240,
      }).setDepth(650);
      this.steamEmitters.set(eq.uid, em);
    } else if (eq.type === 'equip_bak_cuci') {
      const em = this.add.particles(eq.x, eq.y - 6, 'fx_water', {
        speedY: { min: -20, max: -6 },
        speedX: { min: -14, max: 14 },
        gravityY: 60,
        scale: { start: 0.45, end: 0.1 },
        alpha: { start: 0.78, end: 0 },
        lifespan: 580,
        frequency: 200,
      }).setDepth(650);
      this.steamEmitters.set(eq.uid, em);
    }
  }

  private spawnWorkerActor(staff: StaffMember, popIn = false) {
    const z = ROOM_ZONES[staff.room] || ROOM_ZONES.dapur;
    const x = z.x + (Math.random() - 0.5) * z.rx;
    const y = z.y + (Math.random() - 0.5) * z.ry;
    const spr = this.add.sprite(x, y, `char_${staff.role}`).setScale(0.47).setDepth(340 + y * 0.5);
    spr.play(`anim_${staff.role}`);

    if (popIn) {
      spr.setAlpha(0);
      this.tweens.add({ targets: spr, alpha: 1, duration: 400 });
      this.spawnFloatingText(x, y - 34, `+ ${staff.name}`, '#38bdf8');
    }

    this.workerActors.set(staff.uid, {
      uid: staff.uid,
      sprite: spr,
      homeX: z.x,
      homeY: z.y,
      targetX: x,
      targetY: y,
      waitTimer: 0.5 + Math.random() * 1.5,
      role: staff.role,
    });
  }

  /** Tahap 9: Spawns animated Mobil Distribusi MBG or Kendaraan Pemasok along exact isometric road! */
  private spawnVehicle(kind: 'mbg' | 'supplier', qty: number) {
    const frame = kind === 'mbg' ? 'veh_mobil_mbg_se' : 'veh_pemasok_se';
    const startC = kind === 'mbg' ? -0.4 : -3.8;
    const sx = WORLD_CX + (startC - 2) * 118;
    const sy = WORLD_CY + (startC + 2) * 59 - (kind === 'mbg' ? 14 : -10);

    const spr = this.add.image(sx, sy, 'sppg_objects', frame).setScale(0.55).setDepth(450 + sy * 0.5);
    const label = this.add.text(sx, sy - 38, kind === 'mbg' ? `🍱 ${qty} porsi` : `📦 +${qty} stok`, {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#fffbeb',
      backgroundColor: 'rgba(11,21,38,0.82)',
      padding: { x: 6, y: 3 },
    }).setOrigin(0.5).setDepth(700);

    this.activeVehicles.push({
      kind,
      sprite: spr,
      progress: 0,
      phase: 'outbound',
      pauseTimer: 0,
      portions: qty,
      labelText: label,
    });
  }

  private setupWeatherFX() {
    this.rainEmitter = this.add.particles(0, 0, 'fx_rain', {
      x: { min: 0, max: 1400 },
      y: -20,
      speedX: { min: -140, max: -110 },
      speedY: { min: 520, max: 680 },
      scale: { start: 0.9, end: 0.9 },
      alpha: { start: 0.55, end: 0.25 },
      lifespan: 1400,
      frequency: 28,
      emitting: false,
    }).setScrollFactor(0).setDepth(830);
  }

  private applyGraphicsQuality() {
    const q = this.settings.graphics;
    const freqScale = q === 'rendah' ? 2.4 : q === 'sedang' ? 1.2 : 0.85;
    for (const em of this.steamEmitters.values()) {
      em.frequency = Math.round(220 * freqScale);
      em.setVisible(q !== 'rendah');
    }
    if (this.rainEmitter) {
      this.rainEmitter.frequency = q === 'rendah' ? 85 : q === 'sedang' ? 35 : 18;
    }
    // Apply target FPS cap cleanly
    if (this.game.loop) {
      this.game.loop.targetFps = this.settings.targetFps;
    }
  }

  // ---- TOUCH INTERACTION & BUILD-MODE DRAG ----

  private handleWorldTap(wx: number, wy: number, isLongPress: boolean) {
    // 1. Check Equipment hit
    for (const eq of this.sim.state.equipment) {
      if (Phaser.Math.Distance.Between(wx, wy, eq.x, eq.y) < 42) {
        const def = EQUIPMENT_CATALOG.find((e) => e.id === eq.type);
        this.highlightAt(eq.x, eq.y);
        const sel: SelectedEntity = {
          kind: 'equipment',
          uid: eq.uid,
          title: def?.name || eq.type,
          subtitle: eq.broken ? '⚠ Rusak — Perlu Perbaikan' : def?.effectText || 'Beroperasi normal',
          broken: eq.broken,
          isLongPress,
        };
        this.hud.showSelection(sel);
        return;
      }
    }

    // 2. Check Staff hit
    for (const st of this.sim.state.staff) {
      const actor = this.workerActors.get(st.uid);
      if (actor && Phaser.Math.Distance.Between(wx, wy, actor.sprite.x, actor.sprite.y) < 38) {
        this.highlightAt(actor.sprite.x, actor.sprite.y + 12);
        this.hud.showSelection({
          kind: 'staff',
          uid: st.uid,
          title: st.name,
          subtitle: `Shift: ${st.shift.toUpperCase()} • Energi: ${Math.round(st.energy)}%`,
          isLongPress,
        });
        return;
      }
    }

    // 3. Check Vehicles hit
    for (const v of this.activeVehicles) {
      if (Phaser.Math.Distance.Between(wx, wy, v.sprite.x, v.sprite.y) < 55) {
        this.highlightAt(v.sprite.x, v.sprite.y + 10);
        this.hud.showSelection({
          kind: 'vehicle',
          uid: v.kind,
          title: v.kind === 'mbg' ? 'Mobil Distribusi MBG' : 'Kendaraan Pemasok Lokal',
          subtitle: v.kind === 'mbg' ? `Mengantar ${v.portions} ompreng ke SDN Nusantara` : `Mengantar ${v.portions} paket bahan pangan segar`,
          isLongPress,
        });
        return;
      }
    }

    // 4. Check Surrounding Landmarks (Pasar, Sekolah, Kebun, Permukiman)
    for (const b of this.clickableBuildings) {
      if (Phaser.Math.Distance.Between(wx, wy, b.x, b.y) < b.r) {
        this.highlightAt(b.x, b.y + 20);
        this.hud.showSelection({
          kind: 'building',
          uid: b.id,
          title: b.name,
          subtitle: b.desc,
          drawerTarget: b.drawer,
          isLongPress,
        });
        return;
      }
    }

    // Tapped empty ground -> clear selection
    this.selectionRing.setVisible(false);
    this.hud.clearSelection();
  }

  private highlightAt(x: number, y: number) {
    this.selectionRing.setPosition(x, y + 10).setVisible(true);
  }

  private startEquipDrag(wx: number, wy: number): boolean {
    for (const eq of this.sim.state.equipment) {
      if (Phaser.Math.Distance.Between(wx, wy, eq.x, eq.y) < 46) {
        this.draggedEquipUid = eq.uid;
        this.highlightAt(eq.x, eq.y);
        return true;
      }
    }
    return false;
  }

  private moveEquipDrag(wx: number, wy: number) {
    if (!this.draggedEquipUid) return;
    const cx = Phaser.Math.Clamp(wx, WORLD_CX - 280, WORLD_CX + 185);
    const cy = Phaser.Math.Clamp(wy, WORLD_CY - 165, WORLD_CY + 90);
    const spr = this.equipSprites.get(this.draggedEquipUid);
    if (spr) {
      spr.setPosition(cx, cy).setDepth(300 + cy * 0.5);
      this.selectionRing.setPosition(cx, cy + 10);
    }
    const em = this.steamEmitters.get(this.draggedEquipUid);
    if (em) em.setPosition(cx - 4, cy - 20);
  }

  private endEquipDrag(wx: number, wy: number) {
    if (!this.draggedEquipUid) return;
    const cx = Phaser.Math.Clamp(wx, WORLD_CX - 280, WORLD_CX + 185);
    const cy = Phaser.Math.Clamp(wy, WORLD_CY - 165, WORLD_CY + 90);
    this.sim.moveEquipment(this.draggedEquipUid, cx, cy);
    this.spawnFloatingText(cx, cy - 24, 'Posisi tersimpan ✓', '#fbbf24');
    this.draggedEquipUid = null;
  }

  private spawnFloatingText(x: number, y: number, text: string, color = '#4ade80') {
    const t = this.add.text(x, y, text, {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color,
      stroke: '#0b1526',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(780);
    this.tweens.add({
      targets: t,
      y: y - 34,
      alpha: 0,
      duration: 1200,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  // ---- MAIN LOOP (Fixed-Timestep Logic Decoupled From Frame Rendering!) ----

  update(_time: number, delta: number) {
    const clampedDelta = Math.min(delta, 100);
    this.cameraCtrl.update();

    // 1. Fixed-timestep simulation ticks (10 Hz)
    this.simAccumulatorMs += clampedDelta;
    while (this.simAccumulatorMs >= this.FIXED_STEP_MS) {
      this.sim.step(this.FIXED_STEP_MS / 1000);
      this.simAccumulatorMs -= this.FIXED_STEP_MS;
    }

    const dt = (clampedDelta / 1000) * Math.max(0.2, this.sim.state.speed);
    this.updateWorkers(dt);
    this.updateVehicles(dt);
    this.updateAtmosphere();

    // 2. Refresh top HUD counters at crisp 5 Hz to avoid DOM thrashing
    this.uiRefreshAccumMs += clampedDelta;
    if (this.uiRefreshAccumMs >= 200) {
      this.uiRefreshAccumMs = 0;
      this.hud.refreshMetrics();
    }
  }

  private updateWorkers(dt: number) {
    const paused = this.sim.state.speed === 0;
    for (const staff of this.sim.state.staff) {
      const a = this.workerActors.get(staff.uid);
      if (!a) continue;
      if (paused || staff.sick || staff.shift === 'istirahat') {
        a.sprite.setAlpha(staff.shift === 'istirahat' || staff.sick ? 0.55 : 1);
        continue;
      }
      a.sprite.setAlpha(1);
      const dist = Phaser.Math.Distance.Between(a.sprite.x, a.sprite.y, a.targetX, a.targetY);
      if (dist < 4) {
        a.waitTimer -= dt;
        if (a.waitTimer <= 0) {
          const z = ROOM_ZONES[staff.room] || ROOM_ZONES.dapur;
          a.targetX = z.x + (Math.random() - 0.5) * z.rx * 1.4;
          a.targetY = z.y + (Math.random() - 0.5) * z.ry * 1.4;
          a.waitTimer = 1.2 + Math.random() * 2.2;
        }
      } else {
        const speed = 36;
        const dx = (a.targetX - a.sprite.x) / dist;
        const dy = (a.targetY - a.sprite.y) / dist;
        a.sprite.x += dx * speed * dt;
        a.sprite.y += dy * speed * dt;
        a.sprite.setFlipX(dx < -0.1);
        a.sprite.setDepth(340 + a.sprite.y * 0.5);
      }
    }

    // Ambient town folks (Pedagang, Petani, Guru, Siswa)
    for (const amb of this.ambientActors) {
      amb.t = (amb.t + dt * 0.22) % 2;
      const u = amb.t <= 1 ? amb.t : 2 - amb.t;
      amb.sprite.setPosition(Phaser.Math.Linear(amb.ax, amb.bx, u), Phaser.Math.Linear(amb.ay, amb.by, u));
      amb.sprite.setFlipX(amb.t > 1);
      amb.sprite.setDepth(340 + amb.sprite.y * 0.5);
    }

    // Toggle stove steam tint if broken or power outage
    for (const eq of this.sim.state.equipment) {
      const spr = this.equipSprites.get(eq.uid);
      if (spr) spr.setTint(eq.broken ? 0xf87171 : 0xffffff);
      const em = this.steamEmitters.get(eq.uid);
      if (em) em.emitting = !eq.broken && !this.sim.state.powerOutage && this.sim.state.speed > 0 && this.settings.graphics !== 'rendah';
    }
  }

  private updateVehicles(dt: number) {
    if (this.sim.state.speed === 0) return;
    const rainSlow = this.sim.state.weather === 'hujan' ? 0.68 : 1.0;

    for (let i = this.activeVehicles.length - 1; i >= 0; i--) {
      const v = this.activeVehicles[i];
      if (v.phase === 'outbound') {
        v.progress += dt * 0.24 * rainSlow;
        if (v.kind === 'mbg') {
          // Road from SPPG (-0.4) -> Intersection (2.0) -> School approach (3.4)
          const c = Phaser.Math.Linear(-0.4, 3.4, Math.min(1, v.progress));
          const sx = WORLD_CX + (c - 2) * 118;
          const sy = WORLD_CY + (c + 2) * 59 - 14;
          v.sprite.setTexture('sppg_objects', 'veh_mobil_mbg_se').setPosition(sx, sy).setDepth(450 + sy * 0.5);
          v.labelText.setPosition(sx, sy - 38);
          if (v.progress >= 1) {
            v.phase = 'pause';
            v.pauseTimer = 1.4;
            this.sim.completeDelivery(v.portions);
            this.spawnFloatingText(sx, sy - 46, `+${v.portions} porsi terkirim!`, '#4ade80');
          }
        } else {
          // Supplier arrives from Pasar (-3.8) -> SPPG loading dock (-0.4)
          const c = Phaser.Math.Linear(-3.8, -0.4, Math.min(1, v.progress));
          const sx = WORLD_CX + (c - 2) * 118;
          const sy = WORLD_CY + (c + 2) * 59 + 12;
          v.sprite.setTexture('sppg_objects', 'veh_pemasok_se').setPosition(sx, sy).setDepth(450 + sy * 0.5);
          v.labelText.setPosition(sx, sy - 38);
          if (v.progress >= 1) {
            v.phase = 'pause';
            v.pauseTimer = 1.2;
            this.spawnFloatingText(sx, sy - 44, `+${v.portions} stok masuk gudang!`, '#fbbf24');
          }
        }
      } else if (v.phase === 'pause') {
        v.pauseTimer -= dt;
        if (v.pauseTimer <= 0) {
          v.phase = 'return';
          v.progress = 0;
          v.labelText.setText(v.kind === 'mbg' ? '♻ Ompreng Kembali' : '✓ Bongkar Selesai');
        }
      } else {
        v.progress += dt * 0.28 * rainSlow;
        if (v.kind === 'mbg') {
          const c = Phaser.Math.Linear(3.4, -0.4, Math.min(1, v.progress));
          const sx = WORLD_CX + (c - 2) * 118 + 16;
          const sy = WORLD_CY + (c + 2) * 59 + 12;
          v.sprite.setTexture('sppg_objects', 'veh_mobil_mbg_nw').setPosition(sx, sy).setDepth(450 + sy * 0.5);
          v.labelText.setPosition(sx, sy - 38);
          if (v.progress >= 1) {
            this.sim.returnDirtyOmpreng(v.portions);
            v.sprite.destroy();
            v.labelText.destroy();
            this.activeVehicles.splice(i, 1);
          }
        } else {
          const c = Phaser.Math.Linear(-0.4, -3.8, Math.min(1, v.progress));
          const sx = WORLD_CX + (c - 2) * 118 + 16;
          const sy = WORLD_CY + (c + 2) * 59 - 14;
          v.sprite.setTexture('sppg_objects', 'veh_pemasok_nw').setPosition(sx, sy).setDepth(450 + sy * 0.5);
          v.labelText.setPosition(sx, sy - 38);
          if (v.progress >= 1) {
            v.sprite.destroy();
            v.labelText.destroy();
            this.activeVehicles.splice(i, 1);
          }
        }
      }
    }
  }

  private updateAtmosphere() {
    const m = this.sim.state.minuteOfDay;
    // Day/Night smooth atmospheric lighting (04:00 dawn -> noon -> 16:30 golden hour -> 19:00 dusk)
    let color = 0x0f172a;
    let alpha = 0;
    if (this.sim.state.powerOutage) {
      color = 0x020617;
      alpha = 0.42;
    } else if (m < 360) {
      // Early dawn (04:00 - 06:00)
      color = 0x1e3a8a;
      alpha = Phaser.Math.Linear(0.24, 0.0, (m - 240) / 120);
    } else if (m > 960) {
      // Sunset & evening (16:00 - 19:00)
      color = m < 1050 ? 0xd97706 : 0x0f172a;
      alpha = Phaser.Math.Linear(0.0, 0.28, (m - 960) / 180);
    } else if (this.sim.state.weather === 'hujan') {
      color = 0x1e293b;
      alpha = 0.16;
    }
    this.dayNightTint.setFillStyle(color, alpha);

    if (this.rainEmitter) {
      this.rainEmitter.emitting = this.sim.state.weather === 'hujan';
    }
  }

  private cleanupScene() {
    if (this.unsubSim) {
      this.unsubSim();
      this.unsubSim = null;
    }
    this.hud?.destroy();
  }
}
