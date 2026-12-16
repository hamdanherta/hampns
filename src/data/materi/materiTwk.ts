import type { MateriEntry } from '../../types';

export const MATERI_TWK: MateriEntry[] = [
  {
    slug: 'twk-nasionalisme',
    subtest: 'TWK',
    subGroup: 'TWK',
    category: 'Nasionalisme',
    summaryPoints: [
      'Nasionalisme Indonesia berlandaskan Pancasila: mencintai bangsa sendiri sambil menghormati bangsa lain (bukan chauvinisme).',
      'Tonggak sejarah kebangsaan: Kebangkitan Nasional 1908 (organisasi modern), Sumpah Pemuda 1928 (persatuan lintas daerah), Proklamasi 1945 (kemerdekaan berdaulat).',
      'ASN berperan sebagai perekat dan pemersatu bangsa: bersikap netral, nondiskriminatif, dan menolak primordialisme sempit.',
      'Wujud kontemporer: mendukung produk dalam negeri (P3DN), taat pajak, menjaga ruang publik dari hoaks SARA, serta selektif terhadap budaya global.',
    ],
    formulaCards: [
      {
        id: 'nas-1',
        title: 'Nasionalisme vs Chauvinisme',
        formula: '\\text{Nasionalisme} = \\text{Cinta Bangsa} + \\text{Hormat Bangsa Lain}',
        example: 'Bangga memakai produk lokal tanpa merendahkan karya negara lain.',
      },
      {
        id: 'nas-2',
        title: 'Trigatra Bangun Bahasa',
        formula: '\\text{Utamakan Bahasa Indonesia} + \\text{Lestarikan Daerah} + \\text{Kuasai Asing}',
        example: 'Dokumen resmi memakai Bahasa Indonesia baku, sementara adat daerah tetap dihargai.',
      },
    ],
    examples: [
      {
        prompt: 'Warga dari berbagai suku datang mengurus layanan di loket yang sama. Bagaimana wujud nasionalisme petugas?',
        steps: [
          'Identifikasi nilai inti: kesetaraan warga negara dan peran ASN sebagai perekat bangsa.',
          'Eliminasi opsi yang memberi perlakuan khusus berdasarkan kesamaan daerah (primordialisme).',
          'Pilih layanan yang setara sesuai antrean dengan komunikasi ramah dan inklusif.',
        ],
        answer: 'Melayani semua pemohon secara adil sesuai prosedur tanpa membedakan suku atau asal daerah.',
      },
      {
        prompt: 'Mengapa Sumpah Pemuda 1928 dianggap titik balik perjuangan Indonesia?',
        steps: [
          'Bandingkan corak perjuangan sebelum 1928 (bersifat kedaerahan dan terpisah) dengan sesudah 1928.',
          'Ikrar satu tanah air, satu bangsa, dan bahasa persatuan menyatukan visi kebangsaan nasional.',
        ],
        answer: 'Mengubah perjuangan kedaerahan menjadi gerakan kebangsaan Indonesia yang bersatu.',
      },
    ],
    commonTraps: [
      'Terkecoh antara nasionalisme dengan sikap menutup diri total dari kerja sama internasional (isolasionisme/chauvinisme).',
      'Menganggap pelestarian bahasa daerah bertentangan dengan Bahasa Indonesia sebagai bahasa persatuan.',
    ],
    timeTips: [
      'Baca dulu pertanyaan inti di kalimat terakhir soal kasus TWK, baru pindai konteks narasi (target 40-50 detik per soal).',
    ],
  },
  {
    slug: 'twk-integritas',
    subtest: 'TWK',
    subGroup: 'TWK',
    category: 'Integritas',
    summaryPoints: [
      'Integritas berarti konsistensi antara ucapan, tindakan, nilai moral, dan aturan hukum, baik saat diawasi maupun tidak.',
      'Sembilan nilai anti-korupsi: jujur, peduli, mandiri, disiplin, tanggung jawab, kerja keras, sederhana, berani, dan adil.',
      'Gratifikasi terkait jabatan wajib ditolak; jika tidak sempat ditolak langsung, wajib dilaporkan ke UPG instansi atau KPK sesuai batas waktu ketentuan.',
      'Konflik kepentingan (misal saudara ikut tender) wajib dideklarasikan secara terbuka disertai pengunduran diri dari posisi pengambil keputusan.',
    ],
    formulaCards: [
      {
        id: 'int-1',
        title: 'Penanganan Gratifikasi',
        formula: '\\text{Bisa Ditolak} \\Rightarrow \\text{Tolak Sopan};\\quad \\text{Terlanjur Diterima} \\Rightarrow \\text{Lapor UPG/KPK}',
        example: 'Parsel rekanan yang dikirim saat dinas luar kota wajib segera dilaporkan ke UPG/KPK.',
      },
      {
        id: 'int-2',
        title: 'Rumus Konflik Kepentingan',
        formula: '\\text{Ada Hubungan Keluarga/Pribadi} \\Rightarrow \\text{Deklarasi} + \\text{Mundur dari Panitia}',
        example: 'Mundur dari panitia lelang jika perusahaan kerabat ikut menjadi peserta.',
      },
    ],
    examples: [
      {
        prompt: 'Pemohon memberikan uang ucapan terima kasih setelah izinnya terbit tepat waktu. Apa tindakan yang benar?',
        steps: [
          'Periksa kaitan pemberian dengan jabatan: uang diberikan karena tugas layanan dinas.',
          'Meski izin sudah selesai dan tidak merugikan pihak lain, penerimaan tetap termasuk gratifikasi dilarang.',
        ],
        answer: 'Menolak dengan sopan dan menjelaskan bahwa pelayanan merupakan kewajiban dinas tanpa pungutan.',
      },
      {
        prompt: 'Atasan meminta menaikkan nominal kuitansi rapat untuk kas tim. Bagaimana sikap berintegritas?',
        steps: [
          'Kenali pelanggaran: penggelembungan bukti belanja (mark-up) adalah korupsi anggaran.',
          'Kepatuhan pada atasan tidak berlaku untuk perintah yang melanggar hukum.',
        ],
        answer: 'Menolak secara tegas dan santun serta mencatat belanja sesuai nominal riil.',
      },
    ],
    commonTraps: [
      'Mengira gratifikasi boleh diterima selama tidak ada kesepakatan di awal atau nilainya kecil.',
      'Menganggap solidaritas menutupi kesalahan rekan/atasan sebagai bentuk loyalitas yang benar.',
    ],
    timeTips: [
      'Coret langsung opsi yang mengandung kata kompromi seperti "sekali saja", "diam-diam", atau "dibagi rata ke tim".',
    ],
  },
  {
    slug: 'twk-bela-negara',
    subtest: 'TWK',
    subGroup: 'TWK',
    category: 'Bela Negara',
    summaryPoints: [
      'Lima nilai dasar bela negara: cinta tanah air, sadar berbangsa dan bernegara, setia pada Pancasila, rela berkorban, dan memiliki kemampuan awal bela negara.',
      'Ancaman negara terbagi menjadi ancaman militer (bersenjata) dan ancaman non-militer (siber, hoaks, narkoba, korupsi, radikalisme, bencana, krisis ekonomi).',
      'Sistem Pertahanan dan Keamanan Rakyat Semesta (Sishankamrata): TNI dan Polri sebagai kekuatan utama, rakyat sebagai kekuatan pendukung.',
      'Wujud bela negara warga sipil dan ASN terutama melalui pengabdian sesuai profesi, kesiapsiagaan fisik-mental, dan literasi keamanan informasi.',
    ],
    formulaCards: [
      {
        id: 'bn-1',
        title: 'Struktur Sishankamrata',
        formula: '\\text{Kekuatan Utama} = \\text{TNI \\& Polri},\\quad \\text{Pendukung} = \\text{Rakyat}',
        example: 'TNI menjaga pertahanan kedaulatan, Polri menjaga keamanan/ketertiban, warga berperan sesuai profesi dan Komcad sukarela.',
      },
      {
        id: 'bn-2',
        title: '5 Nilai Dasar Bela Negara',
        formula: '\\text{Cinta Tanah Air} + \\text{Sadar Berbangsa} + \\text{Setia Pancasila} + \\text{Rela Berkorban} + \\text{Kemampuan Awal}',
        example: 'Menjaga kesehatan jasmani dan kecakapan digital termasuk Kemampuan Awal Bela Negara.',
      },
    ],
    examples: [
      {
        prompt: 'Instansi mengaktifkan keamanan siber untuk mencegah pencurian data warga. Dimensi bela negara apa yang dijalankan?',
        steps: [
          'Identifikasi jenis ancaman: peretasan dan pencurian data adalah ancaman non-militer.',
          'Kaitkan dengan peran profesi: menjaga aset informasi negara memperkuat ketahanan siber nasional.',
        ],
        answer: 'Ketahanan siber dan keamanan informasi sebagai bentuk bela negara menghadapi ancaman non-militer.',
      },
      {
        prompt: 'Seorang tenaga medis tetap melayani pengungsi saat bencana banjir melanda wilayah tugasnya. Nilai bela negara apakah ini?',
        steps: [
          'Amati tindakan: mendahulukan keselamatan warga di atas kenyamanan pribadi sesuai profesi.',
          'Cocokkan dengan lima nilai dasar bela negara.',
        ],
        answer: 'Rela berkorban untuk bangsa dan negara melalui pengabdian sesuai profesi.',
      },
    ],
    commonTraps: [
      'Mengira bela negara hanya berarti wajib militer atau angkat senjata.',
      'Tertukar antara peran TNI (pertahanan negara) dan Polri (keamanan dan ketertiban masyarakat).',
    ],
    timeTips: [
      'Bedakan cepat kata kunci: cinta lingkungan/ruang hidup -> Cinta Tanah Air; siap fisik/mental/skill -> Kemampuan Awal; utamakan publik saat darurat -> Rela Berkorban.',
    ],
  },
  {
    slug: 'twk-pilar-negara',
    subtest: 'TWK',
    subGroup: 'TWK',
    category: 'Pilar/Konsensus Negara',
    summaryPoints: [
      'Empat konsensus kebangsaan: Pancasila (dasar dan ideologi negara), UUD NRI 1945 (konstitusi), NKRI (bentuk negara final yang tidak dapat diubah), dan Bhinneka Tunggal Ika (semboyan persatuan dalam keberagaman).',
      'Pancasila adalah ideologi terbuka: nilai dasarnya tetap, sedangkan nilai instrumental dan praksisnya berkembang mengikuti zaman.',
      'Pembagian kewenangan lembaga negara pasca-amandemen: MK menguji UU terhadap UUD 1945; MA menguji peraturan di bawah UU terhadap UU; BPK memeriksa keuangan negara; KY menjaga kehormatan hakim.',
      'Sistem pemerintahan Indonesia adalah presidensial: Presiden adalah kepala negara sekaligus kepala pemerintahan, dan menteri bertanggung jawab kepada Presiden.',
    ],
    formulaCards: [
      {
        id: 'pil-1',
        title: 'Peta Cepat Pengamalan 5 Sila',
        formula: '1:\\text{Agama},\\; 2:\\text{HAM},\\; 3:\\text{Persatuan},\\; 4:\\text{Musyawarah},\\; 5:\\text{Keadilan Sosial}',
        example: 'Pemerataan listrik desa terpencil = Sila 5; tenggang rasa kemanusiaan = Sila 2.',
      },
      {
        id: 'pil-2',
        title: 'Uji Materiil MK vs MA',
        formula: '\\text{MK}: \\text{UU} \\leftrightarrow \\text{UUD 1945};\\quad \\text{MA}: \\text{Peraturan di bawah UU} \\leftrightarrow \\text{UU}',
        example: 'Permohonan pengujian Peraturan Pemerintah terhadap UU diajukan ke Mahkamah Agung.',
      },
    ],
    examples: [
      {
        prompt: 'Warga desa memutuskan jadwal pembangunan saluran irigasi lewat rapat bersama dan semua menghormati hasil keputusan. Sila ke berapakah ini?',
        steps: [
          'Sorot kata kunci: rapat bersama, pengambilan keputusan kolektif, menghormati mufakat.',
          'Cocokkan dengan peta 5 sila -> Musyawarah/Demokrasi adalah Sila 4.',
        ],
        answer: 'Sila Keempat Pancasila.',
      },
      {
        prompt: 'Lembaga negara manakah yang berwenang memeriksa pengelolaan keuangan negara secara mandiri?',
        steps: [
          'Ingat pembagian fungsi konstitusional lembaga tinggi negara.',
          'Pengelolaan dilakukan eksekutif (Kementerian Keuangan), sedangkan pemeriksaan eksternal mandiri adalah BPK.',
        ],
        answer: 'Badan Pemeriksa Keuangan (BPK).',
      },
    ],
    commonTraps: [
      'Tertukar antara Sila 2 (kemanusiaan/empati individu & HAM) dengan Sila 5 (pemerataan kesejahteraan/keadilan sosial kolektif).',
      'Tertukar wewenang uji materiil antara Mahkamah Konstitusi (UU vs UUD) dan Mahkamah Agung (bawah UU vs UU).',
    ],
    timeTips: [
      'Pada soal pengamalan sila, temukan kata kerja inti lalu petakan ke 5 kata kunci (Agama, HAM, Persatuan, Musyawarah, Pemerataan).',
    ],
  },
  {
    slug: 'twk-bahasa-indonesia',
    subtest: 'TWK',
    subGroup: 'TWK',
    category: 'Bahasa Indonesia',
    summaryPoints: [
      'Kalimat efektif memiliki Subjek dan Predikat jelas, hemat kata (tidak pleonastis), sejajar (paralel), dan logis.',
      'Kaidah KTSP: kata dasar berawalan k, t, s, p diikuti huruf vokal luluh jika mendapat awalan meN- (memengaruhi, memesona, mengonsumsi, menerjemahkan).',
      'Awalan "di-" pada kata kerja pasif digabung (disimpan, diperiksa); kata depan "di" penunjuk tempat dipisah (di kantor, di lemari).',
      'Gabungan kata dipisah saat tanpa imbuhan atau hanya mendapat awalan/akhiran (tanggung jawab, bertanggung jawab), dan digabung bila mendapat konfiks/apitan sekaligus (pertanggungjawaban).',
    ],
    formulaCards: [
      {
        id: 'bi-1',
        title: 'Kaidah Peluluhan KTSP',
        formula: '\\text{meN-} + \\{k,t,s,p\\}\\text{+vokal} \\Rightarrow \\text{Luluh}',
        example: 'meN- + pengaruh -> memengaruhi; meN- + pesona -> memesona.',
      },
      {
        id: 'bi-2',
        title: 'Gabungan Kata & Imbuhan',
        formula: '\\text{Awalan saja / Akhiran saja} = \\text{Pisah};\\quad \\text{Awalan + Akhiran} = \\text{Gabung}',
        example: 'tanda tangan -> menandatangani (gabung), tanda tangani (pisah).',
      },
    ],
    examples: [
      {
        prompt: 'Perbaiki kalimat tidak efektif: "Bagi para hadirin sekalian dimohon segera duduk."',
        steps: [
          'Hapus preposisi "Bagi" di depan subjek agar subjek muncul jelas.',
          'Hapus pemborosan jamak ganda ("para hadirin sekalian" cukup "hadirin").',
        ],
        answer: '"Hadirin dimohon segera duduk."',
      },
      {
        prompt: 'Manakah penulisan yang benar: "di simpan di lemari" atau "disimpan di lemari"?',
        steps: [
          'Uji "simpan": bisa diubah ke bentuk aktif "menyimpan" -> kata kerja, maka "di-" digabung menjadi "disimpan".',
          'Uji "lemari": penunjuk tempat -> kata depan, maka dipisah menjadi "di lemari".',
        ],
        answer: '"disimpan di lemari".',
      },
    ],
    commonTraps: [
      'Lupa bahwa nama jenis yang memakai unsur geografi ditulis huruf kecil (jeruk bali, gula jawa, kunci inggris).',
      'Menggunakan konjungsi intrakalimat ("sehingga", "sedangkan", "melainkan") di awal kalimat baru.',
    ],
    timeTips: [
      'Pada soal ide pokok paragraf, cek kalimat pertama (deduktif) dan kalimat terakhir (induktif) terlebih dahulu sebelum membaca seluruh rincian.',
    ],
  },
];
