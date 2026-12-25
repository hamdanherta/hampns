import type { MateriEntry } from '../../types';

export const MATERI_TIU: MateriEntry[] = [
  // --- TIU VERBAL ---
  {
    slug: 'tiu-silogisme',
    subtest: 'TIU',
    subGroup: 'TIU Verbal',
    category: 'Silogisme',
    summaryPoints: [
      'Modus Ponens: jika P -> Q dan P benar, maka Q benar. Modus Tollens: jika P -> Q dan ~Q benar, maka ~P benar.',
      'Silogisme Hipotetis (rantai): jika P -> Q dan Q -> R, maka P -> R.',
      'Ekuivalensi penting: P -> Q selalu setara dengan kontraposisi (~Q -> ~P) dan disjungsi (~P atau Q).',
      'Negasi (De Morgan): ingkaran "Semua (A dan B)" adalah "Ada (~A atau ~B)".',
      'Kombinasi kuantor "Semua" + "Sebagian" menghasilkan simpulan berkuantor "Sebagian".',
    ],
    formulaCards: [
      {
        id: 'sil-1',
        title: 'Kontraposisi (Ekuivalen)',
        formula: '(P \\Rightarrow Q) \\equiv (\\neg Q \\Rightarrow \\neg P)',
        example: '"Jika hujan maka basah" setara dengan "Jika tidak basah maka tidak hujan".',
      },
      {
        id: 'sil-2',
        title: 'Hukum De Morgan & Negasi Kuantor',
        formula: '\\neg(\\forall x,\\, A \\land B) \\equiv (\\exists x,\\, \\neg A \\lor \\neg B)',
        example: 'Ingkaran "Semua lulus dan dapat sertifikat" adalah "Ada yang tidak lulus atau tidak dapat sertifikat".',
      },
    ],
    examples: [
      {
        prompt: 'Jika sistem diperbarui (P), waktu verifikasi turun (Q). Jika waktu turun (Q), antrean lancar (R). Hari ini antrean tidak lancar (~R). Apa simpulannya?',
        steps: [
          'Gabungkan rantai implikasi: P -> Q -> R menghasilkan P -> R.',
          'Terapkan Modus Tollens dengan fakta ~R: diperoleh ~P.',
        ],
        answer: 'Sistem tidak diperbarui.',
      },
      {
        prompt: 'Semua peserta SKD membawa kartu ujian. Sebagian peserta SKD lulusan teknik. Apa simpulannya?',
        steps: [
          'Premis 1 berkuantor "Semua", Premis 2 berkuantor "Sebagian".',
          'Kelompok "sebagian peserta lulusan teknik" pasti juga termasuk pembawa kartu ujian.',
        ],
        answer: 'Sebagian pembawa kartu ujian adalah lulusan teknik.',
      },
    ],
    commonTraps: [
      'Menyimpulkan dari konvers (Q -> P) atau invers (~P -> ~Q) padahal keduanya tidak ekuivalen dengan P -> Q.',
      'Mengubah "Semua" menjadi "Semua tidak" saat mencari negasi, padahal seharusnya "Ada/Sebagian tidak".',
    ],
    timeTips: [
      'Ubah kalimat panjang menjadi simbol huruf singkat (P, Q, R) di kertas buram agar tidak tertipu bahasa panjang (target 45 detik).',
    ],
  },
  {
    slug: 'tiu-penalaran-analitis',
    subtest: 'TIU',
    subGroup: 'TIU Verbal',
    category: 'Penalaran Analitis',
    summaryPoints: [
      'Soal analitis menguji deduksi posisi/urutan (antrean, jadwal hari, ranking skor, meja bundar, atau pemilihan tim bersyarat).',
      'Selalu pasang syarat yang pasti (posisi tetap seperti ujung/tengah/hari tertentu) terlebih dahulu.',
      'Gabungkan syarat bersebelahan ("tepat sebelum/sesudah") menjadi satu blok ikatan, misal [A-B].',
      'Pada meja bundar, gunakan posisi jam (12, 2, 4, 6, 8, 10) dengan arah semua peserta menghadap ke tengah meja.',
    ],
    formulaCards: [
      {
        id: 'ana-1',
        title: 'Strategi Blok & Eliminasi',
        formula: '\\text{Posisi Pasti} \\to \\text{Pasang Blok [X-Y]} \\to \\text{Eliminasi Larangan}',
        example: 'Jika 5 kursi dan C di 3, D di 5, maka blok [A-B] hanya mungkin mengisi dua kursi berdekatan yang tersisa.',
      },
      {
        id: 'ana-2',
        title: 'Aturan Syarat Logika',
        formula: '\\text{"A atau B, dan C"} = (A \\lor B) \\land C',
        example: 'Bila A salah tetapi B dan C benar, maka syarat tetap terpenuhi.',
      },
    ],
    examples: [
      {
        prompt: 'Skor Rani > Tono, Budi > Sinta > Rani, dan Tono > Yoga. Siapa tertinggi kedua?',
        steps: [
          'Rangkai rantai pertama: Rani > Tono > Yoga.',
          'Sambungkan rantai kedua: Budi > Sinta > Rani > Tono > Yoga.',
          'Baca posisi kedua dari kiri.',
        ],
        answer: 'Sinta.',
      },
      {
        prompt: 'Kursi 1-5: Citra di 3, Dodi di 5, Ayu di kiri Bima dan bukan di 1. Siapa di kursi 1?',
        steps: [
          'Sisa kursi kosong: 1, 2, 4 untuk Eka, Ayu, Bima.',
          'Ayu dilarang di 1, dan Bima di kanan Ayu (sehingga Bima juga tak mungkin di 1).',
          'Maka kursi 1 pasti ditempati Eka.',
        ],
        answer: 'Eka.',
      },
    ],
    commonTraps: [
      'Berhenti setelah menemukan satu susunan valid padahal masih ada susunan valid kedua (sehingga jawaban seharusnya "A atau B" / "tidak dapat ditentukan").',
      'Tertukar kanan dan kiri pada soal meja bundar karena lupa posisi menghadap ke tengah meja.',
    ],
    timeTips: [
      'Gambar 5 garis kotak _ _ _ _ _ di kertas buram dalam 5 detik pertama; jangan menghafal urutan di kepala saja.',
    ],
  },

  // --- TIU NUMERIK ---
  {
    slug: 'tiu-berhitung-cepat',
    subtest: 'TIU',
    subGroup: 'TIU Numerik',
    category: 'Berhitung Cepat',
    summaryPoints: [
      'Gunakan konversi persen-pecahan istimewa agar tidak perlu perkalian panjang (25% = 1/4, 20% = 1/5, 12,5% = 1/8, 33,3% = 1/3).',
      'Manfaatkan identitas aljabar selisih kuadrat $a^2 - b^2 = (a+b)(a-b)$ untuk operasi kuadrat besar.',
      'Pada penjumlahan/pengurangan pecahan, samakan penyebut dengan KPK terkecil lalu sederhanakan dengan FPB.',
      'Hafalkan kuadrat 1-20 ($1^2=1$ sampai $20^2=400$) dan kubik 1-10 ($1^3=1$ sampai $10^3=1000$).',
    ],
    formulaCards: [
      {
        id: 'hit-1',
        title: 'Identitas Selisih Kuadrat',
        formula: 'a^2 - b^2 = (a + b)(a - b)',
        example: '$47^2 - 43^2 = (47 + 43)(47 - 43) = 90 \\times 4 = 360$.',
      },
      {
        id: 'hit-2',
        title: 'Pecahan Istimewa Persen',
        formula: '25\\% = \\frac{1}{4},\\quad 20\\% = \\frac{1}{5},\\quad 12{,}5\\% = \\frac{1}{8},\\quad 75\\% = \\frac{3}{4}',
        example: '$25\\% \\times 240 = \\frac{240}{4} = 60$.',
      },
    ],
    examples: [
      {
        prompt: 'Hitung $54^2 - 46^2$ secara cepat.',
        steps: [
          'Pakai $a^2 - b^2 = (a + b)(a - b)$ dengan $a = 54$ dan $b = 46$.',
          'Hitung $(54 + 46)(54 - 46) = 100 \\times 8 = 800$.',
        ],
        answer: '800',
      },
      {
        prompt: 'Hitung $\\frac{3}{4} + \\frac{5}{6}$.',
        steps: [
          'Cari KPK(4, 6) = 12.',
          'Ubah menjadi $\\frac{9}{12} + \\frac{10}{12} = \\frac{19}{12}$.',
        ],
        answer: '$\\frac{19}{12}$',
      },
    ],
    commonTraps: [
      'Salah urutan operasi (lupa mendahulukan perkalian/pembagian dibanding penjumlahan/pengurangan).',
      'Lupa menyederhanakan pecahan akhir sehingga tidak tampak di opsi jawaban.',
    ],
    timeTips: [
      'Cek angka satuan terakhir (digit ekor) untuk langsung mengeliminasi 2-3 opsi pengecoh dalam hitungan detik.',
    ],
  },
  {
    slug: 'tiu-deret-1-baris',
    subtest: 'TIU',
    subGroup: 'TIU Numerik',
    category: 'Deret 1 Baris',
    summaryPoints: [
      'Urutan pemeriksaan cepat deret: (1) selisih tetap/aritmetika, (2) rasio/geometri, (3) deret bertingkat 2, (4) pola kuadrat/kubik, (5) Fibonacci, (6) dua larik selang-seling.',
      'Jika angka naik-turun tidak beraturan, hampir pasti menggunakan pola 2 larik (pisahkan urutan ganjil dan genap) atau 3 larik.',
      'Jika pertumbuhan angka sangat cepat (misal 3, 9, 27, 81), uji pola perkalian atau perpangkatan.',
    ],
    formulaCards: [
      {
        id: 'd1-1',
        title: 'Deret Bertingkat 2',
        formula: '\\Delta_1: d_1, d_2, d_3 \\quad \\Rightarrow \\quad \\Delta_2 = \\text{konstan}',
        example: '4, 7, 12, 19, 28 -> selisih +3, +5, +7, +9 (naik +2) -> berikutnya +11 = 39.',
      },
      {
        id: 'd1-2',
        title: 'Pola Fibonacci-like',
        formula: 'U_n = U_{n-1} + U_{n-2}',
        example: '3, 5, 8, 13, 21 -> berikutnya 13 + 21 = 34.',
      },
    ],
    examples: [
      {
        prompt: 'Lanjutkan deret: 5, 9, 15, 23, 33, ?',
        steps: [
          'Hitung selisih tingkat pertama: +4, +6, +8, +10.',
          'Selisih selalu bertambah +2, sehingga selisih berikutnya adalah +12.',
          'Hitung 33 + 12 = 45.',
        ],
        answer: '45',
      },
      {
        prompt: 'Lanjutkan deret dua larik: 4, 30, 8, 27, 12, 24, ?',
        steps: [
          'Larik ganjil (posisi 1, 3, 5, 7): 4, 8, 12, ? (selalu +4).',
          'Larik genap (posisi 2, 4, 6): 30, 27, 24 (selalu -3).',
          'Posisi ke-7 mengikuti larik ganjil: 12 + 4 = 16.',
        ],
        answer: '16',
      },
    ],
    commonTraps: [
      'Terpaku mencari pola satu larik padahal soal memakai dua larik selang-seling.',
      'Hanya mengecek dua angka pertama tanpa memverifikasi ke suku ke-3 dan ke-4.',
    ],
    timeTips: [
      'Beri batas maksimal 45-60 detik per soal deret; jika pola buntu, tandai Ragu-ragu dan lanjut agar waktu tidak habis.',
    ],
  },
  {
    slug: 'tiu-deret-matriks',
    subtest: 'TIU',
    subGroup: 'TIU Numerik',
    category: 'Deret Tabel & Matriks',
    summaryPoints: [
      'Deret matriks/tabel (3x3 atau 3x4) menguji pola hubungan antar bilangan secara horizontal (baris), vertikal (kolom), atau kombinasi linier.',
      'Langkah pertama: identifikasi di mana angka terbesar berada (biasanya kolom paling kanan atau baris paling bawah = sel hasil).',
      'Uji operasi dari dua angka kecil menuju angka besar: perkalian lalu tambah/kurang konstanta, penjumlahan lalu dikali kelipatan, kuadrat +/- sel lain, atau jumlah konstan tiap kolom.',
      'Pola wajib diverifikasi pada minimal DUA baris atau DUA kolom lengkap sebelum diterapkan ke sel "?".',
    ],
    formulaCards: [
      {
        id: 'mat-1',
        title: 'Pola Operasi Baris (3x3)',
        formula: 'C_3 = (C_1 \\times C_2) + k \\quad \\text{atau} \\quad C_3 = C_1^2 \\pm C_2',
        example: 'Baris (5, 4, 23) dan (7, 3, 24) -> (C1 x C2) + 3. Maka (6, 5, ?) = 33.',
      },
      {
        id: 'mat-2',
        title: 'Pola Kolom Tabel (3x4)',
        formula: '\\text{Hasil} = m \\times (B_1 + B_2)',
        example: 'Kolom (3, 4 -> 14) dan (5, 6 -> 22) -> 2 x (B1 + B2). Maka (9, 10 -> ?) = 38.',
      },
    ],
    examples: [
      {
        prompt: 'Tentukan nilai "?" pada matriks 3x3 berikut:',
        table: [
          ['Kolom 1', 'Kolom 2', 'Kolom 3'],
          [5, 4, 23],
          [7, 3, 24],
          [6, 5, '?'],
        ],
        steps: [
          'Kolom 3 nilainya paling besar -> coba operasikan Kolom 1 dan Kolom 2.',
          'Uji Baris 1: (5 x 4) + 3 = 20 + 3 = 23 (cocok).',
          'Uji Baris 2: (7 x 3) + 3 = 21 + 3 = 24 (pola terkonfirmasi).',
          'Hitung Baris 3: (6 x 5) + 3 = 30 + 3 = 33.',
        ],
        answer: '33',
      },
      {
        prompt: 'Tentukan nilai "?" pada tabel 3x4 berikut:',
        table: [
          ['Baris', 'Pola I', 'Pola II', 'Pola III', 'Pola IV'],
          ['Baris 1', 3, 5, 7, 9],
          ['Baris 2', 4, 6, 8, 10],
          ['Hasil', 14, 22, 30, '?'],
        ],
        steps: [
          'Uji Pola I: 3 + 4 = 7, dikali 2 = 14.',
          'Uji Pola II: 5 + 6 = 11, dikali 2 = 22. Pola III: 2 x (7 + 8) = 30.',
          'Hitung Pola IV: 2 x (9 + 10) = 2 x 19 = 38.',
        ],
        answer: '38',
      },
    ],
    commonTraps: [
      'Menemukan pola yang kebetulan cocok di Baris 1 saja tetapi gagal saat diuji di Baris 2.',
      'Lupa memeriksa arah vertikal (jumlah kolom konstan) ketika pola horizontal tidak terlihat.',
    ],
    timeTips: [
      'Pada tabel 3x4 berurutan, cek juga selisih mendatar baris Hasil (14 -> 22 -> 30 -> +8 -> 38) sebagai cek cepat di bawah 30 detik!',
    ],
  },
  {
    slug: 'tiu-perbandingan-kuantitatif',
    subtest: 'TIU',
    subGroup: 'TIU Numerik',
    category: 'Perbandingan Kuantitatif',
    summaryPoints: [
      'Bandingkan dua kuantitas ($X$ dan $Y$) tanpa harus menghitung penuh jika ada bagian sama yang bisa dicoret.',
      'Pada perbandingan 3 data (A, B, C), perhatikan variabel bersama; misal $X = A + B$ vs $Y = B + C$ cukup bandingkan $A$ dan $C$.',
      'Jika ada persamaan kuadrat ($a^2 = k$) atau variabel tanpa syarat tanda (+/-), wajib uji nilai positif dan negatif.',
      'Jika satu kasus menghasilkan $X > Y$ dan kasus lain menghasilkan $X < Y$, maka jawabannya "tidak dapat ditentukan".',
    ],
    formulaCards: [
      {
        id: 'pk-1',
        title: 'Sederhanakan Unsur Bersama',
        formula: 'A + B \\text{ vs } B + C \\iff A \\text{ vs } C',
        example: 'Jika $A = 18$, $C = 22$, maka $A + B < B + C$ tanpa perlu tahu nilai $B$.',
      },
      {
        id: 'pk-2',
        title: 'Jebakan Akar Kuadrat',
        formula: 'a^2 = k^2 \\implies a = +k \\text{ atau } a = -k',
        example: 'Jika $a^2 = 25$, maka $a$ bisa $+5$ atau $-5$; bandingkan dengan $Y = 3$ -> tidak dapat ditentukan.',
      },
    ],
    examples: [
      {
        prompt: 'Diketahui $X = 25\\%$ dari $200$ dan $Y = \\frac{180}{4}$. Bandingkan $X$ dan $Y$.',
        steps: [
          'Hitung $X = \\frac{1}{4} \\times 200 = 50$.',
          'Hitung $Y = \\frac{180}{4} = 45$.',
          'Karena $50 > 45$, maka $X > Y$.',
        ],
        answer: '$X > Y$',
      },
      {
        prompt: 'Jika $a^2 = 36$, $X = a$, dan $Y = 4$, bagaimana hubungan $X$ dan $Y$?',
        steps: [
          'Akar persamaan: $a = 6$ atau $a = -6$.',
          'Saat $a = 6$, $X > Y$. Saat $a = -6$, $X < Y$.',
          'Hasil tidak tunggal -> hubungan tidak dapat ditentukan.',
        ],
        answer: 'Hubungan $X$ dan $Y$ tidak dapat ditentukan.',
      },
    ],
    commonTraps: [
      'Langsung menganggap $a^2 = 16$ hanya bernilai $a = 4$ dan melupakan $a = -4$.',
      'Terburu-buru memilih $X > Y$ padahal ada opsi persamaan lebih spesifik atau sebaliknya.',
    ],
    timeTips: [
      'Taksir besar angka lebih dulu sebelum menghitung detail desimal (target 35-45 detik).',
    ],
  },
  {
    slug: 'tiu-soal-cerita',
    subtest: 'TIU',
    subGroup: 'TIU Numerik',
    category: 'Soal Cerita',
    summaryPoints: [
      'Kecepatan-Jarak-Waktu: $S = v \\times t$. Untuk berpapasan berangkat bersamaan, jumlahkan kecepatan ($v_1 + v_2$).',
      'Perbandingan senilai (jumlah barang vs biaya): gunakan kali silang $\\frac{a_1}{b_1} = \\frac{a_2}{b_2}$.',
      'Perbandingan berbalik nilai (pekerja vs hari): hasil kali selalu tetap ($P_1 \\times H_1 = P_2 \\times H_2$).',
      'Aritmetika sosial: Harga bayar setelah diskon $d\\%$ adalah $(100 - d)\\% \\times \\text{Harga awal}$.',
      'Peluang dasar: $P(A) = \\frac{n(A)}{n(S)}$.',
    ],
    formulaCards: [
      {
        id: 'sc-1',
        title: 'Waktu Berpapasan (Berangkat Sama)',
        formula: 't_{\\text{papasan}} = \\frac{S_{\\text{total}}}{v_1 + v_2}',
        example: 'Jarak 270 km, $v_1 = 50$, $v_2 = 40$ -> $t = \\frac{270}{90} = 3$ jam.',
      },
      {
        id: 'sc-2',
        title: 'Perbandingan Berbalik Nilai (Pekerja-Hari)',
        formula: 'P_1 \\times H_1 = P_2 \\times H_2',
        example: '6 pekerja x 20 hari = $P_2$ x 10 hari -> $P_2 = 12$ pekerja (tambahan = $12 - 6 = 6$).',
      },
    ],
    examples: [
      {
        prompt: 'Pekerjaan selesai oleh 8 orang dalam 18 hari. Berapa tambahan pekerja agar selesai dalam 9 hari?',
        steps: [
          'Total beban = $8 \\times 18 = 144$ orang-hari.',
          'Total pekerja untuk 9 hari = $144 / 9 = 16$ orang.',
          'Tambahan pekerja = $16 - 8 = 8$ orang.',
        ],
        answer: '8 orang',
      },
      {
        prompt: 'Harga tas Rp200.000 mendapat diskon 15%. Berapa harga yang harus dibayar?',
        steps: [
          'Diskon = $15\\% \\times 200.000 = \\text{Rp}30.000$.',
          'Harga bayar = $200.000 - 30.000 = \\text{Rp}170.000$.',
        ],
        answer: 'Rp170.000',
      },
    ],
    commonTraps: [
      'Menjawab "total pekerja" padahal soal menanyakan "tambahan pekerja".',
      'Tertukar antara perbandingan senilai dan berbalik nilai.',
    ],
    timeTips: [
      'Tulis langsung data angka + kata tanya ("tambahan", "harga akhir", "pukul berapa") sebelum mulai menghitung.',
    ],
  },

  // --- TIU FIGURAL ---
  {
    slug: 'tiu-figural-serial',
    subtest: 'TIU',
    subGroup: 'TIU Figural',
    category: 'Serial Gambar',
    summaryPoints: [
      'Serial gambar meminta kita memprediksi gambar berikutnya dari rangkaian 3-4 gambar berurutan.',
      'Pecah elemen gambar menjadi atribut terpisah: (1) rotasi sudut ($45^\\circ$, $90^\\circ$, $180^\\circ$), (2) pola arsiran/warna, (3) penambahan/pengurangan elemen atau titik.',
      'Lacak satu atribut dulu untuk mengeliminasi 2-3 opsi secara cepat, lalu cek atribut kedua untuk mengunci jawaban.',
    ],
    formulaCards: [
      {
        id: 'fs-1',
        title: 'Metode Lacak Per Atribut',
        formula: '\\text{Rotasi} \\to \\text{Arsiran} \\to \\text{Jumlah Elemen/Titik}',
        example: 'Panah berputar $+90^\\circ$ tiap langkah ($0^\\circ \\to 90^\\circ \\to 180^\\circ \\to 270^\\circ$) sambil titik naik 1 -> 2 -> 3 -> 4.',
      },
    ],
    examples: [
      {
        prompt: 'Perhatikan pola rotasi panah searah jarum jam sebesar 90 derajat tiap kotak:',
        svg: {
          kind: 'serial',
          caption: 'Contoh Serial Rotasi +90 derajat & Penambahan Titik',
          cells: [
            { label: '1', primitives: [{ shape: 'arrow', x: 50, y: 50, size: 30, rotation: 0, fill: 'none', dotCount: 1 }] },
            { label: '2', primitives: [{ shape: 'arrow', x: 50, y: 50, size: 30, rotation: 90, fill: 'half', dotCount: 2 }] },
            { label: '3', primitives: [{ shape: 'arrow', x: 50, y: 50, size: 30, rotation: 180, fill: 'striped', dotCount: 3 }] },
            { label: '?', primitives: [], missing: true },
          ],
        },
        steps: [
          'Cek arah panah: atas (0°) -> kanan (90°) -> bawah (180°) -> maka kotak ke-4 ke kiri (270°).',
          'Cek jumlah titik di bawah: 1 -> 2 -> 3 -> maka kotak ke-4 memiliki 4 titik.',
          'Cek arsiran: kosong -> setengah -> bergaris -> maka kotak ke-4 penuh (solid).',
        ],
        answer: 'Panah mengarah ke kiri (270°), arsiran penuh, dengan 4 titik.',
      },
      {
        prompt: 'Jika kotak 1, 2, 3 menampilkan segitiga berputar +45° setiap langkah dimulai dari 0°, berapa sudut kotak ke-4?',
        steps: [
          'Sudut berurutan: 0°, 45°, 90°, lalu +45° = 135°.',
        ],
        answer: 'Segitiga dengan rotasi 135° searah jarum jam.',
      },
    ],
    commonTraps: [
      'Terkecoh arah rotasi searah jarum jam (CW) vs berlawanan jarum jam (CCW).',
      'Hanya mengecek bentuk utama dan melupakan jumlah titik kecil atau jenis arsiran.',
    ],
    timeTips: [
      'Gunakan teknik eliminasi opsi: begitu rotasi pasti ke kiri, langsung coret semua opsi yang arahnya salah (hemat 20 detik).',
    ],
  },
  {
    slug: 'tiu-figural-analogi',
    subtest: 'TIU',
    subGroup: 'TIU Figural',
    category: 'Analogi Gambar',
    summaryPoints: [
      'Analogi gambar (A : B = C : ?) mencari hubungan transformasi yang identik dari A ke B lalu menerapkannya dari C ke ?.',
      'Jenis transformasi umum: rotasi tetap, pencerminan (horizontal/vertikal), pembalikan warna/arsiran (kosong <-> penuh), perubahan ukuran, dan penambahan elemen.',
    ],
    formulaCards: [
      {
        id: 'fa-1',
        title: 'Aturan Transformasi A -> B',
        formula: 'T(A) = B \\implies ? = T(C)',
        example: 'Jika A -> B memutar $+90^\\circ$ dan membalik arsiran kosong jadi penuh, terapkan persis sama pada C.',
      },
    ],
    examples: [
      {
        prompt: 'Amati transformasi pasangan A ke B lalu terapkan pada C:',
        svg: {
          kind: 'analogy',
          caption: 'Contoh Analogi: Rotasi +90°, Arsiran Kosong -> Penuh, Titik +1',
          cells: [
            { label: 'A', primitives: [{ shape: 'arrow', x: 50, y: 50, size: 30, rotation: 0, fill: 'none', dotCount: 1 }] },
            { label: 'B', primitives: [{ shape: 'arrow', x: 50, y: 50, size: 30, rotation: 90, fill: 'solid', dotCount: 2 }] },
            { label: 'C', primitives: [{ shape: 'triangle', x: 50, y: 50, size: 30, rotation: 0, fill: 'none', dotCount: 2 }] },
            { label: '?', primitives: [], missing: true },
          ],
        },
        steps: [
          'Dari A ke B: bentuk tetap, berputar +90°, arsiran kosong menjadi penuh, titik bertambah +1 (1 -> 2).',
          'Terapkan pada C (segitiga 0°, kosong, 2 titik): hasil = segitiga 90°, arsiran penuh, 3 titik.',
        ],
        answer: 'Segitiga berputar 90°, arsiran penuh (solid), dengan 3 titik.',
      },
      {
        prompt: 'Jika A -> B mencerminkan gambar dan membalik arsiran bergaris menjadi kosong, apa hasil pada C (panah bergaris menghadap kanan)?',
        steps: [
          'Cerminkan horizontal: panah kanan menjadi panah kiri.',
          'Ubah arsiran bergaris menjadi kosong.',
        ],
        answer: 'Panah menghadap kiri dengan arsiran kosong.',
      },
    ],
    commonTraps: [
      'Memilih gambar yang bentuknya sama dengan A padahal seharusnya mempertahankan bentuk C.',
      'Lupa menerapkan salah satu dari dua perubahan (misal rotasi benar tapi arsiran belum dibalik).',
    ],
    timeTips: [
      'Cek dulu perubahan paling mencolok (warna/arsiran), baru periksa rotasi dan detail kecil.',
    ],
  },
  {
    slug: 'tiu-figural-matriks',
    subtest: 'TIU',
    subGroup: 'TIU Figural',
    category: 'Matriks Gambar',
    summaryPoints: [
      'Matriks gambar 3x3 adalah format penalaran figural utama yang menguji pola distribusi per baris dan per kolom.',
      'Pola paling sering muncul: prinsip kelengkapan (setiap baris dan kolom memuat 3 bentuk berbeda dan 3 jenis arsiran berbeda, mirip Sudoku).',
      'Pola lain: penjumlahan/pengurangan elemen antar kolom, atau rotasi progresif dari kiri ke kanan.',
    ],
    formulaCards: [
      {
        id: 'fm-1',
        title: 'Prinsip Kelengkapan 3x3 (Latin Square)',
        formula: '\\text{Tiap Baris} = \\{\\text{3 Bentuk Unik}\\} \\land \\{\\text{3 Arsiran Unik}\\}',
        example: 'Jika Baris 3 sudah punya Lingkaran dan Persegi, maka kotak "?" pasti berisi Segitiga.',
      },
    ],
    examples: [
      {
        prompt: 'Amati distribusi bentuk dan arsiran pada matriks 3x3 berikut:',
        svg: {
          kind: 'matrix',
          cols: 3,
          caption: 'Contoh Matriks Gambar 3x3 (Distribusi Bentuk, Arsiran, dan Titik)',
          cells: [
            { primitives: [{ shape: 'circle', x: 50, y: 50, size: 28, fill: 'none', dotCount: 1 }] },
            { primitives: [{ shape: 'square', x: 50, y: 50, size: 28, fill: 'solid', dotCount: 2 }] },
            { primitives: [{ shape: 'triangle', x: 50, y: 50, size: 28, fill: 'striped', dotCount: 3 }] },
            { primitives: [{ shape: 'square', x: 50, y: 50, size: 28, fill: 'striped', dotCount: 1 }] },
            { primitives: [{ shape: 'triangle', x: 50, y: 50, size: 28, fill: 'none', dotCount: 2 }] },
            { primitives: [{ shape: 'circle', x: 50, y: 50, size: 28, fill: 'solid', dotCount: 3 }] },
            { primitives: [{ shape: 'triangle', x: 50, y: 50, size: 28, fill: 'solid', dotCount: 1 }] },
            { primitives: [{ shape: 'circle', x: 50, y: 50, size: 28, fill: 'striped', dotCount: 2 }] },
            { label: '?', primitives: [], missing: true },
          ],
        },
        steps: [
          'Cek bentuk Baris 3: sudah ada segitiga dan lingkaran -> yang hilang adalah persegi.',
          'Cek arsiran Baris 3: sudah ada penuh (solid) dan bergaris (striped) -> yang hilang adalah kosong (none).',
          'Cek titik Kolom 3: semua sel di Kolom 3 memiliki 3 titik.',
        ],
        answer: 'Persegi dengan arsiran kosong dan 3 titik.',
      },
      {
        prompt: 'Pada matriks 3x3 yang elemennya bertambah +1 dari Kolom 1 ke Kolom 2 lalu Kolom 3, jika Baris 3 memiliki 2 garis (K1) dan 3 garis (K2), berapa isi K3?',
        steps: [
          'Pola mendatar per baris: jumlah elemen bertambah +1 tiap kolom.',
          'Maka K3 = 3 + 1 = 4 garis.',
        ],
        answer: '4 garis.',
      },
    ],
    commonTraps: [
      'Hanya memeriksa pola baris tanpa mengecek konsistensi pola kolom (misal jumlah titik atau rotasi).',
    ],
    timeTips: [
      'Pecah 3 cek cepat (10 detik per atribut): bentuk yang belum ada -> arsiran yang belum ada -> jumlah titik/rotasi.',
    ],
  },
  {
    slug: 'tiu-verbal-analogi',
    subtest: 'TIU',
    subGroup: 'TIU Verbal',
    category: 'Verbal Analogi',
    summaryPoints: [
      'Verbal Analogi mengukur kemampuan menemukan kesetaraan hubungan makna antara dua pasang kata atau dua struktur kalimat.',
      'Jenis relasi yang sering muncul: alat-fungsi, profesi-objek kerja, sebab-akibat, bagian-keseluruhan, bahan-produk, intensitas, dan sinonim/antonim.',
      'Kunci utamanya adalah menyusun kalimat penghubung yang tepat dan mempertahankan arah urutan kata (kiri ke kanan).',
    ],
    formulaCards: [
      {
        id: 'ana-1',
        title: 'Kesetaraan Relasi & Arah',
        formula: 'A : B = C : D \\iff \\text{Relasi}(A \\to B) = \\text{Relasi}(C \\to D)',
        example: 'Stetoskop : Dokter = Teleskop : Astronom (alat -> profesi).',
      },
    ],
    examples: [
      {
        prompt: 'SEISMOGRAF : GEMPA = ANEMOMETER : ...',
        steps: [
          'Susun kalimat penghubung: "Seismograf adalah alat untuk mengukur gempa."',
          'Terapkan ke kanan: "Anemometer adalah alat untuk mengukur kecepatan angin."',
        ],
        answer: 'ANGIN',
      },
      {
        prompt: 'HANGAT : PANAS = GERIMIS : ...',
        steps: [
          'Relasi intensitas: hangat adalah tingkat lebih ringan dari panas.',
          'Tingkat lebih kuat dari gerimis adalah badai / hujan lebat.',
        ],
        answer: 'BADAI',
      },
    ],
    commonTraps: [
      'Tertukar arah relasi (misalnya kiri profesi -> alat, tetapi memilih opsi kanan alat -> profesi).',
      'Memilih kata yang hanya satu tema tanpa relasi persis sama.',
    ],
    timeTips: [
      'Selalu ucapkan kalimat penghubung dalam hati dan langsung eliminasi opsi yang arah relasinya terbalik.',
    ],
  },
  {
    slug: 'tiu-penalaran-induktif',
    subtest: 'TIU',
    subGroup: 'TIU Verbal',
    category: 'Penalaran Induktif',
    summaryPoints: [
      'Penalaran Induktif menarik generalisasi, hipotesis penjelasan, prediksi tren, atau evaluasi argumen (memperkuat/memperlemah) berdasarkan fakta dan data khusus.',
      'Berbeda dari silogisme deduktif yang bersifat pasti mutlak, simpulan induktif bersifat probabilistik dan harus proporsional dengan bukti.',
      'Waspadai perbedaan antara korelasi (terjadi bersamaan) dan kausalitas (sebab-akibat langsung).',
    ],
    formulaCards: [
      {
        id: 'ind-1',
        title: 'Kaidah Evaluasi Argumen Induktif',
        formula: '\\text{Fakta Khusus} \\xrightarrow{\\text{Induksi}} \\text{Generalisasi Terukur (Non-Mutlak)}',
        example: '82% responden lulus rutin simulasi -> latihan rutin cenderung berkorelasi positif dengan kelulusan.',
      },
    ],
    examples: [
      {
        prompt: 'Setelah sistem antrean daring aktif, waktu tunggu turun dari 48 menit ke 14 menit dan jumlah layanan naik 35%. Apa simpulan paling didukung fakta?',
        steps: [
          'Amati dua fakta konkret: waktu tunggu lebih singkat dan kapasitas layanan naik.',
          'Hindari opsi yang menambah klaim di luar teks (misal tunjangan naik atau pasti berhasil di semua kota).',
        ],
        answer: 'Sistem antrean daring berkontribusi pada peningkatan efisiensi dan kapasitas layanan harian.',
      },
      {
        prompt: 'Bagaimana cara memperlemah klaim bahwa lampu jalan adalah penyebab tunggal turunnya kecelakaan malam hari?',
        steps: [
          'Cari faktor penyebab alternatif yang terjadi pada periode waktu yang sama.',
          'Misalnya: perbaikan jalan berlubang dan pemasangan pita kejut pada bulan yang sama.',
        ],
        answer: 'Menunjukkan adanya intervensi keselamatan lain pada periode yang sama.',
      },
    ],
    commonTraps: [
      'Terjebak memilih opsi berklaim mutlak ("selalu", "pasti 100%", "semua") padahal data hanya dari sampel terbatas.',
      'Menganggap dua fenomena yang naik bersamaan pasti saling menyebabkan langsung.',
    ],
    timeTips: [
      'Coret dulu opsi yang mengandung kata ekstrem atau topik baru yang tidak disinggung dalam paragraf fakta.',
    ],
  },
  {
    slug: 'tiu-kecukupan-data',
    subtest: 'TIU',
    subGroup: 'TIU Numerik',
    category: 'Kecukupan Data',
    summaryPoints: [
      'Soal Kecukupan Data tidak selalu meminta hasil akhir; fokus utamanya adalah menilai apakah informasi pada pernyataan (1) dan/atau (2) cukup untuk menentukan jawaban tunggal.',
      'Uji pernyataan (1) secara terpisah dahulu, lalu uji pernyataan (2) secara terpisah (lupakan sementara isi pernyataan (1)).',
      'Gabungkan (1) dan (2) hanya apabila masing-masing secara sendiri belum menghasilkan jawaban tunggal.',
    ],
    formulaCards: [
      {
        id: 'ds-1',
        title: 'Alur Keputusan 3 Langkah',
        formula: '\\text{Uji } (1) \\to \\text{Uji } (2) \\to \\text{Jika keduanya gagal, uji } (1)+(2)',
        example: 'x + y = 10 dan x - y = 4 -> 2 persamaan unik 2 variabel -> cukup bersama-sama.',
      },
    ],
    examples: [
      {
        prompt: 'Berapakah nilai x jika (1) x + y = 12 dan (2) x - y = 4?',
        steps: [
          'Cek (1) saja: banyak pasangan (x, y) -> tidak cukup.',
          'Cek (2) saja: banyak pasangan (x, y) -> tidak cukup.',
          'Gabungkan (1)+(2): 2x = 16 -> x = 8 (tunggal).',
        ],
        answer: 'DUA pernyataan BERSAMA-SAMA cukup, tetapi SATU pernyataan SAJA tidak cukup.',
      },
      {
        prompt: 'Berapakah panjang sisi persegi s > 0 jika (1) keliling 24 m dan (2) luas 36 m^2?',
        steps: [
          'Cek (1) saja: 4s = 24 -> s = 6 (cukup).',
          'Cek (2) saja: s^2 = 36 dengan s > 0 -> s = 6 (cukup).',
        ],
        answer: 'Pernyataan (1) SAJA cukup dan pernyataan (2) SAJA juga cukup.',
      },
    ],
    commonTraps: [
      'Terbawa membawa informasi pernyataan (1) saat sedang menguji pernyataan (2) sendirian.',
      'Mengira dua persamaan selalu cukup padahal persamaan kedua hanya kelipatan persamaan pertama.',
    ],
    timeTips: [
      'Begitu yakin ada solusi tunggal (1 variabel 1 persamaan linear), tidak perlu membuang waktu menghitung angka desimalnya.',
    ],
  },
  {
    slug: 'tiu-figural-ketidaksamaan',
    subtest: 'TIU',
    subGroup: 'TIU Figural',
    category: 'Figural Ketidaksamaan',
    summaryPoints: [
      'Figural Ketidaksamaan meminta peserta menemukan 1 gambar yang melanggar kesamaan pola dari 4 gambar lainnya.',
      'Perbedaan biasanya terletak pada salah satu atribut: jenis bangun, pola arsiran/isi, jumlah titik/elemen, simetri, atau sudut rotasi.',
      'Bandingkan keempat gambar yang seragam terlebih dahulu untuk memastikan aturan mayoritasnya konsisten.',
    ],
    formulaCards: [
      {
        id: 'fbeda-1',
        title: 'Cek 4 Atribut Cepat',
        formula: '\\text{Atribut} = \\{\\text{Bentuk}, \\text{Arsiran}, \\text{Jumlah Elemen}, \\text{Rotasi}\\}',
        example: '4 gambar berarsiran solid dan 1 gambar berarsiran bergaris -> gambar bergaris adalah jawabannya.',
      },
    ],
    examples: [
      {
        prompt: 'Dari 5 gambar bangun datar, 4 gambar memiliki arsiran penuh (solid) dan 1 gambar memiliki arsiran bergaris (striped). Mana yang berbeda?',
        steps: [
          'Identifikasi kesamaan mayoritas: 4 gambar berarsiran penuh.',
          'Satu gambar menyimpang pada atribut arsiran (bergaris).',
        ],
        answer: 'Gambar dengan arsiran bergaris.',
      },
      {
        prompt: 'Empat panah mengarah tegak lurus (0, 90, 180, 270 derajat) dan satu panah miring 45 derajat. Mana yang berbeda?',
        steps: [
          'Kelompok mayoritas mengikuti rotasi kelipatan 90 derajat.',
          'Panah miring 45 derajat menyimpang dari aturan rotasi mayoritas.',
        ],
        answer: 'Panah dengan sudut rotasi 45 derajat.',
      },
    ],
    commonTraps: [
      'Mengira rotasi 90/180/270 derajat adalah bentuk berbeda padahal hanya bangun identik yang diputar.',
    ],
    timeTips: [
      'Pindai atribut paling mencolok lebih dulu: arsiran -> jumlah titik -> bentuk -> arah rotasi.',
    ],
  },
];

