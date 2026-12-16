import type { Question, TableHighlight } from '../types';
import { buildUniqueOptionsFromValues } from './helpers';
import { createRng, pickOne, randInt } from './rngBridge';

export function generateDeretMatriks(seed?: number | string): Question {
  const rng = createRng(seed);
  const idSeed = `${Math.floor(rng() * 1e9)}`;
  const variant = randInt(rng, 1, 5);

  let fullTable: (string | number)[][] = [];
  let missingRow = 0;
  let missingCol = 0;
  let answer = 0;
  let tableHighlight: TableHighlight = {};
  let explanation: string[] = [];
  let quickTip =
    'Amati apakah angka besar berada di kolom paling kanan atau baris paling bawah; biasanya angka besar adalah hasil operasi dua sel lebih kecil.';

  if (variant === 1) {
    // Matriks 3x3: Kolom 3 = (Kolom 1 * Kolom 2) + k
    const k = pickOne(rng, [2, 3, 4, 5, -2, -3]);
    const rows: number[][] = [];
    for (let r = 0; r < 3; r++) {
      const a = randInt(rng, 3, 9);
      const b = randInt(rng, 2, 8);
      rows.push([a, b, a * b + k]);
    }
    const targetRow = pickOne(rng, [1, 2]);
    missingRow = targetRow + 1; // +1 karena baris 0 adalah header
    missingCol = 2;
    answer = rows[targetRow]![2]!;

    fullTable = [
      ['Kolom 1', 'Kolom 2', 'Kolom 3'],
      ...rows.map((r) => [...r]),
    ];
    fullTable[missingRow]![missingCol] = '?';
    tableHighlight = { rows: [missingRow], cols: [0, 1, 2], cells: [[missingRow, missingCol]] };

    const kStr = k > 0 ? `+ ${k}` : `- ${Math.abs(k)}`;
    const sampleIdx1 = targetRow === 1 ? 0 : 0;
    const sampleIdx2 = targetRow === 1 ? 2 : 1;
    const s1 = rows[sampleIdx1]!;
    const s2 = rows[sampleIdx2]!;
    const t = rows[targetRow]!;

    explanation = [
      `Amati pola mendatar (baris): Kolom 3 merupakan hasil operasi Kolom 1 dan Kolom 2 dengan aturan (Kolom 1 x Kolom 2) ${kStr}.`,
      `Uji Baris ${sampleIdx1 + 1}: (${s1[0]} x ${s1[1]}) ${kStr} = ${s1[0]! * s1[1]!} ${kStr} = ${s1[2]}. Cocok.`,
      `Uji Baris ${sampleIdx2 + 1}: (${s2[0]} x ${s2[1]}) ${kStr} = ${s2[0]! * s2[1]!} ${kStr} = ${s2[2]}. Pola terkonfirmasi.`,
      `Hitung target pada Baris ${targetRow + 1}: (${t[0]} x ${t[1]}) ${kStr} = ${t[0]! * t[1]!} ${kStr} = ${answer}.`,
    ];
  } else if (variant === 2) {
    // Matriks tabel 3x4 (model FR BKN): Baris Hasil = m * (Baris 1 + Baris 2)
    const m = pickOne(rng, [2, 3, 4]);
    const step = pickOne(rng, [1, 2, 3]);
    const start1 = randInt(rng, 2, 7);
    const start2 = randInt(rng, 3, 9);
    const b1 = Array.from({ length: 4 }, (_, c) => start1 + c * step);
    const b2 = Array.from({ length: 4 }, (_, c) => start2 + c * step);
    const hasil = Array.from({ length: 4 }, (_, c) => m * (b1[c]! + b2[c]!));

    const targetColData = pickOne(rng, [2, 3]);
    missingRow = 3; // baris Hasil
    missingCol = targetColData + 1; // +1 karena kolom 0 adalah label baris
    answer = hasil[targetColData]!;

    fullTable = [
      ['Baris', 'Pola I', 'Pola II', 'Pola III', 'Pola IV'],
      ['Baris 1', ...b1],
      ['Baris 2', ...b2],
      ['Hasil', ...hasil],
    ];
    fullTable[missingRow]![missingCol] = '?';
    tableHighlight = { cols: [missingCol], rows: [1, 2, 3], cells: [[missingRow, missingCol]] };

    const checkCol = targetColData === 3 ? 2 : 3;
    explanation = [
      `Amati pola vertikal tiap kolom: jumlahkan Baris 1 dan Baris 2, lalu kalikan dengan ${m}.`,
      `Uji Pola I: ${m} x (${b1[0]} + ${b2[0]}) = ${m} x ${b1[0]! + b2[0]!} = ${hasil[0]}. Cocok.`,
      `Uji Pola II: ${m} x (${b1[1]} + ${b2[1]}) = ${m} x ${b1[1]! + b2[1]!} = ${hasil[1]}.`,
      `Uji Pola ${checkCol === 2 ? 'III' : 'IV'}: ${m} x (${b1[checkCol]} + ${b2[checkCol]}) = ${hasil[checkCol]}. Pola terkonfirmasi.`,
      `Hitung target (?): ${m} x (${b1[targetColData]} + ${b2[targetColData]}) = ${m} x ${b1[targetColData]! + b2[targetColData]!} = ${answer}.`,
    ];
    quickTip = 'Pada tabel 3x4 dengan baris Hasil di bawah, cek dulu penjumlahan atau perkalian dua baris atas, lalu lihat kelipatannya.';
  } else if (variant === 3) {
    // Matriks 3x3: Kolom 3 = Kolom 1^2 - Kolom 2 atau + Kolom 2
    const isPlus = rng() < 0.5;
    const rows: number[][] = [];
    for (let r = 0; r < 3; r++) {
      const a = randInt(rng, 3, 9);
      const b = randInt(rng, 2, Math.min(8, a * a - 1));
      const c = isPlus ? a * a + b : a * a - b;
      rows.push([a, b, c]);
    }
    const targetRow = 2;
    missingRow = 3;
    missingCol = 2;
    answer = rows[targetRow]![2]!;

    fullTable = [
      ['Kolom A', 'Kolom B', 'Kolom C'],
      ...rows.map((r) => [...r]),
    ];
    fullTable[missingRow]![missingCol] = '?';
    tableHighlight = { rows: [missingRow], cols: [0, 1, 2], cells: [[missingRow, missingCol]] };

    const op = isPlus ? '+' : '-';
    const r0 = rows[0]!;
    const r1 = rows[1]!;
    const r2 = rows[2]!;
    explanation = [
      `Amati bahwa Kolom C dekat dengan kuadrat Kolom A. Rumus baris: Kolom C = (Kolom A)^2 ${op} Kolom B.`,
      `Uji Baris 1: ${r0[0]}^2 ${op} ${r0[1]} = ${r0[0]! * r0[0]!} ${op} ${r0[1]} = ${r0[2]}. Cocok.`,
      `Uji Baris 2: ${r1[0]}^2 ${op} ${r1[1]} = ${r1[0]! * r1[0]!} ${op} ${r1[1]} = ${r1[2]}. Cocok.`,
      `Hitung target Baris 3: ${r2[0]}^2 ${op} ${r2[1]} = ${r2[0]! * r2[0]!} ${op} ${r2[1]} = ${answer}.`,
    ];
  } else if (variant === 4) {
    // Matriks 3x3 pola jumlah kolom konstan (vertikal).
    const targetSum = randInt(rng, 30, 54);
    const cols: number[][] = [];
    for (let c = 0; c < 3; c++) {
      const a = randInt(rng, 6, 16);
      const b = randInt(rng, 6, Math.min(18, targetSum - a - 4));
      const d = targetSum - a - b;
      cols.push([a, b, d]);
    }
    const grid = [
      [cols[0]![0]!, cols[1]![0]!, cols[2]![0]!],
      [cols[0]![1]!, cols[1]![1]!, cols[2]![1]!],
      [cols[0]![2]!, cols[1]![2]!, cols[2]![2]!],
    ];
    const missR = randInt(rng, 0, 2);
    const missC = randInt(rng, 1, 2);
    missingRow = missR + 1;
    missingCol = missC;
    answer = grid[missR]![missC]!;

    fullTable = [
      ['Kolom 1', 'Kolom 2', 'Kolom 3'],
      ...grid.map((r) => [...r]),
    ];
    fullTable[missingRow]![missingCol] = '?';
    tableHighlight = { cols: [missingCol], cells: [[missingRow, missingCol]] };

    const fullColIdx = missC === 2 ? 0 : 2;
    const otherFullIdx = missC === 1 ? 0 : 1;
    const targetColVals = cols[missC]!;
    const knownSum = targetSum - answer;
    explanation = [
      `Jumlahkan bilangan secara vertikal pada setiap kolom yang sudah lengkap.`,
      `Kolom ${fullColIdx + 1}: ${cols[fullColIdx]![0]} + ${cols[fullColIdx]![1]} + ${cols[fullColIdx]![2]} = ${targetSum}.`,
      `Kolom ${otherFullIdx + 1}: ${cols[otherFullIdx]![0]} + ${cols[otherFullIdx]![1]} + ${cols[otherFullIdx]![2]} = ${targetSum}. Jadi total setiap kolom selalu ${targetSum}.`,
      `Pada Kolom ${missC + 1}, jumlah dua sel yang diketahui adalah ${knownSum} (dari sel ${targetColVals.filter((_, idx) => idx !== missR).join(' + ')}).`,
      `Maka nilai "?" = ${targetSum} - ${knownSum} = ${answer}.`,
    ];
    quickTip = 'Jika tidak tampak hubungan perkalian, cepat jumlahkan setiap baris atau setiap kolom untuk mengecek apakah totalnya konstan.';
  } else {
    // Matriks 3x3 kombinasi linier baris: a * C1 + b * C2 = C3
    const aCoeff = pickOne(rng, [2, 3]);
    const bCoeff = pickOne(rng, [2, 3, 4]);
    const rows: number[][] = [];
    for (let r = 0; r < 3; r++) {
      const c1 = randInt(rng, 2, 10);
      const c2 = randInt(rng, 2, 10);
      rows.push([c1, c2, aCoeff * c1 + bCoeff * c2]);
    }
    const targetRow = 2;
    missingRow = 3;
    missingCol = 2;
    answer = rows[targetRow]![2]!;

    fullTable = [
      ['Kolom 1', 'Kolom 2', 'Kolom 3'],
      ...rows.map((r) => [...r]),
    ];
    fullTable[missingRow]![missingCol] = '?';
    tableHighlight = { rows: [missingRow], cols: [0, 1, 2], cells: [[missingRow, missingCol]] };

    const r0 = rows[0]!;
    const r1 = rows[1]!;
    const r2 = rows[2]!;
    explanation = [
      `Amati hubungan linier antar kolom: Kolom 3 = (${aCoeff} x Kolom 1) + (${bCoeff} x Kolom 2).`,
      `Uji Baris 1: (${aCoeff} x ${r0[0]}) + (${bCoeff} x ${r0[1]}) = ${aCoeff * r0[0]!} + ${bCoeff * r0[1]!} = ${r0[2]}. Cocok.`,
      `Uji Baris 2: (${aCoeff} x ${r1[0]}) + (${bCoeff} x ${r1[1]}) = ${aCoeff * r1[0]!} + ${bCoeff * r1[1]!} = ${r1[2]}. Cocok.`,
      `Hitung Baris 3: (${aCoeff} x ${r2[0]}) + (${bCoeff} x ${r2[1]}) = ${aCoeff * r2[0]!} + ${bCoeff * r2[1]!} = ${answer}.`,
    ];
  }

  const { options, correctId, correctText } = buildUniqueOptionsFromValues(
    answer,
    [answer + 2, answer - 2, answer + 4, answer - 4, answer + 3, answer - 3, answer + 6],
    rng,
  );

  // Pastikan kalimat akhir pembahasan menyertakan teks jawaban benar.
  if (!explanation[explanation.length - 1]!.includes(correctText)) {
    explanation.push(`Jadi nilai yang tepat menggantikan tanda "?" adalah ${correctText}.`);
  }

  return {
    id: `gen-matriks-${idSeed}`,
    subtest: 'TIU',
    category: 'Deret Tabel & Matriks',
    materiSlug: 'tiu-deret-matriks',
    body: 'Perhatikan pola bilangan pada tabel matriks berikut. Tentukan bilangan yang tepat untuk menggantikan tanda "?"!',
    table: fullTable,
    tableHighlight,
    options,
    correctId,
    explanation,
    quickTip,
    source: 'generated',
  };
}

