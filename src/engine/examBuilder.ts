import { SKD_CONFIG } from '../config/skdConfig';
import { TIU_VERBAL_ALL, TKP_BANK, TWK_BANK } from '../data';
import { generateQuestionByKey, type GeneratorKey } from '../generators';
import type { Question, QuestionStat, TryoutMode } from '../types';
import { selectPrioritizedQuestions } from './randomizer';
import { createRng, shuffleArray } from './seededRandom';

/**
 * Membangun satu paket lengkap soal Tryout (Full 110 soal atau Mini 33 soal):
 * - TWK & TKP: bank statis + soal kustom via Smart Randomizer (prioritas belum muncul -> pernah salah).
 * - TIU: kombinasi TIU Verbal (bank + kustom) + TIU Numerik & Figural dari generator dinamis.
 * Dijamin tanpa ID duplikat dan seluruh opsi A-E diacak dengan kunci/bobot tetap akurat.
 */
export function buildTryoutQuestions(
  mode: TryoutMode,
  statsMap: ReadonlyMap<string, QuestionStat>,
  customQuestions: readonly Question[] = [],
  seed?: number | string,
): Question[] {
  const cfg = SKD_CONFIG[mode];
  const baseSeed = seed !== undefined ? String(seed) : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const rng = createRng(baseSeed);

  const customTwk = customQuestions.filter((q) => q.subtest === 'TWK');
  const customTiu = customQuestions.filter((q) => q.subtest === 'TIU');
  const customTkp = customQuestions.filter((q) => q.subtest === 'TKP');

  const twkQuestions = selectPrioritizedQuestions(
    [...TWK_BANK, ...customTwk],
    cfg.subtests.TWK.count,
    statsMap,
    `${baseSeed}-twk`,
  );

  const tkpQuestions = selectPrioritizedQuestions(
    [...TKP_BANK, ...customTkp],
    cfg.subtests.TKP.count,
    statsMap,
    `${baseSeed}-tkp`,
  );

  // Komposisi TIU proporsional antara Verbal, Numerik (termasuk Matriks), dan Figural (SVG).
  const tiuTarget = cfg.subtests.TIU.count;
  const tiuPlan: GeneratorKey[] =
    mode === 'full'
      ? [
          // 17 Numerik (termasuk Kecukupan Data & Deret Matriks) + 9 Figural (termasuk Ketidaksamaan) = 26 generated + 9 verbal = 35
          'berhitung-cepat',
          'berhitung-cepat',
          'berhitung-cepat',
          'deret-1-baris',
          'deret-1-baris',
          'deret-1-baris',
          'deret-matriks',
          'deret-matriks',
          'deret-matriks',
          'perbandingan-kuantitatif',
          'perbandingan-kuantitatif',
          'kecukupan-data',
          'kecukupan-data',
          'kecukupan-data',
          'soal-cerita',
          'soal-cerita',
          'soal-cerita',
          'figural-serial',
          'figural-serial',
          'figural-analogi',
          'figural-analogi',
          'figural-matriks',
          'figural-matriks',
          'figural-matriks',
          'figural-ketidaksamaan',
          'figural-ketidaksamaan',
        ]
      : [
          // Mini 11 TIU: 3 verbal + 8 generated (mengacak 8 dari 10 generator agar variasi selalu segar)
          ...shuffleArray<GeneratorKey>(
            [
              'berhitung-cepat',
              'deret-1-baris',
              'deret-matriks',
              'perbandingan-kuantitatif',
              'kecukupan-data',
              'soal-cerita',
              'figural-serial',
              'figural-analogi',
              'figural-matriks',
              'figural-ketidaksamaan',
            ],
            rng,
          ).slice(0, 8),
        ];

  const verbalCount = Math.max(0, tiuTarget - tiuPlan.length);
  const tiuVerbal = selectPrioritizedQuestions(
    [...TIU_VERBAL_ALL, ...customTiu],
    verbalCount,
    statsMap,
    `${baseSeed}-tiu-verbal`,
  );

  const usedIds = new Set<string>([
    ...twkQuestions.map((q) => q.id),
    ...tiuVerbal.map((q) => q.id),
    ...tkpQuestions.map((q) => q.id),
  ]);

  const tiuGenerated: Question[] = tiuPlan.map((key, idx) => {
    let q = generateQuestionByKey(key, `${baseSeed}-gen-${key}-${idx}`);
    let suffix = 0;
    while (usedIds.has(q.id)) {
      suffix++;
      q = { ...q, id: `${q.id}-${suffix}` };
    }
    usedIds.add(q.id);
    return q;
  });

  const tiuQuestions = shuffleArray([...tiuVerbal, ...tiuGenerated], rng);

  // Urutan resmi CAT BKN: TWK -> TIU -> TKP.
  return [...twkQuestions, ...tiuQuestions, ...tkpQuestions];
}

