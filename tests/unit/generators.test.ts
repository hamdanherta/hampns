import { describe, expect, it } from 'vitest';
import { SKD_CONFIG } from '../../src/config/skdConfig';
import { buildTryoutQuestions } from '../../src/engine/examBuilder';
import { ALL_GENERATOR_KEYS, generateQuestionByKey } from '../../src/generators';

describe('Generator Soal Otomatis (1.000x per generator)', () => {
  for (const key of ALL_GENERATOR_KEYS) {
    it(`generator "${key}" lolos 1.000 iterasi tanpa error, opsi unik, kunci valid, dan pembahasan konsisten`, () => {
      for (let i = 1; i <= 1000; i++) {
        const q = generateQuestionByKey(key, `seed-${key}-${i}`);
        expect(q.subtest).toBe('TIU');
        expect(q.source).toBe('generated');
        expect(q.body.trim().length).toBeGreaterThan(5);
        expect(q.body.includes('NaN')).toBe(false);
        expect(q.body.includes('Infinity')).toBe(false);
        expect(q.body.includes('—')).toBe(false);

        expect(q.options).toHaveLength(5);
        expect(q.options.map((o) => o.id)).toEqual(['A', 'B', 'C', 'D', 'E']);
        expect(['A', 'B', 'C', 'D', 'E']).toContain(q.correctId);

        const correctOpt = q.options.find((o) => o.id === q.correctId);
        expect(correctOpt).toBeDefined();

        if (key.startsWith('figural-')) {
          expect(q.svg).toBeDefined();
          expect(q.svg!.cells.length).toBeGreaterThanOrEqual(4);
          // Semua opsi SVG harus unik secara struktural.
          const sigs = q.options.map((o) => JSON.stringify(o.svg?.primitives));
          expect(new Set(sigs).size).toBe(5);
          // Pembahasan menyebut huruf kunci jawaban.
          expect(q.explanation.join(' ')).toContain(q.correctId!);
        } else {
          const texts = q.options.map((o) => o.text);
          expect(new Set(texts).size).toBe(5);
          for (const t of texts) {
            expect(t.includes('NaN')).toBe(false);
            expect(t.includes('Infinity')).toBe(false);
          }
          // Pembahasan tidak kosong dan mengandung jawaban benar.
          expect(q.explanation.length).toBeGreaterThan(0);
          expect(q.explanation.join(' ')).toContain(correctOpt!.text);
        }

        if (key === 'deret-matriks') {
          expect(q.table).toBeDefined();
          expect(q.table!.length).toBeGreaterThanOrEqual(4);
          expect(q.tableHighlight).toBeDefined();
        }
      }
    });
  }

  it('deterministik ketika diberi seed yang sama', () => {
    for (const key of ALL_GENERATOR_KEYS) {
      const a = generateQuestionByKey(key, 'same-seed-42');
      const b = generateQuestionByKey(key, 'same-seed-42');
      expect(a).toEqual(b);
    }
  });

  it('buildTryoutQuestions menghasilkan tepat 30 TWK + 35 TIU + 45 TKP tanpa duplikat ID', () => {
    const fullQs = buildTryoutQuestions('full', new Map(), [], 'full-seed-1');
    expect(fullQs).toHaveLength(SKD_CONFIG.full.totalQuestions);
    expect(fullQs.filter((q) => q.subtest === 'TWK')).toHaveLength(30);
    expect(fullQs.filter((q) => q.subtest === 'TIU')).toHaveLength(35);
    expect(fullQs.filter((q) => q.subtest === 'TKP')).toHaveLength(45);
    expect(new Set(fullQs.map((q) => q.id)).size).toBe(110);

    const miniQs = buildTryoutQuestions('mini', new Map(), [], 'mini-seed-1');
    expect(miniQs).toHaveLength(SKD_CONFIG.mini.totalQuestions);
    expect(miniQs.filter((q) => q.subtest === 'TWK')).toHaveLength(9);
    expect(miniQs.filter((q) => q.subtest === 'TIU')).toHaveLength(11);
    expect(miniQs.filter((q) => q.subtest === 'TKP')).toHaveLength(13);
    expect(new Set(miniQs.map((q) => q.id)).size).toBe(33);
  });
});

