import Phaser from 'phaser';
import { CHARACTER_IDS } from '../config/assets';

/**
 * Tahap 5: Visual Test Scene
 * Memperlihatkan dapur SPPG isometrik cutaway, pekerja beranimasi, peralatan stainless,
 * bahan pangan & ompreng matang, kendaraan MBG & pemasok yang bergerak,
 * serta efek uap masakan, percikan air pencucian, dan pencahayaan hangat.
 */
export class VisualTestScene extends Phaser.Scene {
  private van!: Phaser.GameObjects.Image;
  private truck!: Phaser.GameObjects.Image;
  private vanProgress = 0;
  private truckProgress = 0.5;
  private actors: Array<{ sprite: Phaser.GameObjects.Sprite; ax: number; ay: number; bx: number; by: number; t: number; speed: number }> = [];

  constructor() {
    super('VisualTestScene');
  }

  create() {
    const cx = 640;
    const cy = 360;
    this.cameras.main.setBackgroundColor('#5c8d40');

    // 1. Isometric Lush Tropical Grass & Asphalt Road Grid
    for (let r = -3; r <= 3; r++) {
      for (let c = -4; c <= 4; c++) {
        const sx = cx + (c - r) * 118;
        const sy = cy + (c + r) * 59;
        const key = r === 2 ? 'tile_jalan_ne' : 'tile_courtyard';
        this.add.image(sx, sy, key).setScale(0.86).setDepth(sy - 400);
      }
    }

    // 2. Surrounding Indonesian Neighborhood Buildings
    this.add.image(cx + 420, cy - 130, 'building_sekolah_indonesia').setScale(0.62).setDepth(180);
    this.add.image(cx - 455, cy + 125, 'building_pasar_tradisional').setScale(0.58).setDepth(420);
    this.add.image(cx + 435, cy + 150, 'building_peternakan_kebun').setScale(0.58).setDepth(440);
    this.add.image(cx - 430, cy - 165, 'building_permukiman').setScale(0.56).setDepth(140);

    // 3. Centerpiece: SPPG Cutaway Building
    this.add.image(cx - 20, cy - 35, 'sppg_building_cutaway').setScale(0.74).setDepth(260);

    // 4. Modular Equipment Placed Inside the Cutaway Rooms (using sprite-batched Texture Atlas!)
    const placements: Array<[string, number, number, number]> = [
      ['equip_kompor_industri', cx - 175, cy - 108, 0.44],
      ['equip_penanak_nasi', cx - 238, cy - 72, 0.44],
      ['equip_rak_gudang', cx + 18, cy - 122, 0.44],
      ['equip_kulkas_freezer', cx + 92, cy - 92, 0.44],
      ['obj_bahan_pangan', cx + 62, cy - 42, 0.36],
      ['equip_meja_stainless', cx - 105, cy + 12, 0.46],
      ['obj_makanan_matang', cx - 148, cy - 28, 0.34],
      ['obj_ompreng_isi', cx - 42, cy + 44, 0.3],
      ['equip_troli', cx + 18, cy + 56, 0.4],
      ['equip_bak_cuci', cx + 92, cy + 10, 0.42],
      ['obj_ompreng_kosong', cx + 132, cy + 46, 0.3],
      ['prop_tree_banana', cx - 310, cy - 20, 0.56],
      ['prop_tree_mango', cx + 240, cy - 165, 0.58],
      ['prop_tree_banana', cx + 245, cy + 68, 0.52],
    ];
    for (const [frame, x, y, sc] of placements) {
      this.add.image(x, y, 'sppg_objects', frame).setScale(sc).setDepth(300 + y * 0.5);
    }

    // 5. Animated Human Workers (natural proportions, smooth 4-frame cycles!)
    const staffSetup: Array<[typeof CHARACTER_IDS[number], number, number, number, number, number]> = [
      ['juru_masak', cx - 165, cy - 82, cx - 195, cy - 64, 0.48],
      ['ahli_gizi', cx - 72, cy + 18, cx - 42, cy + 32, 0.48],
      ['petugas_pemorsian', cx - 118, cy + 36, cx - 90, cy + 20, 0.47],
      ['petugas_pencucian', cx + 82, cy + 28, cx + 102, cy + 42, 0.48],
      ['kepala_sppg', cx + 152, cy - 24, cx + 135, cy - 10, 0.48],
      ['kurir', cx - 22, cy + 92, cx + 38, cy + 122, 0.48],
      ['sopir', cx - 98, cy + 135, cx - 78, cy + 148, 0.48],
    ];
    for (const [cid, ax, ay, bx, by, sc] of staffSetup) {
      const spr = this.add.sprite(ax, ay, `char_${cid}`).setScale(sc).setDepth(340 + ay * 0.5);
      spr.play(`anim_${cid}`);
      this.actors.push({ sprite: spr, ax, ay, bx, by, t: Math.random(), speed: 0.25 + Math.random() * 0.2 });
    }

    // 6. Moving Vehicles on Isometric Road
    this.van = this.add.image(cx - 120, cy + 195, 'sppg_objects', 'veh_mobil_mbg_se').setScale(0.56).setDepth(520);
    this.truck = this.add.image(cx + 150, cy + 225, 'sppg_objects', 'veh_pemasok_nw').setScale(0.54).setDepth(540);

    // 7. Cooking Steam & Dishwashing Water Splash Particle VFX
    this.add.particles(cx - 182, cy - 126, 'fx_steam', {
      speedY: { min: -28, max: -14 },
      speedX: { min: -8, max: 10 },
      scale: { start: 0.25, end: 0.9 },
      alpha: { start: 0.55, end: 0 },
      lifespan: 1800,
      frequency: 190,
    }).setDepth(650);

    this.add.particles(cx + 90, cy + 6, 'fx_water', {
      speedY: { min: -24, max: -6 },
      speedX: { min: -18, max: 18 },
      gravityY: 65,
      scale: { start: 0.55, end: 0.1 },
      alpha: { start: 0.85, end: 0 },
      lifespan: 650,
      frequency: 140,
    }).setDepth(650);

    // 8. Visual Test Banner Overlay
    const banner = this.add.graphics().setScrollFactor(0).setDepth(900);
    banner.fillStyle(0x0b1526, 0.84);
    banner.fillRoundedRect(16, 14, 520, 56, 12);
    banner.lineStyle(2, 0x38bdf8, 0.75);
    banner.strokeRoundedRect(16, 14, 520, 56, 12);

    this.add.text(30, 24, 'TAHAP 5 — VISUAL TEST SCENE (SPPG DAPUR MBG)', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#fffbeb',
    }).setScrollFactor(0).setDepth(901);

    this.add.text(30, 45, 'Pre-rendered 3D Isometrik • Pekerja Beranimasi • Peralatan Stainless • Uap & Kendaraan', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '11px',
      color: '#93c5fd',
    }).setScrollFactor(0).setDepth(901);
  }

  update(_time: number, delta: number) {
    const dt = delta / 1000;
    // Animate workers patrolling between workstations
    for (const a of this.actors) {
      a.t = (a.t + dt * a.speed) % 2;
      const u = a.t <= 1 ? a.t : 2 - a.t;
      const x = Phaser.Math.Linear(a.ax, a.bx, u);
      const y = Phaser.Math.Linear(a.ay, a.by, u);
      a.sprite.setPosition(x, y);
      a.sprite.setFlipX(a.t > 1);
      a.sprite.setDepth(340 + y * 0.5);
    }

    // Move MBG Van (NE-SW road lane, r=2) & Supplier Pickup (opposite lane)
    this.vanProgress = (this.vanProgress + dt * 0.12) % 1;
    const cVan = Phaser.Math.Linear(-3.6, 3.6, this.vanProgress);
    this.van.setPosition(640 + (cVan - 2) * 118, 360 + (cVan + 2) * 59 - 14);
    this.van.setDepth(420 + this.van.y * 0.5);

    this.truckProgress = (this.truckProgress + dt * 0.1) % 1;
    const cTruck = Phaser.Math.Linear(3.6, -3.6, this.truckProgress);
    this.truck.setPosition(640 + (cTruck - 2) * 118 + 18, 360 + (cTruck + 2) * 59 + 14);
    this.truck.setDepth(420 + this.truck.y * 0.5);
  }
}
