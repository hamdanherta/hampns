import type { MateriEntry } from '../../types';

export const MATERI_TKP: MateriEntry[] = [
  {
    slug: 'tkp-pelayanan-publik',
    subtest: 'TKP',
    subGroup: 'TKP',
    category: 'Pelayanan Publik',
    summaryPoints: [
      'Orientasi utama: kepentingan dan kepuasan masyarakat dalam koridor aturan/SOP yang sah.',
      'Ciri opsi bernilai 5: ramah, tenang saat dikomplain, proaktif membantu kelompok rentan/disabilitas, transparan soal kendala, dan langsung memberi solusi nyata.',
      'Cara membedakan poin 5 vs 4: poin 4 biasanya sopan dan patuh aturan tapi masih pasif/menyerahkan ke pihak lain; poin 5 langsung mengambil inisiatif solutif sekaligus menjaga sistem jangka panjang.',
    ],
    formulaCards: [
      {
        id: 'pp-1',
        title: 'Rumus Skor 5 Pelayanan Publik',
        formula: '\\text{Ramah} + \\text{Solusi Langsung} + \\text{Taat SOP} + \\text{Inklusif}',
        example: 'Saat sistem antrean error, umumkan terbuka + siapkan jalur manual sementara + koordinasi IT.',
      },
    ],
    examples: [
      {
        prompt: 'Warga marah karena berkas kurang lengkap. Mana beda opsi poin 5 vs poin 4?',
        steps: [
          'Opsi poin 4: menjelaskan aturan dengan tenang tanpa terpancing emosi (baik, tetapi berhenti di aturan).',
          'Opsi poin 5: menenangkan warga dengan empati, menjelaskan kekurangan secara rinci, dan memandu cara melengkapinya.',
        ],
        answer: 'Pilih opsi yang tenang, empatik, dan langsung memandu solusi melengkapi berkas.',
      },
      {
        prompt: 'Pemohon penyandang disabilitas kesulitan naik ke loket lantai 2 tanpa lift. Apa opsi terbaik?',
        steps: [
          'Hindari opsi yang menyuruh pulang atau merepotkan keluarga.',
          'Petugas jemput bola turun melayani di lantai 1 sekaligus mengusulkan fasilitas prioritas permanen.',
        ],
        answer: 'Turun melayani langsung di lantai 1 dan mengusulkan layanan prioritas lantai dasar.',
      },
    ],
    commonTraps: [
      'Memilih opsi yang melanggar SOP (misal meloloskan berkas tak lengkap) demi membuat warga senang.',
      'Memilih opsi kaku sesuai jam/prosedur tanpa empati pada kondisi darurat/kelompok rentan.',
    ],
    timeTips: [
      'Soal TKP panjang (45 soal): baca kalimat pertanyaan terakhir dulu, lalu pindai kata kunci aksi proaktif di opsi A-E (target 45-55 detik).',
    ],
  },
  {
    slug: 'tkp-jejaring-kerja',
    subtest: 'TKP',
    subGroup: 'TKP',
    category: 'Jejaring Kerja',
    summaryPoints: [
      'Mengukur kemampuan membangun kemitraan, kolaborasi lintas bidang, komunikasi dua arah, dan saling menopang demi tujuan bersama.',
      'Ciri opsi bernilai 5: membuka dialog setara, menyepakati peran sejak awal, membantu rekan yang terkendala tanpa menyalahkan, dan merawat hubungan jangka panjang.',
      'Beda poin 5 vs 4: poin 4 fokus menyelesaikan bagian sendiri atau berkomunikasi satu arah; poin 5 aktif menjembatani dan mencari solusi win-win.',
    ],
    formulaCards: [
      {
        id: 'jk-1',
        title: 'Rumus Skor 5 Jejaring Kerja',
        formula: '\\text{Komunikasi Dua Arah} + \\text{Sinergi Lintas Unit} + \\text{Solusi Bersama}',
        example: 'Saat format data mitra beda, ajak diskusi singkat menyepakati jembatan format yang memudahkan kedua pihak.',
      },
    ],
    examples: [
      {
        prompt: 'Dua rekan tim berselisih soal pembagian tugas hingga enggan berkomunikasi. Sikap bernilai 5?',
        steps: [
          'Hindari memihak atau melapor langsung untuk menghukum.',
          'Opsi poin 4: menasihati terpisah. Opsi poin 5: memfasilitasi dialog netral agar kembali menyepakati peran demi tujuan tim.',
        ],
        answer: 'Memfasilitasi dialog netral keduanya untuk kembali menyepakati pembagian tugas bersama.',
      },
      {
        prompt: 'Proyek lintas instansi selesai sukses. Cara terbaik merawat jejaring?',
        steps: [
          'Bandingkan ucapan formal ke pimpinan saja (poin 4) vs apresiasi tulus ke seluruh mitra + berbagi hasil + komunikasi berkala (poin 5).',
        ],
        answer: 'Mengapresiasi seluruh mitra, membagikan hasil bersama, dan menjaga komunikasi profesional berkala.',
      },
    ],
    commonTraps: [
      'Mengambil alih seluruh kerja tim sendiri karena menganggap lebih cepat (menghilangkan nilai kolaborasi).',
      'Menegur rekan di depan umum atau di grup besar yang justru merusak solidaritas.',
    ],
    timeTips: [
      'Singkirkan cepat opsi yang bernuansa ego sektoral ("bukan tugas saya", "lapor atasan langsung", "kerjakan sendiri saja").',
    ],
  },
  {
    slug: 'tkp-sosial-budaya',
    subtest: 'TKP',
    subGroup: 'TKP',
    category: 'Sosial Budaya',
    summaryPoints: [
      'Menilai kepekaan terhadap kemajemukan suku, agama, adat, bahasa, gender, dan lintas generasi.',
      'Ciri opsi bernilai 5: menghormati kearifan lokal, berpartisipasi aktif dalam gotong royong, mencegah ejekan/stereotip secara santun, dan menciptakan ruang inklusif.',
      'Beda poin 5 vs 4: poin 4 bersifat pasif-toleran (tidak mengganggu); poin 5 aktif membaur, mendukung, dan menjaga harmoni sosial.',
    ],
    formulaCards: [
      {
        id: 'sb-1',
        title: 'Rumus Skor 5 Sosial Budaya',
        formula: '\\text{Toleransi Aktif} + \\text{Hormat Kearifan Lokal} + \\text{Inklusif}',
        example: 'Menyiapkan menu rapat yang mempertimbangkan pantangan keyakinan seluruh peserta.',
      },
    ],
    examples: [
      {
        prompt: 'Rekan kerja menirukan logat daerah teman lain sebagai bahan candaan. Mana tindakan poin 5?',
        steps: [
          'Opsi poin 4: tidak ikut tertawa dan mengalihkan topik.',
          'Opsi poin 5: mengingatkan secara santun bahwa logat daerah adalah kekayaan budaya yang patut dihormati.',
        ],
        answer: 'Mengingatkan dengan santun agar menghormati keberagaman logat dan tidak menjadikannya olok-olok.',
      },
      {
        prompt: 'Warga setempat memiliki intonasi bicara keras padahal bukan sedang marah. Sikap adaptasi terbaik?',
        steps: [
          'Pahami konteks budaya setempat tanpa menghakimi dengan standar daerah asal sendiri.',
        ],
        answer: 'Memahami sebagai karakter budaya setempat dan tetap merespons secara tenang serta profesional.',
      },
    ],
    commonTraps: [
      'Bersikap apatis/diam saja atas nama "tidak mau ikut campur" saat ada stereotip atau pengucilan.',
      'Memaksakan kebiasaan daerah asal di tempat penugasan baru.',
    ],
    timeTips: [
      'Pilih opsi yang membangun kebersamaan lintas latar belakang tanpa mengorbankan prinsip kebangsaan.',
    ],
  },
  {
    slug: 'tkp-tik',
    subtest: 'TKP',
    subGroup: 'TKP',
    category: 'TIK',
    summaryPoints: [
      'Mengukur kemauan beradaptasi dengan teknologi baru, memanfaatkan TIK untuk efisiensi kerja, serta menjaga keamanan siber dan etika digital.',
      'Ciri opsi bernilai 5: cepat mempelajari sistem baru + membantu rekan, menerapkan keamanan (kunci layar, anti-phishing, 2FA, software legal), dan memverifikasi hasil teknologi secara mandiri.',
      'Beda poin 5 vs 4: poin 4 mengamankan/mempelajari untuk diri sendiri; poin 5 juga melindungi tim/instansi dan membangun efisiensi berkelanjutan.',
    ],
    formulaCards: [
      {
        id: 'tik-1',
        title: 'Rumus Skor 5 TIK',
        formula: '\\text{Adaptif} + \\text{Efisien} + \\text{Aman Siber} + \\text{Etis}',
        example: 'Saat menerima tautan phishing, jangan klik + verifikasi IT + peringatkan rekan satu kantor.',
      },
    ],
    examples: [
      {
        prompt: 'Beredar file .apk mencurigakan di grup kerja dari nomor asing. Apa opsi poin 5?',
        steps: [
          'Opsi poin 4: mengabaikan dan tidak mengunduh untuk diri sendiri.',
          'Opsi poin 5: tidak mengunduh, memperingatkan grup soal bahaya malware, dan meminta admin menghapus pesan.',
        ],
        answer: 'Tidak mengunduh, memperingatkan anggota grup, dan meminta admin menghapus pesan berbahaya.',
      },
      {
        prompt: 'Bagaimana memanfaatkan teknologi AI secara bijak untuk draf surat dinas?',
        steps: [
          'Jaga kerahasiaan data (jangan unggah data rahasia/pribadi) dan tetap lakukan verifikasi fakta serta aturan oleh manusia.',
        ],
        answer: 'Memakai sebagai alat bantu draf tanpa data rahasia lalu memverifikasi isi dan aturan secara mandiri.',
      },
    ],
    commonTraps: [
      'Menggunakan software bajakan atau layanan publik tanpa privasi demi cepat selesai.',
      'Menganggap cukup aman untuk diri sendiri tanpa memperingatkan rekan terhadap ancaman phishing/malware.',
    ],
    timeTips: [
      'Pada kasus teknologi, cek dua syarat sekaligus: apakah produktif DAN apakah aman secara data/hukum?',
    ],
  },
  {
    slug: 'tkp-profesionalisme',
    subtest: 'TKP',
    subGroup: 'TKP',
    category: 'Profesionalisme',
    summaryPoints: [
      'Berfokus pada tanggung jawab tuntas, disiplin, objektivitas berbasis data, manajemen prioritas, menjaga rahasia jabatan, dan netralitas ASN.',
      'Ciri opsi bernilai 5: memisahkan kepentingan pribadi dari dinas, konsisten bekerja meski tak diawasi, terbuka pada evaluasi untuk perbaikan terukur, dan berani menyampaikan kebenaran berbasis data secara santun.',
      'Beda poin 5 vs 4: poin 4 menyelesaikan tugas sendiri dengan baik; poin 5 menambahkan perencanaan prioritas, komunikasi jelas, dan menjaga akuntabilitas mutu.',
    ],
    formulaCards: [
      {
        id: 'pro-1',
        title: 'Rumus Skor 5 Profesionalisme',
        formula: '\\text{Tuntas \\& Akurat} + \\text{Skala Prioritas} + \\text{Objektif Data} + \\text{Netral}',
        example: 'Saat ada 2 tenggat bersamaan, susun prioritas, komunikasikan estimasi, dan selesaikan keduanya dengan akurat.',
      },
    ],
    examples: [
      {
        prompt: 'Ada selisih kecil pada rekap laporan keuangan kegiatan. Apa tindakan poin 5?',
        steps: [
          'Hindari menutup selisih dengan uang pribadi (merusak akurasi pembukuan) atau mengubah angka.',
          'Telusuri bukti transaksi sampai penyebab ketemu dan tercatat akurat sebelum laporan diserahkan.',
        ],
        answer: 'Menelusuri ulang seluruh bukti transaksi hingga selisih ditemukan dan dibetulkan secara akurat.',
      },
      {
        prompt: 'Sahabat dekat ikut seleksi proposal yang Anda nilai, tetapi proposal tim lain lebih unggul. Keputusan Anda?',
        steps: [
          'Terapkan objektivitas penuh berbasis kriteria resmi tanpa konflik kepentingan.',
        ],
        answer: 'Menilai objektif sesuai kriteria resmi dan memilih proposal yang paling memenuhi syarat dan manfaat publik.',
      },
    ],
    commonTraps: [
      'Memilih lembur tanpa batas atau mengorbankan ketelitian demi cepat selesai.',
      'Mengira netralitas ASN hanya berlaku saat memakai seragam di jam kerja.',
    ],
    timeTips: [
      'Selalu pilih opsi yang terukur, komunikatif ke atasan/tim, dan tidak mengorbankan akurasi maupun prosedur.',
    ],
  },
  {
    slug: 'tkp-anti-radikalisme',
    subtest: 'TKP',
    subGroup: 'TKP',
    category: 'Anti-Radikalisme',
    summaryPoints: [
      'Menilai komitmen kebangsaan, moderasi beragama, kewaspadaan dini terhadap infiltrasi paham ekstrem, penolakan segala bentuk kekerasan, serta literasi anti-hoaks.',
      'Ciri opsi bernilai 5: menolak tegas paham ekstrem/intoleran secara tenang dan dialogis, tidak menyebarkan konten provokatif/teror, serta melapor ke jalur resmi/pimpinan bila ada indikasi membahayakan.',
      'Beda poin 5 vs 4: poin 4 hanya menolak/diam untuk diri sendiri; poin 5 aktif memberi edukasi sejuk dan menggunakan saluran pelaporan resmi bila diperlukan.',
    ],
    formulaCards: [
      {
        id: 'ar-1',
        title: '4 Pilar Moderasi Beragama',
        formula: '\\text{Komitmen Kebangsaan} + \\text{Toleransi} + \\text{Anti-Kekerasan} + \\text{Ramah Budaya}',
        example: 'Teguh menjalankan agama sendiri sambil menghormati keyakinan lain dan taat konstitusi NKRI.',
      },
    ],
    examples: [
      {
        prompt: 'Rekan mengajak mengikuti pertemuan tertutup yang menolak hukum negara dan Pancasila. Apa opsi poin 5?',
        steps: [
          'Opsi poin 4: menolak dan berdiskusi pribadi saja.',
          'Opsi poin 5: menolak tegas, mengingatkan sumpah ASN pada Pancasila/UUD 1945, dan melapor objektif ke pimpinan/unit pembinaan.',
        ],
        answer: 'Menolak tegas, mengingatkan komitmen kebangsaan ASN, dan melaporkan secara objektif kepada pimpinan.',
      },
      {
        prompt: 'Kerabat muda mulai menarik diri dan mengonsumsi konten pembenaran kekerasan. Bagaimana langkah terbaik?',
        steps: [
          'Hindari memarahi secara represif (membuat makin tertutup) atau membiarkan.',
          'Lakukan pendekatan empatik-dialogis bersama keluarga dan tokoh agama moderat.',
        ],
        answer: 'Mendekati secara empatik dan dialogis dengan melibatkan keluarga serta tokoh agama moderat.',
      },
    ],
    commonTraps: [
      'Memilih membalas provokasi dengan makian kasar (justru memicu konflik baru).',
      'Ikut meneruskan video kekerasan atau ceramah provokatif dengan alasan "biar orang lain waspada".',
    ],
    timeTips: [
      'Cari kombinasi 3 ciri pada opsi poin 5: tegas menolak ekstremisme + cara santun/dialogis + melapor jalur resmi bila membahayakan.',
    ],
  },
];
