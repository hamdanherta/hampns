import type { Question } from '../types';
import { buildUniqueOptionsFromValues, formatFractionLatex, gcd, lcm } from './helpers';
import { createRng, pickOne, randInt } from './rngBridge';

export function generateBerhitungCepat(seed?: number | string): Question {
  const rng = createRng(seed);
  const idSeed = `${Math.floor(rng() * 1e9)}`;
  const variant = randInt(rng, 1, 5);

  if (variant === 1) {
    // Operasi persen dengan angka bulat bersih.
    const p1 = pickOne(rng, [10, 15, 20, 25, 30, 40]);
    const p2 = pickOne(rng, [10, 20, 25, 30, 50]);
    const a = randInt(rng, 2, 12) * 20;
    const b = randInt(rng, 2, 10) * 20;
    const part1 = (p1 * a) / 100;
    const part2 = (p2 * b) / 100;
    const isAdd = rng() < 0.65;
    const ans = isAdd ? part1 + part2 : part1 - part2;
    const signStr = isAdd ? '+' : '-';

    const { options, correctId, correctText } = buildUniqueOptionsFromValues(
      ans,
      [ans + 5, ans - 5, ans + 10, ans - 10, ans + 15, part1 + part2 + 2],
      rng,
    );

    return {
      id: `gen-hitung-${idSeed}`,
      subtest: 'TIU',
      category: 'Berhitung Cepat',
      materiSlug: 'tiu-berhitung-cepat',
      body: `Hitung nilai dari $${p1}\\% \\times ${a} ${signStr} ${p2}\\% \\times ${b}$ adalah...`,
      options,
      correctId,
      explanation: [
        `Hitung suku pertama: $${p1}\\% \\times ${a} = \\frac{${p1}}{100} \\times ${a} = ${part1}$.`,
        `Hitung suku kedua: $${p2}\\% \\times ${b} = \\frac{${p2}}{100} \\times ${b} = ${part2}$.`,
        `Operasikan hasilnya: $${part1} ${signStr} ${part2} = ${correctText}$.`,
      ],
      quickTip: 'Ubah persen menjadi pecahan sederhana (25% = 1/4, 20% = 1/5, 50% = 1/2) atau coret nol agar lebih cepat.',
      source: 'generated',
    };
  }

  if (variant === 2) {
    // Selisih kuadrat a^2 - b^2 = (a + b)(a - b).
    const base = randInt(rng, 18, 65);
    const diff = pickOne(rng, [2, 3, 4, 5, 6, 8]);
    const a = base + diff;
    const b = base;
    const sum = a + b;
    const ans = sum * diff;

    const { options, correctId, correctText } = buildUniqueOptionsFromValues(
      ans,
      [ans + diff * 2, ans - diff * 2, ans + 10, ans - 10, sum * (diff + 1)],
      rng,
    );

    return {
      id: `gen-hitung-${idSeed}`,
      subtest: 'TIU',
      category: 'Berhitung Cepat',
      materiSlug: 'tiu-berhitung-cepat',
      body: `Nilai dari $${a}^2 - ${b}^2$ adalah...`,
      options,
      correctId,
      explanation: [
        `Gunakan identitas selisih kuadrat: $a^2 - b^2 = (a + b)(a - b)$.`,
        `Substitusi $a = ${a}$ dan $b = ${b}$: $(${a} + ${b})(${a} - ${b}) = ${sum} \\times ${diff}$.`,
        `Hasil akhir: $${sum} \\times ${diff} = ${correctText}$.`,
      ],
      quickTip: 'Jangan menghitung kuadrat satu per satu; selalu pecah $a^2 - b^2$ menjadi $(a+b)(a-b)$.',
      source: 'generated',
    };
  }

  if (variant === 3) {
    // Persamaan aljabar linear sederhana.
    const x = randInt(rng, 3, 14);
    const m = randInt(rng, 2, 6);
    const c = randInt(rng, 4, 19);
    const rhs = m * x + c;
    const p = randInt(rng, 2, 5);
    const q = randInt(rng, 1, 12);
    const ans = p * x + q;

    const { options, correctId, correctText } = buildUniqueOptionsFromValues(
      ans,
      [ans + p, ans - p, ans + 2, ans - 2, p * (x + 1) + q],
      rng,
    );

    return {
      id: `gen-hitung-${idSeed}`,
      subtest: 'TIU',
      category: 'Berhitung Cepat',
      materiSlug: 'tiu-berhitung-cepat',
      body: `Jika $${m}x + ${c} = ${rhs}$, maka nilai dari $${p}x + ${q}$ adalah...`,
      options,
      correctId,
      explanation: [
        `Selesaikan persamaan awal: $${m}x = ${rhs} - ${c} = ${rhs - c}$.`,
        `Bagi kedua ruas dengan ${m}: $x = \\frac{${rhs - c}}{${m}} = ${x}$.`,
        `Substitusikan $x = ${x}$ ke bentuk target: $${p}(${x}) + ${q} = ${p * x} + ${q} = ${correctText}$.`,
      ],
      quickTip: 'Pindahkan konstanta terlebih dahulu lalu bagi koefisien $x$ sebelum substitusi ke ekspresi yang ditanya.',
      source: 'generated',
    };
  }

  if (variant === 4) {
    // Operasi pecahan dengan hasil pecahan sederhana atau bulat.
    const d1 = pickOne(rng, [2, 3, 4, 5, 6]);
    const d2 = pickOne(rng, [3, 4, 5, 6, 8]);
    const n1 = randInt(rng, 1, d1 * 2 - 1);
    const n2 = randInt(rng, 1, d2 * 2 - 1);
    const isAdd = rng() < 0.7;
    const commonDen = lcm(d1, d2);
    const m1 = commonDen / d1;
    const m2 = commonDen / d2;
    const rawNum = isAdd ? n1 * m1 + n2 * m2 : n1 * m1 - n2 * m2;
    const g = gcd(rawNum, commonDen);
    const simpNum = rawNum / g;
    const simpDen = commonDen / g;
    const signStr = isAdd ? '+' : '-';
    const correctVal = simpNum / simpDen;

    const formatter = (val: number) => {
      // Gunakan kelipatan commonDen agar pecahan selalu akurat tanpa error floating point.
      const scaled = Math.round(val * simpDen);
      return `$${formatFractionLatex(scaled, simpDen)}$`;
    };

    const { options, correctId, correctText } = buildUniqueOptionsFromValues(
      correctVal,
      [
        (simpNum + 1) / simpDen,
        (simpNum - 1) / simpDen,
        (simpNum + 2) / simpDen,
        (simpNum - 2) / simpDen,
        (simpNum + 3) / simpDen,
      ],
      rng,
      formatter,
    );

    return {
      id: `gen-hitung-${idSeed}`,
      subtest: 'TIU',
      category: 'Berhitung Cepat',
      materiSlug: 'tiu-berhitung-cepat',
      body: `Hasil paling sederhana dari $\\frac{${n1}}{${d1}} ${signStr} \\frac{${n2}}{${d2}}$ adalah...`,
      options,
      correctId,
      explanation: [
        `Samakan penyebut dengan KPK(${d1}, ${d2}) = ${commonDen}.`,
        `Ubah pecahan: $\\frac{${n1 * m1}}{${commonDen}} ${signStr} \\frac{${n2 * m2}}{${commonDen}} = \\frac{${rawNum}}{${commonDen}}$.`,
        `Sederhanakan dengan FPB(${Math.abs(rawNum)}, ${commonDen}) = ${g}, diperoleh hasil ${correctText}.`,
      ],
      quickTip: 'Samakan penyebut menggunakan KPK terkecil lalu langsung sederhanakan pembilang dan penyebut dengan FPB.',
      source: 'generated',
    };
  }

  // Variant 5: Akar kuadrat dan pangkat bersih.
  const r1 = randInt(rng, 5, 16);
  const r2 = randInt(rng, 3, 12);
  const baseCube = randInt(rng, 2, 5);
  const sq1 = r1 * r1;
  const sq2 = r2 * r2;
  const cube = baseCube * baseCube * baseCube;
  const ans = r1 + cube - r2;

  const { options, correctId, correctText } = buildUniqueOptionsFromValues(
    ans,
    [ans + 2, ans - 2, ans + 4, ans - 4, r1 + baseCube * baseCube - r2],
    rng,
  );

  return {
    id: `gen-hitung-${idSeed}`,
    subtest: 'TIU',
    category: 'Berhitung Cepat',
    materiSlug: 'tiu-berhitung-cepat',
    body: `Nilai dari $\\sqrt{${sq1}} + ${baseCube}^3 - \\sqrt{${sq2}}$ adalah...`,
    options,
    correctId,
    explanation: [
      `Hitung masing-masing bentuk akar dan pangkat: $\\sqrt{${sq1}} = ${r1}$, $${baseCube}^3 = ${cube}$, dan $\\sqrt{${sq2}} = ${r2}$.`,
      `Substitusikan ke operasi: $${r1} + ${cube} - ${r2} = ${r1 + cube} - ${r2} = ${correctText}$.`,
    ],
    quickTip: 'Hafalkan bilangan kuadrat 1 sampai 20 dan pangkat tiga 1 sampai 10 agar akar dan pangkat langsung terbaca dalam 5 detik.',
    source: 'generated',
  };
}

