import type { CharacterId } from '../config/assets';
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
import { DYNAMIC_EVENTS, type DynamicEventDef, type EventChoice } from '../data/eventsData';

export interface PlacedEquipment {
  uid: string;
  type: EquipmentTypeId;
  room: 'dapur' | 'gudang' | 'pemorsian' | 'pencucian';
  x: number;
  y: number;
  broken?: boolean;
}

export type ShiftMode = 'pagi' | 'penuh' | 'istirahat';

export interface StaffMember {
  uid: string;
  role: CharacterId;
  name: string;
  shift: ShiftMode;
  energy: number; // 0-100
  sick: boolean;
  room: 'dapur' | 'gudang' | 'pemorsian' | 'pencucian' | 'kantor' | 'kurir';
}

export interface DaySummary {
  day: number;
  delivered: number;
  target: number;
  revenue: number;
  expenses: number;
  wages: number;
  netProfit: number;
  safetyScore: number;
  nutritionScore: number;
  reputation: number;
  grade: 'A+' | 'A' | 'B' | 'C';
}

export interface GameSettings {
  graphics: 'rendah' | 'sedang' | 'tinggi';
  targetFps: 30 | 60;
  audioEnabled: boolean;
  hapticsEnabled: boolean;
}

export interface BranchUnit {
  id: string;
  name: string;
  active: boolean;
  dailyCapacity: number;
  dailyNetIncome: number;
}

export interface GameState {
  slotId: number;
  day: number;
  minuteOfDay: number; // 240 (04:00) to 1140 (19:00)
  speed: 0 | 1 | 2 | 3;
  tier: number; // 1..6
  money: number;
  reputation: number; // 0..100
  safetyScore: number; // 0..100
  sampleCheckedToday: boolean;
  weather: 'cerah' | 'hujan';
  powerOutage: boolean;

  selectedMenuId: string;
  targetPortions: number;
  cookedPortions: number;
  portionedReady: number;
  inTransitPortions: number;
  deliveredToday: number;
  totalDeliveredAllTime: number;

  omprengTotal: number;
  omprengClean: number;
  omprengDirty: number;

  vehiclesOwned: number;
  autoDispatch: boolean;

  stock: Record<IngredientId, number>;
  marketMultipliers: Record<IngredientId, number>;
  equipment: PlacedEquipment[];
  staff: StaffMember[];

  dayRevenue: number;
  dayExpenses: number;
  financeHistory: Array<{ day: number; income: number; expense: number; delivered: number }>;

  tutorialStep: number; // 0..6, 7 = done
  unlockedAchievements: string[];
  branches: BranchUnit[];
  savedAt?: number;
}

export type SimVisualEvent =
  | { type: 'toast'; text: string; tone: 'info' | 'good' | 'warn' | 'bad' }
  | { type: 'supplier_arrive'; ingredient: IngredientId; qty: number }
  | { type: 'van_dispatch'; portions: number; vanIndex: number }
  | { type: 'equipment_added'; equip: PlacedEquipment }
  | { type: 'staff_hired'; staff: StaffMember }
  | { type: 'tier_upgraded'; tier: number }
  | { type: 'dynamic_event'; event: DynamicEventDef }
  | { type: 'day_complete'; summary: DaySummary }
  | { type: 'autosave_needed' }
  | { type: 'state_changed' };

const STAFF_NAMES = [
  'Budi Santoso', 'Siti Rahma', 'Agus Pratama', 'Dewi Lestari', 'Rudi Hartono',
  'Rina Wijaya', 'Hendra Saputra', 'Yuni Kartika', 'Dedi Kurniawan', 'Maya Sari',
  'Eko Prasetyo', 'Nita Anggraini', 'Fajar Hidayat', 'Lina Marlina', 'Wahyu Nugroho',
];

let uidSeq = 100;
function nextUid(prefix: string) {
  uidSeq += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidSeq}`;
}

export function createInitialState(slotId = 1): GameState {
  const cx = 960;
  const cy = 540;
  return {
    slotId,
    day: 1,
    minuteOfDay: 240, // 04:00 WIB
    speed: 1,
    tier: 1,
    money: 12500000,
    reputation: 78,
    safetyScore: 92,
    sampleCheckedToday: false,
    weather: 'cerah',
    powerOutage: false,

    selectedMenuId: MENUS[0].id,
    targetPortions: PROGRESSION_TIERS[0].targetPortions,
    cookedPortions: 0,
    portionedReady: 0,
    inTransitPortions: 0,
    deliveredToday: 0,
    totalDeliveredAllTime: 0,

    omprengTotal: 380,
    omprengClean: 380,
    omprengDirty: 0,

    vehiclesOwned: 1,
    autoDispatch: true,

    stock: {
      beras: 14,
      ayam: 10,
      telur: 8,
      sayur: 10,
      tahu_tempe: 8,
      buah: 8,
      susu: 6,
      bumbu: 8,
    },
    marketMultipliers: {
      beras: 1, ayam: 1, telur: 1, sayur: 1, tahu_tempe: 1, buah: 1, susu: 1, bumbu: 1,
    },
    equipment: [
      { uid: 'eq_kompor_1', type: 'equip_kompor_industri', room: 'dapur', x: cx - 105, y: cy - 92 },
      { uid: 'eq_penanak_1', type: 'equip_penanak_nasi', room: 'dapur', x: cx - 42, y: cy - 114 },
      { uid: 'eq_rak_1', type: 'equip_rak_gudang', room: 'gudang', x: cx + 92, y: cy - 112 },
      { uid: 'eq_kulkas_1', type: 'equip_kulkas_freezer', room: 'gudang', x: cx + 150, y: cy - 82 },
      { uid: 'eq_meja_1', type: 'equip_meja_stainless', room: 'pemorsian', x: cx - 252, y: cy + 28 },
      { uid: 'eq_troli_1', type: 'equip_troli', room: 'pemorsian', x: cx - 188, y: cy + 54 },
      { uid: 'eq_cuci_1', type: 'equip_bak_cuci', room: 'pencucian', x: cx - 50, y: cy + 62 },
    ],
    staff: [
      { uid: 'st_kepala', role: 'kepala_sppg', name: 'Pak Hendra (Kepala)', shift: 'penuh', energy: 95, sick: false, room: 'kantor' },
      { uid: 'st_gizi', role: 'ahli_gizi', name: 'dr. Nita (Ahli Gizi)', shift: 'penuh', energy: 96, sick: false, room: 'pemorsian' },
      { uid: 'st_masak_1', role: 'juru_masak', name: 'Chef Budi', shift: 'penuh', energy: 92, sick: false, room: 'dapur' },
      { uid: 'st_porsi_1', role: 'petugas_pemorsian', name: 'Siti Rahma', shift: 'penuh', energy: 92, sick: false, room: 'pemorsian' },
      { uid: 'st_cuci_1', role: 'petugas_pencucian', name: 'Agus Pratama', shift: 'penuh', energy: 90, sick: false, room: 'pencucian' },
      { uid: 'st_sopir_1', role: 'sopir', name: 'Pak Rudi', shift: 'penuh', energy: 94, sick: false, room: 'kurir' },
      { uid: 'st_kurir_1', role: 'kurir', name: 'Fajar Hidayat', shift: 'penuh', energy: 94, sick: false, room: 'kurir' },
    ],

    dayRevenue: 0,
    dayExpenses: 0,
    financeHistory: [],

    tutorialStep: 0,
    unlockedAchievements: [],
    branches: [
      { id: 'sppg_2', name: 'SPPG Cabang II — Kec. Harapan', active: false, dailyCapacity: 1000, dailyNetIncome: 4800000 },
      { id: 'sppg_3', name: 'SPPG Cabang III — Kec. Makmur', active: false, dailyCapacity: 1500, dailyNetIncome: 7200000 },
    ],
  };
}

export class SimulationEngine {
  public state: GameState;
  private listeners = new Set<(ev: SimVisualEvent) => void>();
  private cookAccumulator = 0;
  private portionAccumulator = 0;
  private washAccumulator = 0;
  private dispatchCooldownSec = 0;
  private eventTriggeredToday = false;
  public activeEvent: DynamicEventDef | null = null;
  public lastDaySummary: DaySummary | null = null;

  // Fixed timestep: 15 in-game hours (900 in-game minutes) = ~310 real seconds (~5.1 min) at 1x speed!
  private readonly GAME_MINUTES_PER_REAL_SEC = 2.9;

  constructor(initialState: GameState) {
    this.state = initialState;
  }

  subscribe(fn: (ev: SimVisualEvent) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit(ev: SimVisualEvent) {
    for (const fn of this.listeners) fn(ev);
  }

  getSelectedMenu() {
    return MENUS.find((m) => m.id === this.state.selectedMenuId) || MENUS[0];
  }

  getCurrentTierDef() {
    return PROGRESSION_TIERS.find((t) => t.tier === this.state.tier) || PROGRESSION_TIERS[0];
  }

  getStorageCapacity(): number {
    let cap = 120 + (this.state.tier - 1) * 80;
    for (const eq of this.state.equipment) {
      const def = EQUIPMENT_CATALOG.find((e) => e.id === eq.type);
      if (def?.storageBonus) cap += def.storageBonus;
    }
    return cap;
  }

  getTotalStockUnits(): number {
    return Object.values(this.state.stock).reduce((a, b) => a + b, 0);
  }

  getIngredientPrice(id: IngredientId): number {
    const def = INGREDIENTS.find((i) => i.id === id)!;
    const hasAkuntan = this.state.staff.some((s) => s.role === 'akuntan' && !s.sick && s.shift !== 'istirahat');
    const discount = hasAkuntan ? 0.94 : 1.0;
    return Math.round(def.basePrice * (this.state.marketMultipliers[id] || 1) * discount);
  }

  getRatesPerGameHour() {
    const activeStaff = this.state.staff.filter((s) => !s.sick && s.shift !== 'istirahat');
    const cooks = activeStaff.filter((s) => s.role === 'juru_masak').length;
    const portioners = activeStaff.filter((s) => s.role === 'petugas_pemorsian').length;
    const washers = activeStaff.filter((s) => s.role === 'petugas_pencucian').length;
    const kepalaBonus = activeStaff.some((s) => s.role === 'kepala_sppg') ? 1.1 : 1.0;

    let equipCook = 0;
    let equipPortion = 0;
    let equipWash = 0;
    for (const eq of this.state.equipment) {
      if (eq.broken) continue;
      const def = EQUIPMENT_CATALOG.find((e) => e.id === eq.type);
      if (!def) continue;
      if (def.cookBonus) equipCook += def.cookBonus;
      if (def.portionBonus) equipPortion += def.portionBonus;
      if (def.washBonus) equipWash += def.washBonus;
    }

    const menu = this.getSelectedMenu();
    const powerPenalty = this.state.powerOutage ? 0.55 : 1.0;
    const cookPerHr = Math.max(0, (equipCook * 0.45 + cooks * 115) * kepalaBonus * powerPenalty / menu.cookEffort);
    const portionPerHr = Math.max(0, (equipPortion * 0.45 + portioners * 130) * kepalaBonus);
    const washPerHr = Math.max(0, (equipWash * 0.5 + washers * 145) * kepalaBonus);

    return { cookPerHr, portionPerHr, washPerHr };
  }

  /** Fixed-timestep simulation step (dtSec typically 0.1s) */
  step(dtSec: number) {
    if (this.state.speed === 0 || this.activeEvent || this.lastDaySummary) return;

    const scaledSec = dtSec * this.state.speed;
    const gameMinDelta = scaledSec * this.GAME_MINUTES_PER_REAL_SEC;
    const gameHrDelta = gameMinDelta / 60;
    this.state.minuteOfDay += gameMinDelta;

    const rates = this.getRatesPerGameHour();
    const remainingToCook = Math.max(
      0,
      this.state.targetPortions - (this.state.cookedPortions + this.state.portionedReady + this.state.inTransitPortions + this.state.deliveredToday)
    );

    // 1. Cooking stage (04:00 - 15:30)
    if (remainingToCook > 0 && this.state.minuteOfDay < 930) {
      this.cookAccumulator += rates.cookPerHr * gameHrDelta;
      const batchSize = 25;
      while (this.cookAccumulator >= batchSize && this.canConsumeForBatch(batchSize)) {
        this.consumeForBatch(batchSize);
        this.cookAccumulator -= batchSize;
        this.state.cookedPortions += batchSize;
      }
    }

    // 2. Portioning into clean SUS304 ompreng trays
    if (this.state.cookedPortions > 0 && this.state.omprengClean > 0) {
      this.portionAccumulator += rates.portionPerHr * gameHrDelta;
      const toPack = Math.min(Math.floor(this.portionAccumulator), this.state.cookedPortions, this.state.omprengClean);
      if (toPack > 0) {
        this.portionAccumulator -= toPack;
        this.state.cookedPortions -= toPack;
        this.state.omprengClean -= toPack;
        this.state.portionedReady += toPack;
      }
    }

    // 3. Washing returned dirty ompreng
    if (this.state.omprengDirty > 0) {
      this.washAccumulator += rates.washPerHr * gameHrDelta;
      const toWash = Math.min(Math.floor(this.washAccumulator), this.state.omprengDirty);
      if (toWash > 0) {
        this.washAccumulator -= toWash;
        this.state.omprengDirty -= toWash;
        this.state.omprengClean += toWash;
      }
    }

    // 4. Auto Dispatch when enough ompreng are ready & after 06:30 (minute 390)
    if (this.dispatchCooldownSec > 0) this.dispatchCooldownSec -= scaledSec;
    if (
      this.state.autoDispatch &&
      this.dispatchCooldownSec <= 0 &&
      this.state.minuteOfDay >= 390 &&
      this.state.portionedReady >= Math.min(100, Math.max(40, Math.floor(this.state.targetPortions * 0.25)))
    ) {
      this.dispatchVehicle(false);
    }

    // 5. Gradual staff energy & hygiene drift
    const hasFreezer = this.state.equipment.some((e) => e.type === 'equip_kulkas_freezer' && !e.broken);
    const hygieneDrift = (hasFreezer ? 0.05 : -0.18) - (this.state.powerOutage ? 0.45 : 0);
    this.state.safetyScore = Math.max(25, Math.min(100, this.state.safetyScore + hygieneDrift * gameHrDelta));

    for (const s of this.state.staff) {
      if (s.shift === 'istirahat' || s.sick) {
        s.energy = Math.min(100, s.energy + 8 * gameHrDelta);
      } else {
        s.energy = Math.max(15, s.energy - (s.shift === 'penuh' ? 3.2 : 1.8) * gameHrDelta);
      }
    }

    // 6. Trigger 1 organic dynamic event between 08:30 (510) and 13:30 (810) starting Day 2 (or late Day 1 after tutorial step 5)
    if (
      !this.eventTriggeredToday &&
      this.state.minuteOfDay >= 540 &&
      (this.state.day >= 2 || this.state.tutorialStep >= 6)
    ) {
      this.eventTriggeredToday = true;
      const ev = DYNAMIC_EVENTS[Math.floor(Math.random() * DYNAMIC_EVENTS.length)];
      this.triggerDynamicEvent(ev);
    }

    // 7. End of Day at 19:00 (minute 1140)
    if (this.state.minuteOfDay >= 1140) {
      this.finishDay();
    }
  }

  private canConsumeForBatch(portions: number): boolean {
    const menu = this.getSelectedMenu();
    const factor = portions / 100;
    for (const [id, qty] of Object.entries(menu.recipePer100)) {
      if ((this.state.stock[id as IngredientId] || 0) < (qty || 0) * factor) {
        return false;
      }
    }
    return true;
  }

  private consumeForBatch(portions: number) {
    const menu = this.getSelectedMenu();
    const factor = portions / 100;
    for (const [id, qty] of Object.entries(menu.recipePer100)) {
      const k = id as IngredientId;
      this.state.stock[k] = Math.max(0, +(this.state.stock[k] - (qty || 0) * factor).toFixed(2));
    }
  }

  // ---- PLAYER ACTIONS ----

  setSpeed(speed: 0 | 1 | 2 | 3) {
    this.state.speed = speed;
    if (this.state.tutorialStep === 3 && speed > 0) {
      this.advanceTutorial(4);
    }
    this.emit({ type: 'state_changed' });
  }

  selectMenu(menuId: string) {
    if (!MENUS.some((m) => m.id === menuId)) return;
    this.state.selectedMenuId = menuId;
    if (this.state.tutorialStep === 0) this.advanceTutorial(1);
    this.emit({ type: 'toast', text: `Menu aktif: ${this.getSelectedMenu().name}`, tone: 'good' });
    this.emit({ type: 'autosave_needed' });
    this.emit({ type: 'state_changed' });
  }

  buyIngredient(id: IngredientId, qty: number): boolean {
    const price = this.getIngredientPrice(id) * qty;
    if (this.state.money < price) {
      this.emit({ type: 'toast', text: 'Dana operasional tidak cukup!', tone: 'bad' });
      return false;
    }
    if (this.getTotalStockUnits() + qty > this.getStorageCapacity()) {
      this.emit({ type: 'toast', text: 'Gudang penuh! Tambah Rak atau Freezer di menu Dapur.', tone: 'warn' });
      return false;
    }
    this.state.money -= price;
    this.state.dayExpenses += price;
    this.state.stock[id] = +(this.state.stock[id] + qty).toFixed(2);

    const def = INGREDIENTS.find((i) => i.id === id)!;
    this.emit({ type: 'supplier_arrive', ingredient: id, qty });
    this.emit({ type: 'toast', text: `Membeli ${qty} ${def.unit} ${def.name}. Truk pemasok tiba!`, tone: 'good' });
    if (this.state.tutorialStep === 1) this.advanceTutorial(2);
    this.emit({ type: 'autosave_needed' });
    this.emit({ type: 'state_changed' });
    return true;
  }

  buyRecipeBundle(): boolean {
    const menu = this.getSelectedMenu();
    const batchesNeeded = Math.max(1, Math.ceil(this.state.targetPortions / 100));
    let totalCost = 0;
    let totalUnits = 0;
    const toBuy: Array<{ id: IngredientId; qty: number }> = [];

    for (const [id, per100] of Object.entries(menu.recipePer100)) {
      const k = id as IngredientId;
      const need = Math.ceil((per100 || 0) * batchesNeeded);
      const deficit = Math.max(0, Math.ceil(need - this.state.stock[k]));
      if (deficit > 0) {
        totalCost += this.getIngredientPrice(k) * deficit;
        totalUnits += deficit;
        toBuy.push({ id: k, qty: deficit });
      }
    }

    if (toBuy.length === 0) {
      this.emit({ type: 'toast', text: 'Stok bahan untuk target hari ini sudah mencukupi!', tone: 'info' });
      if (this.state.tutorialStep === 1) this.advanceTutorial(2);
      return true;
    }
    if (this.state.money < totalCost) {
      this.emit({ type: 'toast', text: 'Dana tidak cukup untuk paket penuh. Beli satuan di bawah.', tone: 'bad' });
      return false;
    }
    if (this.getTotalStockUnits() + totalUnits > this.getStorageCapacity()) {
      this.emit({ type: 'toast', text: 'Kapasitas gudang tidak cukup untuk seluruh paket.', tone: 'warn' });
      return false;
    }

    this.state.money -= totalCost;
    this.state.dayExpenses += totalCost;
    for (const item of toBuy) {
      this.state.stock[item.id] = +(this.state.stock[item.id] + item.qty).toFixed(2);
    }
    this.emit({ type: 'supplier_arrive', ingredient: toBuy[0].id, qty: totalUnits });
    this.emit({ type: 'toast', text: `Paket bahan target ${this.state.targetPortions} porsi berhasil dibeli!`, tone: 'good' });
    if (this.state.tutorialStep === 1) this.advanceTutorial(2);
    this.emit({ type: 'autosave_needed' });
    this.emit({ type: 'state_changed' });
    return true;
  }

  hireStaff(role: CharacterId): boolean {
    const def = STAFF_ROLES.find((r) => r.role === role);
    if (!def || !def.hireable) return false;
    if (this.state.money < def.hireCost) {
      this.emit({ type: 'toast', text: 'Dana rekrutmen tidak mencukupi!', tone: 'bad' });
      return false;
    }
    this.state.money -= def.hireCost;
    this.state.dayExpenses += def.hireCost;
    const name = STAFF_NAMES[this.state.staff.length % STAFF_NAMES.length];
    const member: StaffMember = {
      uid: nextUid('st'),
      role,
      name,
      shift: 'penuh',
      energy: 100,
      sick: false,
      room: def.room,
    };
    this.state.staff.push(member);
    this.emit({ type: 'staff_hired', staff: member });
    this.emit({ type: 'toast', text: `${name} (${def.name}) bergabung di SPPG!`, tone: 'good' });
    if (this.state.tutorialStep === 2) this.advanceTutorial(3);
    this.emit({ type: 'autosave_needed' });
    this.emit({ type: 'state_changed' });
    return true;
  }

  cycleStaffShift(uid: string) {
    const s = this.state.staff.find((m) => m.uid === uid);
    if (!s) return;
    const order: ShiftMode[] = ['pagi', 'penuh', 'istirahat'];
    s.shift = order[(order.indexOf(s.shift) + 1) % order.length];
    if (this.state.tutorialStep === 2) this.advanceTutorial(3);
    this.emit({ type: 'toast', text: `Shift ${s.name} diubah ke: ${s.shift.toUpperCase()}`, tone: 'info' });
    this.emit({ type: 'state_changed' });
  }

  buyEquipment(type: EquipmentTypeId): boolean {
    const def = EQUIPMENT_CATALOG.find((e) => e.id === type);
    if (!def) return false;
    if (this.state.money < def.price) {
      this.emit({ type: 'toast', text: 'Dana operasional tidak cukup untuk membeli peralatan ini!', tone: 'bad' });
      return false;
    }
    this.state.money -= def.price;
    this.state.dayExpenses += def.price;

    // Pick a clean non-overlapping visual spot inside the matching illustrated SPPG room!
    const roomSlots: Record<PlacedEquipment['room'], Array<[number, number]>> = {
      dapur: [[840, 418], [905, 400], [805, 448], [875, 442], [935, 430]],
      gudang: [[1052, 414], [1114, 448], [1075, 472], [1022, 446], [1142, 468]],
      pemorsian: [[722, 542], [788, 572], [685, 562], [752, 588], [712, 520]],
      pencucian: [[904, 584], [952, 604], [878, 608], [928, 566]],
    };
    const candidates = roomSlots[def.room];
    const countInRoom = this.state.equipment.filter((e) => e.room === def.room).length;
    const [bx, by] = candidates[countInRoom % candidates.length];
    const jitter = Math.floor(countInRoom / candidates.length) * 18;

    const eq: PlacedEquipment = {
      uid: nextUid('eq'),
      type,
      room: def.room,
      x: bx + jitter,
      y: by + jitter * 0.5,
    };
    this.state.equipment.push(eq);
    if (def.hygieneBonus) {
      this.state.safetyScore = Math.min(100, this.state.safetyScore + def.hygieneBonus);
    }
    this.emit({ type: 'equipment_added', equip: eq });
    this.emit({ type: 'toast', text: `${def.name} terpasang di dapur SPPG!`, tone: 'good' });
    this.emit({ type: 'autosave_needed' });
    this.emit({ type: 'state_changed' });
    return true;
  }

  moveEquipment(uid: string, x: number, y: number) {
    const eq = this.state.equipment.find((e) => e.uid === uid);
    if (!eq) return;
    eq.x = Math.round(x);
    eq.y = Math.round(y);
    this.emit({ type: 'autosave_needed' });
    this.emit({ type: 'state_changed' });
  }

  repairEquipment(uid: string) {
    const eq = this.state.equipment.find((e) => e.uid === uid);
    if (!eq || !eq.broken) return;
    const cost = 350000;
    if (this.state.money < cost) {
      this.emit({ type: 'toast', text: 'Butuh Rp 350.000 untuk perbaikan cepat.', tone: 'bad' });
      return;
    }
    this.state.money -= cost;
    this.state.dayExpenses += cost;
    eq.broken = false;
    this.emit({ type: 'toast', text: 'Peralatan berhasil diperbaiki dan beroperasi normal!', tone: 'good' });
    this.emit({ type: 'state_changed' });
  }

  buyOmprengPack(): boolean {
    const cost = 1200000;
    if (this.state.money < cost) {
      this.emit({ type: 'toast', text: 'Dana kurang (butuh Rp 1.200.000 untuk 100 ompreng SUS304).', tone: 'bad' });
      return false;
    }
    this.state.money -= cost;
    this.state.dayExpenses += cost;
    this.state.omprengTotal += 100;
    this.state.omprengClean += 100;
    this.emit({ type: 'toast', text: '+100 Ompreng Stainless SUS304 ditambahkan!', tone: 'good' });
    this.emit({ type: 'autosave_needed' });
    this.emit({ type: 'state_changed' });
    return true;
  }

  buyVehicle(): boolean {
    const tierDef = this.getCurrentTierDef();
    if (this.state.vehiclesOwned >= tierDef.maxVehicles) {
      this.emit({ type: 'toast', text: `Batas armada level ini ${tierDef.maxVehicles} mobil. Tingkatkan level SPPG!`, tone: 'warn' });
      return false;
    }
    const cost = 18000000;
    if (this.state.money < cost) {
      this.emit({ type: 'toast', text: 'Dana kurang (butuh Rp 18.000.000 untuk 1 Mobil Distribusi MBG).', tone: 'bad' });
      return false;
    }
    this.state.money -= cost;
    this.state.dayExpenses += cost;
    this.state.vehiclesOwned += 1;
    this.emit({ type: 'toast', text: `Mobil Distribusi MBG #${this.state.vehiclesOwned} siap beroperasi!`, tone: 'good' });
    this.emit({ type: 'autosave_needed' });
    this.emit({ type: 'state_changed' });
    return true;
  }

  performFoodSafetyCheck(): boolean {
    if (this.state.sampleCheckedToday) {
      this.emit({ type: 'toast', text: 'Uji organoleptik hari ini sudah tuntas & lulus SOP!', tone: 'info' });
      if (this.state.tutorialStep === 4) this.advanceTutorial(5);
      return true;
    }
    this.state.sampleCheckedToday = true;
    this.state.safetyScore = Math.min(100, this.state.safetyScore + 6);
    this.state.reputation = Math.min(100, this.state.reputation + 2);
    this.checkAchievements();
    this.emit({ type: 'toast', text: 'Ahli Gizi menyelesaikan uji sampel! Keamanan Pangan +6.', tone: 'good' });
    if (this.state.tutorialStep === 4) this.advanceTutorial(5);
    this.emit({ type: 'state_changed' });
    return true;
  }

  sanitizeKitchen(): boolean {
    const cost = 250000;
    if (this.state.money < cost) {
      this.emit({ type: 'toast', text: 'Dana tidak cukup untuk sterilisasi ekstra (Rp 250.000).', tone: 'bad' });
      return false;
    }
    this.state.money -= cost;
    this.state.dayExpenses += cost;
    this.state.safetyScore = Math.min(100, this.state.safetyScore + 10);
    this.checkAchievements();
    this.emit({ type: 'toast', text: 'Sterilisasi menyeluruh selesai! Keamanan Pangan +10.', tone: 'good' });
    this.emit({ type: 'state_changed' });
    return true;
  }

  dispatchVehicle(manual = true): boolean {
    const activeDrivers = this.state.staff.filter((s) => s.role === 'sopir' && !s.sick && s.shift !== 'istirahat').length;
    if (activeDrivers === 0) {
      if (manual) this.emit({ type: 'toast', text: 'Tidak ada Sopir aktif! Atur shift atau rekrut Sopir.', tone: 'warn' });
      return false;
    }
    if (this.state.portionedReady < 10) {
      if (manual) this.emit({ type: 'toast', text: 'Belum cukup ompreng siap kirim (min. 10 porsi).', tone: 'warn' });
      return false;
    }

    const perVanCap = 250 + (this.state.tier - 1) * 120;
    const maxCap = perVanCap * this.state.vehiclesOwned;
    const sendQty = Math.min(this.state.portionedReady, maxCap);
    this.state.portionedReady -= sendQty;
    this.state.inTransitPortions += sendQty;
    this.dispatchCooldownSec = 24;

    this.emit({ type: 'van_dispatch', portions: sendQty, vanIndex: 0 });
    this.emit({ type: 'toast', text: `Mobil MBG berangkat mengantar ${sendQty} ompreng ke sekolah!`, tone: 'good' });
    if (this.state.tutorialStep === 5) this.advanceTutorial(6);
    this.emit({ type: 'state_changed' });
    return true;
  }

  /** Called by VehicleSystem when MBG Van reaches SDN Nusantara */
  completeDelivery(portions: number) {
    const actual = Math.min(portions, this.state.inTransitPortions);
    if (actual <= 0) return;
    this.state.inTransitPortions -= actual;
    this.state.deliveredToday += actual;
    this.state.totalDeliveredAllTime += actual;

    const menu = this.getSelectedMenu();
    const safetyBonus = this.state.safetyScore >= 90 ? 1.08 : this.state.safetyScore < 70 ? 0.85 : 1.0;
    const earned = Math.round(actual * menu.grantPerPortion * safetyBonus);
    this.state.money += earned;
    this.state.dayRevenue += earned;

    this.emit({ type: 'toast', text: `${actual} porsi diterima sekolah! Dana operasional +Rp ${earned.toLocaleString('id-ID')}`, tone: 'good' });
    this.emit({ type: 'state_changed' });
  }

  /** Called when MBG Van returns to SPPG with empty dirty ompreng */
  returnDirtyOmpreng(portions: number) {
    this.state.omprengDirty += portions;
    this.emit({ type: 'state_changed' });
  }

  upgradeTier(): boolean {
    const next = PROGRESSION_TIERS.find((t) => t.tier === this.state.tier + 1);
    if (!next) {
      this.emit({ type: 'toast', text: 'SPPG sudah mencapai tingkat tertinggi (Jaringan Multi-SPPG)!', tone: 'info' });
      return false;
    }
    if (this.state.money < next.upgradeCost) {
      this.emit({ type: 'toast', text: `Dana belum cukup (butuh Rp ${next.upgradeCost.toLocaleString('id-ID')}).`, tone: 'bad' });
      return false;
    }
    this.state.money -= next.upgradeCost;
    this.state.dayExpenses += next.upgradeCost;
    this.state.tier = next.tier;
    this.state.targetPortions = next.targetPortions;
    this.state.omprengTotal += next.omprengBonus;
    this.state.omprengClean += next.omprengBonus;
    this.checkAchievements();
    this.emit({ type: 'tier_upgraded', tier: next.tier });
    this.emit({ type: 'toast', text: `Selamat! Naik ke ${next.title} (${next.targetPortions} porsi/hari)!`, tone: 'good' });
    this.emit({ type: 'autosave_needed' });
    this.emit({ type: 'state_changed' });
    return true;
  }

  activateBranch(branchId: string): boolean {
    if (this.state.tier < 6) {
      this.emit({ type: 'toast', text: 'Buka Tier 6 (Jaringan Multi-SPPG) terlebih dahulu!', tone: 'warn' });
      return false;
    }
    const b = this.state.branches.find((br) => br.id === branchId);
    if (!b || b.active) return false;
    const cost = 45000000;
    if (this.state.money < cost) {
      this.emit({ type: 'toast', text: 'Dana tidak cukup (Rp 45.000.000 untuk mengaktifkan cabang).', tone: 'bad' });
      return false;
    }
    this.state.money -= cost;
    this.state.dayExpenses += cost;
    b.active = true;
    this.emit({ type: 'toast', text: `${b.name} kini beroperasi otomatis setiap hari!`, tone: 'good' });
    this.emit({ type: 'autosave_needed' });
    this.emit({ type: 'state_changed' });
    return true;
  }

  private triggerDynamicEvent(ev: DynamicEventDef) {
    this.activeEvent = ev;
    if (ev.priceSpike) {
      this.state.marketMultipliers[ev.priceSpike.ingredient] = ev.priceSpike.multiplier;
    }
    if (ev.breakStove) {
      const stove = this.state.equipment.find((e) => e.type === 'equip_kompor_industri');
      if (stove) stove.broken = true;
    }
    if (ev.powerOutage) this.state.powerOutage = true;
    if (ev.weatherEffect === 'rain') this.state.weather = 'hujan';
    this.emit({ type: 'dynamic_event', event: ev });
  }

  resolveDynamicEvent(choice: EventChoice) {
    if (!this.activeEvent) return;
    if (choice.cost && this.state.money >= choice.cost) {
      this.state.money -= choice.cost;
      this.state.dayExpenses += choice.cost;
    }
    if (choice.safetyDelta) {
      this.state.safetyScore = Math.max(20, Math.min(100, this.state.safetyScore + choice.safetyDelta));
    }
    if (choice.reputationDelta) {
      this.state.reputation = Math.max(10, Math.min(100, this.state.reputation + choice.reputationDelta));
    }
    if (choice.stockBonus) {
      this.state.stock[choice.stockBonus.id] += choice.stockBonus.qty;
      this.emit({ type: 'supplier_arrive', ingredient: choice.stockBonus.id, qty: choice.stockBonus.qty });
    }
    if (choice.fixEquipment) {
      for (const e of this.state.equipment) e.broken = false;
    }
    if (choice.extraPortions) {
      this.state.targetPortions += choice.extraPortions;
    }
    if (choice.omprengDelta) {
      this.state.omprengTotal = Math.max(100, this.state.omprengTotal + choice.omprengDelta);
      this.state.omprengClean = Math.max(0, this.state.omprengClean + choice.omprengDelta);
    }
    if (choice.triggerRain) this.state.weather = 'hujan';
    this.state.powerOutage = false;
    this.activeEvent = null;
    this.emit({ type: 'toast', text: choice.message, tone: 'info' });
    this.emit({ type: 'autosave_needed' });
    this.emit({ type: 'state_changed' });
  }

  private finishDay() {
    // Settle any in-transit portions cleanly at end of day
    if (this.state.inTransitPortions > 0) {
      const rem = this.state.inTransitPortions;
      this.completeDelivery(rem);
      this.returnDirtyOmpreng(rem);
    }

    // Active Multi-SPPG branches generate passive net income
    for (const br of this.state.branches) {
      if (br.active) {
        this.state.money += br.dailyNetIncome;
        this.state.dayRevenue += br.dailyNetIncome;
        this.state.deliveredToday += br.dailyCapacity;
      }
    }

    // Daily Staff Wages
    let wages = 0;
    for (const s of this.state.staff) {
      const def = STAFF_ROLES.find((r) => r.role === s.role);
      if (def) wages += def.dailyWage;
    }
    this.state.money -= wages;
    this.state.dayExpenses += wages;

    const ratio = this.state.deliveredToday / Math.max(1, this.state.targetPortions);
    const safety = Math.round(this.state.safetyScore);
    const menu = this.getSelectedMenu();
    let grade: DaySummary['grade'] = 'C';
    if (ratio >= 0.9 && safety >= 90) grade = 'A+';
    else if (ratio >= 0.75 && safety >= 80) grade = 'A';
    else if (ratio >= 0.5 && safety >= 70) grade = 'B';

    if (grade === 'A+') this.state.reputation = Math.min(100, this.state.reputation + 5);
    else if (grade === 'A') this.state.reputation = Math.min(100, this.state.reputation + 2);
    else if (grade === 'C') this.state.reputation = Math.max(20, this.state.reputation - 4);

    const summary: DaySummary = {
      day: this.state.day,
      delivered: this.state.deliveredToday,
      target: this.state.targetPortions,
      revenue: this.state.dayRevenue,
      expenses: this.state.dayExpenses,
      wages,
      netProfit: this.state.dayRevenue - this.state.dayExpenses,
      safetyScore: safety,
      nutritionScore: menu.nutritionScore,
      reputation: Math.round(this.state.reputation),
      grade,
    };

    this.state.financeHistory.push({
      day: this.state.day,
      income: this.state.dayRevenue,
      expense: this.state.dayExpenses,
      delivered: this.state.deliveredToday,
    });
    if (this.state.financeHistory.length > 14) this.state.financeHistory.shift();

    if (this.state.tutorialStep === 6) this.advanceTutorial(7);
    this.checkAchievements();
    this.lastDaySummary = summary;
    this.emit({ type: 'day_complete', summary });
    this.emit({ type: 'autosave_needed' });
  }

  startNextDay() {
    this.lastDaySummary = null;
    this.state.day += 1;
    this.state.minuteOfDay = 240; // 04:00 WIB
    this.state.cookedPortions = 0;
    this.state.portionedReady = 0;
    this.state.inTransitPortions = 0;
    this.state.deliveredToday = 0;
    this.state.omprengClean = this.state.omprengTotal;
    this.state.omprengDirty = 0;
    this.state.dayRevenue = 0;
    this.state.dayExpenses = 0;
    this.state.sampleCheckedToday = false;
    this.state.weather = Math.random() < 0.22 ? 'hujan' : 'cerah';
    this.state.powerOutage = false;
    this.state.targetPortions = this.getCurrentTierDef().targetPortions;
    this.eventTriggeredToday = false;

    // Reset daily staff rest & fluctuate market prices naturally (-15% to +22%)
    for (const s of this.state.staff) {
      s.energy = Math.min(100, s.energy + 45);
      s.sick = false;
    }
    for (const ing of INGREDIENTS) {
      this.state.marketMultipliers[ing.id] = +(0.86 + Math.random() * 0.34).toFixed(2);
    }
    this.emit({ type: 'autosave_needed' });
    this.emit({ type: 'state_changed' });
  }

  advanceTutorial(nextStep: number) {
    if (nextStep > this.state.tutorialStep) {
      this.state.tutorialStep = nextStep;
      this.emit({ type: 'state_changed' });
    }
  }

  skipTutorial() {
    this.state.tutorialStep = 7;
    this.emit({ type: 'state_changed' });
  }

  private checkAchievements() {
    const unlock = (id: string) => {
      if (!this.state.unlockedAchievements.includes(id)) {
        this.state.unlockedAchievements.push(id);
        const def = ACHIEVEMENTS.find((a) => a.id === id);
        if (def) this.emit({ type: 'toast', text: `Pencapaian Terbuka: ${def.title}!`, tone: 'good' });
      }
    };
    if (this.state.totalDeliveredAllTime >= 50) unlock('first_day');
    if (this.state.safetyScore >= 95) unlock('zero_incident');
    if (this.state.tier >= 2) unlock('tier_750');
    if (this.state.tier >= 3) unlock('tier_1500');
    if (this.state.tier >= 5) unlock('tier_3000');
    if (this.state.tier >= 6) unlock('multi_sppg');
  }
}
