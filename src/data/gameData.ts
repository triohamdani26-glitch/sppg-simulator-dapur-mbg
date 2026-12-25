import type { CharacterId } from '../config/assets';

export type IngredientId = 'beras' | 'ayam' | 'telur' | 'sayur' | 'tahu_tempe' | 'buah' | 'susu' | 'bumbu';

export interface IngredientDef {
  id: IngredientId;
  name: string;
  unit: string;
  basePrice: number; // IDR per unit (1 unit serves ~25 portions)
  icon: string;
  perishable: boolean;
  source: 'pasar' | 'petani';
}

export const INGREDIENTS: IngredientDef[] = [
  { id: 'beras', name: 'Beras Medium', unit: 'karung 5kg', basePrice: 68000, icon: 'food_beras', perishable: false, source: 'petani' },
  { id: 'ayam', name: 'Daging Ayam Segar', unit: 'paket 3kg', basePrice: 108000, icon: 'food_ayam', perishable: true, source: 'pasar' },
  { id: 'telur', name: 'Telur Ayam Negeri', unit: 'tray 30 btr', basePrice: 56000, icon: 'food_telur', perishable: true, source: 'petani' },
  { id: 'sayur', name: 'Sayuran Segar', unit: 'keranjang', basePrice: 42000, icon: 'food_sayur', perishable: true, source: 'petani' },
  { id: 'tahu_tempe', name: 'Tahu & Tempe', unit: 'paket besar', basePrice: 36000, icon: 'food_tahu_tempe', perishable: true, source: 'pasar' },
  { id: 'buah', name: 'Buah Lokal (Pisang/Jeruk)', unit: 'peti', basePrice: 48000, icon: 'food_buah', perishable: true, source: 'petani' },
  { id: 'susu', name: 'Susu UHT Kotak', unit: 'dus 25 pcs', basePrice: 92000, icon: 'food_susu', perishable: false, source: 'pasar' },
  { id: 'bumbu', name: 'Bumbu & Minyak Goreng', unit: 'paket dapur', basePrice: 52000, icon: 'food_bumbu', perishable: false, source: 'pasar' },
];

export interface MenuDef {
  id: string;
  name: string;
  description: string;
  nutritionScore: number; // 70 - 100
  cookEffort: number; // multiplier (0.85 fast - 1.25 elaborate)
  grantPerPortion: number; // IDR operational reimbursement per delivered portion
  recipePer100: Partial<Record<IngredientId, number>>; // units consumed per 100 portions
}

export const MENUS: MenuDef[] = [
  {
    id: 'menu_ayam_kangkung',
    name: 'Nasi Ayam Goreng & Tumis Kangkung',
    description: 'Nasi pulen, ayam goreng kunyit, tumis sayur hijau, pisang segar.',
    nutritionScore: 90,
    cookEffort: 1.0,
    grantPerPortion: 14500,
    recipePer100: { beras: 3, ayam: 3, sayur: 2, buah: 2, bumbu: 1 },
  },
  {
    id: 'menu_telur_capcay',
    name: 'Nasi Telur Semur & Capcay',
    description: 'Ekonomis dan disukai siswa: telur semur, capcay wortel-sawi, tahu.',
    nutritionScore: 84,
    cookEffort: 0.88,
    grantPerPortion: 13200,
    recipePer100: { beras: 3, telur: 3, sayur: 2, tahu_tempe: 2, bumbu: 1 },
  },
  {
    id: 'menu_gizi_susu',
    name: 'Paket Gizi Prima + Susu UHT',
    description: 'Menu lengkap protein ganda, sayur segar, buah lokal, dan susu kotak.',
    nutritionScore: 98,
    cookEffort: 1.12,
    grantPerPortion: 16800,
    recipePer100: { beras: 3, ayam: 2, telur: 2, sayur: 2, buah: 2, susu: 4, bumbu: 1 },
  },
  {
    id: 'menu_tempe_hemat',
    name: 'Nasi Orek Tempe, Telur & Sayur Asem',
    description: 'Ramah anggaran saat harga daging naik, tetap seimbang nabati-hewani.',
    nutritionScore: 80,
    cookEffort: 0.82,
    grantPerPortion: 12200,
    recipePer100: { beras: 3, telur: 2, tahu_tempe: 3, sayur: 2, buah: 1, bumbu: 1 },
  },
  {
    id: 'menu_ayam_susu',
    name: 'Nasi Ayam Teriyaki Nusantara + Susu',
    description: 'Favorit siswa SMP: ayam bumbu manis gurih, buncis wortel, dan susu.',
    nutritionScore: 95,
    cookEffort: 1.08,
    grantPerPortion: 16000,
    recipePer100: { beras: 3, ayam: 3, sayur: 2, susu: 4, bumbu: 1 },
  },
];

export type EquipmentTypeId =
  | 'equip_kompor_industri'
  | 'equip_penanak_nasi'
  | 'equip_meja_stainless'
  | 'equip_kulkas_freezer'
  | 'equip_troli'
  | 'equip_rak_gudang'
  | 'equip_bak_cuci';

export interface EquipmentDef {
  id: EquipmentTypeId;
  name: string;
  room: 'dapur' | 'gudang' | 'pemorsian' | 'pencucian';
  price: number;
  icon: string;
  effectText: string;
  cookBonus?: number;
  portionBonus?: number;
  washBonus?: number;
  storageBonus?: number;
  hygieneBonus?: number;
  unlockTier: number;
}

export const EQUIPMENT_CATALOG: EquipmentDef[] = [
  {
    id: 'equip_kompor_industri',
    name: 'Kompor Industri 2 Tungku',
    room: 'dapur',
    price: 3200000,
    icon: 'icon_kompor',
    effectText: '+180 porsi/jam kapasitas masak lauk & sayur',
    cookBonus: 180,
    unlockTier: 1,
  },
  {
    id: 'equip_penanak_nasi',
    name: 'Rice Steamer Industri',
    room: 'dapur',
    price: 4100000,
    icon: 'icon_penanak',
    effectText: '+240 porsi/jam nasi uap merata',
    cookBonus: 240,
    unlockTier: 1,
  },
  {
    id: 'equip_meja_stainless',
    name: 'Meja Pemorsian Stainless',
    room: 'pemorsian',
    price: 2200000,
    icon: 'icon_meja',
    effectText: '+200 ompreng/jam kecepatan pemorsian',
    portionBonus: 200,
    hygieneBonus: 3,
    unlockTier: 1,
  },
  {
    id: 'equip_kulkas_freezer',
    name: 'Chiller & Freezer Industri',
    room: 'gudang',
    price: 4800000,
    icon: 'icon_kulkas',
    effectText: '+80 kapasitas bahan segar & +6 keamanan pangan',
    storageBonus: 80,
    hygieneBonus: 6,
    unlockTier: 1,
  },
  {
    id: 'equip_rak_gudang',
    name: 'Rak Palet Gudang Stainless',
    room: 'gudang',
    price: 1800000,
    icon: 'icon_rak',
    effectText: '+100 kapasitas stok beras & bumbu',
    storageBonus: 100,
    unlockTier: 1,
  },
  {
    id: 'equip_troli',
    name: 'Troli Ompreng 3 Tingkat',
    room: 'pemorsian',
    price: 1500000,
    icon: 'icon_troli',
    effectText: '+140 ompreng/jam muat cepat ke kendaraan',
    portionBonus: 140,
    unlockTier: 1,
  },
  {
    id: 'equip_bak_cuci',
    name: 'Stasiun Cuci & Pengering',
    room: 'pencucian',
    price: 2900000,
    icon: 'icon_ompreng',
    effectText: '+240 ompreng/jam cuci steril & +5 higienis',
    washBonus: 240,
    hygieneBonus: 5,
    unlockTier: 1,
  },
];

export interface StaffRoleDef {
  role: CharacterId;
  name: string;
  room: 'dapur' | 'gudang' | 'pemorsian' | 'pencucian' | 'kantor' | 'kurir';
  hireCost: number;
  dailyWage: number;
  description: string;
  hireable: boolean;
}

export const STAFF_ROLES: StaffRoleDef[] = [
  { role: 'kepala_sppg', name: 'Kepala SPPG', room: 'kantor', hireCost: 0, dailyWage: 220000, description: 'Memimpin SPPG, koordinasi inspeksi & efisiensi +10%', hireable: false },
  { role: 'ahli_gizi', name: 'Ahli Gizi', room: 'pemorsian', hireCost: 0, dailyWage: 200000, description: 'Verifikasi gizi & keamanan pangan harian', hireable: false },
  { role: 'akuntan', name: 'Akuntan', room: 'kantor', hireCost: 900000, dailyWage: 175000, description: 'Diskon belanja pasar 6% & laporan kas akurat', hireable: true },
  { role: 'juru_masak', name: 'Juru Masak', room: 'dapur', hireCost: 650000, dailyWage: 145000, description: 'Memasak nasi & lauk pada kompor/rice steamer', hireable: true },
  { role: 'petugas_pemorsian', name: 'Petugas Pemorsian', room: 'pemorsian', hireCost: 550000, dailyWage: 125000, description: 'Menakar makanan ke ompreng 5-sekat higienis', hireable: true },
  { role: 'petugas_pencucian', name: 'Petugas Pencucian', room: 'pencucian', hireCost: 500000, dailyWage: 120000, description: 'Mencuci & mensterilkan ompreng kembali', hireable: true },
  { role: 'sopir', name: 'Sopir MBG', room: 'kurir', hireCost: 750000, dailyWage: 150000, description: 'Mengemudikan mobil distribusi ke sekolah', hireable: true },
  { role: 'kurir', name: 'Kurir Logistik', room: 'kurir', hireCost: 520000, dailyWage: 120000, description: 'Mempercepat bongkar-muat troli ompreng', hireable: true },
];

export interface TierDef {
  tier: number;
  title: string;
  targetPortions: number; // Parameter gameplay fiktif (bukan standar resmi BGN)
  upgradeCost: number;
  schoolsServed: number;
  maxVehicles: number;
  omprengBonus: number;
  visualNote: string;
}

export const PROGRESSION_TIERS: TierDef[] = [
  { tier: 1, title: 'Dapur SPPG Awal', targetPortions: 300, upgradeCost: 0, schoolsServed: 1, maxVehicles: 1, omprengBonus: 360, visualNote: 'Dapur awal kompak 5 ruangan inti' },
  { tier: 2, title: 'Dapur SPPG Berkembang', targetPortions: 750, upgradeCost: 14000000, schoolsServed: 2, maxVehicles: 2, omprengBonus: 450, visualNote: 'Perluasan sayap Gudang Pangan baru' },
  { tier: 3, title: 'Dapur SPPG Madya', targetPortions: 1500, upgradeCost: 32000000, schoolsServed: 3, maxVehicles: 3, omprengBonus: 800, visualNote: 'Ekspansi Dapur Utama industri kedua' },
  { tier: 4, title: 'Dapur SPPG Utama', targetPortions: 2500, upgradeCost: 65000000, schoolsServed: 4, maxVehicles: 4, omprengBonus: 1100, visualNote: 'Penambahan Ruang Pemorsian steril modern' },
  { tier: 5, title: 'Dapur SPPG Paripurna', targetPortions: 3000, upgradeCost: 110000000, schoolsServed: 5, maxVehicles: 5, omprengBonus: 800, visualNote: 'Kompleks SPPG penuh & Ruang Pencucian besar' },
  { tier: 6, title: 'Jaringan Multi-SPPG', targetPortions: 4500, upgradeCost: 185000000, schoolsServed: 8, maxVehicles: 6, omprengBonus: 1500, visualNote: 'Membuka pengelolaan Cabang SPPG II & III' },
];

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  icon: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_day', title: 'Hari Pertama Sukses', desc: 'Menyelesaikan pengiriman MBG hari pertama.', icon: 'ach_bintang' },
  { id: 'zero_incident', title: 'Dapur Higienis 95+', desc: 'Mencapai skor keamanan pangan 95 atau lebih.', icon: 'ach_higienis' },
  { id: 'tier_750', title: 'Ekspansi 750 Porsi', desc: 'Meningkatkan kapasitas dapur ke 750 porsi/hari.', icon: 'ach_skala' },
  { id: 'tier_1500', title: 'Skala 1.500 Porsi', desc: 'Mengelola operasional 1.500 porsi/hari.', icon: 'ach_skala' },
  { id: 'tier_3000', title: 'Dapur Paripurna 3.000', desc: 'Mencapai kapasitas 3.000 porsi/hari.', icon: 'ach_perisai' },
  { id: 'multi_sppg', title: 'Jaringan Multi-SPPG', desc: 'Membuka pengelolaan beberapa unit SPPG sekaligus.', icon: 'ach_perisai' },
];
