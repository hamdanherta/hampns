import type { Option, OptionId, Question, QuestionStat } from '../types';
import { createRng, shuffleArray, type Rng } from './seededRandom';

const OPTION_IDS: readonly OptionId[] = ['A', 'B', 'C', 'D', 'E'];

/**
 * Mengacak urutan opsi A-E sambil menjaga kunci jawaban (TWK/TIU) dan bobot 1-5 (TKP)
 * tetap menunjuk teks/gambar opsi yang tepat.
 */
export function shuffleQuestionOptions(question: Question, rng: Rng): Question {
  const tagged = question.options.map((opt) => ({
    opt,
    isCorrect: question.correctId === opt.id,
  }));

  const shuffled = shuffleArray(tagged, rng);

  let nextCorrectId: OptionId | undefined = question.correctId;
  const nextOptions: Option[] = shuffled.map((entry, idx) => {
    const newId = OPTION_IDS[idx] ?? entry.opt.id;
    if (entry.isCorrect) {
      nextCorrectId = newId;
    }
    return {
      ...entry.opt,
      id: newId,
    };
  });

  return {
    ...question,
    options: nextOptions,
    correctId: question.subtest === 'TKP' ? undefined : nextCorrectId,
  };
}

/**
 * Memilih sejumlah soal dari bank dengan prioritas anti-repetisi:
 * 1) belum pernah muncul (seenCount === 0)
 * 2) pernah dijawab salah (diurutkan dari seenCount terkecil & paling lama dilihat)
 * 3) sisanya (diurutkan dari seenCount terkecil & lastSeenAt paling lama agar soal baru terus bergilir)
 * Tidak pernah menghasilkan duplikat ID dalam satu paket.
 */
export function selectPrioritizedQuestions(
  pool: readonly Question[],
  count: number,
  statsMap: ReadonlyMap<string, QuestionStat>,
  seed?: number | string,
): Question[] {
  const rng = createRng(seed);

  // Deduplikasi pool berdasarkan id terlebih dahulu.
  const uniqueMap = new Map<string, Question>();
  for (const q of pool) {
    if (!uniqueMap.has(q.id)) {
      uniqueMap.set(q.id, q);
    }
  }
  const uniquePool = Array.from(uniqueMap.values());

  const unseen: Question[] = [];
  const previouslyWrong: Question[] = [];
  const seenCorrect: Question[] = [];

  for (const q of uniquePool) {
    const stat = statsMap.get(q.id);
    if (!stat || stat.seenCount === 0) {
      unseen.push(q);
    } else if (stat.wrongCount > 0) {
      previouslyWrong.push(q);
    } else {
      seenCorrect.push(q);
    }
  }

  // Urutkan soal yang sudah pernah muncul dari seenCount terkecil lalu lastSeenAt paling lama
  // (dengan pengacakan awal agar urutan soal dengan seenCount & waktu sama tetap bervariasi).
  const sortLeastRecentlySeen = (items: Question[]): Question[] => {
    const preShuffled = shuffleArray(items, rng);
    return preShuffled.sort((a, b) => {
      const sa = statsMap.get(a.id);
      const sb = statsMap.get(b.id);
      const seenDiff = (sa?.seenCount ?? 0) - (sb?.seenCount ?? 0);
      if (seenDiff !== 0) return seenDiff;
      return (sa?.lastSeenAt ?? 0) - (sb?.lastSeenAt ?? 0);
    });
  };

  const orderedCandidates = [
    ...shuffleArray(unseen, rng),
    ...sortLeastRecentlySeen(previouslyWrong),
    ...sortLeastRecentlySeen(seenCorrect),
  ];

  const picked = orderedCandidates.slice(0, Math.min(count, orderedCandidates.length));
  const randomizedOrder = shuffleArray(picked, rng);

  return randomizedOrder.map((q) => shuffleQuestionOptions(q, rng));
}
