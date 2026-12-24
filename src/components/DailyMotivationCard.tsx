import { useMemo, useState } from 'react';
import { Flame, RefreshCw } from 'lucide-react';

interface MotivationQuote {
  text: string;
  tag: string;
}

const MOTIVATIONS: readonly MotivationQuote[] = [
  {
    text: 'Konsisten 30 menit setiap hari jauh lebih kuat daripada belajar semalam suntuk menjelang ujian.',
    tag: 'Disiplin Harian',
  },
  {
    text: 'Passing grade bukan tembok penghalang, melainkan tangga yang pasti terlewati dengan latihan terukur.',
    tag: 'Target SKD',
  },
  {
    text: 'Setiap soal yang hari ini terasa sulit adalah poin bonus yang akan menyelamatkanmu di hari ujian nanti.',
    tag: 'Pantang Menyerah',
  },
  {
    text: 'Kecepatan mengerjakan TIU lahir dari kebiasaan mengenali pola, bukan dari terburu-buru.',
    tag: 'Strategi TIU',
  },
  {
    text: 'Integritas dan ketekunanmu hari ini sedang membentuk karakter ASN yang kelak melayani negeri.',
    tag: 'Semangat Abdi Negara',
  },
  {
    text: 'Jangan takut pada skor tryout yang belum lolos—evaluasi setiap kesalahan, lalu buktikan di percobaan berikutnya.',
    tag: 'Bangkit Lebih Kuat',
  },
  {
    text: 'Satu soal TKP bernilai 5 poin bisa jadi penentu kelulusanmu. Baca dengan tenang, pilih yang paling solutif.',
    tag: 'Fokus TKP',
  },
  {
    text: 'Ribuan orang bermimpi memakai seragam KORPRI, tetapi hanya yang tekun berlatih hari ini yang akan memakainya.',
    tag: 'Aksi Nyata',
  },
  {
    text: 'Lelah itu wajar, berhenti jangan. Istirahat sejenak, tarik napas, lalu lanjutkan satu paket latihan lagi.',
    tag: 'Jaga Ritme',
  },
  {
    text: 'Keberhasilan di ruang CAT dimulai dari ketenangan pikiran dan jam terbang simulasi yang matang.',
    tag: 'Mental Juara',
  },
  {
    text: 'Pesaing terbesarmu bukan peserta lain, melainkan dirimu kemarin. Kalahkan skor terbaikmu hari ini!',
    tag: 'Rekor Baru',
  },
  {
    text: 'Ilmu yang diulang-ulang akan mengakar. Sempatkan buka rangkuman rumus cepat sebelum tidur malam ini.',
    tag: 'Belajar Cerdas',
  },
  {
    text: 'Doa orang tua dan kerja kerasmu hari ini sedang bertemu di satu titik bernama kelulusan NIP.',
    tag: 'Harapan & Usaha',
  },
  {
    text: 'Waktu 100 menit terasa singkat bagi yang jarang latihan, namun sangat cukup bagi yang terbiasa simulasi.',
    tag: 'Manajemen Waktu',
  },
  {
    text: 'Mulai dari satu soal dulu. Langkah kecil yang konsisten selalu mengalahkan niat besar yang ditunda.',
    tag: 'Mulai Sekarang',
  },
  {
    text: 'Pahami konsep TWK dari maknanya, bukan sekadar hafalan—maka soal studi kasus apa pun bisa kamu taklukkan.',
    tag: 'Kunci TWK',
  },
  {
    text: 'Hari ini kamu menanam keringat dan fokus; suatu hari nanti kamu akan memanen pengumuman kelulusan.',
    tag: 'Proses Tidak Mengkhianati',
  },
  {
    text: 'Setiap grafik skor yang naik dimulai dari keberanian mengambil tryout pertama.',
    tag: 'Langkah Pertama',
  },
  {
    text: 'Jadikan kesalahan latihan hari ini sebagai guru terbaik agar tidak terulang di ruang ujian sebenarnya.',
    tag: 'Evaluasi Cerdas',
  },
  {
    text: 'Fokus pada progres 1% lebih baik setiap hari—dalam sebulan kamu akan kaget melihat jauhnya lompatanmu.',
    tag: 'Progres Bertahap',
  },
];

function getDayOfYearIndex(now: number = Date.now()): number {
  const d = new Date(now);
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d.getTime() - start.getTime();
  const day = Math.floor(diff / (1000 * 60 * 60 * 24));
  return Math.abs(day) % MOTIVATIONS.length;
}

export function DailyMotivationCard() {
  const baseIndex = useMemo(() => getDayOfYearIndex(), []);
  const [offset, setOffset] = useState(0);
  const [animKey, setAnimKey] = useState(0);

  const quote = MOTIVATIONS[(baseIndex + offset) % MOTIVATIONS.length]!;
  const todayLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(new Date());
    } catch {
      return 'Hari Ini';
    }
  }, []);

  const handleNextQuote = () => {
    setOffset((prev) => (prev + 1) % MOTIVATIONS.length);
    setAnimKey((k) => k + 1);
  };

  return (
    <section
      aria-label="Motivasi hari ini"
      className="motivation-card relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#0B57D0] via-[#1464DE] to-[#237BFF] p-5 text-white shadow-[0_16px_40px_rgba(11,87,208,0.28)] sm:p-6"
    >
      {/* Ambient Animated Orbs & Sheen */}
      <span
        aria-hidden="true"
        className="motivation-orb-a pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/15 blur-2xl"
      />
      <span
        aria-hidden="true"
        className="motivation-orb-b pointer-events-none absolute -bottom-12 left-8 h-32 w-32 rounded-full bg-sky-300/20 blur-2xl"
      />
      <span
        aria-hidden="true"
        className="motivation-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-1/3"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="motivation-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
            <Flame className="h-5 w-5 text-white" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/85">
              Motivasi Hari Ini
            </p>
            <p className="text-[12px] font-medium text-white/75">{todayLabel}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleNextQuote}
          aria-label="Tampilkan motivasi lain"
          title="Motivasi lain"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 active:scale-90"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div key={animKey} className="motivation-quote relative mt-3.5">
        <p className="text-[15px] font-semibold leading-relaxed tracking-[-0.01em] text-white sm:text-[17px]">
          &ldquo;{quote.text}&rdquo;
        </p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold tracking-wide text-white backdrop-blur-sm">
            {quote.tag}
          </span>
          <span className="text-[11px] font-medium text-white/75">Semangat Lolos SKD CPNS</span>
        </div>
      </div>
    </section>
  );
}
