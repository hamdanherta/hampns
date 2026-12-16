import type { Question, Subtest } from '../types';
import { TWK_NASIONALISME_INTEGRITAS } from './twk/nasionalismeIntegritas';
import { TWK_BELA_PILAR_BAHASA } from './twk/belaPilarBahasa';
import { TIU_VERBAL_BANK } from './tiuVerbal';
import { TKP_PART_1 } from './tkp/pelayananJejaringSosbud';
import { TKP_PART_2 } from './tkp/tikProfesionalAntiRadikal';

export const TWK_BANK: Question[] = [
  ...TWK_NASIONALISME_INTEGRITAS,
  ...TWK_BELA_PILAR_BAHASA,
];

export const TKP_BANK: Question[] = [...TKP_PART_1, ...TKP_PART_2];

export const STATIC_QUESTION_BANK: Question[] = [
  ...TWK_BANK,
  ...TIU_VERBAL_BANK,
  ...TKP_BANK,
];

export function getStaticQuestionsBySubtest(subtest: Subtest): Question[] {
  return STATIC_QUESTION_BANK.filter((q) => q.subtest === subtest);
}

export function getStaticQuestionsByCategory(subtest: Subtest, category: string): Question[] {
  return STATIC_QUESTION_BANK.filter(
    (q) => q.subtest === subtest && q.category.toLowerCase() === category.toLowerCase(),
  );
}

