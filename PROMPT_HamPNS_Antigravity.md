# PROMPT: Bangun Aplikasi "HamPNS" — Simulasi Latihan & Tryout SKD CPNS

> Tempel seluruh isi file ini ke Google Antigravity sebagai prompt utama (atau simpan sebagai `PROMPT.md` / `AGENTS.md` di root proyek agar selalu dibaca agent).

---

## 0. PERAN & CARA KERJA

Kamu adalah **senior full-stack engineer + QA engineer + UI engineer**. Tugasmu membangun aplikasi **HamPNS** dari nol sampai **selesai, berjalan, dan teruji**. Pemilik proyek tidak menulis kode manual, jadi:

1. **Jangan berhenti di prototype tampilan.** Semua tombol, form, perhitungan, dan penyimpanan data harus benar-benar berfungsi.
2. **Kerjakan bertahap** sesuai Fase di bagian 12, dan **jalankan pengujian di setiap akhir fase** sebelum lanjut.
3. **Jangan klaim "selesai" sebelum semua checklist bagian 10 lolos.** Tampilkan hasil uji nyata (output test, screenshot), bukan asumsi.
4. Bila menemukan bug, **perbaiki sendiri lalu uji ulang** sampai bersih.
5. Beri komentar singkat di kode pada logika penting (skor, generator, randomizer, timer).
6. Di akhir, berikan **panduan Bahasa Indonesia** cara menjalankan, build, dan deploy.

---

## 1. RINGKASAN APLIKASI

- **Nama:** HamPNS
- **Tujuan:** Latihan dan simulasi tryout **SKD CPNS** (TWK, TIU, TKP) yang menyerupai tampilan **CAT BKN**.
- **Pengguna:** Satu pengguna (pribadi). Tanpa login, tanpa server backend.
- **Platform:** **Web App Offline-First (PWA)**, nyaman di laptop **dan** di HP (mobile-first).
- **Bahasa antarmuka:** Bahasa Indonesia.
- **Mode tampilan:** Mode Terang dan **Mode Malam (Dark Mode)** dengan aksen neon (lihat bagian 7).

### Format SKD (simpan sebagai konfigurasi yang mudah diubah di `src/config/skdConfig.ts`, jangan di-hardcode tersebar)

| Subtes | Jumlah soal | Aturan skor | Passing grade |
|---|---|---|---|
| TWK | 30 | Benar +5, salah/kosong 0 | 65 |
| TIU | 35 | Benar +5, salah/kosong 0 | 80 |
| TKP | 45 | Tiap opsi bernilai 1–5, kosong 0 | 166 |

- **Total:** 110 soal, **100 menit**, skor maksimum 550.
- **Mini Tryout (proporsional):** 33 soal (**9 TWK + 11 TIU + 13 TKP**), **30 menit**, skor maksimum 165, passing grade proporsional (**TWK 20, TIU 25, TKP 48**).
- **Lulus** hanya jika **ketiga subtes** mencapai passing grade masing-masing. Gagal di satu subtes = tidak lulus walau total tinggi.
- Konfigurasi harus memuat: jumlah soal, durasi, bobot, passing grade (untuk Tryout Penuh dan Mini Tryout), agar mudah disesuaikan bila aturan berubah.

---

## 2. TECH STACK (WAJIB)

- **TypeScript (strict mode)** + **React** + **Vite**
- **Tailwind CSS** (responsif, mobile-first, dark mode via class)
- **KaTeX** untuk rumus matematika (pecahan, pangkat, akar)
- **SVG dinamis (React native SVG)** untuk soal TIU Figural
- **Dexie.js (IndexedDB)** untuk penyimpanan lokal
- **vite-plugin-pwa** untuk PWA + offline penuh
- **React Router** untuk navigasi
- **Zustand** (atau Context) untuk state ringan
- **Lucide React** untuk ikon, **Recharts** (ringan) untuk grafik progres
- **Vitest + React Testing Library** untuk unit/komponen
- **Playwright** untuk uji end-to-end dengan viewport mobile dan desktop
- **fake-indexeddb** untuk uji database di lingkungan test

Tidak ada backend server. "Backend" di sini = **logika bisnis lokal** (generator, engine tryout, skor, randomizer, database lokal), yang semuanya wajib diuji 100%.

---

## 3. STRUKTUR FOLDER

```
hampns/
├─ src/
│  ├─ config/        # skdConfig.ts (komposisi, durasi, passing grade)
│  ├─ data/          # bank soal TWK, TKP, TIU Verbal (JSON/TS per kategori)
│  │  └─ materi/     # rangkuman materi & rumus cepat per kategori (JSON/TS)
│  ├─ generators/    # mesin soal acak + pembahasan otomatis
│  ├─ engine/        # logika tryout CAT, skor, randomizer, timer
│  ├─ db/            # Dexie schema + repository
│  ├─ components/    # UI reusable (QuestionCard, NavPanel, MatrixTable, SvgFigure, dll.)
│  ├─ pages/         # Dashboard, Belajar, Materi, Tryout, Hasil, Riwayat, Pengaturan
│  ├─ hooks/         # useTimer, useTheme, dll.
│  ├─ styles/        # tailwind + token tema
│  └─ types/         # tipe TypeScript (Question, Attempt, dll.)
├─ tests/
│  ├─ unit/
│  ├─ component/
│  └─ e2e/
└─ README.md
```

---

## 4. FITUR UTAMA

### 4.1 Dashboard
- Sapaan, ringkasan progres (jumlah tryout, skor terakhir, rata-rata).
- Tombol cepat: **Mode Belajar**, **Rangkuman Materi & Rumus Cepat**, **Tryout Penuh**, **Mini Tryout**, **Riwayat**.
- Grafik tren skor tryout dari waktu ke waktu.
- Toggle **Mode Malam/Terang** terlihat jelas.

### 4.2 Mode Belajar (tanpa timer)
Pilih subtes dan kategori:
- **TWK:** Nasionalisme, Integritas, Bela Negara, Pilar/Konsensus Negara, Bahasa Indonesia
- **TIU Verbal:** Silogisme, Penalaran Analitis
- **TIU Numerik:** Berhitung Cepat, Deret 1 Baris, Deret Tabel & Matriks, Perbandingan Kuantitatif, Soal Cerita
- **TIU Figural:** Serial Gambar, Analogi Gambar, Matriks Gambar
- **TKP:** Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme, Anti-Radikalisme

Perilaku di dalam sesi:
- Tampil 1 soal + opsi A–E; tombol **"Intip Pembahasan"** bila buntu.
- Setelah menjawab, langsung muncul **pembahasan langkah demi langkah**:
  - **TIU Numerik/Matriks:** langkah berurutan (amati pola, uji baris, hitung target, trik cepat).
  - **TWK:** konsep/pasal/nilai utama + alasan opsi lain pengecoh.
  - **TKP:** tampilkan **bobot 5,4,3,2,1 untuk tiap opsi** + alasan kenapa bobot 5 paling ideal menurut prinsip ASN.
- Tombol **Soal Berikutnya**, **Tandai Soal (bookmark)**, dan **"Lihat Rangkuman"** yang membuka materi/rumus kategori yang sedang dilatih (di mobile tampil sebagai bottom sheet agar posisi soal tidak hilang).
- Pintasan khusus di halaman Mode Belajar: **Latihan Ulang Soal Ditandai (Bookmark)** dan **Latihan Ulang Soal yang Pernah Salah** (diambil dari riwayat belajar & tryout di IndexedDB).
- TIU Numerik & Figural: latihan **tanpa batas** (generator), bukan habis soal.

### 4.2A Rangkuman Materi & Rumus Cepat (per kategori)

Halaman referensi belajar untuk **setiap kategori** yang ada di Mode Belajar (4.2), dapat dibuka dari Dashboard, dari menu, dan dari tombol "Lihat Rangkuman" di dalam sesi belajar maupun halaman pembahasan.

**Isi tiap kategori (struktur data seragam, disimpan di `src/data/materi/`):**
1. **Ringkasan konsep** singkat dan padat (poin-poin, bukan paragraf panjang).
2. **Rumus / Trik Cepat** dalam bentuk kartu (render KaTeX untuk rumus).
3. **Contoh soal + langkah penyelesaian** (minimal 2 per kategori; untuk kategori generator, contoh boleh diambil dari generator).
4. **Kesalahan umum / jebakan pengecoh** yang sering muncul.
5. **Tips manajemen waktu** per kategori.

**Cakupan materi minimal:**
- **TWK:** Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika (empat konsensus kebangsaan), nasionalisme, integritas, bela negara, dan kaidah Bahasa Indonesia (ejaan, kalimat efektif, penalaran bahasa).
- **TIU Verbal:** jenis silogisme dan aturan penarikan kesimpulan, pola penalaran analitis.
- **TIU Numerik:** rumus berhitung cepat (pecahan, persen, KPK/FPB, pangkat/akar), pola deret (aritmetika, geometri, bertingkat, kuadrat, Fibonacci-like), pola tabel & matriks (baris/kolom/diagonal/operasi antar kolom), perbandingan kuantitatif, rumus soal cerita (kecepatan-jarak-waktu, senilai/berbalik nilai, untung-rugi, pekerja-hari, usia, peluang).
- **TIU Figural:** jenis pola (rotasi, pencerminan, penambahan/pengurangan elemen, arsiran) dan cara mengecek cepat; sertakan contoh gambar SVG.
- **TKP:** prinsip menilai opsi bernilai 5 menurut nilai dasar ASN, pola jawaban ideal tiap tema (Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme, Anti-Radikalisme), dan cara membedakan opsi bernilai 5 vs 4.

**Fitur halaman:**
- Daftar kategori dalam bentuk kartu/accordion; **pencarian** materi/rumus.
- **Kartu Rumus Cepat** (mode flashcard: tampil nama rumus → ketuk untuk melihat rumus + contoh singkat).
- Tombol **"Tandai sudah dibaca"** dan **bookmark materi**; tampilkan progres membaca per kategori di Dashboard.
- Tombol **"Latihan kategori ini"** yang langsung membuka Mode Belajar untuk kategori tersebut.
- Dari halaman pembahasan soal, tampil tautan **"Materi terkait"** ke bagian rangkuman yang relevan.
- **Dinonaktifkan selama Mode Tryout CAT** (agar tryout tetap menyerupai ujian asli); tersedia lagi di halaman hasil/review.
- Bisa dibaca **100% offline** (data materi ikut di-cache oleh service worker).
- Progres baca dan bookmark materi disimpan di IndexedDB dan ikut Ekspor/Impor Backup.

**Aturan kualitas isi materi:**
- Tulis dengan bahasa baku, akurat, dan ringkas. **Jangan mengarang nomor pasal/ayat atau data yang tidak pasti**; bila ragu, tulis konsepnya saja tanpa nomor.
- Beri catatan di bagian Pengaturan/Tentang bahwa materi adalah ringkasan belajar dan sebaiknya dicocokkan dengan sumber resmi (mis. pengumuman/aturan resmi BKN dan KemenPANRB).
- Seluruh materi bisa ditambah/diedit lewat file data tanpa mengubah komponen UI.

**Aturan tampilan:** ikut mode terang/malam, tidak ada elemen keluar container di 320–1440 px, rumus KaTeX panjang dan tabel contoh discroll di dalam wrapper-nya sendiri, serta gambar SVG selalu skalabel.

### 4.3 Mode Tryout CAT
- **Tryout Penuh:** 30 TWK + 35 TIU + 45 TKP = 110 soal, **timer 100 menit**.
- **Mini Tryout:** 33 soal (**9 TWK + 11 TIU + 13 TKP**), **timer 30 menit**, passing grade proporsional (**20 / 25 / 48**), dikonfigurasi di `skdConfig.ts`.
- Panel navigasi nomor 1–110 dengan warna status: **Terjawab / Ragu-ragu / Belum dijawab / Sedang dibuka**.
- Tombol: Sebelumnya, Selanjutnya, **Ragu-ragu**, **Selesai** (dengan dialog konfirmasi yang menampilkan jumlah soal belum dijawab).
- Waktu habis → otomatis submit.
- **Timer harus akurat** (berbasis timestamp, bukan hitung `setInterval` saja) agar tidak melenceng saat tab di-background atau layar HP mati.
- **Autosave progres** tiap jawaban ke IndexedDB. Bila halaman di-refresh/ditutup tak sengaja, tawarkan **"Lanjutkan tryout"** dengan sisa waktu yang benar.

### 4.4 Hasil & Pembahasan
- **Raport skor:** skor TWK, TIU, TKP + total, dibandingkan passing grade (65 / 80 / 166).
- Status akhir: **LOLOS / BELUM LOLOS PG**, plus peringatan subtes mana yang gagal.
- Analisis **kategori terlemah** (persentase benar per kategori).
- **Review semua soal** + pembahasan; filter: Benar / Salah / Kosong / Ragu-ragu / Ditandai.

### 4.5 Riwayat & Statistik
- Daftar semua tryout (tanggal, durasi, skor per subtes, status).
- Detail tiap attempt bisa dibuka ulang (jawaban + pembahasan).
- Grafik progres dan statistik akurasi per kategori.
- Hapus riwayat tertentu / semua (dengan konfirmasi).

### 4.6 Bank Soal Kustom & Backup
- **Tambah soal sendiri** lewat form (pilih subtes, kategori, teks, opsi, kunci/bobot, pembahasan).
- **Impor soal** dari file `.json` dengan **validasi skema** (tolak/rapikan data rusak, tampilkan pesan error jelas).
- **Ekspor/Impor Backup** (`.json`): riwayat, bookmark soal, statistik soal, progres baca & bookmark materi, soal kustom. Impor harus aman (validasi + opsi gabung/timpa).

### 4.7 Pengaturan
- Mode Malam/Terang/Ikuti sistem.
- Ukuran font soal (kecil/sedang/besar).
- Reset data (dengan konfirmasi ganda).
- Info versi aplikasi.

---

## 5. GENERATOR SOAL OTOMATIS (TIU Numerik & Figural)

Setiap fungsi generator wajib:
- Menerima **seed opsional** (agar bisa diuji deterministik).
- Mengembalikan: soal, 5 opsi A–E, kunci jawaban, dan **langkah pembahasan otomatis** sesuai angka yang muncul.
- Menjamin **hasil "cantik"** (bilangan bulat / pecahan sederhana yang wajar) dan **tepat satu jawaban benar**.
- Opsi pengecoh masuk akal, **tidak duplikat**, dan tidak sama dengan kunci.

Generator yang harus ada:
1. **Berhitung Cepat** (pecahan, persen, aljabar sederhana, pangkat/akar).
2. **Deret 1 Baris** (aritmetika, geometri, bertingkat, kuadrat, Fibonacci-like, selang-seling).
3. **Deret Tabel & Matriks** (3×3, 3×4, dll.; pola baris/kolom/diagonal/operasi antar kolom; posisi tanda `?` acak). Pembahasan menyorot baris/kolom yang dipakai.
4. **Perbandingan Kuantitatif** (X vs Y: X>Y, X<Y, X=Y, tak dapat ditentukan).
5. **Soal Cerita** (kecepatan-jarak-waktu, senilai/berbalik nilai, untung-rugi, pekerja-hari, peluang) dengan variasi template dan angka dinamis.
6. **Figural SVG:** Serial Gambar, Analogi Gambar, Matriks Gambar 3×3 (rotasi, pencerminan, penambahan sisi/arsiran/elemen). Gambar tajam di semua ukuran layar dan **skalabel** (viewBox, bukan ukuran piksel tetap).

**Pengujian generator:** jalankan masing-masing generator **minimal 1.000 kali** dengan seed berbeda dan pastikan: ada tepat 1 jawaban benar, tidak ada opsi duplikat, tidak ada NaN/Infinity, pembahasan tidak kosong, hasil akhir pembahasan **sama** dengan kunci.

---

## 6. BANK SOAL & SMART RANDOMIZER

- Bank soal statis **TWK, TKP, TIU Verbal** disimpan terstruktur per kategori di `src/data/`. Siapkan **minimal 2–3× kebutuhan satu tryout** per subtes sebagai data awal (mis. **60–90 TWK**, **90–135 TKP**, **30–40 TIU Verbal**; setiap soal harus unik, kontekstual, tidak repetitif, bahasa baku yang akurat, pembahasan lengkap; **TKP wajib punya bobot 1–5 tiap opsi + alasan per opsi**). Tandai jelas bahwa ini soal latihan buatan dan pemilik bisa menambah sendiri lewat fitur impor.
- Saat memulai tryout/latihan:
  1. **Prioritaskan** soal yang belum pernah muncul, lalu soal yang pernah dijawab salah.
  2. **Acak urutan soal.**
  3. **Acak urutan opsi A–E** (kunci/bobot harus ikut berpindah dengan benar).
- Catat riwayat kemunculan dan kesalahan tiap soal ke IndexedDB.
- Pengujian: pastikan setelah opsi diacak, kunci tetap menunjuk jawaban yang benar, dan skor TKP tetap benar.

### Skema tipe data (acuan, sesuaikan seperlunya)

```ts
type Subtest = 'TWK' | 'TIU' | 'TKP';

interface Option {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  text: string;
  weight?: number; // weight 1-5 untuk TKP
  reason?: string; // alasan bobot TKP atau alasan pengecoh TWK/TIU
}
interface TableHighlight {
  rows?: number[];
  cols?: number[];
  cells?: [number, number][];
}
interface Question {
  id: string;
  subtest: Subtest;
  category: string;
  body: string;                  // boleh memuat LaTeX untuk KaTeX
  table?: (string | number)[][]; // untuk deret tabel/matriks
  tableHighlight?: TableHighlight; // sorot baris/kolom/sel pada pembahasan
  svg?: SvgSpec;                 // untuk figural
  options: Option[];
  correctId?: Option['id'];      // TWK/TIU
  explanation: string[];         // langkah-langkah pembahasan
  quickTip?: string;             // trik cepat penyelesaian
  materiSlug?: string;           // tautan ke rangkuman materi terkait
  source: 'bank' | 'generated' | 'custom';
}
interface Attempt {
  id: string;
  mode: 'full' | 'mini';
  startedAt: number;
  endedAt?: number;
  durationMs: number;
  questions: Question[];         // snapshot lengkap soal (termasuk hasil generator & urutan opsi A-E yang sudah diacak)
  answers: Record<string, string | null>;
  flagged: string[];
  score?: { twk: number; tiu: number; tkp: number; total: number; passed: boolean };
}
```

---

## 7. DESAIN, MOBILE & MODE MALAM

### 7.1 Prinsip layout (WAJIB)
- **Mobile-first.** Uji di lebar **320, 360, 375, 390, 412, 768, 1024, 1440 px**.
- **Desktop/laptop:** layout 2 kolom mirip CAT BKN (soal di kiri, panel navigasi nomor di kanan).
- **Mobile:** 1 kolom; panel navigasi nomor jadi **bottom sheet / drawer** yang bisa dibuka-tutup.
- Target sentuh tombol minimal **44×44 px**; jarak antar elemen cukup; tidak ada hover-only interaction.
- Tombol aksi utama (Sebelumnya/Selanjutnya/Ragu-ragu) tetap terjangkau jempol (sticky bottom bar di mobile) dan **tidak menutupi konten**. Perhatikan `safe-area-inset` untuk HP berponi.
- Gunakan `100dvh` (bukan `100vh`) agar tidak bermasalah dengan address bar mobile.

### 7.2 ATURAN ANTI "KELUAR CONTAINER" (WAJIB)
- Tidak boleh ada **scroll horizontal** pada halaman mana pun di semua lebar layar (`document.documentElement.scrollWidth <= window.innerWidth`).
- Semua container memakai `max-w-full`, `min-w-0` pada flex/grid child, `box-border`.
- Teks panjang: `break-words` / `overflow-wrap:anywhere`.
- **Tabel/matriks** lebar: bungkus dalam wrapper `overflow-x-auto` **hanya di dalam komponen**, dan ukuran sel menyesuaikan (font mengecil responsif) agar 3×4 muat di 320 px tanpa memotong isi.
- **SVG** selalu `width:100%; height:auto` dengan `viewBox`.
- **KaTeX** display panjang: container `overflow-x-auto` terkontrol; tidak merusak layout halaman.
- Modal/dialog/drawer **tidak boleh melebihi viewport**; isi bisa di-scroll internal, tombol tutup selalu terlihat.
- Grafik (Recharts) memakai `ResponsiveContainer`.
- Tidak ada teks/ikon terpotong, tumpang tindih, atau tertutup elemen lain.

### 7.3 Mode Malam (Dark Mode)
- Implementasi Tailwind `darkMode: 'class'` + token warna CSS variable.
- 3 pilihan: **Terang / Malam / Ikuti sistem**; pilihan tersimpan (IndexedDB/localStorage) dan **diterapkan sebelum render pertama** (tidak ada kedipan putih/flash).
- Palet Mode Malam: latar gelap pekat (mis. `#0B0F1A` s.d. `#111827`), kartu sedikit lebih terang, teks kontras tinggi, dengan **aksen neon terukur** (mis. cyan `#22D3EE` sebagai aksen utama, ditambah lime `#A3E635` / amber untuk status) dipakai hemat pada tombol utama, fokus, indikator aktif, dan progres agar mata tetap nyaman selama tryout 100 menit. Efek glow tipis boleh, **jangan sampai mengurangi keterbacaan**.
- Kontras teks memenuhi **WCAG AA** (≥ 4.5:1) di kedua mode, termasuk status panel navigasi (terjawab/ragu/kosong) yang harus tetap **dapat dibedakan tanpa bergantung warna saja** (tambah ikon/pola/label).
- SVG figural, grafik, tabel matriks, dan KaTeX **harus ikut tema** (warna garis/teks tidak hilang di mode malam).
- Transisi tema halus (≤ 200 ms), hormati `prefers-reduced-motion`.

### 7.4 Interaktivitas
- Umpan balik jelas: state hover/active/focus/disabled, animasi ringan pada pilihan jawaban, toast untuk aksi (tersimpan, terhapus, error).
- Dukungan **keyboard** di desktop: `A–E` pilih jawaban, `←/→` navigasi soal, `R` ragu-ragu.
- Semua elemen interaktif punya label aksesibilitas (`aria-label`), urutan fokus logis.
- Empty state dan loading state yang informatif; error boundary agar aplikasi tidak blank saat ada error.

---

## 8. PWA & OFFLINE

- Manifest lengkap (nama **HamPNS**, ikon 192/512 + maskable, `theme_color` mengikuti tema, `display: standalone`).
- Service worker meng-cache seluruh aset dan bank soal sehingga **100% jalan tanpa internet setelah dibuka sekali**.
- Banner/tombol **"Install Aplikasi"** bila browser mendukung.
- Notifikasi kecil saat versi baru tersedia.
- Uji: matikan jaringan (mode offline di DevTools/Playwright) → seluruh fitur tetap berjalan.

---

## 9. KUALITAS KODE

- TypeScript `strict: true`, tanpa `any` yang tidak perlu, ESLint + Prettier bersih (0 error, 0 warning).
- Komponen kecil dan reusable; logika bisnis dipisah dari UI (di `engine/`, `generators/`, `db/`).
- Tangani semua error (IndexedDB penuh/ditolak, file impor rusak, JSON invalid).
- Tidak ada `console.error` tak terduga saat aplikasi berjalan normal.
- Tidak ada data sensitif/API key; tidak ada panggilan jaringan eksternal wajib.

---

## 10. PENGUJIAN MENYELURUH (WAJIB — SEMUA HARUS LOLOS)

> Jalankan semua uji, perbaiki yang gagal, ulangi sampai **seluruhnya hijau**. Lampirkan ringkasan hasil di akhir.

### 10.1 Uji Unit (Vitest) — logika "backend" lokal
**Engine skor**
- [ ] TWK: benar +5, salah 0, kosong 0.
- [ ] TIU: benar +5, salah 0, kosong 0.
- [ ] TKP: skor = bobot opsi terpilih (1–5); kosong = 0.
- [ ] Total, skor per subtes, dan skor maksimum 550 benar.
- [ ] Status lulus **hanya jika ketiganya ≥ passing grade** (uji kasus: total tinggi tapi satu subtes gagal → tidak lulus; tepat di batas 65/80/166 → lulus).
- [ ] Komposisi tryout penuh = 30/35/45 soal, tanpa duplikat soal.

**Timer**
- [ ] Hitung mundur berbasis timestamp akurat; sisa waktu benar setelah "tab di-background" (simulasikan dengan fake timers).
- [ ] Auto-submit saat waktu = 0, hanya sekali (tidak dobel submit).
- [ ] Resume tryout: sisa waktu benar setelah refresh.

**Randomizer**
- [ ] Soal belum pernah muncul diprioritaskan, lalu soal yang pernah salah.
- [ ] Acak opsi tidak merusak kunci/bobot (uji ribuan iterasi).
- [ ] Seed yang sama → hasil sama (deterministik).

**Generator** (bagian 5)
- [ ] Setiap generator dijalankan ≥ 1.000× tanpa error, tepat 1 jawaban benar, opsi unik, pembahasan konsisten dengan kunci, tidak ada NaN/Infinity.
- [ ] Figural menghasilkan SVG valid.

**Database (fake-indexeddb)**
- [ ] CRUD attempt, bookmark, statistik soal, soal kustom.
- [ ] Autosave dan pemulihan attempt yang belum selesai (termasuk snapshot soal hasil generator dan urutan opsi A–E yang diacak tetap identik).
- [ ] Ekspor lalu impor backup menghasilkan data identik.
- [ ] Impor JSON rusak/skema salah ditolak dengan pesan jelas dan tidak merusak data lama.

**Data Materi & Rumus Cepat**
- [ ] Setiap kategori di 4.2 punya entri materi lengkap (ringkasan, rumus/trik, contoh, jebakan, tips waktu); tidak ada kategori tanpa materi.
- [ ] Skema data materi tervalidasi; tidak ada field kosong atau LaTeX yang gagal dirender KaTeX (uji render semua rumus).
- [ ] Contoh soal numerik di materi: hasil langkah penyelesaian sama dengan jawaban yang tertulis.
- [ ] Progres baca dan bookmark materi tersimpan, ikut ekspor/impor backup, dan pulih setelah impor.
- [ ] Pencarian materi menemukan kata kunci yang benar dan tidak error pada input kosong/karakter khusus.

### 10.2 Uji Komponen (React Testing Library)
- [ ] QuestionCard: pilih jawaban, ganti jawaban, tampil pembahasan.
- [ ] NavPanel: warna/ikon status benar, klik nomor pindah soal.
- [ ] MatrixTable & SvgFigure: render benar untuk berbagai ukuran data.
- [ ] Dialog konfirmasi Selesai menampilkan jumlah soal kosong yang benar.
- [ ] ThemeToggle: mengganti kelas `dark`, pilihan tersimpan.
- [ ] Form tambah soal: validasi field wajib, TKP harus punya 5 bobot.
- [ ] Halaman Materi: accordion/kartu buka-tutup, kartu Rumus Cepat bisa dibalik, tombol "Tandai sudah dibaca" dan bookmark berfungsi, tautan "Latihan kategori ini" dan "Materi terkait" menuju tujuan yang benar.

### 10.3 Uji End-to-End (Playwright)
Jalankan **dua project**: `Desktop Chrome (1440×900)` dan `Mobile (Pixel 5 / iPhone 12/13)`, plus lebar kecil **320 px**.

Skenario:
1. [ ] Buka dashboard → semua tombol menu berfungsi dan menuju halaman benar.
2. [ ] **Mode Belajar** untuk **setiap kategori** (semua yang tercantum di 4.2): soal tampil, jawab, pembahasan muncul, "Soal Berikutnya", bookmark, serta pintasan latihan ulang **Soal Ditandai (Bookmark)** dan **Soal Pernah Salah**.
3. [ ] **Tryout Penuh:** mulai → jawab beberapa, tandai ragu, lewati beberapa → selesai → raport benar → review pembahasan.
4. [ ] **Waktu habis:** percepat timer (mock clock) → auto-submit → hasil muncul.
5. [ ] **Refresh di tengah tryout** → tawaran lanjutkan → sisa waktu & jawaban terpulihkan.
6. [ ] **Mini Tryout** berjalan dan skor dihitung proporsional/benar.
7. [ ] **Riwayat:** attempt tampil, detail terbuka, hapus satu & hapus semua (dengan konfirmasi).
8. [ ] **Soal kustom:** tambah via form, muncul di bank & ikut teracak; impor file valid dan file rusak.
9. [ ] **Backup/Restore:** ekspor → reset data → impor → data kembali utuh.
10. [ ] **Mode Malam:** toggle di semua halaman; tidak ada flash saat reload; SVG/tabel/grafik terbaca; pilihan tersimpan setelah reload.
11. [ ] **Offline:** setelah load pertama, set `offline` → semua skenario inti tetap jalan.
12. [ ] **Keyboard (desktop):** A–E, panah, R berfungsi.
13. [ ] **Rangkuman Materi:** buka materi untuk **setiap kategori**, cari kata kunci, balik kartu Rumus Cepat, tandai sudah dibaca, bookmark, klik "Latihan kategori ini", buka "Lihat Rangkuman" dari sesi belajar, dan pastikan akses materi **terkunci selama Tryout** lalu terbuka lagi di halaman hasil. Pastikan tetap jalan saat offline.
14. [ ] Tidak ada error di console selama seluruh skenario.

### 10.4 Uji Tata Letak Otomatis (anti keluar container)
Tulis tes Playwright yang untuk **setiap halaman dan state penting** (dashboard, belajar tiap kategori, rangkuman materi & rumus cepat tiap kategori, tryout, panel navigasi terbuka, dialog, hasil, riwayat, pengaturan, form soal) pada **lebar 320/360/390/412/768/1024/1440** dan **kedua tema (terang & malam)** memeriksa:
- [ ] `document.documentElement.scrollWidth <= window.innerWidth` (tidak ada scroll horizontal).
- [ ] Tidak ada elemen yang `getBoundingClientRect()` melewati batas viewport/container induknya (kecuali area scroll internal yang memang disengaja).
- [ ] Tidak ada teks terpotong/tumpang tindih; tombol utama selalu terlihat dan tidak tertutup sticky bar.
- [ ] Tabel matriks 3×4 dan SVG figural muat penuh di 320 px.
- [ ] Modal/drawer tidak melebihi tinggi viewport dan tombol tutup terlihat.
- [ ] Simpan **screenshot** tiap kombinasi (halaman × lebar × tema) di `tests/screenshots/` lalu **tinjau sendiri secara visual** dan perbaiki yang janggal.

### 10.5 Uji Kualitas
- [ ] `npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:e2e`, `npm run build` semua **sukses tanpa error**.
- [ ] `npm run preview` (build produksi) lolos skenario E2E inti.
- [ ] Lighthouse: PWA installable, Performance & Accessibility ≥ 90 di mobile.
- [ ] Kontras warna AA terpenuhi di kedua tema.

---

## 11. DEFINISI SELESAI (Acceptance Criteria)

Aplikasi dinyatakan selesai **hanya jika**:
1. Semua fitur di bagian 4 (termasuk Rangkuman Materi & Rumus Cepat untuk seluruh kategori) berfungsi nyata dan berisi konten lengkap (bukan placeholder).
2. Semua checklist bagian 10 **lolos** dan hasilnya dilaporkan.
3. Tidak ada scroll horizontal / elemen keluar container di lebar 320–1440 px pada kedua tema.
4. Mode Malam bekerja di seluruh halaman dan komponen.
5. Aplikasi 100% berfungsi **offline** sebagai PWA dan bisa di-install.
6. Kode bersih (lint/typecheck 0 masalah) dan README lengkap.

---

## 12. FASE PENGERJAAN (kerjakan berurutan, uji tiap akhir fase)

1. **Fase 1 – Fondasi:** setup Vite+TS+Tailwind+PWA+Dexie+Vitest+Playwright, tema terang/malam, layout dasar responsif, routing. *Uji: build, tema, layout 320–1440 px.*
2. **Fase 2 – Engine & Data:** konfigurasi SKD, tipe data, bank soal awal, skor, randomizer, timer, database. *Uji: seluruh unit test 10.1 (kecuali generator).*
3. **Fase 3 – Generator:** semua generator numerik + figural SVG + pembahasan otomatis. *Uji: 1.000× per generator.*
4. **Fase 4 – Mode Belajar & Rangkuman Materi:** semua kategori + pembahasan + bookmark + halaman Rangkuman Materi & Rumus Cepat (isi lengkap tiap kategori, flashcard rumus, pencarian, progres baca, tautan dari sesi belajar/pembahasan). *Uji: komponen + E2E Belajar + E2E Materi + uji data materi.*
5. **Fase 5 – Tryout CAT:** navigasi, timer, autosave/resume, submit, hasil, review. *Uji: E2E tryout penuh, mini, waktu habis, refresh.*
6. **Fase 6 – Riwayat, Statistik, Soal Kustom, Backup, Pengaturan.** *Uji: E2E terkait.*
7. **Fase 7 – Poles & QA Final:** uji tata letak otomatis (10.4), offline, Lighthouse, perbaikan bug, dokumentasi. *Uji: seluruh checklist bagian 10.*

---

## 13. DELIVERABLES AKHIR

1. Kode lengkap proyek yang bisa dijalankan (`npm install && npm run dev`).
2. Laporan pengujian: ringkasan hasil tiap bagian 10.1–10.5 + jumlah tes lulus/gagal.
3. Screenshot hasil uji tata letak (mobile & desktop, terang & malam).
4. **README.md Bahasa Indonesia:** cara menjalankan lokal, build, deploy gratis (GitHub Pages / Vercel / Cloudflare Pages), cara install di HP, cara tambah/impor soal (format JSON contoh), cara backup/restore.
5. Daftar singkat batasan/asumsi yang kamu ambil (bila ada).

**Mulai dari Fase 1 sekarang. Setelah tiap fase, tampilkan hasil uji dan lanjutkan otomatis ke fase berikutnya selama semua uji hijau.**
