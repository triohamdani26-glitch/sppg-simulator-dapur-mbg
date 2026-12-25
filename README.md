# SPPG Simulator: Dapur MBG (Android Mobile-First)

> **Pernyataan Fiksi:** *SPPG Simulator: Dapur MBG* adalah game simulasi manajemen fiktif yang terinspirasi dari program Makan Bergizi Gratis (MBG) di Indonesia, dan **bukan aplikasi resmi pemerintah maupun Badan Gizi Nasional (BGN)**. Angka kapasitas (300 hingga 3.000+ porsi), harga, jadwal, dan mekanik adalah parameter gameplay.

## Fitur Utama
- **Mobile-First Android Landscape (16:9, 18:9, 19.5:9, 20:9):** Dirancang khusus untuk layar sentuh (Tap, Double Tap, Inertial Drag, Pinch Zoom, Long Press, Drag-and-Drop mode Tata Letak) dengan tombol minimal 48 dp, safe-area notch support, immersive fullscreen, dan tombol Back Android.
- **Asset-First 2.5D Pre-Rendered 3D Isometrik:** 101 aset modular original (lingkungan cutaway SPPG, 5 ruangan detail, Pasar Tradisional, Sekolah Indonesia, Permukiman, Peternakan & Kebun, peralatan stainless steel, ompreng SUS304 5-sekat, kendaraan MBG & pemasok 4-arah, 12 karakter manusia beranimasi + potret, logo, app icon, loading screen, dan ikon antarmuka) teroptimasi WebP + Texture Atlas (`public/assets/manifest.json` & `public/assets/contact-sheet.png`).
- **100% Offline & Bebas Monetisasi:** Tanpa iklan, tanpa IAP, tanpa gacha, tanpa paywall, tanpa login, dan tanpa API berbayar.
- **Simulasi Lengkap:** Fixed-timestep simulation terpisah dari rendering, produksi batch 300 → 750 → 1.500 → 2.500 → 3.000 porsi → Jaringan Multi-SPPG, 15 kejadian operasional dinamis, tutorial interaktif Hari 1 dipandu Ahli Gizi, audio Web Audio offline, serta penyimpanan otomatis 3 slot (IndexedDB + localStorage).

## Perintah Pengembangan & Build

```bash
# 1. Jalankan di browser untuk pengujian lokal
npm run dev

# 2. Render ulang seluruh aset master 3D PBR & optimasi WebP mobile
npm run assets:all

# 3. Build web & sinkronisasi ke Capacitor Android
npm run cap:sync

# 4. Build Debug APK (untuk pengujian di perangkat Android)
cd android && ./gradlew assembleDebug
# Output: android/app/build/outputs/apk/debug/app-debug.apk

# 5. Build Release APK & Google Play AAB (dengan keystore)
# Salin android/keystore.properties.example -> android/keystore.properties lalu isi kredensial keystore
cd android && ./gradlew assembleRelease bundleRelease
```
