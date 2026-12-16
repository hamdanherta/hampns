import { describe, expect, it } from 'vitest';
import { selectPrioritizedQuestions, shuffleQuestionOptions } from '../../src/engine/randomizer';
import { createRng } from '../../src/engine/seededRandom';
import type { Question, QuestionStat } from '../../src/types';

function makePool(count: number, subtest: 'TWK' | 'TKP' = 'TWK'): Question[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `${subtest.toLowerCase()}-${idx + 1}`,
    subtest,
    category: subtest === 'TWK' ? 'Integritas' : 'Pelayanan Publik',
    body: `Soal ${idx + 1}`,
    options:
      subtest === 'TWK'
        ? [
            { id: 'A', text: `Benar-${idx + 1}` },
            { id: 'B', text: `Salah1-${idx + 1}` },
            { id: 'C', text: `Salah2-${idx + 1}` },
            { id: 'D', text: `Salah3-${idx + 1}` },
            { id: 'E', text: `Salah4-${idx + 1}` },
          ]
        : [
            { id: 'A', text: 'Skor5', weight: 5 },
            { id: 'B', text: 'Skor4', weight: 4 },
            { id: 'C', text: 'Skor3', weight: 3 },
            { id: 'D', text: 'Skor2', weight: 2 },
            { id: 'E', text: 'Skor1', weight: 1 },
          ],
    correctId: subtest === 'TWK' ? 'A' : undefined,
    explanation: ['Penjelasan'],
    source: 'bank',
  }));
}

describe('Smart Randomizer', () => {
  it('memprioritaskan soal belum pernah muncul, lalu soal pernah salah', () => {
    const pool = makePool(6, 'TWK');
    const stats = new Map<string, QuestionStat>([
      [
        'twk-1',
        {
          questionId: 'twk-1',
          subtest: 'TWK',
          category: 'Integritas',
          seenCount: 2,
          wrongCount: 0,
          correctCount: 2,
          lastSeenAt: 100,
          lastCorrect: true,
        },
      ],
      [
        'twk-2',
        {
          questionId: 'twk-2',
          subtest: 'TWK',
          category: 'Integritas',
          seenCount: 2,
          wrongCount: 0,
          correctCount: 2,
          lastSeenAt: 100,
          lastCorrect: true,
        },
      ],
      [
        'twk-3',
        {
          questionId: 'twk-3',
          subtest: 'TWK',
          category: 'Integritas',
          seenCount: 1,
          wrongCount: 1,
          correctCount: 0,
          lastSeenAt: 200,
          lastCorrect: false,
        },
      ],
      [
        'twk-4',
        {
          questionId: 'twk-4',
          subtest: 'TWK',
          category: 'Integritas',
          seenCount: 1,
          wrongCount: 1,
          correctCount: 0,
          lastSeenAt: 200,
          lastCorrect: false,
        },
      ],
      // twk-5 dan twk-6 belum pernah muncul
    ]);

    const picked4 = selectPrioritizedQuestions(pool, 4, stats, 'seed-prio');
    const ids = new Set(picked4.map((q) => q.id));

    expect(ids.size).toBe(4);
    expect(ids.has('twk-5')).toBe(true);
    expect(ids.has('twk-6')).toBe(true);
    expect(ids.has('twk-3')).toBe(true);
    expect(ids.has('twk-4')).toBe(true);
    expect(ids.has('twk-1')).toBe(false);
    expect(ids.has('twk-2')).toBe(false);
  });

  it('menjaga kunci jawaban TWK/TIU dan bobot TKP tetap akurat selama 2000 iterasi pengacakan opsi', () => {
    const twkBase = makePool(1, 'TWK')[0]!;
    const tkpBase = makePool(1, 'TKP')[0]!;

    for (let i = 0; i < 2000; i++) {
      const rng = createRng(i + 1);
      const shuffledTwk = shuffleQuestionOptions(twkBase, rng);
      const correctOption = shuffledTwk.options.find((o) => o.id === shuffledTwk.correctId);
      expect(correctOption?.text).toBe('Benar-1');
      expect(shuffledTwk.options.map((o) => o.id)).toEqual(['A', 'B', 'C', 'D', 'E']);

      const shuffledTkp = shuffleQuestionOptions(tkpBase, rng);
      expect(shuffledTkp.correctId).toBeUndefined();
      const opt5 = shuffledTkp.options.find((o) => o.text === 'Skor5');
      const opt1 = shuffledTkp.options.find((o) => o.text === 'Skor1');
      expect(opt5?.weight).toBe(5);
      expect(opt1?.weight).toBe(1);
    }
  });

  it('deterministik ketika diberi seed yang sama', () => {
    const pool = makePool(20, 'TWK');
    const stats = new Map<string, QuestionStat>();
    const run1 = selectPrioritizedQuestions(pool, 10, stats, 'seed-sama-123');
    const run2 = selectPrioritizedQuestions(pool, 10, stats, 'seed-sama-123');
    expect(run1).toEqual(run2);
  });
});

