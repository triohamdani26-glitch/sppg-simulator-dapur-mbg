import Phaser from 'phaser';
import { saveManager, type SaveSlotSummary } from '../engine/SaveManager';
import { createInitialState } from '../engine/SimulationEngine';
import { audio } from '../audio/AudioManager';
import { haptics } from '../engine/HapticsHelper';

export class MainMenuScene extends Phaser.Scene {
  private bgImage!: Phaser.GameObjects.Image;

  constructor() {
    super('MainMenuScene');
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#0c182c');

    this.bgImage = this.add.image(width / 2, height / 2, 'main_menu_bg');
    this.fitCover(width, height);

    this.scale.on('resize', (sz: Phaser.Structs.Size) => {
      this.fitCover(sz.width, sz.height);
    });

    this.renderMenuOverlay();
  }

  private fitCover(w: number, h: number) {
    if (!this.bgImage) return;
    this.bgImage.setPosition(w / 2, h / 2);
    const scale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
    this.bgImage.setScale(scale);
  }

  private async renderMenuOverlay() {
    const overlay = document.getElementById('ui-overlay');
    if (!overlay) return;

    const slots = await saveManager.listSlots();
    const lastSlotId = saveManager.getLastSlotId();
    const hasContinue = slots.some((s) => s.exists);
    const continueSlot = slots.find((s) => s.slotId === lastSlotId && s.exists) || slots.find((s) => s.exists);

    overlay.innerHTML = `
      <div class="portrait-guard">
        <div style="font-size:40px">📱↻</div>
        <h2 style="margin:0">Putar Perangkat ke Mode Landscape</h2>
        <p style="margin:0;color:#94a3b8;max-width:300px">SPPG Simulator: Dapur MBG dirancang khusus untuk orientasi horizontal (landscape) Android.</p>
      </div>
      <div class="menu-screen" id="main-menu-ui">
        <img class="menu-logo" src="./assets/ui/logo_game.webp" alt="SPPG Simulator: Dapur MBG" />
        <div class="menu-buttons">
          ${
            hasContinue && continueSlot
              ? `<button class="menu-btn play" id="btn-continue">▶ LANJUTKAN (Slot ${continueSlot.slotId} • Hari ${continueSlot.day})</button>`
              : ''
          }
          <button class="menu-btn ${hasContinue ? '' : 'play'}" id="btn-new-game">🍳 PERMAINAN BARU</button>
          <button class="menu-btn sub" id="btn-slots">💾 PILIH SLOT SIMPAN (3 Slot)</button>
          <button class="menu-btn sub" id="btn-visual-test">🎬 VISUAL TEST SCENE</button>
        </div>
        <div class="menu-disclaimer">
          Simulasi fiktif yang terinspirasi program Makan Bergizi Gratis (MBG), bukan aplikasi resmi pemerintah • 100% Offline &amp; Bebas Iklan
        </div>
      </div>
      <div id="menu-modal-host"></div>
    `;

    const bind = (id: string, fn: () => void) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => { audio.playTap(); haptics.tap(); fn(); });
    };

    if (continueSlot) {
      bind('btn-continue', async () => {
        const loaded = await saveManager.loadSlot(continueSlot.slotId);
        this.launchGame(loaded || createInitialState(continueSlot.slotId));
      });
    }

    bind('btn-new-game', () => {
      // Pick first empty slot or slot 1
      const empty = slots.find((s) => !s.exists);
      const slotId = empty ? empty.slotId : 1;
      const fresh = createInitialState(slotId);
      saveManager.saveSlot(slotId, fresh);
      this.launchGame(fresh);
    });

    bind('btn-slots', () => this.openSlotsModal(slots));

    bind('btn-visual-test', () => {
      overlay.innerHTML = '';
      this.scene.start('VisualTestScene');
    });
  }

  private openSlotsModal(slots: SaveSlotSummary[]) {
    const host = document.getElementById('menu-modal-host');
    if (!host) return;
    host.innerHTML = `
      <div class="modal-backdrop" id="slots-backdrop">
        <div class="modal-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <h3 style="margin:0;color:#fffbeb">💾 Pilih Slot Penyimpanan</h3>
            <button class="close-btn" id="btn-close-slots">✕</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${slots
              .map(
                (s) => `
              <div class="card">
                <img class="card-icon" src="./assets/ui/app_icon.webp" alt="Slot ${s.slotId}" />
                <div class="card-info">
                  <h4>Slot ${s.slotId} ${s.exists ? `• Hari ${s.day} (${s.targetPortions} porsi)` : '• Kosong'}</h4>
                  <p>${
                    s.exists
                      ? `Dana: Rp ${s.money.toLocaleString('id-ID')} • Higienis: ${s.safetyScore}%`
                      : 'Siap digunakan untuk karier dapur SPPG baru.'
                  }</p>
                </div>
                <button class="action-btn green" data-load-slot="${s.slotId}">${s.exists ? 'Muat' : 'Mulai'}</button>
                ${s.exists ? `<button class="action-btn red" style="min-width:52px" data-del-slot="${s.slotId}">🗑</button>` : ''}
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-close-slots')?.addEventListener('click', () => {
      audio.playTap();
      host.innerHTML = '';
    });

    host.querySelectorAll<HTMLButtonElement>('[data-load-slot]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        audio.playTap();
        const sid = Number(btn.dataset.loadSlot);
        const existing = await saveManager.loadSlot(sid);
        const state = existing || createInitialState(sid);
        if (!existing) await saveManager.saveSlot(sid, state);
        this.launchGame(state);
      });
    });

    host.querySelectorAll<HTMLButtonElement>('[data-del-slot]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        audio.playAlert();
        const sid = Number(btn.dataset.delSlot);
        await saveManager.deleteSlot(sid);
        const refreshed = await saveManager.listSlots();
        this.openSlotsModal(refreshed);
      });
    });
  }

  private launchGame(initialState: ReturnType<typeof createInitialState>) {
    const overlay = document.getElementById('ui-overlay');
    if (overlay) overlay.innerHTML = '';
    this.scene.start('GameScene', { initialState });
  }
}
