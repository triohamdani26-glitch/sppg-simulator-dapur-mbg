export interface TutorialStepDef {
  step: number;
  title: string;
  message: string;
  highlightButtonId?: string;
  actionHint: string;
}

export const TUTORIAL_STEPS: TutorialStepDef[] = [
  {
    step: 0,
    title: '1/7 • Pilih Menu Harian',
    message: 'Selamat datang di SPPG! Saya Ahli Gizi Anda. Buka menu "Menu" di bawah dan pilih hidangan bergizi hari ini.',
    highlightButtonId: 'nav-menu',
    actionHint: 'Ketuk tombol Menu lalu pilih menu',
  },
  {
    step: 1,
    title: '2/7 • Beli Bahan Pangan',
    message: 'Bagus! Sekarang buka "Pasar" untuk membeli beras, ayam/telur, atau sayur. Kendaraan pemasok akan langsung mengantarnya!',
    highlightButtonId: 'nav-pasar',
    actionHint: 'Beli minimal 1 paket bahan pangan',
  },
  {
    step: 2,
    title: '3/7 • Atur & Rekrut Pekerja',
    message: 'Buka menu "Pekerja" untuk meninjau shift atau merekrut Juru Masak / Petugas Pemorsian tambahan.',
    highlightButtonId: 'nav-pekerja',
    actionHint: 'Buka Pekerja & ubah shift atau rekrut 1 pekerja',
  },
  {
    step: 3,
    title: '4/7 • Mulai Produksi Dapur',
    message: 'Hebat! Pastikan waktu berjalan (1x atau 2x) di kanan atas. Pekerja otomatis memasak dan mengisi ompreng!',
    highlightButtonId: 'btn-speed-2',
    actionHint: 'Ketuk tombol 1x / 2x atau ketuk Mulai Produksi',
  },
  {
    step: 4,
    title: '5/7 • Periksa Keamanan Pangan',
    message: 'Sebelum dikirim, lakukan uji organoleptik makanan melalui tombol "Lainnya → Pengawasan" atau tombol Uji Cepat.',
    highlightButtonId: 'nav-lainnya',
    actionHint: 'Lakukan Uji Sampel Keamanan Pangan',
  },
  {
    step: 5,
    title: '6/7 • Kirim Ompreng ke Sekolah',
    message: 'Ompreng sudah siap! Buka "Distribusi" dan kirim Mobil MBG menuju SDN Nusantara.',
    highlightButtonId: 'nav-distribusi',
    actionHint: 'Ketuk Kirim Sekarang pada panel Distribusi',
  },
  {
    step: 6,
    title: '7/7 • Lihat Evaluasi Harian',
    message: 'Luar biasa! Mobil MBG sedang mengantar makanan. Selesaikan hari ini (gunakan 3x jika ingin cepat) untuk melihat laporan evaluasi!',
    highlightButtonId: 'btn-speed-3',
    actionHint: 'Tunggu pukul 19:00 untuk Evaluasi Harian',
  },
];
