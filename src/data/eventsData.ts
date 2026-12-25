import type { CharacterId } from '../config/assets';

export interface EventChoice {
  label: string;
  hint: string;
  cost?: number;
  safetyDelta?: number;
  reputationDelta?: number;
  stockBonus?: { id: 'beras' | 'sayur' | 'telur' | 'buah' | 'ayam'; qty: number };
  fixEquipment?: boolean;
  triggerRain?: boolean;
  extraPortions?: number;
  omprengDelta?: number;
  message: string;
}

export interface DynamicEventDef {
  id: string;
  title: string;
  description: string;
  speaker: CharacterId;
  speakerName: string;
  weatherEffect?: 'rain';
  priceSpike?: { ingredient: 'telur' | 'ayam'; multiplier: number };
  breakStove?: boolean;
  powerOutage?: boolean;
  freezerIssue?: boolean;
  workerSick?: boolean;
  vanBreakdown?: boolean;
  choices: EventChoice[];
}

/** All 15 dynamic operational events specified in Section 8 */
export const DYNAMIC_EVENTS: DynamicEventDef[] = [
  {
    id: 'harga_telur_naik',
    title: 'Harga Telur Naik di Pasar',
    description: 'Pasokan telur peternak berkurang hari ini sehingga harga telur melonjak 45% di pasar tradisional.',
    speaker: 'pedagang',
    speakerName: 'Pedagang Pasar',
    priceSpike: { ingredient: 'telur', multiplier: 1.45 },
    choices: [
      { label: 'Beli Langsung dari Petani Lokal', hint: 'Biaya Rp 250.000 • +4 tray telur', cost: 250000, stockBonus: { id: 'telur', qty: 4 }, message: 'Berhasil negosiasi harga langsung dengan peternak!' },
      { label: 'Sesuaikan Menu ke Tahu-Tempe/Ayam', hint: 'Gratis • Hemat anggaran', reputationDelta: 1, message: 'Menu hari ini siap dialihkan ke protein alternatif.' },
    ],
  },
  {
    id: 'pemasok_ayam_terlambat',
    title: 'Pemasok Ayam Terlambat',
    description: 'Truk pemasok ayam terjebak macet di jalan provinsi dan terlambat 1 jam menuju gudang SPPG.',
    speaker: 'pedagang',
    speakerName: 'Pemasok Pasar',
    choices: [
      { label: 'Ambil Stok Darurat dari Pasar Terdekat', hint: 'Rp 380.000 • +3 paket ayam segera', cost: 380000, stockBonus: { id: 'ayam', qty: 3 }, message: 'Kurir langsung menjemput ayam segar dari pasar lokal.' },
      { label: 'Tunggu & Percepat Shift Masak', hint: 'Gratis • Sedikit tekanan jadwal', safetyDelta: -2, message: 'Tim dapur menyiapkan bumbu sambil menunggu ayam tiba.' },
    ],
  },
  {
    id: 'kompor_rusak',
    title: 'Kompor Industri Bermasalah',
    description: 'Regulator gas pada salah satu kompor utama tersumbat sehingga api mengecil drastis.',
    speaker: 'juru_masak',
    speakerName: 'Kepala Juru Masak',
    breakStove: true,
    choices: [
      { label: 'Panggil Teknisi & Ganti Regulator', hint: 'Rp 450.000 • Segera normal & aman', cost: 450000, fixEquipment: true, safetyDelta: 3, message: 'Regulator diganti baru! Kompor kembali menyala optimal.' },
      { label: 'Bersihkan Manual oleh Tim Dapur', hint: 'Gratis • Produksi sedikit melambat', fixEquipment: true, safetyDelta: -3, message: 'Kompor dibersihkan darurat dan bisa dipakai kembali.' },
    ],
  },
  {
    id: 'listrik_padam',
    title: 'Listrik Padam Mendadak',
    description: 'Pemadaman bergilir melanda kecamatan! Penerangan dapur dan chiller terancam mati.',
    speaker: 'kepala_sppg',
    speakerName: 'Kepala SPPG',
    powerOutage: true,
    choices: [
      { label: 'Nyalakan Genset Cadangan', hint: 'Rp 300.000 BBM • Semua alat tetap aman', cost: 300000, safetyDelta: 4, message: 'Genset beroperasi lancar, suhu chiller tetap terjaga!' },
      { label: 'Mode Hemat & Jaga Pintu Freezer Tertutup', hint: 'Gratis • Keamanan pangan -5', safetyDelta: -5, message: 'Pekerja menjaga pintu chiller tertutup hingga listrik menyala.' },
    ],
  },
  {
    id: 'freezer_bermasalah',
    title: 'Suhu Freezer Naik',
    description: 'Sensor suhu menunjukkan freezer daging naik ke +8°C karena karet pintu aus.',
    speaker: 'ahli_gizi',
    speakerName: 'Ahli Gizi',
    freezerIssue: true,
    choices: [
      { label: 'Servis Cepat & Pindahkan Bahan ke Es Box', hint: 'Rp 520.000 • Bahan aman, Higienis +4', cost: 520000, safetyDelta: 4, message: 'Karet pintu diganti dan seluruh bahan protein tetap segar!' },
      { label: 'Masak Semua Bahan Segar Lebih Awal', hint: 'Gratis • Sedikit risiko suhu', safetyDelta: -4, message: 'Dapur segera mengolah bahan segar sebelum menurun kualitasnya.' },
    ],
  },
  {
    id: 'pekerja_izin_sakit',
    title: 'Pekerja Izin Sakit',
    description: 'Seorang juru masak mengalami demam ringan. Sesuai SOP keamanan pangan, pekerja sakit dilarang memegang makanan.',
    speaker: 'ahli_gizi',
    speakerName: 'Ahli Gizi',
    workerSick: true,
    choices: [
      { label: 'Berikan Istirahat Penuh + Pekerja Pengganti', hint: 'Rp 220.000 • Higienis +5, Reputasi +3', cost: 220000, safetyDelta: 5, reputationDelta: 3, message: 'Pekerja beristirahat penuh dan pekerja harian siap membantu.' },
      { label: 'Istirahatkan & Bagi Tugas ke Tim Ada', hint: 'Gratis • Higienis +2, kecepatan sedikit turun', safetyDelta: 2, message: 'Tim saling bahu-membahu menjaga standar kebersihan.' },
    ],
  },
  {
    id: 'kendaraan_mogok',
    title: 'Mobil Distribusi MBG Mogok',
    description: 'Ban mobil distribusi kempes di jalan menuju SDN Nusantara saat mengantar ompreng.',
    speaker: 'sopir',
    speakerName: 'Sopir MBG',
    vanBreakdown: true,
    choices: [
      { label: 'Kirim Layanan Derek & Mobil Cadangan', hint: 'Rp 400.000 • Pengiriman tepat waktu', cost: 400000, reputationDelta: 3, message: 'Ompreng segera dipindahkan ke armada cadangan dan tiba tepat waktu!' },
      { label: 'Tambal Ban di Bengkel Terdekat', hint: 'Rp 90.000 • Terlambat sedikit', cost: 90000, reputationDelta: -2, message: 'Ban berhasil ditambal dan mobil melanjutkan perjalanan.' },
    ],
  },
  {
    id: 'hujan_deras',
    title: 'Hujan Deras Mengguyur Wilayah',
    description: 'Hujan tropis lebat membuat jalan licin dan memperlambat perjalanan mobil distribusi.',
    speaker: 'sopir',
    speakerName: 'Sopir MBG',
    weatherEffect: 'rain',
    choices: [
      { label: 'Pasang Penutup Tahan Air & Berangkat Lebih Awal', hint: 'Rp 150.000 • Makanan tetap hangat', cost: 150000, safetyDelta: 3, reputationDelta: 2, triggerRain: true, message: 'Ompreng terlindungi rapi dan sampai di sekolah dalam keadaan hangat.' },
      { label: 'Kirim Hati-Hati Mengikuti Kecepatan Aman', hint: 'Gratis • Waktu kirim sedikit lebih lama', triggerRain: true, message: 'Sopir melaju ekstra hati-hati menembus hujan deras.' },
    ],
  },
  {
    id: 'sekolah_tambah_penerima',
    title: 'Sekolah Menambah Penerima Manfaat',
    description: 'Kepala SDN Nusantara melaporkan tambahan kelas baru sehingga butuh +50 porsi tambahan hari ini.',
    speaker: 'guru',
    speakerName: 'Ibu Guru Koordinator',
    choices: [
      { label: 'Terima Tambahan +50 Porsi', hint: 'Dana ekstra saat terkirim • Reputasi +5', extraPortions: 50, reputationDelta: 5, message: 'Target hari ini bertambah 50 porsi! Semua siswa senang.' },
      { label: 'Jadwalkan Mulai Besok', hint: 'Target hari ini tetap stabil', reputationDelta: 1, message: 'Sekolah memahami dan penyesuaian dicatat untuk besok.' },
    ],
  },
  {
    id: 'ompreng_hilang',
    title: 'Sebagian Ompreng Belum Kembali',
    description: 'Saat penghitungan di ruang pencucian, tercatat 18 ompreng stainless tertinggal di ruang kelas.',
    speaker: 'petugas_pencucian',
    speakerName: 'Petugas Pencucian',
    choices: [
      { label: 'Beli Cadangan Ompreng SUS304 Baru', hint: 'Rp 650.000 • +40 ompreng cadangan', cost: 650000, omprengDelta: 40, message: 'Stok ompreng SUS304 bertambah aman untuk rotasi harian.' },
      { label: 'Koordinasi dengan Guru untuk Penjemputan', hint: 'Gratis • Ompreng kembali besok', omprengDelta: -10, reputationDelta: 1, message: 'Guru membantu mengumpulkan ompreng yang tertinggal di kelas.' },
    ],
  },
  {
    id: 'petani_panen_murah',
    title: 'Petani Tawarkan Panen Segar Murah',
    description: 'Kelompok tani desa baru panen raya sayur kangkung, bayam, dan pisang segar dengan harga miring!',
    speaker: 'petani',
    speakerName: 'Pak Petani Lokal',
    choices: [
      { label: 'Borong Hasil Panen Lokal!', hint: 'Rp 280.000 • +5 sayur & +4 buah, Reputasi +4', cost: 280000, stockBonus: { id: 'sayur', qty: 5 }, reputationDelta: 4, safetyDelta: 2, message: 'Truk pemasok mengantar panen segar langsung ke gudang SPPG!' },
      { label: 'Beli Secukupnya (+2 Sayur)', hint: 'Rp 95.000 • Hemat ruang gudang', cost: 95000, stockBonus: { id: 'sayur', qty: 2 }, message: 'Petani lokal tetap senang dengan dukungan SPPG.' },
    ],
  },
  {
    id: 'pemeriksaan_mendadak',
    title: 'Pemeriksaan Keamanan Pangan Mendadak',
    description: 'Tim pengawas mutu datang melakukan sidak kebersihan ruang pemorsian, suhu makanan, dan catatan gizi.',
    speaker: 'kepala_sppg',
    speakerName: 'Kepala SPPG',
    choices: [
      { label: 'Tunjukkan Sampel Uji & Catatan SOP Lengkap', hint: 'Bonus Reputasi & Dana jika higienis >= 80', safetyDelta: 4, reputationDelta: 6, message: 'Tim pengawas memuji kedisiplinan SOP dapur SPPG Anda!' },
      { label: 'Lakukan Pembersihan Kilat Sebelum Sidak', hint: 'Rp 250.000 • Higienis +8', cost: 250000, safetyDelta: 8, reputationDelta: 3, message: 'Dapur tampak berkilau dan lulus sidak tanpa catatan.' },
    ],
  },
  {
    id: 'keluhan_orang_tua',
    title: 'Masukan dari Orang Tua Siswa',
    description: 'Beberapa orang tua menyarankan variasi buah dan rasa sayur agar anak-anak semakin lahap.',
    speaker: 'guru',
    speakerName: 'Koordinator Sekolah',
    choices: [
      { label: 'Tambahkan Buah Segar & Evaluasi Bumbu', hint: 'Rp 240.000 • +3 buah, Reputasi +5', cost: 240000, stockBonus: { id: 'buah', qty: 3 }, reputationDelta: 5, message: 'Orang tua mengapresiasi respons cepat dari dapur SPPG!' },
      { label: 'Kirim Penjelasan Komposisi Gizi Ahli Gizi', hint: 'Gratis • Reputasi +2', reputationDelta: 2, message: 'Lembar informasi gizi dibagikan kepada orang tua siswa.' },
    ],
  },
  {
    id: 'jurnalis_klarifikasi',
    title: 'Jurnalis Datang Meminta Klarifikasi',
    description: 'Wartawan lokal ingin meliput standar kebersihan dapur dan transparansi penggunaan bahan lokal.',
    speaker: 'kepala_sppg',
    speakerName: 'Kepala SPPG',
    choices: [
      { label: 'Undang Liputan Terbuka dengan APD Lengkap', hint: 'Reputasi +7 jika Higienis >= 80', reputationDelta: 7, safetyDelta: 2, message: 'Liputan positif tentang dapur bersih SPPG tersebar luas!' },
      { label: 'Berikan Siaran Pers & Data Menu Harian', hint: 'Aman & ringkas • Reputasi +3', reputationDelta: 3, message: 'Klarifikasi transparan diterima baik oleh media lokal.' },
    ],
  },
  {
    id: 'dugaan_keamanan_pangan',
    title: 'Dugaan Masalah Keamanan Pangan',
    description: 'Ada laporan bau kurang segar pada satu batch sayur sebelum pemorsian. Keputusan cepat sangat krusial!',
    speaker: 'ahli_gizi',
    speakerName: 'Ahli Gizi',
    choices: [
      { label: 'Tarik & Ganti Batch Baru Segera (Zero Risk)', hint: 'Rp 550.000 • Higienis +10, Reputasi +5', cost: 550000, safetyDelta: 10, reputationDelta: 5, message: 'Keputusan tepat! Seluruh porsi yang dikirim 100% aman dan segar.' },
      { label: 'Sortir Manual & Uji Ulang Organoleptik', hint: 'Gratis • Risiko Higienis -8', safetyDelta: -8, reputationDelta: -3, message: 'Penyortiran dilakukan, namun tim pengawas mencatat peringatan.' },
    ],
  },
];
