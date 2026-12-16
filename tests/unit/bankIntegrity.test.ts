import { describe, expect, it } from 'vitest';
import { CATEGORIES, SKD_CONFIG } from '../../src/config/skdConfig';
import { STATIC_QUESTION_BANK, TKP_BANK, TWK_BANK } from '../../src/data';
import { TIU_VERBAL_BANK } from '../../src/data/tiuVerbal';

describe('Integritas Bank Soal Statis (TWK, TIU Verbal, TKP)', () => {
  it('memenuhi jumlah minimal 2x kebutuhan tryout penuh per subtes statis', () => {
    expect(TWK_BANK.length).toBeGreaterThanOrEqual(SKD_CONFIG.full.subtests.TWK.count * 2);
    expect(TKP_BANK.length).toBeGreaterThanOrEqual(SKD_CONFIG.full.subtests.TKP.count * 2);
    expect(TIU_VERBAL_BANK.length).toBeGreaterThanOrEqual(30);
  });

  it('tidak memiliki ID duplikat dan semua field wajib valid', () => {
    const validSlugs = new Set(CATEGORIES.map((c) => c.slug));
    const ids = new Set<string>();

    for (const q of STATIC_QUESTION_BANK) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);

      expect(q.body.trim().length).toBeGreaterThan(10);
      expect(q.body.includes('—')).toBe(false);
      expect(q.options).toHaveLength(5);
      expect(q.options.map((o) => o.id)).toEqual(['A', 'B', 'C', 'D', 'E']);
      expect(q.explanation.length).toBeGreaterThan(0);
      expect(q.materiSlug && validSlugs.has(q.materiSlug)).toBe(true);

      for (const opt of q.options) {
        expect(opt.text.trim().length).toBeGreaterThan(0);
        expect(opt.text.includes('—')).toBe(false);
      }

      if (q.subtest === 'TKP') {
        const weights = q.options.map((o) => o.weight).sort((a, b) => (a ?? 0) - (b ?? 0));
        expect(weights).toEqual([1, 2, 3, 4, 5]);
        for (const opt of q.options) {
          expect(opt.reason && opt.reason.trim().length > 0).toBe(true);
        }
      } else {
        expect(['A', 'B', 'C', 'D', 'E']).toContain(q.correctId);
      }
    }
  });
});

