import type { OptionId, Question } from '../../types';

export interface TkpRawInput {
  id: string;
  category:
    | 'Pelayanan Publik'
    | 'Jejaring Kerja'
    | 'Sosial Budaya'
    | 'TIK'
    | 'Profesionalisme'
    | 'Anti-Radikalisme';
  materiSlug: string;
  body: string;
  /** Urutan bebas; tiap item memuat teks, bobot unik 1-5, dan alasan singkat. */
  choices: [
    { text: string; weight: number; reason: string },
    { text: string; weight: number; reason: string },
    { text: string; weight: number; reason: string },
    { text: string; weight: number; reason: string },
    { text: string; weight: number; reason: string },
  ];
  principle: string;
  quickTip?: string;
}

const IDS: readonly OptionId[] = ['A', 'B', 'C', 'D', 'E'];

export function buildTkpQuestions(items: readonly TkpRawInput[]): Question[] {
  return items.map((item) => {
    const sortedBest = [...item.choices].sort((a, b) => b.weight - a.weight);
    const best = sortedBest[0]!;
    const second = sortedBest[1]!;

    return {
      id: item.id,
      subtest: 'TKP',
      category: item.category,
      materiSlug: item.materiSlug,
      body: item.body,
      options: item.choices.map((choice, idx) => ({
        id: IDS[idx]!,
        text: choice.text,
        weight: choice.weight,
        reason: choice.reason,
      })),
      explanation: [
        `Prinsip TKP (${item.category}): ${item.principle}`,
        `Opsi bernilai 5 paling ideal karena: ${best.reason}`,
        `Perbandingan dengan opsi bernilai 4: ${second.reason}`,
      ],
      quickTip: item.quickTip,
      source: 'bank',
    };
  });
}

