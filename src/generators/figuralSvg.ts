import type {
  Option,
  OptionId,
  Question,
  SvgFigureCell,
  SvgFillKind,
  SvgShapeKind,
} from '../types';
import { createRng, pickOne, randInt, shuffleArray, type Rng } from './rngBridge';

const OPTION_IDS: readonly OptionId[] = ['A', 'B', 'C', 'D', 'E'];

const ROTATABLE_SHAPES: readonly SvgShapeKind[] = ['arrow', 'triangle', 'pentagon'];
const BASE_SHAPES: readonly SvgShapeKind[] = ['circle', 'square', 'triangle', 'diamond', 'hexagon'];
const FILL_MODES: readonly SvgFillKind[] = ['none', 'half', 'striped', 'solid'];

function cellSignature(cell: SvgFigureCell): string {
  return JSON.stringify(
    cell.primitives.map((p) => ({
      s: p.shape,
      x: Math.round(p.x),
      y: Math.round(p.y),
      sz: Math.round(p.size),
      r: ((p.rotation ?? 0) % 360 + 360) % 360,
      f: p.fill ?? 'none',
      d: p.dotCount ?? 0,
    })),
  );
}

function buildUniqueSvgOptions(
  correctCell: SvgFigureCell,
  candidates: SvgFigureCell[],
  rng: Rng,
): { options: Option[]; correctId: OptionId } {
  const used = new Set<string>([cellSignature(correctCell)]);
  const distractors: SvgFigureCell[] = [];

  for (const cand of candidates) {
    const sig = cellSignature(cand);
    if (!used.has(sig)) {
      used.add(sig);
      distractors.push(cand);
    }
    if (distractors.length === 4) break;
  }

  // Fallback jika kandidat pengecoh masih kurang dari 4 yang unik.
  let guard = 0;
  while (distractors.length < 4 && guard < 40) {
    guard++;
    const base = correctCell.primitives[0]!;
    const fallback: SvgFigureCell = {
      primitives: [
        {
          ...base,
          rotation: ((base.rotation ?? 0) + guard * 45) % 360,
          fill: FILL_MODES[guard % FILL_MODES.length],
          dotCount: ((base.dotCount ?? 0) + (guard % 3)) % 5,
        },
      ],
    };
    const sig = cellSignature(fallback);
    if (!used.has(sig)) {
      used.add(sig);
      distractors.push(fallback);
    }
  }

  const tagged = [
    { cell: correctCell, isCorrect: true },
    ...distractors.map((cell) => ({ cell, isCorrect: false })),
  ];
  const shuffled = shuffleArray(tagged, rng);
  let correctId: OptionId = 'A';
  const options: Option[] = shuffled.map((entry, idx) => {
    const id = OPTION_IDS[idx]!;
    if (entry.isCorrect) correctId = id;
    return {
      id,
      text: `Gambar ${id}`,
      svg: entry.cell,
    };
  });

  return { options, correctId };
}

/**
 * Generator TIU Figural: Serial Gambar (4 kotak berurutan -> ?).
 */
export function generateFiguralSerial(seed?: number | string): Question {
  const rng = createRng(seed);
  const idSeed = `${Math.floor(rng() * 1e9)}`;
  const shape = pickOne(rng, ROTATABLE_SHAPES);
  const startAngle = pickOne(rng, [0, 45, 90, 180]);
  const angleStep = pickOne(rng, [45, 90]);
  const cycleFill = rng() < 0.6;
  const fillStart = randInt(rng, 0, FILL_MODES.length - 1);
  const addDots = rng() < 0.5;
  const startDots = addDots ? 1 : 0;

  const buildStepCell = (stepIdx: number): SvgFigureCell => ({
    label: String(stepIdx + 1),
    primitives: [
      {
        shape,
        x: 50,
        y: 50,
        size: 32,
        rotation: (startAngle + stepIdx * angleStep) % 360,
        fill: cycleFill ? FILL_MODES[(fillStart + stepIdx) % FILL_MODES.length] : 'none',
        dotCount: addDots ? startDots + stepIdx : 0,
      },
    ],
  });

  const cells: SvgFigureCell[] = [
    buildStepCell(0),
    buildStepCell(1),
    buildStepCell(2),
    { label: '?', primitives: [], missing: true },
  ];

  const correctCell = buildStepCell(3);
  correctCell.label = undefined;
  const targetRot = (startAngle + 3 * angleStep) % 360;
  const targetFill = cycleFill ? FILL_MODES[(fillStart + 3) % FILL_MODES.length]! : 'none';
  const targetDots = addDots ? startDots + 3 : 0;

  const distractors: SvgFigureCell[] = [
    {
      primitives: [
        { shape, x: 50, y: 50, size: 32, rotation: (targetRot + 90) % 360, fill: targetFill, dotCount: targetDots },
      ],
    },
    {
      primitives: [
        { shape, x: 50, y: 50, size: 32, rotation: (targetRot + 180) % 360, fill: targetFill, dotCount: targetDots },
      ],
    },
    {
      primitives: [
        {
          shape,
          x: 50,
          y: 50,
          size: 32,
          rotation: targetRot,
          fill: FILL_MODES[(fillStart + 1) % FILL_MODES.length],
          dotCount: addDots ? Math.max(1, targetDots - 1) : 1,
        },
      ],
    },
    {
      primitives: [
        {
          shape,
          x: 50,
          y: 50,
          size: 32,
          rotation: (targetRot + 45) % 360,
          fill: FILL_MODES[(fillStart + 2) % FILL_MODES.length],
          dotCount: targetDots,
        },
      ],
    },
  ];

  const { options, correctId } = buildUniqueSvgOptions(correctCell, distractors, rng);

  const shapeNameMap: Record<SvgShapeKind, string> = {
    arrow: 'panah',
    triangle: 'segitiga',
    pentagon: 'segilima',
    circle: 'lingkaran',
    square: 'persegi',
    diamond: 'belah ketupat',
    hexagon: 'segienam',
    cross: 'tanda silang',
    star: 'bintang',
  };

  const explanation = [
    `Amati perubahan rotasi bentuk ${shapeNameMap[shape]}: setiap langkah berputar +${angleStep} derajat searah jarum jam.`,
    `Sudut berurutan: ${startAngle}°, ${(startAngle + angleStep) % 360}°, ${(startAngle + 2 * angleStep) % 360}°, sehingga kotak ke-4 bersudut ${targetRot}°.`,
    cycleFill
      ? `Pola arsiran bergilir tiap langkah (kosong -> setengah -> bergaris -> penuh), menghasilkan arsiran "${targetFill}" pada kotak ke-4.`
      : `Arsiran bentuk tetap konsisten tanpa perubahan.`,
    ...(addDots
      ? [`Jumlah titik indikator bertambah +1 di setiap kotak (1 -> 2 -> 3 -> ${targetDots}).`]
      : []),
    `Maka gambar yang tepat adalah opsi ${correctId}.`,
  ];

  return {
    id: `gen-fig-serial-${idSeed}`,
    subtest: 'TIU',
    category: 'Serial Gambar',
    materiSlug: 'tiu-figural-serial',
    body: 'Perhatikan urutan perubahan gambar dari kiri ke kanan. Pilihlah gambar yang paling tepat untuk melanjutkan pola pada kotak "?"!',
    svg: {
      kind: 'serial',
      cells,
      caption: 'Urutan Serial Gambar (1 -> 2 -> 3 -> ?)',
    },
    options,
    correctId,
    explanation,
    quickTip: 'Pecah pengamatan figural per atribut: cek rotasi dulu, lalu arsiran, baru jumlah titik/elemen tambahan.',
    source: 'generated',
  };
}

/**
 * Generator TIU Figural: Analogi Gambar (A : B = C : ?).
 */
export function generateFiguralAnalogi(seed?: number | string): Question {
  const rng = createRng(seed);
  const idSeed = `${Math.floor(rng() * 1e9)}`;

  const shapeA = pickOne(rng, ROTATABLE_SHAPES);
  const shapeC = pickOne(
    rng,
    ROTATABLE_SHAPES.filter((s) => s !== shapeA),
  );
  const angleA = pickOne(rng, [0, 90]);
  const angleC = pickOne(rng, [45, 180]);
  const rotDelta = pickOne(rng, [90, 180]);
  const fillFrom = pickOne(rng, ['none', 'striped'] as const);
  const fillTo: SvgFillKind = fillFrom === 'none' ? 'solid' : 'none';
  const dotA = randInt(rng, 1, 2);
  const dotC = randInt(rng, 1, 2);
  const dotDelta = 1;

  const cellA: SvgFigureCell = {
    label: 'A',
    primitives: [{ shape: shapeA, x: 50, y: 50, size: 32, rotation: angleA, fill: fillFrom, dotCount: dotA }],
  };
  const cellB: SvgFigureCell = {
    label: 'B',
    primitives: [
      {
        shape: shapeA,
        x: 50,
        y: 50,
        size: 32,
        rotation: (angleA + rotDelta) % 360,
        fill: fillTo,
        dotCount: dotA + dotDelta,
      },
    ],
  };
  const cellC: SvgFigureCell = {
    label: 'C',
    primitives: [{ shape: shapeC, x: 50, y: 50, size: 32, rotation: angleC, fill: fillFrom, dotCount: dotC }],
  };

  const targetRot = (angleC + rotDelta) % 360;
  const targetDots = dotC + dotDelta;
  const correctCell: SvgFigureCell = {
    primitives: [{ shape: shapeC, x: 50, y: 50, size: 32, rotation: targetRot, fill: fillTo, dotCount: targetDots }],
  };

  const distractors: SvgFigureCell[] = [
    {
      primitives: [{ shape: shapeC, x: 50, y: 50, size: 32, rotation: angleC, fill: fillTo, dotCount: targetDots }],
    },
    {
      primitives: [{ shape: shapeC, x: 50, y: 50, size: 32, rotation: targetRot, fill: fillFrom, dotCount: targetDots }],
    },
    {
      primitives: [{ shape: shapeC, x: 50, y: 50, size: 32, rotation: targetRot, fill: fillTo, dotCount: dotC }],
    },
    {
      primitives: [
        { shape: shapeA, x: 50, y: 50, size: 32, rotation: targetRot, fill: fillTo, dotCount: targetDots },
      ],
    },
  ];

  const { options, correctId } = buildUniqueSvgOptions(correctCell, distractors, rng);

  return {
    id: `gen-fig-analogi-${idSeed}`,
    subtest: 'TIU',
    category: 'Analogi Gambar',
    materiSlug: 'tiu-figural-analogi',
    body: 'Tentukan gambar pengganti "?" yang memiliki hubungan transformasi yang sama dengan pasangan gambar A ke B!',
    svg: {
      kind: 'analogy',
      cells: [cellA, cellB, cellC, { label: '?', primitives: [], missing: true }],
      caption: 'Analogi Gambar (A : B = C : ?)',
    },
    options,
    correctId,
    explanation: [
      `Analisis perubahan dari A ke B: bentuk tetap, sudut berputar +${rotDelta} derajat, arsiran berubah dari "${fillFrom}" menjadi "${fillTo}", dan jumlah titik bertambah +${dotDelta}.`,
      `Terapkan transformasi yang sama pada gambar C: putar sudut ${angleC}° + ${rotDelta}° = ${targetRot}°, ubah arsiran menjadi "${fillTo}", dan titik menjadi ${targetDots}.`,
      `Gambar yang memenuhi seluruh aturan adalah opsi ${correctId}.`,
    ],
    quickTip: 'Catat 3 perubahan dari A ke B (bentuk, sudut, warna/arsiran), lalu eliminasi opsi yang gagal di salah satu perubahan saja.',
    source: 'generated',
  };
}

/**
 * Generator TIU Figural: Matriks Gambar 3x3 (aturan distribusi bentuk, arsiran, dan titik per baris/kolom).
 */
export function generateFiguralMatriks(seed?: number | string): Question {
  const rng = createRng(seed);
  const idSeed = `${Math.floor(rng() * 1e9)}`;

  // Pilih 3 bentuk unik dan 3 arsiran unik untuk Latin square 3x3.
  const shapesPool = shuffleArray(BASE_SHAPES, rng).slice(0, 3);
  const fillsPool = shuffleArray(FILL_MODES, rng).slice(0, 3);
  const dotBase = randInt(rng, 1, 2);

  // Setiap baris punya 3 bentuk lengkap (geser siklik) dan setiap kolom punya pola arsiran/titik teratur.
  const gridCells: SvgFigureCell[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const shape = shapesPool[(r + c) % 3]!;
      const fill = fillsPool[(r + 2 * c) % 3]!;
      const dotCount = dotBase + c;
      if (r === 2 && c === 2) {
        gridCells.push({ label: '?', primitives: [], missing: true });
      } else {
        gridCells.push({
          primitives: [{ shape, x: 50, y: 50, size: 30, rotation: 0, fill, dotCount }],
        });
      }
    }
  }

  const targetShape = shapesPool[(2 + 2) % 3]!; // shapesPool[1]
  const targetFill = fillsPool[(2 + 4) % 3]!; // fillsPool[0]
  const targetDots = dotBase + 2;

  const correctCell: SvgFigureCell = {
    primitives: [{ shape: targetShape, x: 50, y: 50, size: 30, rotation: 0, fill: targetFill, dotCount: targetDots }],
  };

  const distractors: SvgFigureCell[] = [
    {
      primitives: [{ shape: shapesPool[0]!, x: 50, y: 50, size: 30, rotation: 0, fill: targetFill, dotCount: targetDots }],
    },
    {
      primitives: [{ shape: shapesPool[2]!, x: 50, y: 50, size: 30, rotation: 0, fill: targetFill, dotCount: targetDots }],
    },
    {
      primitives: [{ shape: targetShape, x: 50, y: 50, size: 30, rotation: 0, fill: fillsPool[1]!, dotCount: targetDots }],
    },
    {
      primitives: [{ shape: targetShape, x: 50, y: 50, size: 30, rotation: 0, fill: targetFill, dotCount: dotBase }],
    },
  ];

  const { options, correctId } = buildUniqueSvgOptions(correctCell, distractors, rng);

  return {
    id: `gen-fig-matriks-${idSeed}`,
    subtest: 'TIU',
    category: 'Matriks Gambar',
    materiSlug: 'tiu-figural-matriks',
    body: 'Perhatikan pola matriks gambar 3x3 berikut. Setiap baris dan kolom mengikuti aturan distribusi bentuk, arsiran, dan jumlah titik. Tentukan gambar untuk kotak "?"!',
    svg: {
      kind: 'matrix',
      cols: 3,
      cells: gridCells,
      caption: 'Matriks Gambar 3x3',
    },
    options,
    correctId,
    explanation: [
      `Cek aturan bentuk per baris: setiap baris memuat 3 bentuk berbeda yang lengkap. Pada baris ke-3, bentuk yang belum muncul adalah "${targetShape}".`,
      `Cek aturan arsiran per baris: setiap baris juga memuat 3 jenis arsiran berbeda. Pada baris ke-3, arsiran yang belum muncul adalah "${targetFill}".`,
      `Cek aturan titik per kolom: Kolom 1 memiliki ${dotBase} titik, Kolom 2 memiliki ${dotBase + 1} titik, sehingga Kolom 3 memiliki ${targetDots} titik.`,
      `Kombinasi yang tepat (bentuk "${targetShape}", arsiran "${targetFill}", ${targetDots} titik) adalah opsi ${correctId}.`,
    ],
    quickTip: 'Pada matriks gambar 3x3, cek prinsip "setiap baris harus lengkap 3 bentuk dan 3 arsiran" agar elemen yang hilang langsung ketemu dalam 15 detik.',
    source: 'generated',
  };
}

/**
 * Generator TIU Figural: Ketidaksamaan (Odd-One-Out).
 * 4 gambar mengikuti aturan visual yang sama dan 1 gambar berbeda (arsiran, jumlah titik, jenis bangun, atau arah rotasi).
 */
export function generateFiguralKetidaksamaan(seed?: number | string): Question {
  const rng = createRng(seed);
  const idSeed = `${Math.floor(rng() * 1e9)}`;
  const rule = randInt(rng, 1, 4);

  let oddCell: SvgFigureCell;
  let normalCells: SvgFigureCell[] = [];
  let reasonText = '';

  if (rule === 1) {
    // 4 bangun berbeda tetapi semuanya memiliki arsiran yang sama; 1 bangun arsirannya berbeda.
    const fills = shuffleArray(FILL_MODES, rng);
    const commonFill = fills[0]!;
    const oddFill = fills[1]!;
    const shapes = shuffleArray(BASE_SHAPES, rng).slice(0, 5);
    const dots = randInt(rng, 1, 3);
    normalCells = shapes.slice(0, 4).map((shape) => ({
      primitives: [{ shape, x: 50, y: 50, size: 30, rotation: 0, fill: commonFill, dotCount: dots }],
    }));
    oddCell = {
      primitives: [{ shape: shapes[4]!, x: 50, y: 50, size: 30, rotation: 0, fill: oddFill, dotCount: dots }],
    };
    reasonText = `Keempat gambar lain memiliki pola arsiran "${commonFill}", sedangkan satu gambar berbeda karena berarsiran "${oddFill}".`;
  } else if (rule === 2) {
    // 4 gambar punya jumlah titik genap/sama; 1 gambar punya jumlah titik berbeda.
    const shapes = shuffleArray(BASE_SHAPES, rng).slice(0, 5);
    const fill = pickOne(rng, FILL_MODES);
    const commonDots = pickOne(rng, [2, 3, 4]);
    const oddDots = commonDots === 2 ? 4 : commonDots - 1;
    normalCells = shapes.slice(0, 4).map((shape) => ({
      primitives: [{ shape, x: 50, y: 50, size: 29, rotation: 0, fill, dotCount: commonDots }],
    }));
    oddCell = {
      primitives: [{ shape: shapes[4]!, x: 50, y: 50, size: 29, rotation: 0, fill, dotCount: oddDots }],
    };
    reasonText = `Keempat gambar lain memiliki tepat ${commonDots} titik di bagian bawah, sedangkan satu gambar berbeda karena memiliki ${oddDots} titik.`;
  } else if (rule === 3) {
    // 4 gambar berbentuk panah dengan rotasi kelipatan 90° (0, 90, 180, 270); 1 gambar bentuk/rotasi diagonal 45° berbeda.
    const fill = pickOne(rng, FILL_MODES);
    const dots = randInt(rng, 1, 2);
    const baseAngles = [0, 90, 180, 270];
    normalCells = baseAngles.map((rotation) => ({
      primitives: [{ shape: 'arrow', x: 50, y: 50, size: 30, rotation, fill, dotCount: dots }],
    }));
    const oddFill = FILL_MODES.find((f) => f !== fill) ?? 'solid';
    oddCell = {
      primitives: [{ shape: 'arrow', x: 50, y: 50, size: 30, rotation: 45, fill: oddFill, dotCount: dots }],
    };
    reasonText = `Keempat panah lain mengarah tegak lurus (kelipatan 90°) dengan arsiran "${fill}", sedangkan satu panah berbeda karena miring 45° dan berarsiran "${oddFill}".`;
  } else {
    // 4 gambar menggunakan bangun segi banyak (poligon) identik dengan rotasi berbeda; 1 gambar menggunakan lingkaran/bintang berbeda.
    const polygons: SvgShapeKind[] = ['triangle', 'square', 'pentagon', 'hexagon'];
    const commonShape = pickOne(rng, polygons);
    const oddShape: SvgShapeKind = pickOne(rng, ['circle', 'star', 'cross']);
    const fill = pickOne(rng, FILL_MODES);
    normalCells = [0, 45, 90, 135].map((rotation) => ({
      primitives: [{ shape: commonShape, x: 50, y: 50, size: 30, rotation, fill, dotCount: 1 }],
    }));
    oddCell = {
      primitives: [{ shape: oddShape, x: 50, y: 50, size: 30, rotation: 0, fill, dotCount: 1 }],
    };
    reasonText = `Keempat gambar lain adalah bangun "${commonShape}" yang hanya diputar sudutnya, sedangkan satu gambar berbeda karena berbentuk "${oddShape}".`;
  }

  const { options, correctId } = buildUniqueSvgOptions(oddCell, normalCells, rng);

  return {
    id: `gen-fig-beda-${idSeed}`,
    subtest: 'TIU',
    category: 'Figural Ketidaksamaan',
    materiSlug: 'tiu-figural-ketidaksamaan',
    body: 'Amati kelima gambar berikut (A sampai E). Empat gambar memiliki kesamaan pola, sedangkan satu gambar berbeda. Pilih gambar yang berbeda!',
    svg: {
      kind: 'serial',
      cells: options.map((opt) => ({
        label: opt.id,
        primitives: opt.svg?.primitives ?? [],
      })),
      caption: 'Figural Ketidaksamaan (Temukan 1 Gambar yang Berbeda)',
    },
    options,
    correctId,
    explanation: [
      reasonText,
      `Dengan membandingkan kelima pilihan, gambar yang tidak mengikuti kesamaan pola adalah opsi ${correctId}.`,
    ],
    quickTip: 'Pada Figural Ketidaksamaan, cek cepat 4 atribut berurutan: jenis bangun, arsiran/isi, jumlah elemen/titik, dan arah rotasi.',
    source: 'generated',
  };
}

