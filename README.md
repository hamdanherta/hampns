# HamPNS: Aplikasi Latihan & Simulasi Tryout SKD CPNS

HamPNS adalah aplikasi web **offline-first (PWA)** untuk latihan soal, rangkuman materi + rumus cepat, dan simulasi tryout **CAT SKD CPNS (TWK, TIU, TKP)**. Aplikasi berjalan sepenuhnya lokal di perangkat (tanpa login dan tanpa server backend) menggunakan IndexedDB (`Dexie.js`).

## Fitur Utama

1. **Simulasi Tryout CAT (Penuh & Mini):**
   - **Tryout Penuh:** 110 soal (30 TWK, 35 TIU, 45 TKP), durasi 100 menit, *passing grade* 65 / 80 / 166 (total maks 550). Lulus hanya jika seluruh 3 subtes memenuhi ambang batas.
   - **Mini Tryout:** 33 soal proporsional (9 TWK, 11 TIU, 13 TKP), durasi 30 menit, *passing grade* 20 / 25 / 48.
   - Pengacakan cerdas (*Smart Randomizer*) untuk TWK, TKP, dan TIU Verbal (prioritas soal belum muncul lalu pernah salah), pengacakan urutan opsi A sampai E, serta **generator soal tak terbatas** untuk TIU Numerik & Figural SVG.
   - Timer akurat berbasis timestamp, autosave tiap jawaban, pemulihan otomatis (*Resume*) bila halaman tertutup/refresh, serta pintasan keyboard desktop (`A-E`, panah kiri/kanan, `R`).
2. **Mode Belajar Per Kategori (21 Kategori):**
   - Mencakup seluruh kategori TWK, TIU Verbal, TIU Numerik (termasuk **Deret Tabel & Matriks 3x3 / 3x4**), TIU Figural (**Serial, Analogi, Matriks Gambar 3x3 SVG**), dan TKP.
   - Pembahasan langkah demi langkah, sorotan baris/kolom matriks, bobot 1 sampai 5 untuk seluruh opsi TKP beserta alasannya, tombol **Intip Pembahasan**, bookmark, serta pintasan **Latihan Ulang Soal Ditandai** dan **Soal Pernah Salah**.
3. **Rangkuman Materi & Rumus Cepat:**
   - Ringkasan konsep, kartu rumus cepat interaktif (flashcard KaTeX), contoh + langkah penyelesaian, jebakan pengecoh, tips waktu, pencarian, progres baca, dan terhubung langsung ke sesi belajar (dikunci otomatis selama Tryout CAT).
4. **Pengingat & Alarm Belajar (Web & Android):**
   - Jadwal belajar harian/mingguan kustom (waktu, hari aktif, judul, pesan, dan halaman tujuan belajar/tryout).
   - Dua jenis pengingat: **Alarm Modal di Tengah Layar** (lengkap dengan tombol Mulai Belajar, Tunda 5 Menit, dan Matikan) atau **Notifikasi Biasa** (toast + browser/Android local notification).
   - Pilihan nada dering offline berbasis sintesis Web Audio (`Chime Lembut`, `Digital Klasik`, `Fokus Pagi`, `Senyap`) lengkap dengan pengaturan volume dan tombol uji suara/uji modal langsung di Pengaturan.
5. **Cek Update Otomatis dari GitHub (`hamdanherta/hampns`):**
   - Tersedia langsung di halaman **Pengaturan -> Pembaruan Aplikasi (GitHub)**.
   - Memeriksa rilis terbaru di `https://github.com/hamdanherta/hampns`, menampilkan catatan rilis, dan menyediakan tombol unduh langsung paket `.apk` terbaru di Android atau pembaruan PWA di browser.
6. **Riwayat, Statistik, Soal Kustom, Backup/Restore, & Mode Malam:**
   - Grafik tren skor tryout, statistik akurasi per kategori, tambah soal kustom via form atau impor JSON, ekspor/impor backup `.json` (termasuk seluruh jadwal pengingat), Mode Terang/Malam/Sistem tanpa flash, dan pengaturan ukuran font soal.

> **Catatan:** Konfigurasi jumlah soal, durasi, bobot, dan *passing grade* tersimpan terpusat di `src/config/skdConfig.ts` agar mudah disesuaikan jika ada pembaruan aturan resmi BKN/KemenPANRB.

---

## Cara Menjalankan Lokal (Laptop)

Pastikan **Node.js versi 20+** sudah terpasang.

```bash
cd D:\HAMDANI\PROJECT_DONE\APLIKASI\WEB\hampns
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`).

---

## Cara Build Produksi & Menjalankan Mode Offline Lokal

```bash
npm run build
npm run preview
```

Buka `http://localhost:4173` satu kali agar Service Worker meng-cache seluruh aset dan bank soal. Setelah itu aplikasi dapat digunakan **100% offline**.

---

## Cara Menjalankan Pengujian

```bash
npm run typecheck   # Cek TypeScript strict
npm run lint        # Cek ESLint
npm run test        # Uji unit & komponen (termasuk 1.000x per generator)
npm run test:e2e    # Uji end-to-end Playwright (desktop, mobile, 320px, offline, audit layout)
```

---

## Cara Deploy Gratis (Agar Bisa Dipakai di HP & Laptop)

Aplikasi ini murni file statis di folder `dist/`, sehingga bisa di-deploy gratis tanpa server backend:

### Opsi 1: Cloudflare Pages / Vercel / Netlify
1. Unggah proyek ke repositori GitHub (atau gunakan CLI `vercel` / `wrangler pages deploy dist`).
2. Atur **Build command:** `npm run build` dan **Output directory:** `dist`.
3. Setelah link publik aktif, buka link tersebut di browser HP.

### Opsi 2: GitHub Pages
1. Jalankan `npm run build` lalu publikasikan isi folder `dist` ke branch `gh-pages` (jika memakai sub-path repositori, sesuaikan opsi `base` di `vite.config.ts`).

---

## Cara Install Aplikasi Desktop Windows Offline (`.exe`)

Aplikasi Desktop Windows berjalan **100% offline tanpa browser dan tanpa CMD** (dibungkus Electron dengan origin internal `hampns://app` sehingga seluruh riwayat skor, bookmark, dan jadwal alarm aman tersimpan lintas versi).

### Install `.exe` Siap Pakai
1. Jalankan file `HamPNS-Setup-v1.1.0.exe` (tersedia di folder terluar proyek atau di [GitHub Releases](https://github.com/hamdanherta/hampns/releases)).
2. Aplikasi otomatis terpasang ke Start Menu & Desktop tanpa perlu hak Administrator.
3. Saat nanti ada versi baru di GitHub, cukup buka **Pengaturan -> Cek Update Sekarang -> Download & Install Windows**, maka installer terbaru otomatis terunduh dan memperbarui aplikasi di tempat.

### Build `.exe` Lokal (Developer)
```powershell
npm run desktop:build
```

---

## Cara Install Aplikasi Android Offline (APK)

Proyek ini sudah dibungkus menggunakan **Capacitor Android** (`id.hampns.app`) sehingga bisa dijalankan 100% offline sebagai aplikasi Android native lengkap dengan notifikasi lokal.

### Install APK Siap Pakai
1. Salin file `releases/HamPNS-v1.0.0.apk` (atau unduh dari halaman [GitHub Releases](https://github.com/hamdanherta/hampns/releases)) ke HP Android.
2. Buka file `.apk` tersebut di HP, aktifkan izin **Install dari sumber tidak dikenal** jika diminta, lalu pasang.
3. Aktifkan izin notifikasi di pengaturan HP agar pengingat belajar muncul tepat waktu.

### Build APK Lokal (Developer)
Pastikan **JDK 17** dan **Android SDK** sudah terpasang:

```powershell
npm run cap:sync
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"
$env:ANDROID_HOME = "D:\APLIKASI INSTALL\Android\Sdk"
cd android
.\gradlew.bat assembleDebug
```

File APK hasil build akan berada di `android/app/build/outputs/apk/debug/app-debug.apk`.

### Rilis Update Otomatis via GitHub Releases
Workflow `.github/workflows/build-apk.yml` otomatis membangun APK terbaru dan melampirkannya ke GitHub Release setiap kali tag versi di-push:

```bash
# 1. Naikkan versi di package.json dan src/config/skdConfig.ts (APP_VERSION)
# 2. Commit perubahan, lalu buat tag dan push:
git tag v1.1.0
git push origin main --tags
```

Setelah release terbit di GitHub, pengguna cukup membuka **Pengaturan -> Cek Update Sekarang** di dalam aplikasi HamPNS untuk langsung mengunduh dan memasang versi terbaru.

---

## Cara Install di HP (PWA Offline)

1. **Android (Chrome):** Buka URL HamPNS -> tekan tombol **Install Aplikasi** di bar atas (atau menu titik tiga Chrome -> **Tambahkan ke layar utama / Install app**).
2. **iPhone (Safari):** Buka URL HamPNS -> tekan ikon **Bagikan (Share)** -> pilih **Tambah ke Layar Utama (Add to Home Screen)**.
3. Setelah dibuka sekali dalam keadaan online, seluruh soal, generator, materi, dan riwayat dapat dipakai **tanpa koneksi internet**.

---

## Cara Tambah / Impor Soal Kustom (`.json`)

Buka halaman **Pengaturan -> Bank Soal Kustom**. Kamu bisa mengisi form langsung atau mengimpor file `.json` dengan format array seperti contoh berikut:

```json
[
  {
    "subtest": "TWK",
    "category": "Integritas",
    "body": "Seorang petugas loket ditawari uang terima kasih oleh pemohon setelah berkas selesai. Sikap yang tepat adalah...",
    "options": [
      { "id": "A", "text": "Menolak secara sopan dan menjelaskan layanan tidak dipungut biaya." },
      { "id": "B", "text": "Menerima karena berkas sudah selesai." },
      { "id": "C", "text": "Menerima untuk kas sosial kantor." },
      { "id": "D", "text": "Menitipkan ke petugas keamanan." },
      { "id": "E", "text": "Membagikannya bersama rekan kerja." }
    ],
    "correctId": "A",
    "explanation": [
      "Pemberian terkait jabatan merupakan gratifikasi yang dilarang.",
      "Petugas wajib menolak secara sopan sesuai prinsip integritas."
    ],
    "quickTip": "Segala pemberian dari pemohon terkait layanan dinas wajib ditolak."
  },
  {
    "subtest": "TKP",
    "category": "Pelayanan Publik",
    "body": "Antrean warga memanjang saat sistem mengalami gangguan singkat. Tindakan Anda...",
    "options": [
      { "id": "A", "text": "Mengumumkan kendala secara terbuka dan menyiapkan layanan manual sementara.", "weight": 5, "reason": "Transparan dan solutif menjaga layanan tetap berjalan." },
      { "id": "B", "text": "Mengumumkan gangguan dan meminta warga menunggu dengan sabar.", "weight": 4, "reason": "Transparan tetapi belum menyediakan alternatif sementara." },
      { "id": "C", "text": "Fokus menghubungi tim IT di belakang meja.", "weight": 3, "reason": "Kurang memberi kepastian informasi pada warga." },
      { "id": "D", "text": "Meminta warga kembali esok hari.", "weight": 2, "reason": "Merugikan waktu masyarakat." },
      { "id": "E", "text": "Diam saja agar tidak diprotes.", "weight": 1, "reason": "Menghindari tanggung jawab komunikasi." }
    ],
    "explanation": [
      "Pelayanan prima menuntut keterbukaan informasi dan solusi cadangan."
    ]
  }
]
```

> Untuk **TKP**, setiap soal wajib memiliki 5 opsi dengan bobot lengkap `1, 2, 3, 4, 5` dan tidak perlu mengisi `correctId`.

---

## Cara Backup & Restore Data

1. Buka menu **Pengaturan -> Backup & Restore Data Lokal**.
2. Klik **Ekspor Backup (.json)** untuk mengunduh seluruh riwayat tryout, bookmark soal, statistik soal, progres baca & bookmark materi, serta soal kustom.
3. Untuk memulihkan di perangkat baru (atau setelah reset browser), pilih mode impor (**Gabungkan** atau **Timpa**) lalu unggah file `.json` hasil ekspor tersebut.

