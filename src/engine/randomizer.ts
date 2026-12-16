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
 * Memilih sejumlah soal dari bank dengan prioritas:
 * 1) belum pernah muncul, 2) pernah dijawab salah, 3) sisanya (acak per tier).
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
    } else if (stat.wrongCount > 0 && !stat.lastCorrect) {
      previouslyWrong.push(q);
    } else if (stat.wrongCount > 0) {
      previouslyWrong.push(q);
    } else {
      seenCorrect.push(q);
    }
  }

  const orderedCandidates = [
    ...shuffleArray(unseen, rng),
    ...shuffleArray(previouslyWrong, rng),
    ...shuffleArray(seenCorrect, rng),
  ];

  const picked = orderedCandidates.slice(0, Math.min(count, orderedCandidates.length));
  const randomizedOrder = shuffleArray(picked, rng);

  return randomizedOrder.map((q) => shuffleQuestionOptions(q, rng));
}

