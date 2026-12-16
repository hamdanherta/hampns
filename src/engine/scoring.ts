import { SKD_CONFIG } from '../config/skdConfig';
import type { AttemptScore, OptionId, Question, Subtest, TryoutMode } from '../types';

export interface CategoryAccuracy {
  subtest: Subtest;
  category: string;
  totalQuestions: number;
  answeredQuestions: number;
  earnedPoints: number;
  maxPoints: number;
  percentage: number;
}

/**
 * Menghitung skor SKD sesuai aturan di skdConfig.ts.
 * Lulus hanya jika seluruh subtes (TWK, TIU, TKP) mencapai passing grade masing-masing.
 */
export function calculateAttemptScore(
  mode: TryoutMode,
  questions: readonly Question[],
  answers: Record<string, OptionId | null | undefined>,
): AttemptScore {
  const config = SKD_CONFIG[mode];
  let twk = 0;
  let tiu = 0;
  let tkp = 0;

  for (const question of questions) {
    const chosen = answers[question.id] ?? null;
    if (!chosen) continue;

    if (question.subtest === 'TWK') {
      if (chosen === question.correctId) {
        twk += config.subtests.TWK.correctPoints ?? 5;
      }
    } else if (question.subtest === 'TIU') {
      if (chosen === question.correctId) {
        tiu += config.subtests.TIU.correctPoints ?? 5;
      }
    } else if (question.subtest === 'TKP') {
      const opt = question.options.find((o) => o.id === chosen);
      if (opt && typeof opt.weight === 'number') {
        tkp += opt.weight;
      }
    }
  }

  const total = twk + tiu + tkp;
  const passedTwk = twk >= config.subtests.TWK.passingGrade;
  const passedTiu = tiu >= config.subtests.TIU.passingGrade;
  const passedTkp = tkp >= config.subtests.TKP.passingGrade;

  return {
    twk,
    tiu,
    tkp,
    total,
    maxTwk: config.subtests.TWK.maxScore,
    maxTiu: config.subtests.TIU.maxScore,
    maxTkp: config.subtests.TKP.maxScore,
    maxTotal: config.maxTotalScore,
    passedTwk,
    passedTiu,
    passedTkp,
    passed: passedTwk && passedTiu && passedTkp,
  };
}

/**
 * Mengelompokkan performa per kategori, diurutkan dari akurasi terendah ke tertinggi
 * agar pengguna mudah mengenali topik yang paling perlu ditingkatkan.
 */
export function computeCategoryBreakdown(
  questions: readonly Question[],
  answers: Record<string, OptionId | null | undefined>,
): CategoryAccuracy[] {
  const map = new Map<string, CategoryAccuracy>();

  for (const q of questions) {
    const key = `${q.subtest}::${q.category}`;
    const existing = map.get(key) ?? {
      subtest: q.subtest,
      category: q.category,
      totalQuestions: 0,
      answeredQuestions: 0,
      earnedPoints: 0,
      maxPoints: 0,
      percentage: 0,
    };

    existing.totalQuestions += 1;
    existing.maxPoints += 5;

    const chosen = answers[q.id] ?? null;
    if (chosen) {
      existing.answeredQuestions += 1;
      if (q.subtest === 'TKP') {
        const opt = q.options.find((o) => o.id === chosen);
        existing.earnedPoints += opt?.weight ?? 0;
      } else if (chosen === q.correctId) {
        existing.earnedPoints += 5;
      }
    }

    map.set(key, existing);
  }

  return Array.from(map.values())
    .map((item) => ({
      ...item,
      percentage: item.maxPoints > 0 ? Math.round((item.earnedPoints / item.maxPoints) * 100) : 0,
    }))
    .sort((a, b) => a.percentage - b.percentage || a.category.localeCompare(b.category));
}

