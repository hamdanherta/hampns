import type { Subtest, TryoutMode } from '../types';

export interface SubtestRule {
  count: number;
  passingGrade: number;
  maxScore: number;
  correctPoints?: number;
  minOptionWeight?: number;
  maxOptionWeight?: number;
}

export interface TryoutModeConfig {
  mode: TryoutMode;
  label: string;
  durationMinutes: number;
  durationMs: number;
  totalQuestions: number;
  maxTotalScore: number;
  subtests: Record<Subtest, SubtestRule>;
}

/**
 * Konfigurasi pusat SKD CPNS 2026 (acuan KepmenPANRB No. 674 Tahun 2026).
 * Ubah angka di sini bila aturan jumlah soal, durasi, atau passing grade berubah.
 */
export const SKD_CONFIG: Record<TryoutMode, TryoutModeConfig> = {
  full: {
    mode: 'full',
    label: 'Tryout Penuh SKD',
    durationMinutes: 100,
    durationMs: 100 * 60 * 1000,
    totalQuestions: 110,
    maxTotalScore: 550,
    subtests: {
      TWK: { count: 30, passingGrade: 65, maxScore: 150, correctPoints: 5 },
      TIU: { count: 35, passingGrade: 80, maxScore: 175, correctPoints: 5 },
      TKP: { count: 45, passingGrade: 166, maxScore: 225, minOptionWeight: 1, maxOptionWeight: 5 },
    },
  },
  mini: {
    mode: 'mini',
    label: 'Mini Tryout SKD',
    durationMinutes: 30,
    durationMs: 30 * 60 * 1000,
    totalQuestions: 33,
    maxTotalScore: 165,
    subtests: {
      TWK: { count: 9, passingGrade: 20, maxScore: 45, correctPoints: 5 },
      TIU: { count: 11, passingGrade: 25, maxScore: 55, correctPoints: 5 },
      TKP: { count: 13, passingGrade: 48, maxScore: 65, minOptionWeight: 1, maxOptionWeight: 5 },
    },
  },
};

export interface CategoryMeta {
  slug: string;
  subtest: Subtest;
  group: string;
  name: string;
  generatorKey?:
    | 'berhitung-cepat'
    | 'deret-1-baris'
    | 'deret-matriks'
    | 'perbandingan-kuantitatif'
    | 'kecukupan-data'
    | 'soal-cerita'
    | 'figural-serial'
    | 'figural-analogi'
    | 'figural-matriks'
    | 'figural-ketidaksamaan';
}

export const CATEGORIES: CategoryMeta[] = [
  // TWK
  { slug: 'twk-nasionalisme', subtest: 'TWK', group: 'TWK', name: 'Nasionalisme' },
  { slug: 'twk-integritas', subtest: 'TWK', group: 'TWK', name: 'Integritas' },
  { slug: 'twk-bela-negara', subtest: 'TWK', group: 'TWK', name: 'Bela Negara' },
  { slug: 'twk-pilar-negara', subtest: 'TWK', group: 'TWK', name: 'Pilar/Konsensus Negara' },
  { slug: 'twk-bahasa-indonesia', subtest: 'TWK', group: 'TWK', name: 'Bahasa Indonesia' },

  // TIU Verbal
  { slug: 'tiu-silogisme', subtest: 'TIU', group: 'TIU Verbal', name: 'Silogisme' },
  { slug: 'tiu-penalaran-analitis', subtest: 'TIU', group: 'TIU Verbal', name: 'Penalaran Analitis' },
  { slug: 'tiu-verbal-analogi', subtest: 'TIU', group: 'TIU Verbal', name: 'Verbal Analogi' },
  { slug: 'tiu-penalaran-induktif', subtest: 'TIU', group: 'TIU Verbal', name: 'Penalaran Induktif' },

  // TIU Numerik (Generator unlimited)
  {
    slug: 'tiu-berhitung-cepat',
    subtest: 'TIU',
    group: 'TIU Numerik',
    name: 'Berhitung Cepat',
    generatorKey: 'berhitung-cepat',
  },
  {
    slug: 'tiu-deret-1-baris',
    subtest: 'TIU',
    group: 'TIU Numerik',
    name: 'Deret 1 Baris',
    generatorKey: 'deret-1-baris',
  },
  {
    slug: 'tiu-deret-matriks',
    subtest: 'TIU',
    group: 'TIU Numerik',
    name: 'Deret Tabel & Matriks',
    generatorKey: 'deret-matriks',
  },
  {
    slug: 'tiu-perbandingan-kuantitatif',
    subtest: 'TIU',
    group: 'TIU Numerik',
    name: 'Perbandingan Kuantitatif',
    generatorKey: 'perbandingan-kuantitatif',
  },
  {
    slug: 'tiu-kecukupan-data',
    subtest: 'TIU',
    group: 'TIU Numerik',
    name: 'Kecukupan Data',
    generatorKey: 'kecukupan-data',
  },
  {
    slug: 'tiu-soal-cerita',
    subtest: 'TIU',
    group: 'TIU Numerik',
    name: 'Soal Cerita',
    generatorKey: 'soal-cerita',
  },

  // TIU Figural (Generator SVG unlimited)
  {
    slug: 'tiu-figural-serial',
    subtest: 'TIU',
    group: 'TIU Figural',
    name: 'Serial Gambar',
    generatorKey: 'figural-serial',
  },
  {
    slug: 'tiu-figural-analogi',
    subtest: 'TIU',
    group: 'TIU Figural',
    name: 'Analogi Gambar',
    generatorKey: 'figural-analogi',
  },
  {
    slug: 'tiu-figural-matriks',
    subtest: 'TIU',
    group: 'TIU Figural',
    name: 'Matriks Gambar',
    generatorKey: 'figural-matriks',
  },
  {
    slug: 'tiu-figural-ketidaksamaan',
    subtest: 'TIU',
    group: 'TIU Figural',
    name: 'Figural Ketidaksamaan',
    generatorKey: 'figural-ketidaksamaan',
  },

  // TKP
  { slug: 'tkp-pelayanan-publik', subtest: 'TKP', group: 'TKP', name: 'Pelayanan Publik' },
  { slug: 'tkp-jejaring-kerja', subtest: 'TKP', group: 'TKP', name: 'Jejaring Kerja' },
  { slug: 'tkp-sosial-budaya', subtest: 'TKP', group: 'TKP', name: 'Sosial Budaya' },
  { slug: 'tkp-tik', subtest: 'TKP', group: 'TKP', name: 'TIK' },
  { slug: 'tkp-profesionalisme', subtest: 'TKP', group: 'TKP', name: 'Profesionalisme' },
  { slug: 'tkp-anti-radikalisme', subtest: 'TKP', group: 'TKP', name: 'Anti-Radikalisme' },
];

export const CATEGORY_GROUPS = [
  'TWK',
  'TIU Verbal',
  'TIU Numerik',
  'TIU Figural',
  'TKP',
] as const;

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryByName(subtest: Subtest, name: string): CategoryMeta | undefined {
  return CATEGORIES.find(
    (c) => c.subtest === subtest && c.name.toLowerCase() === name.toLowerCase(),
  );
}

export const APP_VERSION = '1.6.1';
export const APP_DEVELOPER = 'Herta Devlabs by Hamdani';
export const GITHUB_OWNER = 'hamdanherta';
export const GITHUB_REPO = 'hampns';
export const GITHUB_REPO_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`;

