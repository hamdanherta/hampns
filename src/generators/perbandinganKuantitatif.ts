import type { Question } from '../types';
import { buildShuffledTextOptions } from './helpers';
import { createRng, pickOne, randInt } from './rngBridge';

export function generatePerbandinganKuantitatif(seed?: number | string): Question {
  const rng = createRng(seed);
  const idSeed = `${Math.floor(rng() * 1e9)}`;
  const variant = randInt(rng, 1, 4);

  const OPT_GT = '$X > Y$';
  const OPT_LT = '$X < Y$';
  const OPT_EQ = '$X = Y$';
  const OPT_2X_EQ_Y = '$2X = Y$';
  const OPT_UND = 'Hubungan $X$ dan $Y$ tidak dapat ditentukan';

  let body = '';
  let correctText = OPT_GT;
  let explanation: string[] = [];

  if (variant === 1) {
    // Perbandingan persen dan pecahan dengan hasil jelas (>, <, atau =), dijamin 2X != Y.
    const relation = pickOne(rng, ['gt', 'lt', 'eq'] as const);
    const p = pickOne(rng, [20, 25, 30, 40, 50]);
    const base = randInt(rng, 4, 12) * 20;
    const xVal = (p * base) / 100;
    let yVal = xVal;
    if (relation === 'gt') {
      yVal = xVal - pickOne(rng, [4, 6, 8, 10]);
      if (yVal <= 0) yVal = Math.max(1, xVal - 2);
      correctText = OPT_GT;
    } else if (relation === 'lt') {
      // Hindari yVal === 2 * xVal agar opsi 2X = Y pasti salah.
      const add = pickOne(rng, [5, 7, 9, 11]);
      yVal = xVal + add === 2 * xVal ? xVal + add + 3 : xVal + add;
      correctText = OPT_LT;
    } else {
      yVal = xVal;
      correctText = OPT_EQ;
    }

    const q = pickOne(rng, [2, 3, 4, 5]);
    const yExprRight = yVal * q;

    body = `Diketahui $X = ${p}\\%$ dari $${base}$ dan $Y = \\frac{${yExprRight}}{${q}}$. Manakah hubungan yang benar antara $X$ dan $Y$?`;
    explanation = [
      `Hitung nilai $X$: $${p}\\% \\times ${base} = ${xVal}$.`,
      `Hitung nilai $Y$: $\\frac{${yExprRight}}{${q}} = ${yVal}$.`,
      `Bandingkan $X = ${xVal}$ dan $Y = ${yVal}$: karena ${xVal} ${relation === 'gt' ? '>' : relation === 'lt' ? '<' : '='} ${yVal}, maka hubungan yang benar adalah ${correctText}.`,
    ];
  } else if (variant === 2) {
    // Perbandingan 3 data (A, B, C) sesuai pembaruan SKD 2026: X = A + B vs Y = B + C atau rata-rata.
    const a = randInt(rng, 12, 30);
    const b = randInt(rng, 10, 25);
    const delta = pickOne(rng, [-6, -4, 0, 4, 6]);
    const c = a + delta;
    const xVal = a + b;
    const yVal = b + c;
    // Pastikan 2X != Y (pasti aman karena |delta| <= 6 dan xVal >= 22).
    if (xVal > yVal) correctText = OPT_GT;
    else if (xVal < yVal) correctText = OPT_LT;
    else correctText = OPT_EQ;

    body = `Tiga data bernilai $A = ${a}$, $B = ${b}$, dan $C = ${c}$. Jika $X = A + B$ dan $Y = B + C$, manakah hubungan yang tepat antara $X$ dan $Y$?`;
    explanation = [
      `Perhatikan bahwa kedua kuantitas sama-sama memuat $B$, sehingga cukup bandingkan $A$ dan $C$ (atau hitung langsung).`,
      `Hitung $X = ${a} + ${b} = ${xVal}$ dan $Y = ${b} + ${c} = ${yVal}$.`,
      `Diperoleh hasil perbandingan: ${correctText}.`,
    ];
  } else if (variant === 3) {
    // Tidak dapat ditentukan: kuadrat a^2 = k^2 sehingga a bisa +k atau -k.
    const k = randInt(rng, 4, 12);
    const yVal = randInt(rng, 1, k - 1);
    correctText = OPT_UND;
    body = `Diketahui $a^2 = ${k * k}$. Jika $X = a$ dan $Y = ${yVal}$, manakah hubungan yang benar antara $X$ dan $Y$?`;
    explanation = [
      `Dari $a^2 = ${k * k}$, nilai $a$ memiliki dua kemungkinan: $a = ${k}$ atau $a = -${k}$.`,
      `Jika $X = ${k}$, maka $X > Y$ (${k} > ${yVal}).`,
      `Jika $X = -${k}$, maka $X < Y$ (-${k} < ${yVal}).`,
      `Karena dua nilai menghasilkan hubungan berbeda, maka: ${correctText}.`,
    ];
  } else {
    // Perbandingan harga/jarak berbasis aljabar 2 variabel.
    const speedA = randInt(rng, 40, 70);
    const timeA = pickOne(rng, [2, 3, 4]);
    const xVal = speedA * timeA;
    const shift = pickOne(rng, [-20, -10, 0, 10, 20]);
    const yVal = xVal + shift;
    if (xVal > yVal) correctText = OPT_GT;
    else if (xVal < yVal) correctText = OPT_LT;
    else correctText = OPT_EQ;

    body = `Sebuah kendaraan melaju dengan kecepatan $${speedA}$ km/jam selama $${timeA}$ jam sehingga menempuh jarak $X$ km. Jika $Y = ${yVal}$ km, bagaimana hubungan antara $X$ dan $Y$?`;
    explanation = [
      `Gunakan rumus jarak: $X = \\text{kecepatan} \\times \\text{waktu} = ${speedA} \\times ${timeA} = ${xVal}$ km.`,
      `Bandingkan dengan $Y = ${yVal}$ km.`,
      `Dengan demikian, hubungan yang tepat adalah ${correctText}.`,
    ];
  }

  const allOptions = [OPT_GT, OPT_LT, OPT_EQ, OPT_2X_EQ_Y, OPT_UND];
  const distractors = allOptions.filter((o) => o !== correctText);
  const { options, correctId } = buildShuffledTextOptions(correctText, distractors, rng);

  return {
    id: `gen-kuanti-${idSeed}`,
    subtest: 'TIU',
    category: 'Perbandingan Kuantitatif',
    materiSlug: 'tiu-perbandingan-kuantitatif',
    body,
    options,
    correctId,
    explanation,
    quickTip: 'Untuk persamaan kuadrat seperti $a^2 = k$, selalu uji akar positif DAN akar negatif sebelum menyimpulkan hubungan $X$ dan $Y$.',
    source: 'generated',
  };
}

