import { describe, expect, it } from 'vitest';
import { SKD_CONFIG } from '../../src/config/skdConfig';
import { calculateAttemptScore, computeCategoryBreakdown } from '../../src/engine/scoring';
import type { OptionId, Question } from '../../src/types';

function makeTwkQuestion(idx: number, category = 'Nasionalisme'): Question {
  return {
    id: `twk-${idx}`,
    subtest: 'TWK',
    category,
    body: `Soal TWK ${idx}`,
    options: [
      { id: 'A', text: 'Opsi A' },
      { id: 'B', text: 'Opsi B' },
      { id: 'C', text: 'Opsi C' },
      { id: 'D', text: 'Opsi D' },
      { id: 'E', text: 'Opsi E' },
    ],
    correctId: 'A',
    explanation: ['Pembahasan TWK'],
    source: 'bank',
  };
}

function makeTiuQuestion(idx: number, category = 'Silogisme'): Question {
  return {
    id: `tiu-${idx}`,
    subtest: 'TIU',
    category,
    body: `Soal TIU ${idx}`,
    options: [
      { id: 'A', text: 'Opsi A' },
      { id: 'B', text: 'Opsi B' },
      { id: 'C', text: 'Opsi C' },
      { id: 'D', text: 'Opsi D' },
      { id: 'E', text: 'Opsi E' },
    ],
    correctId: 'B',
    explanation: ['Pembahasan TIU'],
    source: 'bank',
  };
}

function makeTkpQuestion(idx: number, category = 'Pelayanan Publik'): Question {
  return {
    id: `tkp-${idx}`,
    subtest: 'TKP',
    category,
    body: `Soal TKP ${idx}`,
    options: [
      { id: 'A', text: 'Opsi 5', weight: 5 },
      { id: 'B', text: 'Opsi 4', weight: 4 },
      { id: 'C', text: 'Opsi 3', weight: 3 },
      { id: 'D', text: 'Opsi 2', weight: 2 },
      { id: 'E', text: 'Opsi 1', weight: 1 },
    ],
    explanation: ['Pembahasan TKP'],
    source: 'bank',
  };
}

function buildFullSet(): Question[] {
  const twk = Array.from({ length: 30 }, (_, i) => makeTwkQuestion(i + 1));
  const tiu = Array.from({ length: 35 }, (_, i) => makeTiuQuestion(i + 1));
  const tkp = Array.from({ length: 45 }, (_, i) => makeTkpQuestion(i + 1));
  return [...twk, ...tiu, ...tkp];
}

describe('Engine skor SKD', () => {
  it('menghitung TWK benar +5, salah 0, kosong 0', () => {
    const qs = [makeTwkQuestion(1), makeTwkQuestion(2), makeTwkQuestion(3)];
    const score = calculateAttemptScore('full', qs, {
      'twk-1': 'A',
      'twk-2': 'C',
      'twk-3': null,
    });
    expect(score.twk).toBe(5);
  });

  it('menghitung TIU benar +5, salah 0, kosong 0', () => {
    const qs = [makeTiuQuestion(1), makeTiuQuestion(2), makeTiuQuestion(3)];
    const score = calculateAttemptScore('full', qs, {
      'tiu-1': 'B',
      'tiu-2': 'A',
      'tiu-3': null,
    });
    expect(score.tiu).toBe(5);
  });

  it('menghitung TKP sesuai bobot 1-5 dan kosong 0', () => {
    const qs = [makeTkpQuestion(1), makeTkpQuestion(2), makeTkpQuestion(3)];
    const score = calculateAttemptScore('full', qs, {
      'tkp-1': 'A', // 5
      'tkp-2': 'D', // 2
      'tkp-3': null, // 0
    });
    expect(score.tkp).toBe(7);
  });

  it('menghitung skor maksimum 550 untuk jawaban sempurna pada tryout penuh', () => {
    const qs = buildFullSet();
    const answers: Record<string, OptionId> = {};
    for (const q of qs) {
      answers[q.id] = q.subtest === 'TIU' ? 'B' : 'A';
    }
    const score = calculateAttemptScore('full', qs, answers);
    expect(score.twk).toBe(150);
    expect(score.tiu).toBe(175);
    expect(score.tkp).toBe(225);
    expect(score.total).toBe(550);
    expect(score.maxTotal).toBe(SKD_CONFIG.full.maxTotalScore);
    expect(score.passed).toBe(true);
  });

  it('gagal lulus jika total tinggi tetapi salah satu subtes di bawah passing grade', () => {
    const qs = buildFullSet();
    const answers: Record<string, OptionId> = {};
    // TWK hanya 12 benar = 60 (< 65), TIU sempurna 175, TKP sempurna 225 -> total 460 tapi gagal TWK.
    for (let i = 1; i <= 12; i++) answers[`twk-${i}`] = 'A';
    for (let i = 1; i <= 35; i++) answers[`tiu-${i}`] = 'B';
    for (let i = 1; i <= 45; i++) answers[`tkp-${i}`] = 'A';

    const score = calculateAttemptScore('full', qs, answers);
    expect(score.twk).toBe(60);
    expect(score.total).toBe(460);
    expect(score.passedTwk).toBe(false);
    expect(score.passedTiu).toBe(true);
    expect(score.passedTkp).toBe(true);
    expect(score.passed).toBe(false);
  });

  it('lulus tepat di batas passing grade 65 / 80 / 166', () => {
    const qs = buildFullSet();
    const answers: Record<string, OptionId> = {};
    // TWK: 13 * 5 = 65
    for (let i = 1; i <= 13; i++) answers[`twk-${i}`] = 'A';
    // TIU: 16 * 5 = 80
    for (let i = 1; i <= 16; i++) answers[`tiu-${i}`] = 'B';
    // TKP: 33 * 5 = 165 + 1 * 1 = 166
    for (let i = 1; i <= 33; i++) answers[`tkp-${i}`] = 'A';
    answers['tkp-34'] = 'E';

    const score = calculateAttemptScore('full', qs, answers);
    expect(score.twk).toBe(65);
    expect(score.tiu).toBe(80);
    expect(score.tkp).toBe(166);
    expect(score.total).toBe(311);
    expect(score.passed).toBe(true);
  });

  it('menghitung breakdown kategori terurut dari terlemah', () => {
    const qs = [
      makeTwkQuestion(1, 'Integritas'),
      makeTwkQuestion(2, 'Nasionalisme'),
    ];
    const breakdown = computeCategoryBreakdown(qs, {
      'twk-1': 'C', // 0%
      'twk-2': 'A', // 100%
    });
    expect(breakdown[0]?.category).toBe('Integritas');
    expect(breakdown[0]?.percentage).toBe(0);
    expect(breakdown[1]?.category).toBe('Nasionalisme');
    expect(breakdown[1]?.percentage).toBe(100);
  });
});

