import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../../src/config/skdConfig';
import { MATERI_LIST, getMateriBySlug, searchMateri } from '../../src/data/materi';

describe('Data Rangkuman Materi & Rumus Cepat', () => {
  it('mencakup seluruh 21 kategori yang ada di Mode Belajar tanpa ada yang kosong', () => {
    expect(MATERI_LIST).toHaveLength(CATEGORIES.length);
    for (const cat of CATEGORIES) {
      const entry = getMateriBySlug(cat.slug);
      expect(entry, `Materi untuk kategori ${cat.slug} wajib ada`).toBeDefined();
      expect(entry!.summaryPoints.length).toBeGreaterThanOrEqual(2);
      expect(entry!.formulaCards.length).toBeGreaterThanOrEqual(1);
      expect(entry!.examples.length).toBeGreaterThanOrEqual(2);
      expect(entry!.commonTraps.length).toBeGreaterThanOrEqual(1);
      expect(entry!.timeTips.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('seluruh rumus LaTeX pada kartu rumus lolos render KaTeX secara ketat tanpa error dan tanpa em dash', () => {
    for (const entry of MATERI_LIST) {
      const allText = [
        ...entry.summaryPoints,
        ...entry.commonTraps,
        ...entry.timeTips,
        ...entry.examples.flatMap((e) => [e.prompt, e.answer, ...e.steps]),
      ].join(' ');
      expect(allText.includes('—')).toBe(false);

      for (const card of entry.formulaCards) {
        expect(card.title.trim().length).toBeGreaterThan(0);
        expect(card.example.trim().length).toBeGreaterThan(0);
        expect(() =>
          katex.renderToString(card.formula, {
            throwOnError: true,
            strict: 'ignore',
          }),
        ).not.toThrow();
      }
    }
  });

  it('pencarian materi akurat dan aman terhadap input kosong atau karakter khusus regex', () => {
    expect(searchMateri('')).toHaveLength(MATERI_LIST.length);
    expect(searchMateri('   ')).toHaveLength(MATERI_LIST.length);

    const matriksRes = searchMateri('matriks');
    expect(matriksRes.some((m) => m.slug === 'tiu-deret-matriks')).toBe(true);
    expect(matriksRes.some((m) => m.slug === 'tiu-figural-matriks')).toBe(true);

    const gratifikasiRes = searchMateri('gratifikasi');
    expect(gratifikasiRes.some((m) => m.slug === 'twk-integritas')).toBe(true);

    // Karakter khusus tidak boleh memicu error.
    expect(() => searchMateri('.*+?^${}()|[]\\')).not.toThrow();
    expect(searchMateri('.*+?^${}()|[]\\')).toHaveLength(0);
  });
});

