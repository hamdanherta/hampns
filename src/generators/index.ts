import type { CategoryMeta } from '../config/skdConfig';
import type { Question } from '../types';
import { generateBerhitungCepat } from './berhitungCepat';
import { generateDeretMatriks } from './deretMatriks';
import { generateDeretSatuBaris } from './deretSatuBaris';
import {
  generateFiguralAnalogi,
  generateFiguralKetidaksamaan,
  generateFiguralMatriks,
  generateFiguralSerial,
} from './figuralSvg';
import { generateKecukupanData } from './kecukupanData';
import { generatePerbandinganKuantitatif } from './perbandinganKuantitatif';
import { generateSoalCerita } from './soalCerita';

export type GeneratorKey = NonNullable<CategoryMeta['generatorKey']>;

export const ALL_GENERATOR_KEYS: readonly GeneratorKey[] = [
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
    case 'kecukupan-data':
      return generateKecukupanData(seed);
    case 'soal-cerita':
      return generateSoalCerita(seed);
    case 'figural-serial':
      return generateFiguralSerial(seed);
    case 'figural-analogi':
      return generateFiguralAnalogi(seed);
    case 'figural-matriks':
      return generateFiguralMatriks(seed);
    case 'figural-ketidaksamaan':
      return generateFiguralKetidaksamaan(seed);
  }
}

export {
  generateBerhitungCepat,
  generateDeretSatuBaris,
  generateDeretMatriks,
  generatePerbandinganKuantitatif,
  generateKecukupanData,
  generateSoalCerita,
  generateFiguralSerial,
  generateFiguralAnalogi,
  generateFiguralMatriks,
  generateFiguralKetidaksamaan,
};
