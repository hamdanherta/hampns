import type { Question, Subtest } from '../types';
import { TWK_NASIONALISME_INTEGRITAS } from './twk/nasionalismeIntegritas';
import { TWK_BELA_PILAR_BAHASA } from './twk/belaPilarBahasa';
import { TWK_EXPANSION } from './twk/twkExpansion';
import { TIU_VERBAL_BANK } from './tiuVerbal';
import { TIU_VERBAL_EXPANSION } from './tiuVerbalExpansion';
import { TIU_ANALOGI_INDUKTIF_BANK } from './tiuAnalogiInduktif';
import { TKP_PART_1 } from './tkp/pelayananJejaringSosbud';
import { TKP_PART_2 } from './tkp/tikProfesionalAntiRadikal';
import { TKP_EXPANSION } from './tkp/tkpExpansion';

export const TWK_BANK: Question[] = [
  ...TWK_NASIONALISME_INTEGRITAS,
  ...TWK_BELA_PILAR_BAHASA,
  ...TWK_EXPANSION,
];

export const TIU_VERBAL_ALL: Question[] = [
  ...TIU_VERBAL_BANK,
  ...TIU_VERBAL_EXPANSION,
  ...TIU_ANALOGI_INDUKTIF_BANK,
];

export const TKP_BANK: Question[] = [...TKP_PART_1, ...TKP_PART_2, ...TKP_EXPANSION];

export const STATIC_QUESTION_BANK: Question[] = [
  ...TWK_BANK,
  ...TIU_VERBAL_ALL,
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
