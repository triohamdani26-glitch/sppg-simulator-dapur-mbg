# PROGRESS.md — SPPG Simulator: Dapur MBG

Seluruh 14 tahap wajib (Asset-First, Mobile-First Android Landscape) telah diselesaikan dan diverifikasi.

- [x] **Tahap 1: Riset operasional SPPG dan referensi visual Indonesia** — Selesai (`docs/01-riset-sppg.md`).
- [x] **Tahap 2: Art direction dan concept art** — Selesai (`docs/02-art-direction.md`, `assets_master/concept/concept_sppg_cutaway.jpg`).
  - *Catatan transparan:* Model image generation mencapai batas kuota setelah 1 concept art utama; seluruh 101 aset modular tahap 3 dirender menggunakan **pipeline 3D PBR isometrik ortografis (Three.js + WebGL headless)** sesuai opsi rendering 3D & spesifikasi pre-rendered 3D sprites.
- [x] **Tahap 3: Pembuatan aset grafis original** — Selesai (101 aset modular di `assets_master/`: bangunan cutaway SPPG, 5 ruangan interior modular, Pasar Tradisional, Sekolah Indonesia, Permukiman, Peternakan & Kebun, jalan & pohon tropis, 7 peralatan stainless, ompreng & makanan, 2 kendaraan 4-arah, 12 karakter manusia beranimasi 4-frame + 12 potret karakter, logo, app icon, loading screen, main menu diorama, dan 31 ikon UI).
- [x] **Tahap 4: Optimasi aset untuk mobile** — Selesai (`public/assets/`: konversi WebP `9.11 MB -> 1.22 MB`, Texture Atlas `sppg_objects.webp` 21 sprite, `manifest.json`, dan `contact-sheet.png`).
- [x] **Tahap 5: Visual test scene** — Selesai (`src/scenes/VisualTestScene.ts`, terverifikasi visual di `public/assets/visual-test-scene.png`).
- [x] **Tahap 6: Kamera dan kontrol touchscreen** — Selesai (`src/engine/TouchCameraController.ts` + `src/engine/HapticsHelper.ts`: Tap, Double Tap, Inertial Drag terpisah dari tap, Pinch Zoom, Long Press, Drag-and-Drop mode Tata Letak).
- [x] **Tahap 7: Simulasi dapur dan pekerja** — Selesai (`src/engine/SimulationEngine.ts`, `src/scenes/GameScene.ts`: fixed-timestep 10 Hz terpisah dari render, 12 peran manusia beranimasi, peralatan fisik muncul di dapur, shift kerja, uap masakan & percikan air).
- [x] **Tahap 8: Sistem pasar, menu, stok, dan anggaran** — Selesai (`src/data/gameData.ts`, `src/engine/SimulationEngine.ts`: 8 bahan pangan Indonesia, fluktuasi harga, 5 menu gizi MBG, gudang & kapasitas, buku kas harian).
- [x] **Tahap 9: Distribusi kendaraan** — Selesai (`src/scenes/GameScene.ts`: Mobil Distribusi MBG 4-arah berangkat ke SDN Nusantara & kembali membawa ompreng kotor; Kendaraan Pemasok membawa karung beras saat belanja bahan).
- [x] **Tahap 10: Kejadian dinamis dan progression** — Selesai (`src/data/eventsData.ts`, `src/data/gameData.ts`: seluruh 15 kejadian dinamis + hujan WebGL + progresi 6 tingkat `300 → 750 → 1.500 → 2.500 → 3.000 → Multi-SPPG` dengan ekspansi bangunan nyata).
- [x] **Tahap 11: UI mobile, audio, dan tutorial** — Selesai (`src/ui/HudController.ts`, `src/ui/styles.css`, `src/audio/AudioManager.ts`, `src/data/tutorialData.ts`: >=75% area dunia terbuka, safe-area 16:9–20:9, tombol >=48dp, audio offline Web Audio, tutorial 7 langkah Hari 1 dipandu Ahli Gizi).
- [x] **Tahap 12: Save system** — Selesai (`src/engine/SaveManager.ts`: IndexedDB + localStorage 3 slot penyimpanan, auto-save pada transaksi/akhir hari/background, auto-pause tanpa penalti).
- [x] **Tahap 13: Pengujian Android** — Selesai (verifikasi otomatis Playwright 0 error pada 16:9 & 20:9 + auto-save reload; konfigurasi Capacitor Android landscape lock, immersive fullscreen, notch shortEdges, tombol Back Android, mipmap icon & splash screen).
- [x] **Tahap 14: Build APK** — Selesai & terverifikasi via Gradle & `aapt2`:
  - Debug APK: `android/app/build/outputs/apk/debug/app-debug.apk` (**18 MB**)
  - Release APK (R8): `android/app/build/outputs/apk/release/app-release-unsigned.apk` (**15 MB**)
  - Google Play AAB: `android/app/build/outputs/bundle/release/app-release.aab` (**16 MB**)
