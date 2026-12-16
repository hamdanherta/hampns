import type { MateriEntry } from '../../types';
import { MATERI_TIU } from './materiTiu';
import { MATERI_TKP } from './materiTkp';
import { MATERI_TWK } from './materiTwk';

export const MATERI_LIST: MateriEntry[] = [
  ...MATERI_TWK,
  ...MATERI_TIU,
  ...MATERI_TKP,
];

export function getMateriBySlug(slug: string): MateriEntry | undefined {
  return MATERI_LIST.find((m) => m.slug === slug);
}

/**
 * Mencari materi berdasarkan kata kunci pada kategori, ringkasan, kartu rumus, dan tips.
 * Aman terhadap input kosong maupun karakter khusus regex.
 */
export function searchMateri(query: string): MateriEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return MATERI_LIST;

  return MATERI_LIST.filter((entry) => {
    const haystack = [
      entry.subtest,
      entry.subGroup ?? '',
      entry.category,
      ...entry.summaryPoints,
      ...entry.formulaCards.flatMap((f) => [f.title, f.formula, f.example]),
      ...entry.examples.flatMap((e) => [e.prompt, e.answer, ...e.steps]),
      ...entry.commonTraps,
      ...entry.timeTips,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalized);
  });
}

