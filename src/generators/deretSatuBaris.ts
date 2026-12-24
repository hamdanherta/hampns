import type { Question } from '../types';
import { buildUniqueOptionsFromValues } from './helpers';
import { createRng, pickOne, randInt } from './rngBridge';

export function generateDeretSatuBaris(seed?: number | string): Question {
  const rng = createRng(seed);
  const idSeed = `${Math.floor(rng() * 1e9)}`;
  const patternType = randInt(rng, 1, 8);

  let seq: number[] = [];
  let steps: string[] = [];
  let quickTip = 'Cek selisih berdekatan terlebih dahulu; jika tidak tetap, cek rasio atau pola selang-seling dua larik.';

  if (patternType === 1) {
    // Aritmetika (+d atau -d).
    const d = pickOne(rng, [3, 4, 5, 6, 7, 8, 9, -3, -4, -5, -6]);
    const start = d < 0 ? randInt(rng, 55, 95) : randInt(rng, 4, 30);
    seq = Array.from({ length: 6 }, (_, i) => start + i * d);
    const signText = d > 0 ? `+${d}` : `${d}`;
    steps = [
      `Amati selisih antar suku berurutan: tiap suku berubah tetap sebesar ${signText}.`,
      `Verifikasi: ${seq[0]} (${signText}) -> ${seq[1]} (${signText}) -> ${seq[2]} (${signText}) -> ${seq[3]}.`,
    ];
  } else if (patternType === 2) {
    // Geometri (x2 atau x3).
    const r = pickOne(rng, [2, 3]);
    const start = r === 2 ? randInt(rng, 2, 7) : randInt(rng, 1, 3);
    seq = Array.from({ length: 6 }, (_, i) => start * Math.pow(r, i));
    steps = [
      `Perhatikan pertumbuhan angka yang melonjak cepat; cek rasio antar suku berurutan.`,
      `Setiap suku dikalikan ${r}: ${seq[0]} x ${r} = ${seq[1]}, ${seq[1]} x ${r} = ${seq[2]}, dan seterusnya.`,
    ];
    quickTip = 'Jika lonjakan angka membesar sangat cepat, langsung uji pola perkalian (geometri).';
  } else if (patternType === 3) {
    // Deret bertingkat 2: selisih bertambah konstan.
    const start = randInt(rng, 2, 15);
    const firstDiff = randInt(rng, 2, 6);
    const stepDiff = pickOne(rng, [2, 3, 4]);
    seq = [start];
    for (let i = 0; i < 5; i++) {
      const prev = seq[seq.length - 1]!;
      seq.push(prev + firstDiff + i * stepDiff);
    }
    const diffs = seq.slice(1).map((v, i) => v - seq[i]!);
    steps = [
      `Hitung selisih tingkat pertama: +${diffs[0]}, +${diffs[1]}, +${diffs[2]}, +${diffs[3]}, +${diffs[4]}.`,
      `Selisih tingkat pertama membentuk deret aritmetika yang selalu bertambah +${stepDiff}.`,
    ];
    quickTip = 'Jika selisih tingkat pertama belum sama, hitung selisih dari selisih (tingkat kedua).';
  } else if (patternType === 4) {
    // Pola kuadrat + konstanta (n^2 + c).
    const offset = randInt(rng, 1, 4);
    const c = pickOne(rng, [-2, -1, 0, 1, 2, 3]);
    seq = Array.from({ length: 6 }, (_, i) => (i + offset) * (i + offset) + c);
    const cText = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;
    steps = [
      `Bandingkan suku dengan bilangan kuadrat terdekat (${offset}^2, ${offset + 1}^2, ${offset + 2}^2, ...).`,
      `Pola suku ke-k mengikuti rumus $(k + ${offset - 1})^2${cText}$.`,
    ];
    quickTip = 'Kenali bilangan dekat kuadrat sempurna (4, 9, 16, 25, 36, 49, 64, 81) untuk mendeteksi pola kuadrat dengan cepat.';
  } else if (patternType === 5) {
    // Fibonacci-like.
    const a = randInt(rng, 2, 8);
    const b = randInt(rng, 3, 10);
    seq = [a, b];
    for (let i = 2; i < 6; i++) {
      seq.push(seq[i - 1]! + seq[i - 2]!);
    }
    steps = [
      `Setiap suku mulai suku ke-3 merupakan penjumlahan dua suku sebelumnya (pola Fibonacci).`,
      `Uji pola: ${seq[0]} + ${seq[1]} = ${seq[2]}, lalu ${seq[1]} + ${seq[2]} = ${seq[3]}.`,
    ];
  } else if (patternType === 6) {
    // Dua larik selang-seling.
    const a0 = randInt(rng, 3, 18);
    const da = pickOne(rng, [3, 4, 5, 6]);
    const b0 = randInt(rng, 20, 45);
    const db = pickOne(rng, [-2, -3, -4, 2, 3]);
    seq = [a0, b0, a0 + da, b0 + db, a0 + 2 * da, b0 + 2 * db, a0 + 3 * da];
    const daTxt = da > 0 ? `+${da}` : `${da}`;
    const dbTxt = db > 0 ? `+${db}` : `${db}`;
    steps = [
      `Deret terdiri dari dua larik selang-seling (lompat satu angka).`,
      `Larik ganjil (posisi 1, 3, 5, 7): ${seq[0]}, ${seq[2]}, ${seq[4]}, ${seq[6]} (pola ${daTxt}).`,
      `Larik genap (posisi 2, 4, 6): ${seq[1]}, ${seq[3]}, ${seq[5]} (pola ${dbTxt}).`,
    ];
    quickTip = 'Jika angka tampak naik-turun tidak beraturan, langsung pisahkan posisi ganjil dan posisi genap (pola 2 larik).';
  } else if (patternType === 7) {
    // Pola operasi campuran bergantian: x2 lalu +k.
    const start = randInt(rng, 2, 7);
    const addK = pickOne(rng, [1, 2, 3, 4, 5]);
    seq = [start];
    for (let i = 0; i < 5; i++) {
      const prev = seq[seq.length - 1]!;
      seq.push(i % 2 === 0 ? prev * 2 : prev + addK);
    }
    steps = [
      `Pola operasi bergantian dua langkah: dikali 2, lalu ditambah ${addK}, lalu dikali 2 lagi, dan seterusnya.`,
      `Verifikasi: ${seq[0]} x 2 = ${seq[1]}, ${seq[1]} + ${addK} = ${seq[2]}, ${seq[2]} x 2 = ${seq[3]}, ${seq[3]} + ${addK} = ${seq[4]}.`,
    ];
    quickTip = 'Bila selisih berubah-ubah tetapi tiap dua langkah tampak berlipat ganda, uji pola campuran kali-tambah.';
  } else {
    // Pola bilangan kubik + konstanta (n^3 + c).
    const offset = randInt(rng, 1, 3);
    const c = pickOne(rng, [-1, 0, 1, 2]);
    seq = Array.from({ length: 5 }, (_, i) => Math.pow(i + offset, 3) + c);
    const cText = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;
    steps = [
      `Bandingkan tiap suku dengan bilangan pangkat tiga terdekat (${offset}^3, ${offset + 1}^3, ${offset + 2}^3, ...).`,
      `Pola mengikuti $(k + ${offset - 1})^3${cText}$.`,
    ];
    quickTip = 'Hafalkan kubik dasar (1, 8, 27, 64, 125, 216, 343) untuk langsung mengenali deret pangkat tiga.';
  }

  const missingIdx = seq.length - 1;
  const answer = seq[missingIdx]!;
  const displaySeq = seq.map((val, idx) => (idx === missingIdx ? '?' : String(val))).join(', ');

  const { options, correctId, correctText } = buildUniqueOptionsFromValues(
    answer,
    [answer + 2, answer - 2, answer + 4, answer - 4, answer + 1, answer - 1, answer + 6],
    rng,
  );

  steps.push(`Dengan meneruskan pola tersebut, nilai pengganti tanda "?" adalah ${correctText}.`);

  return {
    id: `gen-deret1-${idSeed}`,
    subtest: 'TIU',
    category: 'Deret 1 Baris',
    materiSlug: 'tiu-deret-1-baris',
    body: `Tentukan bilangan yang tepat untuk menggantikan tanda "?" pada deret berikut: ${displaySeq}`,
    options,
    correctId,
    explanation: steps,
    quickTip,
    source: 'generated',
  };
}
