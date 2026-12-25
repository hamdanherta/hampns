import {
  BookMarked,
  Calculator,
  CheckSquare,
  Compass,
  Cpu,
  Diff,
  FileCheck2,
  GitBranch,
  Grid3x3,
  HeartHandshake,
  Landmark,
  Languages,
  Lightbulb,
  Link2,
  Network,
  Scale,
  Shapes,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sigma,
  SlidersHorizontal,
  TrendingUp,
  Users,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import type { Subtest } from '../types';

const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  'twk-nasionalisme': Compass,
  'twk-integritas': ShieldCheck,
  'twk-bela-negara': Shield,
  'twk-pilar-negara': Landmark,
  'twk-bahasa-indonesia': Languages,
  'tiu-silogisme': GitBranch,
  'tiu-penalaran-analitis': Workflow,
  'tiu-verbal-analogi': Link2,
  'tiu-penalaran-induktif': Lightbulb,
  'tiu-berhitung-cepat': Calculator,
  'tiu-deret-1-baris': TrendingUp,
  'tiu-deret-matriks': Grid3x3,
  'tiu-perbandingan-kuantitatif': Scale,
  'tiu-kecukupan-data': CheckSquare,
  'tiu-soal-cerita': Sigma,
  'tiu-figural-serial': SlidersHorizontal,
  'tiu-figural-analogi': Shapes,
  'tiu-figural-matriks': Grid3x3,
  'tiu-figural-ketidaksamaan': Diff,
  'tkp-pelayanan-publik': HeartHandshake,
  'tkp-jejaring-kerja': Network,
  'tkp-sosial-budaya': Users,
  'tkp-tik': Cpu,
  'tkp-profesionalisme': FileCheck2,
  'tkp-anti-radikalisme': ShieldAlert,
};

export function getCategoryIcon(slug: string): LucideIcon {
  return CATEGORY_ICON_MAP[slug] ?? BookMarked;
}

export function getSubtestAccentClasses(subtest: Subtest): {
  badge: string;
  iconBg: string;
} {
  if (subtest === 'TWK') {
    return {
      badge: 'bg-accent-soft text-accent',
      iconBg: 'bg-accent-soft text-accent',
    };
  }
  if (subtest === 'TIU') {
    return {
      badge: 'bg-ok-soft text-ok',
      iconBg: 'bg-ok-soft text-ok',
    };
  }
  return {
    badge: 'bg-warn-soft text-warn',
    iconBg: 'bg-warn-soft text-warn',
  };
}

