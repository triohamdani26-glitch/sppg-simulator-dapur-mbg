# Tahap 2: Art Direction & Spesifikasi Visual 2.5D Isometrik

## 1. Gaya Visual Utama
- **Arah Seni:** 2.5D Isometrik Semi-Realistis (*pre-rendered 3D look*), terinspirasi kualitas komersial game tycoon mobile modern (Two Point / SimCity BuildIt / Good Pizza stylized-realistic cleanliness) dengan nuansa hangat khas Indonesia.
- **Proyeksi Kamera:** Ortografis isometrik 2:1 (*dimetric*, sudut elevasi ~30°, rasio ubin `TILE_W = 128`, `TILE_H = 64` pada koordinat logis dunia).
- **Pencahayaan & Bayangan:**
  - Sumber cahaya matahari tropis dari **kiri-atas (45°)** dengan cahaya isi (*fill light*) langit biru lembut dari kanan-bawah.
  - *Baked ambient occlusion* di dasar dinding, kaki meja stainless, dan bawah kendaraan.
  - *Soft ground contact shadows* terpisah atau terintegrasi untuk performa tinggi di Android kelas menengah.
  - Siklus pencahayaan dinamis **Pagi (04:30) → Siang Terik (11:00) → Sore Keemasan (16:00) → Malam/Dini Hari (19:00)** menggunakan tint & overlay ringan WebGL.
- **Material & Tekstur:**
  - *Stainless steel* SUS304: abu-abu perak dingin dengan kilau spekular halus.
  - Keramik dapur & lantai epoksi: putih hangat & biru-abu higienis dengan sambungan nat halus.
  - Bahan pangan & masakan: warna jenuh alami (kuning kunyit, hijau kangkung/bayam, cokelat keemasan ayam/tempe, merah sambal/tomat, putih nasi mengepul).
  - Eksterior Indonesia: terakota hangat, hijau dedaunan tropis, aspal abu gelap dengan marka jalan pudar.

## 2. Proporsi Karakter
- Proporsi manusia semi-realistis (*slightly stylized 1:5.5 head-to-body ratio*) agar tetap terbaca tajam di layar smartphone 6.1–6.7 inci pada zoom standar, **bukan** avatar bulat/ikon primitif.
- Pembedaan peran lewat siluet dan seragam jelas:
  - **Kepala SPPG:** Kemeja dinas biru navy + clipboard.
  - **Ahli Gizi:** Jas putih lab gizi + kerudung/rambut rapi + tablet catatan.
  - **Akuntan:** Batik/kemeja rapi cokelat hangat + buku kas.
  - **Juru Masak:** Seragam koki putih + celemek biru + topi chef/hairnet.
  - **Petugas Pemorsian:** Seragam hijau mint higienis + hairnet + masker + sarung tangan.
  - **Petugas Pencucian:** Celemek tahan air biru tua + sepatu bot karet kuning/putih.
  - **Sopir & Kurir:** Polo shirt biru-oranye logistik MBG + topi.
  - **Pedagang & Petani:** Pakaian pasar kasual Indonesia / caping & kemeja flanel kebun.
  - **Guru & Siswa:** Seragam PGRI/khaki guru & seragam SD merah-putih siswa.

## 3. Palet Warna Antarmuka (Mobile Premium)
- **Permukaan HUD:** Kaca gelap semi-transparan (`rgba(15, 23, 36, 0.86)`) dengan garis tepi tipis emas/biru muda agar dunia permainan tetap menjadi fokus utama (≥ 75% layar terbuka).
- **Aksen Utama:** Hijau Gizi (`#22C55E`), Biru SPPG (`#0EA5E9`), Emas Dana (`#F59E0B`), Merah Peringatan (`#EF4444`), Krem Hangat (`#FFFBEB`).
- **Safe Area & Ergonomi Sentuh:**
  - Margin *safe-area* kanan/kiri untuk poni (*notch*/kamera depan) dan bilah gestur Android.
  - Tombol interaktif minimum **48 dp** (48–56 CSS px).
  - Mendukung rasio layar landscape **16:9, 18:9, 19.5:9, dan 20:9**.

## 4. Pipeline Aset Modular (Asset-First)
1. **Master Assets (`assets_master/`):** Dihasilkan beresolusi tinggi melalui image generation dengan sudut kamera, arah cahaya, dan palet konsisten.
2. **Ekstraksi & Optimasi Mobile (`scripts/process_assets.py`):**
   - Pemisahan sprite modular dari lembar master.
   - Pembersihan latar *chroma key* secara presisi (*border flood-fill + anti-aliased edge despill*) menghasilkan alfa transparan bersih.
   - Penambahan bayangan kontak lembut (*baked soft drop shadow*) pada objek/karakter isometrik.
   - Konversi ke format **WebP terkompresi** (kualitas 85–90, ukuran optimal mobile < 150 MB total APK) + cadangan PNG untuk ikon Android.
   - Pengemasan **Texture Atlas** JSON + WebP untuk *sprite batching* Phaser 3.
   - Pembuatan `public/assets/manifest.json` dan `public/assets/contact-sheet.png`.
