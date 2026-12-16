import type { CategoryMeta } from '../config/skdConfig';
import type { Question } from '../types';
import { generateBerhitungCepat } from './berhitungCepat';
import { generateDeretMatriks } from './deretMatriks';
import { generateDeretSatuBaris } from './deretSatuBaris';
import {
  generateFiguralAnalogi,
  generateFiguralMatriks,
  generateFiguralSerial,
} from './figuralSvg';
import { generatePerbandinganKuantitatif } from './perbandinganKuantitatif';
import { generateSoalCerita } from './soalCerita';

export type GeneratorKey = NonNullable<CategoryMeta['generatorKey']>;

export const ALL_GENERATOR_KEYS: readonly GeneratorKey[] = [
  'berhitung-cepat',
  'deret-1-baris',
  'deret-matriks',
  'perbandingan-kuantitatif',
  'soal-cerita',
  'figural-serial',
  'figural-analogi',
  'figural-matriks',
];

export function generateQuestionByKey(key: GeneratorKey, seed?: number | string): Question {
  switch (key) {
    case 'berhitung-cepat':
      return generateBerhitungCepat(seed);
    case 'deret-1-baris':
      return generateDeretSatuBaris(seed);
    case 'deret-matriks':
      return generateDeretMatriks(seed);
    case 'perbandingan-kuantitatif':
      return generatePerbandinganKuantitatif(seed);
    case 'soal-cerita':
      return generateSoalCerita(seed);
    case 'figural-serial':
      return generateFiguralSerial(seed);
    case 'figural-analogi':
      return generateFiguralAnalogi(seed);
    case 'figural-matriks':
      return generateFiguralMatriks(seed);
  }
}

export {
  generateBerhitungCepat,
  generateDeretSatuBaris,
  generateDeretMatriks,
  generatePerbandinganKuantitatif,
  generateSoalCerita,
  generateFiguralSerial,
  generateFiguralAnalogi,
  generateFiguralMatriks,
};

