import { describe, expect, it } from 'vitest';
import {
  buildIqTestQuestions,
  calculateIqResult,
  classifyIqScore,
  normalCdf,
} from '../../src/engine/iqEngine';
import type { OptionId } from '../../src/types';

describe('Mesin Tes IQ Standar Psikometri (Mean 100, SD 15)', () => {
  it('membangun 28 soal standar (7 per domain) dan 16 soal cepat (4 per domain) tanpa duplikat', () => {
    const std = buildIqTestQuestions('standard', 'iq-seed-1');
    expect(std).toHaveLength(28);
    expect(new Set(std.map((i) => i.question.id)).size).toBe(28);
    expect(std.filter((i) => i.domain === 'figural')).toHaveLength(7);
    expect(std.filter((i) => i.domain === 'numerik')).toHaveLength(7);
    expect(std.filter((i) => i.domain === 'logika')).toHaveLength(7);
    expect(std.filter((i) => i.domain === 'verbal')).toHaveLength(7);

    const quick = buildIqTestQuestions('quick', 'iq-seed-2');
    expect(quick).toHaveLength(16);
    expect(new Set(quick.map((i) => i.question.id)).size).toBe(16);
  });

  it('menghitung deviasi IQ dan persentil normal secara konsisten', () => {
    expect(Math.round(normalCdf(0) * 100)).toBe(50);
    expect(Math.round(normalCdf(1) * 100)).toBe(84);
    expect(Math.round(normalCdf(2) * 100)).toBe(98);

    const items = buildIqTestQuestions('quick', 'iq-score-seed');
    const allCorrect: Record<string, OptionId | null> = {};
    const allWrong: Record<string, OptionId | null> = {};
    for (const item of items) {
      allCorrect[item.question.id] = item.question.correctId ?? 'A';
      allWrong[item.question.id] = item.question.correctId === 'A' ? 'B' : 'A';
    }

    const high = calculateIqResult({
      participantName: 'Hamdani',
      mode: 'quick',
      items,
      answers: allCorrect,
      elapsedSec: 300,
      durationSec: 720,
    });
    expect(high.iqScore).toBeGreaterThanOrEqual(130);
    expect(high.percentile).toBeGreaterThanOrEqual(97);
    expect(high.classification.tier).toBe('very-superior');

    const low = calculateIqResult({
      participantName: 'Hamdani',
      mode: 'quick',
      items,
      answers: allWrong,
      elapsedSec: 600,
      durationSec: 720,
    });
    expect(low.iqScore).toBe(70);
    expect(classifyIqScore(100).tier).toBe('average');
  });
});
