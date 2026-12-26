import { DEDICATED_IQ_QUESTIONS } from '../data/iqQuestions';
import { TIU_VERBAL_ALL } from '../data';
import { generateQuestionByKey, type GeneratorKey } from '../generators';
import { shuffleQuestionOptions } from './randomizer';
import { createRng, shuffleArray } from './seededRandom';
import type { OptionId, Question } from '../types';

export type IqDomain = 'figural' | 'numerik' | 'logika' | 'verbal';
export type IqDifficulty = 'easy' | 'medium' | 'hard';
export type IqTestMode = 'standard' | 'quick';

export interface IqQuestionItem {
  question: Question;
  domain: IqDomain;
  difficulty: IqDifficulty;
  weight: number;
}

export interface IqDomainScore {
  domain: IqDomain;
  label: string;
  correct: number;
  total: number;
  pct: number;
}

export interface IqClassification {
  label: string;
  shortLabel: string;
  tier: 'very-superior' | 'superior' | 'high-average' | 'average' | 'low-average' | 'below';
  summary: string;
}

export interface IqResult {
  id: string;
  participantName: string;
  mode: IqTestMode;
  iqScore: number;
  percentile: number;
  classification: IqClassification;
  correctCount: number;
  totalQuestions: number;
  accuracyPct: number;
  elapsedSec: number;
  durationSec: number;
  domains: IqDomainScore[];
  completedAt: number;
}

export const IQ_MODE_CONFIG: Record<
  IqTestMode,
  {
    label: string;
    totalQuestions: number;
    durationMinutes: number;
    durationMs: number;
    description: string;
  }
> = {
  standard: {
    label: 'Tes IQ Standar',
    totalQuestions: 28,
    durationMinutes: 25,
    durationMs: 25 * 60 * 1000,
    description: '4 domain kognitif lengkap (Figural, Numerik, Logika, Verbal) berjenjang Mudah -> Sulit',
  },
  quick: {
    label: 'Tes IQ Cepat',
    totalQuestions: 16,
    durationMinutes: 12,
    durationMs: 12 * 60 * 1000,
    description: 'Evaluasi cepat 4 soal per domain dengan skala deviasi standar (Mean 100, SD 15)',
  },
};

export const IQ_DOMAIN_META: Record<IqDomain, { label: string; shortLabel: string }> = {
  figural: { label: 'Figural & Spasial', shortLabel: 'Figural' },
  numerik: { label: 'Numerik & Pola', shortLabel: 'Numerik' },
  logika: { label: 'Logika & Analitis', shortLabel: 'Logika' },
  verbal: { label: 'Verbal & Konsep', shortLabel: 'Verbal' },
};

const DIFFICULTY_WEIGHT: Record<IqDifficulty, number> = {
  easy: 1.0,
  medium: 1.25,
  hard: 1.5,
};

/**
 * Membangun paket soal Tes IQ sesuai standar psikometri (4 domain kognitif seimbang),
 * diurutkan bertahap dari Mudah -> Menengah -> Sulit seperti tes Raven/WAIS/IST.
 */
export function buildIqTestQuestions(mode: IqTestMode, seed?: number | string): IqQuestionItem[] {
  const baseSeed =
    seed !== undefined ? String(seed) : `iq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const rng = createRng(baseSeed);

  const perDomain = mode === 'standard' ? 7 : 4;
  const usedIds = new Set<string>();

  const makeGenItem = (
    key: GeneratorKey,
    domain: IqDomain,
    difficulty: IqDifficulty,
    idx: number,
  ): IqQuestionItem => {
    let q = generateQuestionByKey(key, `${baseSeed}-${domain}-${key}-${idx}`);
    let suffix = 0;
    while (usedIds.has(q.id)) {
      suffix++;
      q = { ...q, id: `${q.id}-${suffix}` };
    }
    usedIds.add(q.id);
    return { question: q, domain, difficulty, weight: DIFFICULTY_WEIGHT[difficulty] };
  };

  // 1. Figural & Spasial (Raven-style SVG)
  const figuralKeys: { key: GeneratorKey; diff: IqDifficulty }[] =
    mode === 'standard'
      ? [
          { key: 'figural-ketidaksamaan', diff: 'easy' },
          { key: 'figural-serial', diff: 'easy' },
          { key: 'figural-analogi', diff: 'medium' },
          { key: 'figural-serial', diff: 'medium' },
          { key: 'figural-matriks', diff: 'hard' },
          { key: 'figural-matriks', diff: 'hard' },
          { key: 'figural-ketidaksamaan', diff: 'medium' },
        ]
      : [
          { key: 'figural-ketidaksamaan', diff: 'easy' },
          { key: 'figural-serial', diff: 'medium' },
          { key: 'figural-analogi', diff: 'medium' },
          { key: 'figural-matriks', diff: 'hard' },
        ];
  const figuralItems = figuralKeys.map((item, i) => makeGenItem(item.key, 'figural', item.diff, i));

  // 2. Numerik & Pola (IST-style)
  const dedicatedNum = shuffleArray(
    DEDICATED_IQ_QUESTIONS.filter((q) => q.id.startsWith('iq-num-')),
    rng,
  );
  const numerikItems: IqQuestionItem[] = [];
  const numGenPlan: { key: GeneratorKey; diff: IqDifficulty }[] =
    mode === 'standard'
      ? [
          { key: 'deret-1-baris', diff: 'easy' },
          { key: 'berhitung-cepat', diff: 'easy' },
          { key: 'perbandingan-kuantitatif', diff: 'medium' },
          { key: 'deret-matriks', diff: 'hard' },
          { key: 'kecukupan-data', diff: 'hard' },
        ]
      : [
          { key: 'deret-1-baris', diff: 'easy' },
          { key: 'deret-matriks', diff: 'medium' },
          { key: 'kecukupan-data', diff: 'hard' },
        ];
  numGenPlan.forEach((p, i) => numerikItems.push(makeGenItem(p.key, 'numerik', p.diff, i)));
  for (const q of dedicatedNum) {
    if (numerikItems.length >= perDomain) break;
    if (!usedIds.has(q.id)) {
      usedIds.add(q.id);
      numerikItems.push({
        question: shuffleQuestionOptions(q, rng),
        domain: 'numerik',
        difficulty: 'medium',
        weight: DIFFICULTY_WEIGHT.medium,
      });
    }
  }

  // 3. Logika & Analitis
  const logikaPool = shuffleArray(
    [
      ...DEDICATED_IQ_QUESTIONS.filter((q) => q.id.startsWith('iq-log-')),
      ...TIU_VERBAL_ALL.filter(
        (q) => q.category === 'Silogisme' || q.category === 'Penalaran Analitis',
      ),
    ],
    rng,
  );
  const logikaItems: IqQuestionItem[] = [];
  const logDiffs: IqDifficulty[] =
    mode === 'standard'
      ? ['easy', 'easy', 'medium', 'medium', 'medium', 'hard', 'hard']
      : ['easy', 'medium', 'medium', 'hard'];
  for (const q of logikaPool) {
    if (logikaItems.length >= perDomain) break;
    if (!usedIds.has(q.id)) {
      usedIds.add(q.id);
      const diff = logDiffs[logikaItems.length] ?? 'medium';
      logikaItems.push({
        question: shuffleQuestionOptions(q, rng),
        domain: 'logika',
        difficulty: diff,
        weight: DIFFICULTY_WEIGHT[diff],
      });
    }
  }

  // 4. Verbal & Konsep (Analogi, Klasifikasi, Sandi Huruf, Induktif)
  const verbalPool = shuffleArray(
    [
      ...DEDICATED_IQ_QUESTIONS.filter((q) => q.id.startsWith('iq-verb-')),
      ...TIU_VERBAL_ALL.filter(
        (q) => q.category === 'Verbal Analogi' || q.category === 'Penalaran Induktif',
      ),
    ],
    rng,
  );
  const verbalItems: IqQuestionItem[] = [];
  const verbDiffs: IqDifficulty[] =
    mode === 'standard'
      ? ['easy', 'easy', 'medium', 'medium', 'medium', 'hard', 'hard']
      : ['easy', 'medium', 'medium', 'hard'];
  for (const q of verbalPool) {
    if (verbalItems.length >= perDomain) break;
    if (!usedIds.has(q.id)) {
      usedIds.add(q.id);
      const diff = verbDiffs[verbalItems.length] ?? 'medium';
      verbalItems.push({
        question: shuffleQuestionOptions(q, rng),
        domain: 'verbal',
        difficulty: diff,
        weight: DIFFICULTY_WEIGHT[diff],
      });
    }
  }

  // Urutkan bertahap: Mudah -> Menengah -> Sulit, diseling antar 4 domain agar tidak monoton.
  const all = [...figuralItems, ...numerikItems, ...logikaItems, ...verbalItems];
  const easy = shuffleArray(
    all.filter((x) => x.difficulty === 'easy'),
    rng,
  );
  const medium = shuffleArray(
    all.filter((x) => x.difficulty === 'medium'),
    rng,
  );
  const hard = shuffleArray(
    all.filter((x) => x.difficulty === 'hard'),
    rng,
  );

  return [...easy, ...medium, ...hard];
}

/**
 * Fungsi distribusi kumulatif normal standar Phi(z) (aproksimasi Abramowitz & Stegun).
 */
export function normalCdf(z: number): number {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const erf = 1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
  return 0.5 * (1 + sign * erf);
}

export function classifyIqScore(iq: number): IqClassification {
  if (iq >= 130) {
    return {
      label: 'Sangat Superior (Very Superior)',
      shortLabel: 'Sangat Superior',
      tier: 'very-superior',
      summary: 'Kapasitas penalaran abstrak, pengenalan pola, dan pemecahan masalah berada di 2% teratas populasi.',
    };
  }
  if (iq >= 120) {
    return {
      label: 'Superior',
      shortLabel: 'Superior',
      tier: 'superior',
      summary: 'Daya analisis, kecepatan menangkap pola baru, dan ketepatan logika sangat menonjol.',
    };
  }
  if (iq >= 110) {
    return {
      label: 'Di Atas Rata-rata (High Average)',
      shortLabel: 'Di Atas Rata-rata',
      tier: 'high-average',
      summary: 'Kemampuan penalaran kognitif di atas rata-rata populasi umum dengan konsistensi yang kuat.',
    };
  }
  if (iq >= 90) {
    return {
      label: 'Rata-rata (Average)',
      shortLabel: 'Rata-rata',
      tier: 'average',
      summary: 'Kemampuan penalaran berada pada rentang normal standar dan dapat terus ditingkatkan lewat latihan pola.',
    };
  }
  if (iq >= 80) {
    return {
      label: 'Di Bawah Rata-rata (Low Average)',
      shortLabel: 'Di Bawah Rata-rata',
      tier: 'low-average',
      summary: 'Perlu memperkuat ketelitian membaca pola figural, deret numerik, dan logika deduktif.',
    };
  }
  return {
    label: 'Perlu Latihan Intensif',
    shortLabel: 'Perlu Latihan',
    tier: 'below',
    summary: 'Fokuskan latihan bertahap dari pola dasar per domain sebelum mengambil simulasi berbatas waktu.',
  };
}

/**
 * Menghitung estimasi skor IQ pada Skala Deviasi Wechsler (Mean = 100, SD = 15, rentang 70-145).
 */
export function calculateIqResult(params: {
  participantName: string;
  mode: IqTestMode;
  items: readonly IqQuestionItem[];
  answers: Readonly<Record<string, OptionId | null>>;
  elapsedSec: number;
  durationSec: number;
  completedAt?: number;
}): IqResult {
  const { participantName, mode, items, answers, elapsedSec, durationSec } = params;
  const completedAt = params.completedAt ?? Date.now();

  let weightedEarned = 0;
  let weightedMax = 0;
  let correctCount = 0;

  const domainMap: Record<IqDomain, { correct: number; total: number }> = {
    figural: { correct: 0, total: 0 },
    numerik: { correct: 0, total: 0 },
    logika: { correct: 0, total: 0 },
    verbal: { correct: 0, total: 0 },
  };

  for (const item of items) {
    weightedMax += item.weight;
    domainMap[item.domain].total += 1;
    const ans = answers[item.question.id] ?? null;
    if (ans !== null && ans === item.question.correctId) {
      correctCount += 1;
      weightedEarned += item.weight;
      domainMap[item.domain].correct += 1;
    }
  }

  const ratio = weightedMax > 0 ? weightedEarned / weightedMax : 0;
  // Konversi terkalibrasi ke Deviation IQ (Mean 100 di ~50%, 130 di ~88%, 142 di 100%)
  // Menggunakan kurva halus agar skor realistis dan mencerminkan bobot kesulitan.
  const zScore = (ratio - 0.5) * 4.4;
  let rawIq = 100 + zScore * 15;

  // Bonus kecepatan terukur (maks +3 poin) HANYA jika akurasi >= 70% dan selesai lebih cepat.
  const remainingRatio = durationSec > 0 ? Math.max(0, (durationSec - elapsedSec) / durationSec) : 0;
  if (ratio >= 0.7 && remainingRatio > 0.15) {
    rawIq += Math.min(3, Math.round(remainingRatio * 5));
  }

  const iqScore = Math.max(70, Math.min(145, Math.round(rawIq)));
  const percentile = Math.max(1, Math.min(99, Math.round(normalCdf((iqScore - 100) / 15) * 100)));
  const classification = classifyIqScore(iqScore);

  const domains: IqDomainScore[] = (['figural', 'numerik', 'logika', 'verbal'] as IqDomain[]).map(
    (domain) => {
      const d = domainMap[domain];
      return {
        domain,
        label: IQ_DOMAIN_META[domain].label,
        correct: d.correct,
        total: d.total,
        pct: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
      };
    },
  );

  return {
    id: `iq-${completedAt}-${Math.random().toString(36).slice(2, 6)}`,
    participantName: participantName.trim() || 'Peserta',
    mode,
    iqScore,
    percentile,
    classification,
    correctCount,
    totalQuestions: items.length,
    accuracyPct: items.length > 0 ? Math.round((correctCount / items.length) * 100) : 0,
    elapsedSec: Math.max(1, Math.round(elapsedSec)),
    durationSec,
    domains,
    completedAt,
  };
}

const IQ_HISTORY_KEY = 'hampns-iq-history';

export function loadIqHistory(): IqResult[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(IQ_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as IqResult[]) : [];
  } catch {
    return [];
  }
}

export function saveIqHistory(result: IqResult): IqResult[] {
  const current = loadIqHistory().filter((r) => r.id !== result.id);
  const next = [result, ...current].slice(0, 20);
  try {
    window.localStorage.setItem(IQ_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Abaikan jika storage penuh
  }
  return next;
}
