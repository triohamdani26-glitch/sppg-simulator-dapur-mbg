import Phaser from 'phaser';
import { CHARACTER_IDS, ENVIRONMENT_KEYS, OBJECT_KEYS } from '../config/assets';

export class BootScene extends Phaser.Scene {
  private targetScene = 'MainMenuScene';

  constructor() {
    super('BootScene');
  }

  init(data?: { targetScene?: string }) {
    const params = new URLSearchParams(window.location.search);
    if (params.get('scene') === 'visual-test') {
      this.targetScene = 'VisualTestScene';
    } else if (data?.targetScene) {
      this.targetScene = data.targetScene;
    } else {
      this.targetScene = 'MainMenuScene';
    }
  }

  preload() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#0b1526');

    // Load loading screen artwork first? We draw a sleek progress bar overlaid on loading screen once ready
    const barW = Math.min(440, width * 0.56);
    const barH = 16;
    const bx = (width - barW) / 2;
    const by = height * 0.84;

    const titleText = this.add.text(width / 2, height * 0.42, 'SPPG SIMULATOR: DAPUR MBG', {
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#fffbeb',
    }).setOrigin(0.5);

    const subText = this.add.text(width / 2, height * 0.5, 'Memuat aset 3D pre-rendered & dapur isometrik...', {
      fontFamily: 'system-ui, -apple-system, sans-serif',
      fontSize: '15px',
      color: '#93c5fd',
    }).setOrigin(0.5);

    const disclaimer = this.add.text(
      width / 2,
      height * 0.92,
      'Simulasi fiktif yang terinspirasi program MBG — bukan aplikasi resmi pemerintah',
      {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '12px',
        color: '#94a3b8',
      }
    ).setOrigin(0.5);

    const bgBar = this.add.graphics();
    bgBar.fillStyle(0x1e293b, 0.9);
    bgBar.fillRoundedRect(bx, by, barW, barH, 8);
    bgBar.lineStyle(2, 0x38bdf8, 0.7);
    bgBar.strokeRoundedRect(bx, by, barW, barH, 8);

    const fillBar = this.add.graphics();
    const pctText = this.add.text(width / 2, by - 16, '0%', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#e2e8f0',
    }).setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      fillBar.clear();
      fillBar.fillStyle(0x22c55e, 1);
      fillBar.fillRoundedRect(bx + 2, by + 2, Math.max(8, (barW - 4) * val), barH - 4, 6);
      pctText.setText(`${Math.round(val * 100)}%`);
    });

    // Load Texture Atlas (for sprite batching of equipment, food, vehicles, props)
    this.load.atlas('sppg_objects', './assets/atlases/sppg_objects.webp', './assets/atlases/sppg_objects.json');

    // Load Environment sprites
    for (const key of ENVIRONMENT_KEYS) {
      this.load.image(key, `./assets/environment/${key}.webp`);
    }

    // Load standalone object sprites (fallback / direct use alongside atlas)
    for (const key of OBJECT_KEYS) {
      this.load.image(key, `./assets/objects/${key}.webp`);
    }

    // Load all 12 animated character 4-frame sprite sheets (128x160 per frame)
    for (const cid of CHARACTER_IDS) {
      this.load.spritesheet(`char_${cid}`, `./assets/characters/char_${cid}_sheet.webp`, {
        frameWidth: 128,
        frameHeight: 160,
      });
    }

    // Load UI hero textures
    this.load.image('loading_screen', './assets/ui/loading_screen.webp');
    this.load.image('main_menu_bg', './assets/ui/main_menu_bg.webp');
    this.load.image('logo_game', './assets/ui/logo_game.webp');

    // Generate lightweight procedural soft particle textures for steam, water splash & rain streaks
    this.createParticleTextures();

    this.load.once('complete', () => {
      titleText.destroy();
      subText.destroy();
      disclaimer.destroy();
      bgBar.destroy();
      fillBar.destroy();
      pctText.destroy();
    });
  }

  private createParticleTextures() {
    // Soft steam puff (radial gradient)
    const steamCanvas = this.textures.createCanvas('fx_steam', 48, 48);
    if (steamCanvas) {
      const ctx = steamCanvas.getContext();
      const grad = ctx.createRadialGradient(24, 24, 2, 24, 24, 22);
      grad.addColorStop(0, 'rgba(255,255,255,0.68)');
      grad.addColorStop(0.55, 'rgba(241,245,249,0.28)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 48, 48);
      steamCanvas.refresh();
    }

    // Water droplet
    const dropCanvas = this.textures.createCanvas('fx_water', 16, 16);
    if (dropCanvas) {
      const ctx = dropCanvas.getContext();
      const grad = ctx.createRadialGradient(8, 8, 1, 8, 8, 7);
      grad.addColorStop(0, 'rgba(186,230,253,0.95)');
      grad.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 16, 16);
      dropCanvas.refresh();
    }

    // Rain streak
    const rainCanvas = this.textures.createCanvas('fx_rain', 8, 28);
    if (rainCanvas) {
      const ctx = rainCanvas.getContext();
      const grad = ctx.createLinearGradient(0, 0, 8, 28);
      grad.addColorStop(0, 'rgba(186,230,253,0)');
      grad.addColorStop(0.5, 'rgba(224,242,254,0.68)');
      grad.addColorStop(1, 'rgba(186,230,253,0.1)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(2, 28);
      ctx.stroke();
      rainCanvas.refresh();
    }
  }

  create() {
    // Register smooth 4-frame animations for all 12 human character roles
    for (const cid of CHARACTER_IDS) {
      const key = `anim_${cid}`;
      if (!this.anims.exists(key)) {
        this.anims.create({
          key,
          frames: this.anims.generateFrameNumbers(`char_${cid}`, { start: 0, end: 3 }),
          frameRate: 6,
          repeat: -1,
        });
      }
    }

    this.scene.start(this.targetScene);
  }
}
