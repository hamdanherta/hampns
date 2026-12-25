import type { Option, OptionId, Question } from '../types';
import { createRng, pickOne, randInt, shuffleArray } from './rngBridge';

const DS_LABELS = {
  ONLY_1:
    'Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.',
  ONLY_2:
    'Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.',
  BOTH: 'DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.',
  EITHER:
    'Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA juga cukup.',
  NEITHER:
    'Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan.',
} as const;

type DsAnswerKey = keyof typeof DS_LABELS;

const OPTION_IDS: readonly OptionId[] = ['A', 'B', 'C', 'D', 'E'];

function buildDsOptions(
  correctKey: DsAnswerKey,
  rng: () => number,
): { options: Option[]; correctId: OptionId; correctText: string } {
  const keys: DsAnswerKey[] = ['ONLY_1', 'ONLY_2', 'BOTH', 'EITHER', 'NEITHER'];
  const shuffled = shuffleArray(keys, rng);
  let correctId: OptionId = 'A';
  const options: Option[] = shuffled.map((k, idx) => {
    const id = OPTION_IDS[idx]!;
    if (k === correctKey) correctId = id;
    return { id, text: DS_LABELS[k] };
  });
  return { options, correctId, correctText: DS_LABELS[correctKey] };
}

/**
 * Generator TIU Numerik: Kecukupan Data (Data Sufficiency).
 * 6 pola variatif (aljabar, geometri, umur, sifat bilangan, aritmetika sosial, gerak)
 * dengan jawaban tersebar merata pada 5 tipe kecukupan data resmi CPNS.
 */
export function generateKecukupanData(seed?: number | string): Question {
  const rng = createRng(seed);
  const idSeed = `${Math.floor(rng() * 1e9)}`;
  const variant = randInt(rng, 1, 6);

  let body = '';
  let correctKey: DsAnswerKey = 'BOTH';
  let steps: string[] = [];

  if (variant === 1) {
    // Aljabar linear 2 variabel -> DUA pernyataan BERSAMA-SAMA cukup
    const x = randInt(rng, 4, 15);
    const y = randInt(rng, 3, 12);
    const sum = x + y;
    const diff = x - y;
    body = `Berapakah nilai $x$?\n(1) $x + y = ${sum}$\n(2) $x - y = ${diff}$`;
    correctKey = 'BOTH';
    steps = [
      `Cek pernyataan (1) saja: $x + y = ${sum}$ memiliki banyak pasangan solusi $(x, y)$, sehingga belum cukup.`,
      `Cek pernyataan (2) saja: $x - y = ${diff}$ juga memiliki banyak solusi, sehingga belum cukup.`,
      `Gabungkan (1) dan (2): $2x = ${sum + diff} \\Rightarrow x = ${x}$ (tunggal).`,
    ];
  } else if (variant === 2) {
    // Persegi: luas atau keliling -> SATU SAJA cukup ATAU DUA SAJA cukup (EITHER)
    const s = randInt(rng, 5, 16);
    const keliling = 4 * s;
    const luas = s * s;
    body = `Sebuah taman berbentuk persegi dengan panjang sisi $s > 0$. Berapakah panjang sisi taman tersebut?\n(1) Keliling taman adalah ${keliling} meter.\n(2) Luas taman adalah ${luas} meter persegi.`;
    correctKey = 'EITHER';
    steps = [
      `Cek pernyataan (1) saja: $4s = ${keliling} \\Rightarrow s = ${s}$ m (tunggal, cukup).`,
      `Cek pernyataan (2) saja: $s^2 = ${luas}$ dengan $s > 0 \\Rightarrow s = ${s}$ m (tunggal, cukup).`,
      `Karena masing-masing pernyataan secara terpisah sudah cukup, jawabannya adalah keduanya masing-masing cukup.`,
    ];
  } else if (variant === 3) {
    // Pernyataan (1) SAJA cukup, (2) hanya memberi batas ketidaksamaan
    const hargaBuku = pickOne(rng, [12000, 15000, 18000, 20000, 25000]);
    const qty = randInt(rng, 3, 6);
    const total = hargaBuku * qty;
    body = `Berapakah harga 1 buah buku tulis?\n(1) Harga ${qty} buah buku tulis yang sama adalah Rp${total.toLocaleString('id-ID')}.\n(2) Harga 1 buah buku tulis lebih mahal dari Rp${(hargaBuku - 5000).toLocaleString('id-ID')}.`;
    correctKey = 'ONLY_1';
    steps = [
      `Cek pernyataan (1) saja: harga 1 buku = Rp${total.toLocaleString('id-ID')} / ${qty} = Rp${hargaBuku.toLocaleString('id-ID')} (tunggal, cukup).`,
      `Cek pernyataan (2) saja: hanya memberikan batas bawah, banyak kemungkinan harga, sehingga tidak cukup.`,
    ];
  } else if (variant === 4) {
    // Pernyataan (2) SAJA cukup (persamaan 1 variabel vs persamaan 2 variabel tak terselesaikan)
    const a = randInt(rng, 6, 18);
    const k = randInt(rng, 2, 5);
    const b = randInt(rng, 5, 14);
    body = `Berapakah nilai bilangan real $p$?\n(1) $p + q = ${a + b}$\n(2) ${k}p - ${k} = ${k * a - k}`;
    correctKey = 'ONLY_2';
    steps = [
      `Cek pernyataan (1) saja: terdapat dua variabel ($p$ dan $q$) tanpa informasi nilai $q$, sehingga tidak cukup.`,
      `Cek pernyataan (2) saja: $${k}p = ${k * a} \\Rightarrow p = ${a}$ (tunggal, cukup).`,
    ];
  } else if (variant === 5) {
    // TIDAK CUKUP: dua persamaan saling kelipatan (linearly dependent)
    const m = randInt(rng, 2, 4);
    const sum = randInt(rng, 10, 24);
    body = `Berapakah nilai bilangan bulat positif $a$?\n(1) $a + b = ${sum}$\n(2) $${m}a + ${m}b = ${m * sum}$`;
    correctKey = 'NEITHER';
    steps = [
      `Cek pernyataan (1) saja: $a + b = ${sum}$ memiliki banyak pasangan bilangan bulat positif.`,
      `Cek pernyataan (2) saja: jika dibagi ${m}, diperoleh $a + b = ${sum}$ yang persis sama dengan pernyataan (1).`,
      `Meskipun digabungkan, keduanya hanya 1 persamaan unik dengan 2 variabel sehingga tidak cukup menentukan nilai tunggal $a$.`,
    ];
  } else {
    // Kecepatan-jarak-waktu -> DUA pernyataan BERSAMA-SAMA cukup
    const v = pickOne(rng, [40, 50, 60, 75, 80]);
    const t = randInt(rng, 2, 5);
    const s = v * t;
    body = `Berapa jam waktu tempuh kendaraan dari Kota P ke Kota Q?\n(1) Jarak Kota P ke Kota Q adalah ${s} km.\n(2) Kecepatan rata-rata kendaraan adalah ${v} km/jam.`;
    correctKey = 'BOTH';
    steps = [
      `Cek pernyataan (1) saja: jarak diketahui (${s} km), tetapi kecepatan belum diketahui -> belum cukup.`,
      `Cek pernyataan (2) saja: kecepatan diketahui (${v} km/jam), tetapi jarak belum diketahui -> belum cukup.`,
      `Gabungkan (1) dan (2): waktu $t = \\frac{${s}}{${v}} = ${t}$ jam (tunggal, cukup).`,
    ];
  }

  const { options, correctId, correctText } = buildDsOptions(correctKey, rng);
  steps.push(`Kesimpulan: ${correctText}`);

  return {
    id: `gen-kecukupan-${idSeed}`,
    subtest: 'TIU',
    category: 'Kecukupan Data',
    materiSlug: 'tiu-kecukupan-data',
    body: `Putuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan yang diberikan.\n${body}`,
    options,
    correctId,
    explanation: steps,
    quickTip:
      'Uji pernyataan (1) sendiri dulu, lalu uji pernyataan (2) sendiri (lupakan (1) sementara). Gabungkan keduanya hanya jika masing-masing belum cukup.',
    source: 'generated',
  };
}
