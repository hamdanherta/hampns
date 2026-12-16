import type { Option, OptionId } from '../types';
import { randInt, shuffleArray, type Rng } from './rngBridge';

const OPTION_IDS: readonly OptionId[] = ['A', 'B', 'C', 'D', 'E'];

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

export function formatFractionLatex(num: number, den: number): string {
  const sign = num * den < 0 ? '-' : '';
  const absNum = Math.abs(num);
  const absDen = Math.abs(den);
  const d = gcd(absNum, absDen);
  const n = absNum / d;
  const m = absDen / d;
  if (m === 1) return `${sign}${n}`;
  return `${sign}\\frac{${n}}{${m}}`;
}

export function formatRupiah(value: number): string {
  return `Rp${Math.round(value).toLocaleString('id-ID')}`;
}

/**
 * Menyusun 5 opsi unik (A-E) dari jawaban benar numerik dan pengecoh yang masuk akal,
 * lalu mengacak posisinya secara deterministik dengan rng.
 */
export function buildUniqueOptionsFromValues(
  correctValue: number,
  candidateDistractors: number[],
  rng: Rng,
  formatter: (val: number) => string = (val) => String(val),
): { options: Option[]; correctId: OptionId; correctText: string } {
  const correctText = formatter(correctValue);
  const chosenTexts = new Set<string>([correctText]);
  const distractorTexts: string[] = [];

  for (const val of candidateDistractors) {
    if (!Number.isFinite(val)) continue;
    const text = formatter(val);
    if (!chosenTexts.has(text)) {
      chosenTexts.add(text);
      distractorTexts.push(text);
    }
    if (distractorTexts.length === 4) break;
  }

  // Fallback jika kandidat pengecoh masih kurang dari 4 yang unik.
  let offset = 1;
  while (distractorTexts.length < 4) {
    const step = offset * (rng() < 0.5 ? 1 : -1);
    const candidateVal = correctValue + step;
    const text = formatter(candidateVal);
    if (!chosenTexts.has(text)) {
      chosenTexts.add(text);
      distractorTexts.push(text);
    }
    offset += randInt(rng, 1, 3);
  }

  const tagged = [
    { text: correctText, isCorrect: true },
    ...distractorTexts.map((text) => ({ text, isCorrect: false })),
  ];
  const shuffled = shuffleArray(tagged, rng);

  let correctId: OptionId = 'A';
  const options: Option[] = shuffled.map((entry, idx) => {
    const id = OPTION_IDS[idx]!;
    if (entry.isCorrect) correctId = id;
    return { id, text: entry.text };
  });

  return { options, correctId, correctText };
}

export function buildShuffledTextOptions(
  correctText: string,
  distractors: string[],
  rng: Rng,
): { options: Option[]; correctId: OptionId } {
  const unique = [correctText, ...distractors.filter((d) => d !== correctText)].slice(0, 5);
  const tagged = unique.map((text, idx) => ({ text, isCorrect: idx === 0 }));
  const shuffled = shuffleArray(tagged, rng);
  let correctId: OptionId = 'A';
  const options: Option[] = shuffled.map((entry, idx) => {
    const id = OPTION_IDS[idx]!;
    if (entry.isCorrect) correctId = id;
    return { id, text: entry.text };
  });
  return { options, correctId };
}

