import {
  ACHIEVEMENTS,
  EQUIPMENT_CATALOG,
  INGREDIENTS,
  MENUS,
  PROGRESSION_TIERS,
  STAFF_ROLES,
  type EquipmentTypeId,
  type IngredientId,
} from '../data/gameData';
import type { CharacterId } from '../config/assets';
import type { DynamicEventDef } from '../data/eventsData';
import { TUTORIAL_STEPS } from '../data/tutorialData';
import type { DaySummary, GameSettings, SimVisualEvent, SimulationEngine } from '../engine/SimulationEngine';
import { saveManager } from '../engine/SaveManager';
import { audio } from '../audio/AudioManager';
import { haptics } from '../engine/HapticsHelper';

export interface SelectedEntity {
  kind: 'equipment' | 'staff' | 'vehicle' | 'building';
  uid: string;
  title: string;
  subtitle: string;
  broken?: boolean;
  drawerTarget?: string;
  isLongPress: boolean;
}

export interface HudCallbacks {
  onToggleBuildMode: (active: boolean) => void;
  onResetCamera: () => void;
  onSettingsChanged: (settings: GameSettings) => void;
  onReturnToMenu: () => void;
}

type DrawerId = '' | 'dapur' | 'pasar' | 'menu' | 'pekerja' | 'distribusi' | 'lainnya';
type LainnyaTab = 'gudang' | 'keuangan' | 'pengawasan' | 'pengembangan' | 'pengaturan';

function formatRp(n: number): string {
  const neg = n < 0 ? '-' : '';
  const abs = Math.abs(Math.round(n));
  if (abs >= 1_000_000_000) return `${neg}Rp ${(abs / 1_000_000_000).toFixed(2)} M`;
  if (abs >= 10_000_000) return `${neg}Rp ${(abs / 1_000_000).toFixed(1)} jt`;
  return `${neg}Rp ${abs.toLocaleString('id-ID')}`;
}

function formatClock(minuteOfDay: number): string {
  const m = Math.floor(minuteOfDay);
  const hh = String(Math.floor(m / 60) % 24).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export class HudController {
  private sim: SimulationEngine;
  private settings: GameSettings;
  private cb: HudCallbacks;
  private root: HTMLElement;

  private activeDrawer: DrawerId = '';
  private lainnyaTab: LainnyaTab = 'gudang';
  private buildMode = false;
  private selected: SelectedEntity | null = null;
  private currentModal: 'event' | 'summary' | '' = '';

  constructor(_scene: unknown, sim: SimulationEngine, settings: GameSettings, cb: HudCallbacks) {
    this.sim = sim;
    this.settings = { ...settings };
    this.cb = cb;

    const overlay = document.getElementById('ui-overlay')!;
    overlay.innerHTML = `
      <div class="portrait-guard">
        <div style="font-size:40px">📱↻</div>
        <h2 style="margin:0">Putar ke Orientasi Landscape</h2>
        <p style="margin:0;color:#94a3b8;max-width:300px">SPPG Simulator: Dapur MBG dioptimalkan untuk layar sentuh horizontal.</p>
      </div>
      <div class="hud-top">
        <div class="hud-pill-group">
          <div class="hud-pill">
            <div>
              <div class="lbl" id="hud-day-lbl">HARI 1 • CERAH</div>
              <div class="val" id="hud-clock">04:00 WIB</div>
            </div>
          </div>
          <div class="hud-pill">
            <div>
              <div class="lbl">DANA OPERASIONAL</div>
              <div class="val gold" id="hud-money">Rp 12.500.000</div>
            </div>
          </div>
          <div class="hud-pill">
            <div>
              <div class="lbl">PORSI TERKIRIM</div>
              <div class="val green" id="hud-portions">0 / 300</div>
            </div>
          </div>
          <div class="hud-pill">
            <div>
              <div class="lbl">KEAMANAN PANGAN</div>
              <div class="val green" id="hud-safety">92%</div>
            </div>
          </div>
        </div>
        <div class="speed-controls">
          <button class="speed-btn" id="btn-speed-0" title="Jeda">⏸</button>
          <button class="speed-btn active" id="btn-speed-1">1x</button>
          <button class="speed-btn" id="btn-speed-2">2x</button>
          <button class="speed-btn" id="btn-speed-3">3x</button>
        </div>
      </div>

      <div class="toast-stack" id="hud-toasts"></div>
      <div id="hud-selection-host"></div>
      <div id="hud-tutorial-host"></div>
      <div id="hud-drawer-host"></div>
      <div id="hud-modal-host"></div>

      <div class="hud-bottom">
        <div class="nav-dock">
          <button class="nav-btn" id="nav-dapur" data-drawer="dapur">
            <img src="./assets/ui/icons/nav_dapur.webp" alt="Dapur" /><span>Dapur</span>
          </button>
          <button class="nav-btn" id="nav-pasar" data-drawer="pasar">
            <img src="./assets/ui/icons/nav_pasar.webp" alt="Pasar" /><span>Pasar</span>
          </button>
          <button class="nav-btn" id="nav-menu" data-drawer="menu">
            <img src="./assets/ui/icons/nav_menu.webp" alt="Menu" /><span>Menu</span>
          </button>
          <button class="nav-btn" id="nav-pekerja" data-drawer="pekerja">
            <img src="./assets/ui/icons/nav_pekerja.webp" alt="Pekerja" /><span>Pekerja</span>
          </button>
          <button class="nav-btn" id="nav-distribusi" data-drawer="distribusi">
            <img src="./assets/ui/icons/nav_distribusi.webp" alt="Distribusi" /><span>Distribusi</span>
          </button>
          <button class="nav-btn" id="nav-lainnya" data-drawer="lainnya">
            <img src="./assets/ui/icons/nav_lainnya.webp" alt="Lainnya" /><span>Lainnya</span>
          </button>
        </div>

        <div class="quick-actions">
          <button class="fab-btn secondary" id="btn-build-mode">🔧 Tata Letak</button>
          <button class="fab-btn secondary" id="btn-cam-reset">🎯 Fokus</button>
        </div>
      </div>
    `;
    this.root = overlay;
    this.bindStaticButtons();
    this.refreshMetrics();
    this.renderTutorial();
  }

  private bindStaticButtons() {
    ([0, 1, 2, 3] as const).forEach((spd) => {
      document.getElementById(`btn-speed-${spd}`)?.addEventListener('click', () => {
        audio.playTap();
        haptics.tap();
        this.sim.setSpeed(spd);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-drawer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playTap();
        haptics.tap();
        const id = btn.dataset.drawer as DrawerId;
        this.openDrawer(this.activeDrawer === id ? '' : id);
      });
    });

    document.getElementById('btn-build-mode')?.addEventListener('click', () => {
      audio.playTap();
      haptics.medium();
      this.buildMode = !this.buildMode;
      this.cb.onToggleBuildMode(this.buildMode);
      const b = document.getElementById('btn-build-mode');
      b?.classList.toggle('active-mode', this.buildMode);
      if (b) b.textContent = this.buildMode ? '✓ Selesai Geser' : '🔧 Tata Letak';
      this.pushToast(
        this.buildMode ? 'Mode Tata Letak aktif: seret peralatan di dapur untuk memindahkan posisi.' : 'Mode Tata Letak selesai.',
        'info'
      );
    });

    document.getElementById('btn-cam-reset')?.addEventListener('click', () => {
      audio.playTap();
      this.cb.onResetCamera();
    });
  }

  /** Android Hardware Back Button handler — returns true if handled internally */
  public handleBackPress(): boolean {
    if (this.activeDrawer) {
      this.openDrawer('');
      return true;
    }
    if (this.selected) {
      this.clearSelection();
      return true;
    }
    if (this.buildMode) {
      this.buildMode = false;
      this.cb.onToggleBuildMode(false);
      const b = document.getElementById('btn-build-mode');
      b?.classList.remove('active-mode');
      if (b) b.textContent = '🔧 Tata Letak';
      return true;
    }
    if (!this.currentModal) {
      this.lainnyaTab = 'pengaturan';
      this.openDrawer('lainnya');
      return true;
    }
    return false;
  }

  public handleSimEvent(ev: SimVisualEvent) {
    if (ev.type === 'toast') {
      this.pushToast(ev.text, ev.tone);
    } else if (ev.type === 'dynamic_event') {
      this.showDynamicEventModal(ev.event);
    } else if (ev.type === 'day_complete') {
      this.showDaySummaryModal(ev.summary);
    } else if (ev.type === 'state_changed') {
      this.refreshMetrics();
      this.renderTutorial();
      if (this.activeDrawer) this.renderDrawerContent();
    }
  }

  public refreshMetrics() {
    const s = this.sim.state;
    const dayLbl = document.getElementById('hud-day-lbl');
    if (dayLbl) dayLbl.textContent = `HARI ${s.day} • ${s.weather === 'hujan' ? '🌧 HUJAN' : '☀ CERAH'}`;
    const clock = document.getElementById('hud-clock');
    if (clock) clock.textContent = `${formatClock(s.minuteOfDay)} WIB`;
    const money = document.getElementById('hud-money');
    if (money) money.textContent = formatRp(s.money);
    const portions = document.getElementById('hud-portions');
    if (portions) portions.textContent = `${s.deliveredToday} / ${s.targetPortions}`;
    const safety = document.getElementById('hud-safety');
    if (safety) {
      const sc = Math.round(s.safetyScore);
      safety.textContent = `${sc}%${s.sampleCheckedToday ? ' ✓' : ''}`;
      safety.className = `val ${sc >= 85 ? 'green' : sc >= 70 ? 'warn' : 'danger'}`;
    }

    ([0, 1, 2, 3] as const).forEach((spd) => {
      document.getElementById(`btn-speed-${spd}`)?.classList.toggle('active', s.speed === spd);
    });
  }

  private pushToast(text: string, tone: 'info' | 'good' | 'warn' | 'bad') {
    const stack = document.getElementById('hud-toasts');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = `toast ${tone}`;
    el.textContent = text;
    stack.prepend(el);
    while (stack.children.length > 3) stack.lastElementChild?.remove();
    window.setTimeout(() => el.remove(), 3800);
  }

  public showSelection(sel: SelectedEntity) {
    this.selected = sel;
    const host = document.getElementById('hud-selection-host');
    if (!host) return;
    let extraBtn = '';
    if (sel.kind === 'equipment' && sel.broken) {
      extraBtn = `<button class="action-btn red" id="sel-act-repair">Perbaiki (Rp 350rb)</button>`;
    } else if (sel.kind === 'staff') {
      extraBtn = `<button class="action-btn" id="sel-act-shift">Ubah Shift</button>`;
    } else if (sel.kind === 'building' && sel.drawerTarget) {
      extraBtn = `<button class="action-btn green" id="sel-act-open">Buka Menu</button>`;
    } else if (sel.kind === 'equipment' && sel.isLongPress) {
      extraBtn = `<button class="action-btn gold" id="sel-act-move">Geser Alat</button>`;
    }

    host.innerHTML = `
      <div class="selection-chip">
        <div>
          <div style="font-weight:800;font-size:13px;color:#fffbeb">${sel.title}</div>
          <div style="font-size:11px;color:#cbd5e1">${sel.subtitle}</div>
        </div>
        ${extraBtn}
        <button class="close-btn" style="min-width:36px;min-height:36px" id="sel-act-close">✕</button>
      </div>
    `;

    document.getElementById('sel-act-close')?.addEventListener('click', () => this.clearSelection());
    document.getElementById('sel-act-repair')?.addEventListener('click', () => {
      audio.playCash();
      this.sim.repairEquipment(sel.uid);
      this.clearSelection();
    });
    document.getElementById('sel-act-shift')?.addEventListener('click', () => {
      audio.playTap();
      this.sim.cycleStaffShift(sel.uid);
      this.clearSelection();
    });
    document.getElementById('sel-act-open')?.addEventListener('click', () => {
      audio.playTap();
      if (sel.drawerTarget) this.openDrawer(sel.drawerTarget as DrawerId);
      this.clearSelection();
    });
    document.getElementById('sel-act-move')?.addEventListener('click', () => {
      this.buildMode = true;
      this.cb.onToggleBuildMode(true);
      const b = document.getElementById('btn-build-mode');
      b?.classList.add('active-mode');
      if (b) b.textContent = '✓ Selesai Geser';
      this.clearSelection();
    });
  }

  public clearSelection() {
    this.selected = null;
    const host = document.getElementById('hud-selection-host');
    if (host) host.innerHTML = '';
  }

  public openDrawer(id: DrawerId) {
    this.activeDrawer = id;
    this.root.querySelectorAll<HTMLButtonElement>('[data-drawer]').forEach((b) => {
      b.classList.toggle('active', b.dataset.drawer === id);
    });
    const host = document.getElementById('hud-drawer-host');
    if (!host) return;
    if (!id) {
      host.innerHTML = '';
      return;
    }
    this.renderDrawerContent();
  }

  private renderDrawerContent() {
    const host = document.getElementById('hud-drawer-host');
    if (!host || !this.activeDrawer) return;
    const titles: Record<Exclude<DrawerId, ''>, [string, string]> = {
      dapur: ['Dapur & Peralatan SPPG', 'nav_dapur'],
      pasar: ['Pasar & Pemasok Bahan', 'nav_pasar'],
      menu: ['Menu Harian Bergizi', 'nav_menu'],
      pekerja: ['Manajemen Pekerja & Shift', 'nav_pekerja'],
      distribusi: ['Distribusi & Armada MBG', 'nav_distribusi'],
      lainnya: ['Operasional Lainnya', 'nav_lainnya'],
    };
    const [title, icon] = titles[this.activeDrawer];

    host.innerHTML = `
      <div class="drawer-panel">
        <div class="drawer-header">
          <div class="drawer-title">
            <img src="./assets/ui/icons/${icon}.webp" alt="${title}" />
            <span>${title}</span>
          </div>
          <button class="close-btn" id="btn-close-drawer">✕</button>
        </div>
        <div class="drawer-body" id="drawer-body-content"></div>
      </div>
    `;
    document.getElementById('btn-close-drawer')?.addEventListener('click', () => {
      audio.playTap();
      this.openDrawer('');
    });

    const body = document.getElementById('drawer-body-content')!;
    if (this.activeDrawer === 'dapur') this.renderDapurDrawer(body);
    else if (this.activeDrawer === 'pasar') this.renderPasarDrawer(body);
    else if (this.activeDrawer === 'menu') this.renderMenuDrawer(body);
    else if (this.activeDrawer === 'pekerja') this.renderPekerjaDrawer(body);
    else if (this.activeDrawer === 'distribusi') this.renderDistribusiDrawer(body);
    else if (this.activeDrawer === 'lainnya') this.renderLainnyaDrawer(body);
  }

  private renderDapurDrawer(body: HTMLElement) {
    const rates = this.sim.getRatesPerGameHour();
    const brokenList = this.sim.state.equipment.filter((e) => e.broken);
    body.innerHTML = `
      <div class="metric-grid">
        <div class="metric-box"><div class="k">Kapasitas Masak</div><div class="v">${Math.round(rates.cookPerHr)} porsi/jam</div></div>
        <div class="metric-box"><div class="k">Pemorsian / Cuci</div><div class="v">${Math.round(rates.portionPerHr)} / ${Math.round(rates.washPerHr)}</div></div>
      </div>
      ${brokenList
        .map(
          (eq) => `
        <div class="card" style="border-color:#ef4444">
          <div class="card-info"><h4>⚠ Peralatan Rusak</h4><p>Perbaiki segera agar kapasitas dapur kembali 100%.</p></div>
          <button class="action-btn red" data-repair="${eq.uid}">Perbaiki 350rb</button>
        </div>`
        )
        .join('')}
      <div class="card">
        <img class="card-icon" src="./assets/ui/icons/icon_ompreng.webp" alt="Ompreng" />
        <div class="card-info">
          <h4>Paket +100 Ompreng SUS304</h4>
          <p>Dimiliki: ${this.sim.state.omprengTotal} (Bersih: ${this.sim.state.omprengClean})</p>
        </div>
        <button class="action-btn green" id="btn-buy-ompreng">Rp 1,2 jt</button>
      </div>
      ${EQUIPMENT_CATALOG.map((eq) => {
        const owned = this.sim.state.equipment.filter((e) => e.type === eq.id).length;
        return `
          <div class="card">
            <img class="card-icon" src="./assets/ui/icons/${eq.icon}.webp" alt="${eq.name}" />
            <div class="card-info">
              <h4>${eq.name} <span style="color:#38bdf8">(x${owned})</span></h4>
              <p>${eq.effectText}</p>
            </div>
            <button class="action-btn" data-buy-eq="${eq.id}">${formatRp(eq.price)}</button>
          </div>
        `;
      }).join('')}
    `;

    body.querySelectorAll<HTMLButtonElement>('[data-buy-eq]').forEach((b) =>
      b.addEventListener('click', () => {
        haptics.tap();
        this.sim.buyEquipment(b.dataset.buyEq as EquipmentTypeId);
      })
    );
    body.querySelectorAll<HTMLButtonElement>('[data-repair]').forEach((b) =>
      b.addEventListener('click', () => {
        audio.playCash();
        this.sim.repairEquipment(b.dataset.repair!);
      })
    );
    document.getElementById('btn-buy-ompreng')?.addEventListener('click', () => {
      audio.playCash();
      this.sim.buyOmprengPack();
    });
  }

  private renderPasarDrawer(body: HTMLElement) {
    const used = Math.round(this.sim.getTotalStockUnits());
    const cap = this.sim.getStorageCapacity();
    body.innerHTML = `
      <div class="card selected">
        <img class="card-icon" src="./assets/ui/icons/nav_pasar.webp" alt="Paket" />
        <div class="card-info">
          <h4>Belanja Cepat Sesuai Menu Hari Ini</h4>
          <p>Otomatis lengkapi kekurangan bahan untuk ${this.sim.state.targetPortions} porsi • Gudang: ${used}/${cap}</p>
        </div>
        <button class="action-btn green" id="btn-buy-bundle">Beli Paket</button>
      </div>
      ${INGREDIENTS.map((ing) => {
        const price = this.sim.getIngredientPrice(ing.id);
        const mult = this.sim.state.marketMultipliers[ing.id] || 1;
        const trend = mult > 1.12 ? '🔺 Naik' : mult < 0.94 ? '🔻 Murah' : '• Normal';
        return `
          <div class="card">
            <img class="card-icon" src="./assets/ui/icons/${ing.icon}.webp" alt="${ing.name}" />
            <div class="card-info">
              <h4>${ing.name} <span style="color:#4ade80">(Stok: ${Math.floor(this.sim.state.stock[ing.id])})</span></h4>
              <p>${formatRp(price)} / ${ing.unit} • ${trend}</p>
            </div>
            <div style="display:flex;gap:4px">
              <button class="action-btn" style="min-width:52px;padding:6px" data-buy-ing="${ing.id}" data-qty="2">+2</button>
              <button class="action-btn gold" style="min-width:52px;padding:6px" data-buy-ing="${ing.id}" data-qty="5">+5</button>
            </div>
          </div>
        `;
      }).join('')}
    `;

    document.getElementById('btn-buy-bundle')?.addEventListener('click', () => {
      audio.playCash();
      haptics.medium();
      this.sim.buyRecipeBundle();
    });
    body.querySelectorAll<HTMLButtonElement>('[data-buy-ing]').forEach((b) =>
      b.addEventListener('click', () => {
        audio.playCash();
        haptics.tap();
        this.sim.buyIngredient(b.dataset.buyIng as IngredientId, Number(b.dataset.qty));
      })
    );
  }

  private renderMenuDrawer(body: HTMLElement) {
    body.innerHTML = MENUS.map((m) => {
      const active = this.sim.state.selectedMenuId === m.id;
      const reqStr = Object.entries(m.recipePer100)
        .map(([k, v]) => `${k.replace('_', ' ')} ${v}`)
        .join(', ');
      return `
        <div class="card ${active ? 'selected' : ''}">
          <img class="card-icon" src="./assets/ui/icons/icon_ompreng.webp" alt="${m.name}" />
          <div class="card-info">
            <h4>${m.name}</h4>
            <p>${m.description}</p>
            <p style="color:#7dd3fc;margin-top:3px">Gizi: ${m.nutritionScore}/100 • Dana/Porsi: ${formatRp(m.grantPerPortion)}</p>
            <p style="color:#94a3b8">Bahan /100 porsi: ${reqStr}</p>
          </div>
          <button class="action-btn ${active ? 'green' : ''}" data-select-menu="${m.id}">${active ? 'Aktif ✓' : 'Pilih'}</button>
        </div>
      `;
    }).join('');

    body.querySelectorAll<HTMLButtonElement>('[data-select-menu]').forEach((b) =>
      b.addEventListener('click', () => {
        audio.playTap();
        haptics.tap();
        this.sim.selectMenu(b.dataset.selectMenu!);
      })
    );
  }

  private renderPekerjaDrawer(body: HTMLElement) {
    body.innerHTML = `
      <div style="font-size:12px;font-weight:800;color:#7dd3fc">TIM AKTIF (${this.sim.state.staff.length} Pekerja — Ketuk Shift untuk Mengubah)</div>
      ${this.sim.state.staff
        .map(
          (st) => `
        <div class="card">
          <img class="card-icon" src="./assets/ui/portraits/portrait_${st.role}.webp" alt="${st.name}" />
          <div class="card-info">
            <h4>${st.name}</h4>
            <p>Energi: ${Math.round(st.energy)}% ${st.sick ? '• 🤒 Izin Sakit' : '• Sehat'}</p>
          </div>
          <button class="action-btn ${st.shift === 'istirahat' ? 'gold' : 'green'}" data-shift="${st.uid}">${st.shift.toUpperCase()}</button>
        </div>
      `
        )
        .join('')}
      <div style="font-size:12px;font-weight:800;color:#fbbf24;margin-top:6px">REKRUT PEKERJA BARU</div>
      ${STAFF_ROLES.filter((r) => r.hireable)
        .map(
          (r) => `
        <div class="card">
          <img class="card-icon" src="./assets/ui/portraits/portrait_${r.role}.webp" alt="${r.name}" />
          <div class="card-info">
            <h4>${r.name}</h4>
            <p>${r.description} • Upah: ${formatRp(r.dailyWage)}/hari</p>
          </div>
          <button class="action-btn" data-hire="${r.role}">${formatRp(r.hireCost)}</button>
        </div>
      `
        )
        .join('')}
    `;

    body.querySelectorAll<HTMLButtonElement>('[data-shift]').forEach((b) =>
      b.addEventListener('click', () => {
        audio.playTap();
        this.sim.cycleStaffShift(b.dataset.shift!);
      })
    );
    body.querySelectorAll<HTMLButtonElement>('[data-hire]').forEach((b) =>
      b.addEventListener('click', () => {
        haptics.medium();
        this.sim.hireStaff(b.dataset.hire as CharacterId);
      })
    );
  }

  private renderDistribusiDrawer(body: HTMLElement) {
    const s = this.sim.state;
    const tierDef = this.sim.getCurrentTierDef();
    body.innerHTML = `
      <div class="metric-grid">
        <div class="metric-box"><div class="k">Sedang Dimasak</div><div class="v">${s.cookedPortions} porsi</div></div>
        <div class="metric-box"><div class="k">Ompreng Siap Kirim</div><div class="v" style="color:#4ade80">${s.portionedReady} porsi</div></div>
        <div class="metric-box"><div class="k">Dalam Perjalanan</div><div class="v" style="color:#38bdf8">${s.inTransitPortions} porsi</div></div>
        <div class="metric-box"><div class="k">Terkirim Hari Ini</div><div class="v" style="color:#fbbf24">${s.deliveredToday} / ${s.targetPortions}</div></div>
      </div>
      <div class="card selected">
        <img class="card-icon" src="./assets/ui/icons/icon_mobil_mbg.webp" alt="Armada" />
        <div class="card-info">
          <h4>Armada Mobil Distribusi MBG (${s.vehiclesOwned}/${tierDef.maxVehicles})</h4>
          <p>Melayani ${tierDef.schoolsServed} sekolah • Kirim otomatis: ${s.autoDispatch ? 'AKTIF' : 'MANUAL'}</p>
        </div>
        <button class="action-btn green" id="btn-dispatch-now">Kirim Sekarang</button>
      </div>
      <div style="display:flex;gap:8px">
        <button class="action-btn" style="flex:1" id="btn-toggle-autodispatch">Mode: ${s.autoDispatch ? 'Otomatis ✓' : 'Manual'}</button>
        <button class="action-btn gold" style="flex:1" id="btn-buy-van">+ Mobil MBG (Rp 18 jt)</button>
      </div>
    `;

    document.getElementById('btn-dispatch-now')?.addEventListener('click', () => {
      haptics.medium();
      this.sim.dispatchVehicle(true);
    });
    document.getElementById('btn-toggle-autodispatch')?.addEventListener('click', () => {
      audio.playTap();
      this.sim.state.autoDispatch = !this.sim.state.autoDispatch;
      this.renderDrawerContent();
    });
    document.getElementById('btn-buy-van')?.addEventListener('click', () => {
      audio.playCash();
      this.sim.buyVehicle();
    });
  }

  private renderLainnyaDrawer(body: HTMLElement) {
    const tabs: Array<[LainnyaTab, string]> = [
      ['gudang', 'Gudang'],
      ['keuangan', 'Keuangan'],
      ['pengawasan', 'Pengawasan'],
      ['pengembangan', 'Pengembangan'],
      ['pengaturan', 'Pengaturan'],
    ];
    body.innerHTML = `
      <div class="tab-strip">
        ${tabs.map(([id, lbl]) => `<button class="tab-chip ${this.lainnyaTab === id ? 'active' : ''}" data-ltab="${id}">${lbl}</button>`).join('')}
      </div>
      <div id="lainnya-tab-body" style="display:flex;flex-direction:column;gap:8px"></div>
    `;
    body.querySelectorAll<HTMLButtonElement>('[data-ltab]').forEach((b) =>
      b.addEventListener('click', () => {
        audio.playTap();
        this.lainnyaTab = b.dataset.ltab as LainnyaTab;
        this.renderDrawerContent();
      })
    );

    const sub = document.getElementById('lainnya-tab-body')!;
    const s = this.sim.state;

    if (this.lainnyaTab === 'gudang') {
      const used = Math.round(this.sim.getTotalStockUnits());
      const cap = this.sim.getStorageCapacity();
      sub.innerHTML = `
        <div class="metric-grid">
          <div class="metric-box"><div class="k">Kapasitas Gudang</div><div class="v">${used} / ${cap} unit</div></div>
          <div class="metric-box"><div class="k">Rotasi Ompreng</div><div class="v">${s.omprengClean} bersih • ${s.omprengDirty} kotor</div></div>
        </div>
        ${INGREDIENTS.map(
          (i) => `
          <div class="card">
            <img class="card-icon" src="./assets/ui/icons/${i.icon}.webp" alt="${i.name}" />
            <div class="card-info"><h4>${i.name}</h4><p>${i.perishable ? 'Bahan segar (butuh chiller)' : 'Bahan kering'}</p></div>
            <div style="font-weight:800;font-size:15px;color:#4ade80">${Math.floor(s.stock[i.id])}</div>
          </div>
        `
        ).join('')}
      `;
    } else if (this.lainnyaTab === 'keuangan') {
      sub.innerHTML = `
        <div class="metric-grid">
          <div class="metric-box"><div class="k">Saldo Dana</div><div class="v" style="color:#fbbf24">${formatRp(s.money)}</div></div>
          <div class="metric-box"><div class="k">Pemasukan Hari Ini</div><div class="v" style="color:#4ade80">${formatRp(s.dayRevenue)}</div></div>
          <div class="metric-box"><div class="k">Pengeluaran Hari Ini</div><div class="v" style="color:#f87171">${formatRp(s.dayExpenses)}</div></div>
          <div class="metric-box"><div class="k">Total Terkirim</div><div class="v">${s.totalDeliveredAllTime.toLocaleString('id-ID')} porsi</div></div>
        </div>
        ${
          s.financeHistory.length === 0
            ? `<p style="font-size:12px;color:#94a3b8">Riwayat laporan keuangan harian akan muncul setelah Hari 1 selesai.</p>`
            : s.financeHistory
                .slice()
                .reverse()
                .map(
                  (h) => `
                <div class="card">
                  <div class="card-info"><h4>Hari ${h.day} • ${h.delivered} porsi</h4><p>Masuk: ${formatRp(h.income)} • Keluar: ${formatRp(h.expense)}</p></div>
                  <div style="font-weight:800;color:${h.income - h.expense >= 0 ? '#4ade80' : '#f87171'}">${formatRp(h.income - h.expense)}</div>
                </div>`
                )
                .join('')
        }
      `;
    } else if (this.lainnyaTab === 'pengawasan') {
      sub.innerHTML = `
        <div class="card selected">
          <img class="card-icon" src="./assets/ui/portraits/portrait_ahli_gizi.webp" alt="Ahli Gizi" />
          <div class="card-info">
            <h4>Uji Sampel Organoleptik Harian</h4>
            <p>Skor Keamanan Pangan: ${Math.round(s.safetyScore)}% • Reputasi: ${Math.round(s.reputation)}/100</p>
          </div>
          <button class="action-btn green" id="btn-safety-check">${s.sampleCheckedToday ? 'Lulus ✓' : 'Uji Sampel'}</button>
        </div>
        <div class="card">
          <img class="card-icon" src="./assets/ui/icons/status_higienis.webp" alt="Sterilisasi" />
          <div class="card-info"><h4>Sterilisasi Menyeluruh Dapur</h4><p>Tingkatkan higienis +10 poin secara instan.</p></div>
          <button class="action-btn" id="btn-sanitize">Rp 250rb</button>
        </div>
        <div style="font-size:12px;font-weight:800;color:#fbbf24">PENCAPAIAN (${s.unlockedAchievements.length}/${ACHIEVEMENTS.length})</div>
        ${ACHIEVEMENTS.map((a) => {
          const got = s.unlockedAchievements.includes(a.id);
          return `
            <div class="card ${got ? 'selected' : ''}" style="opacity:${got ? 1 : 0.6}">
              <img class="card-icon" src="./assets/ui/icons/${a.icon}.webp" alt="${a.title}" />
              <div class="card-info"><h4>${a.title} ${got ? '✓' : ''}</h4><p>${a.desc}</p></div>
            </div>
          `;
        }).join('')}
      `;
      document.getElementById('btn-safety-check')?.addEventListener('click', () => {
        audio.playSuccess();
        this.sim.performFoodSafetyCheck();
      });
      document.getElementById('btn-sanitize')?.addEventListener('click', () => {
        audio.playCash();
        this.sim.sanitizeKitchen();
      });
    } else if (this.lainnyaTab === 'pengembangan') {
      const next = PROGRESSION_TIERS.find((t) => t.tier === s.tier + 1);
      sub.innerHTML = `
        <div class="card selected">
          <img class="card-icon" src="./assets/ui/icons/nav_pengembangan.webp" alt="Level" />
          <div class="card-info">
            <h4>Level ${s.tier}: ${this.sim.getCurrentTierDef().title}</h4>
            <p>Target simulasi: ${s.targetPortions} porsi/hari (parameter gameplay, bukan standar resmi BGN).</p>
          </div>
        </div>
        ${
          next
            ? `<div class="card">
                 <img class="card-icon" src="./assets/ui/icons/ach_skala.webp" alt="Upgrade" />
                 <div class="card-info">
                   <h4>Naik ke ${next.title} (${next.targetPortions} porsi/hari)</h4>
                   <p>${next.visualNote} • +${next.omprengBonus} ompreng • Maks ${next.maxVehicles} mobil MBG</p>
                 </div>
                 <button class="action-btn gold" id="btn-upgrade-tier">${formatRp(next.upgradeCost)}</button>
               </div>`
            : `<div class="card selected"><div class="card-info"><h4>🏆 Level Maksimum Tercapai!</h4><p>Anda kini mengelola Jaringan Multi-SPPG.</p></div></div>`
        }
        <div style="font-size:12px;font-weight:800;color:#7dd3fc">PENGELOLAAN MULTI-SPPG (Terbuka di Level 6)</div>
        ${s.branches
          .map(
            (br) => `
          <div class="card ${br.active ? 'selected' : ''}">
            <img class="card-icon" src="./assets/ui/app_icon.webp" alt="${br.name}" />
            <div class="card-info">
              <h4>${br.name}</h4>
              <p>+${br.dailyCapacity} porsi/hari • Laba bersih +${formatRp(br.dailyNetIncome)}/hari</p>
            </div>
            <button class="action-btn ${br.active ? 'green' : 'gold'}" data-branch="${br.id}" ${br.active ? 'disabled' : ''}>${br.active ? 'Aktif ✓' : 'Buka 45 jt'}</button>
          </div>
        `
          )
          .join('')}
      `;
      document.getElementById('btn-upgrade-tier')?.addEventListener('click', () => {
        haptics.medium();
        this.sim.upgradeTier();
      });
      sub.querySelectorAll<HTMLButtonElement>('[data-branch]').forEach((b) =>
        b.addEventListener('click', () => this.sim.activateBranch(b.dataset.branch!))
      );
    } else if (this.lainnyaTab === 'pengaturan') {
      sub.innerHTML = `
        <div class="card">
          <div class="card-info"><h4>Kualitas Grafis</h4><p>Optimasi partikel & efek untuk smartphone kelas menengah</p></div>
          <div style="display:flex;gap:4px">
            ${(['rendah', 'sedang', 'tinggi'] as const)
              .map(
                (q) =>
                  `<button class="tab-chip ${this.settings.graphics === q ? 'active' : ''}" data-gfx="${q}">${q.toUpperCase()}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-info"><h4>Target Frame Rate (FPS)</h4><p>30 FPS hemat baterai • 60 FPS super halus</p></div>
          <div style="display:flex;gap:4px">
            <button class="tab-chip ${this.settings.targetFps === 30 ? 'active' : ''}" data-fps="30">30 FPS</button>
            <button class="tab-chip ${this.settings.targetFps === 60 ? 'active' : ''}" data-fps="60">60 FPS</button>
          </div>
        </div>
        <div class="card">
          <div class="card-info"><h4>Audio &amp; Getaran Haptik</h4><p>Efek suara offline &amp; umpan balik sentuh</p></div>
          <div style="display:flex;gap:6px">
            <button class="tab-chip ${this.settings.audioEnabled ? 'active' : ''}" id="btn-tog-audio">🔊 ${this.settings.audioEnabled ? 'Aktif' : 'Mati'}</button>
            <button class="tab-chip ${this.settings.hapticsEnabled ? 'active' : ''}" id="btn-tog-haptic">📳 ${this.settings.hapticsEnabled ? 'Aktif' : 'Mati'}</button>
          </div>
        </div>
        <div style="display:flex;gap:8px">
          <button class="action-btn green" style="flex:1" id="btn-save-now">💾 Simpan Slot ${s.slotId}</button>
          <button class="action-btn red" style="flex:1" id="btn-exit-menu">🏠 Menu Utama</button>
        </div>
        <p style="font-size:11px;color:#94a3b8;margin:4px 0">
          SPPG Simulator: Dapur MBG adalah simulasi fiktif yang terinspirasi program MBG, bukan aplikasi resmi pemerintah. 100% offline, tanpa iklan, tanpa paywall.
        </p>
      `;
      sub.querySelectorAll<HTMLButtonElement>('[data-gfx]').forEach((b) =>
        b.addEventListener('click', () => {
          this.settings.graphics = b.dataset.gfx as GameSettings['graphics'];
          this.cb.onSettingsChanged({ ...this.settings });
          this.renderDrawerContent();
        })
      );
      sub.querySelectorAll<HTMLButtonElement>('[data-fps]').forEach((b) =>
        b.addEventListener('click', () => {
          this.settings.targetFps = Number(b.dataset.fps) as 30 | 60;
          this.cb.onSettingsChanged({ ...this.settings });
          this.renderDrawerContent();
        })
      );
      document.getElementById('btn-tog-audio')?.addEventListener('click', () => {
        this.settings.audioEnabled = !this.settings.audioEnabled;
        this.cb.onSettingsChanged({ ...this.settings });
        this.renderDrawerContent();
      });
      document.getElementById('btn-tog-haptic')?.addEventListener('click', () => {
        this.settings.hapticsEnabled = !this.settings.hapticsEnabled;
        this.cb.onSettingsChanged({ ...this.settings });
        this.renderDrawerContent();
      });
      document.getElementById('btn-save-now')?.addEventListener('click', async () => {
        audio.playSuccess();
        await saveManager.saveSlot(this.sim.state.slotId, this.sim.state);
        this.pushToast(`Progres disimpan ke Slot ${this.sim.state.slotId}!`, 'good');
      });
      document.getElementById('btn-exit-menu')?.addEventListener('click', () => {
        audio.playTap();
        this.cb.onReturnToMenu();
      });
    }
  }

  private renderTutorial() {
    const host = document.getElementById('hud-tutorial-host');
    if (!host) return;
    this.clearHighlights();

    const stepIdx = this.sim.state.tutorialStep;
    if (stepIdx >= TUTORIAL_STEPS.length || this.sim.state.day > 1) {
      host.innerHTML = '';
      return;
    }

    const step = TUTORIAL_STEPS[stepIdx];
    if (step.highlightButtonId) {
      const target = document.getElementById(step.highlightButtonId);
      if (target) target.style.boxShadow = '0 0 0 3px #4ade80, 0 0 18px rgba(74,222,128,0.8)';
    }

    host.innerHTML = `
      <div class="tutorial-box">
        <img src="./assets/ui/portraits/portrait_ahli_gizi.webp" alt="Ahli Gizi" />
        <div style="flex:1;min-width:0">
          <div style="font-size:11px;font-weight:800;color:#4ade80">${step.title}</div>
          <div style="font-size:12px;color:#f8fafc;line-height:1.3;margin:2px 0">${step.message}</div>
          <div style="display:flex;gap:6px;margin-top:6px">
            ${
              stepIdx === 4
                ? `<button class="action-btn green" style="min-height:36px;padding:4px 10px" id="tut-quick-check">✓ Uji Sampel Sekarang</button>`
                : stepIdx === 3
                ? `<button class="action-btn green" style="min-height:36px;padding:4px 10px" id="tut-start-prod">▶ Mulai Produksi (2x)</button>`
                : ''
            }
            <button class="tab-chip" style="min-height:34px;padding:4px 10px;font-size:11px" id="tut-skip">Lewati</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('tut-skip')?.addEventListener('click', () => {
      audio.playTap();
      this.clearHighlights();
      this.sim.skipTutorial();
    });
    document.getElementById('tut-start-prod')?.addEventListener('click', () => {
      audio.playTap();
      this.clearHighlights();
      this.sim.setSpeed(2);
    });
    document.getElementById('tut-quick-check')?.addEventListener('click', () => {
      audio.playSuccess();
      this.clearHighlights();
      this.sim.performFoodSafetyCheck();
    });
  }

  private clearHighlights() {
    this.root.querySelectorAll<HTMLElement>('.nav-btn, .speed-btn').forEach((el) => {
      el.style.boxShadow = '';
    });
  }

  private showDynamicEventModal(ev: DynamicEventDef) {
    this.currentModal = 'event';
    const host = document.getElementById('hud-modal-host');
    if (!host) return;
    host.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <img class="modal-portrait" src="./assets/ui/portraits/portrait_${ev.speaker}.webp" alt="${ev.speakerName}" />
            <div>
              <div style="font-size:11px;font-weight:800;color:#fbbf24;text-transform:uppercase">${ev.speakerName} • KEJADIAN OPERASIONAL</div>
              <h3 style="margin:2px 0 0;font-size:17px;color:#fffbeb">${ev.title}</h3>
            </div>
          </div>
          <p style="margin:0;font-size:13px;color:#e2e8f0;line-height:1.45">${ev.description}</p>
          <div class="modal-choices">
            ${ev.choices
              .map(
                (c, i) => `
              <button class="choice-btn" data-ev-choice="${i}">
                <div>
                  <div style="font-weight:700;font-size:13px">${c.label}</div>
                  <div style="font-size:11px;color:#93c5fd">${c.hint}</div>
                </div>
                <span style="font-weight:800;color:#fbbf24">Pilih →</span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    host.querySelectorAll<HTMLButtonElement>('[data-ev-choice]').forEach((b) =>
      b.addEventListener('click', () => {
        audio.playTap();
        haptics.medium();
        const idx = Number(b.dataset.evChoice);
        this.currentModal = '';
        host.innerHTML = '';
        this.sim.resolveDynamicEvent(ev.choices[idx]);
      })
    );
  }

  private showDaySummaryModal(sum: DaySummary) {
    this.currentModal = 'summary';
    const host = document.getElementById('hud-modal-host');
    if (!host) return;
    host.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card" style="border-color:#22c55e">
          <div class="modal-header">
            <img class="modal-portrait" src="./assets/ui/portraits/portrait_kepala_sppg.webp" alt="Kepala SPPG" />
            <div style="flex:1">
              <div style="font-size:11px;font-weight:800;color:#4ade80">EVALUASI HARIAN SPPG</div>
              <h3 style="margin:2px 0 0;font-size:19px;color:#fffbeb">Hari ${sum.day} Selesai!</h3>
            </div>
            <div style="font-size:28px;font-weight:900;color:#fbbf24;padding:6px 14px;border-radius:12px;background:rgba(245,158,11,0.18);border:1px solid #fbbf24">${sum.grade}</div>
          </div>
          <div class="metric-grid">
            <div class="metric-box"><div class="k">Porsi Terkirim</div><div class="v" style="color:#4ade80">${sum.delivered} / ${sum.target}</div></div>
            <div class="metric-box"><div class="k">Keamanan Pangan</div><div class="v">${sum.safetyScore}%</div></div>
            <div class="metric-box"><div class="k">Dana Masuk</div><div class="v" style="color:#4ade80">${formatRp(sum.revenue)}</div></div>
            <div class="metric-box"><div class="k">Total Biaya &amp; Upah</div><div class="v" style="color:#f87171">${formatRp(sum.expenses)}</div></div>
          </div>
          <div style="margin-top:10px;padding:10px;border-radius:12px;background:rgba(30,41,59,0.75);display:flex;justify-content:space-between;align-items:center">
            <span style="font-size:13px;font-weight:700">Surplus / Defisit Bersih</span>
            <span style="font-size:16px;font-weight:900;color:${sum.netProfit >= 0 ? '#4ade80' : '#f87171'}">${formatRp(sum.netProfit)}</span>
          </div>
          <button class="action-btn green" style="width:100%;margin-top:12px;min-height:50px;font-size:15px" id="btn-next-day">
            ☀ Mulai Hari ${sum.day + 1} (Tersimpan Otomatis ✓)
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-next-day')?.addEventListener('click', () => {
      audio.playSuccess();
      haptics.medium();
      this.currentModal = '';
      host.innerHTML = '';
      this.sim.startNextDay();
    });
  }

  public destroy() {
    this.clearHighlights();
    this.root.innerHTML = '';
  }
}
