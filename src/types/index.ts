export type Subtest = 'TWK' | 'TIU' | 'TKP';

export type OptionId = 'A' | 'B' | 'C' | 'D' | 'E';

export type QuestionSource = 'bank' | 'generated' | 'custom';

export type ThemePreference = 'light' | 'dark' | 'system';

export type FontSizeScale = 'small' | 'medium' | 'large';

export type TryoutMode = 'full' | 'mini';

export interface Option {
  id: OptionId;
  text: string;
  /** Bobot 1 sampai 5 khusus soal TKP. */
  weight?: number;
  /** Alasan bobot TKP atau alasan mengapa opsi TWK/TIU benar/pengecoh. */
  reason?: string;
  /** Spesifikasi SVG bila opsi berupa gambar (khusus TIU Figural). */
  svg?: SvgFigureCell;
}

export interface TableHighlight {
  rows?: number[];
  cols?: number[];
  cells?: [number, number][];
}

export type SvgShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'diamond'
  | 'pentagon'
  | 'hexagon'
  | 'arrow'
  | 'cross'
  | 'star';

export type SvgFillKind = 'none' | 'solid' | 'striped' | 'half';

export interface SvgPrimitive {
  shape: SvgShapeKind;
  x: number;
  y: number;
  size: number;
  rotation?: number;
  fill?: SvgFillKind;
  strokeWidth?: number;
  dotCount?: number;
}

export interface SvgFigureCell {
  label?: string;
  primitives: SvgPrimitive[];
  missing?: boolean;
}

export interface SvgSpec {
  kind: 'serial' | 'analogy' | 'matrix';
  cells: SvgFigureCell[];
  /** Untuk jenis matrix (misal 3x3), jumlah kolom grid. */
  cols?: number;
  caption?: string;
}

export interface Question {
  id: string;
  subtest: Subtest;
  category: string;
  body: string;
  table?: (string | number)[][];
  tableHighlight?: TableHighlight;
  svg?: SvgSpec;
  options: Option[];
  /** Kunci jawaban benar untuk TWK dan TIU. */
  correctId?: OptionId;
  /** Langkah pembahasan terstruktur. */
  explanation: string[];
  quickTip?: string;
  materiSlug?: string;
  source: QuestionSource;
}

export interface AttemptScore {
  twk: number;
  tiu: number;
  tkp: number;
  total: number;
  maxTwk: number;
  maxTiu: number;
  maxTkp: number;
  maxTotal: number;
  passedTwk: boolean;
  passedTiu: boolean;
  passedTkp: boolean;
  passed: boolean;
}

export interface Attempt {
  id: string;
  mode: TryoutMode;
  status: 'in_progress' | 'completed';
  /** Nama peserta yang dimasukkan sebelum memulai tryout. */
  participantName?: string;
  /** Kunci tanggal lokal (YYYY-MM-DD) untuk pelacakan harian. */
  dayKey?: string;
  startedAt: number;
  endedAt?: number;
  /** Total durasi jatah ujian dalam milidetik. */
  durationMs: number;
  /** Sisa waktu terakhir yang disimpan dalam milidetik. */
  remainingMs?: number;
  /** Snapshot soal lengkap (termasuk hasil generator & urutan opsi A-E yang diacak). */
  questions: Question[];
  answers: Record<string, OptionId | null>;
  flagged: string[];
  currentIndex?: number;
  score?: AttemptScore;
}

export interface QuestionStat {
  questionId: string;
  subtest: Subtest;
  category: string;
  seenCount: number;
  wrongCount: number;
  correctCount: number;
  lastSeenAt: number;
  lastCorrect: boolean;
  /** Snapshot soal agar dapat dilatih ulang di fitur Soal Pernah Salah. */
  snapshot?: Question;
}

export interface BookmarkRecord {
  questionId: string;
  subtest: Subtest;
  category: string;
  savedAt: number;
  question: Question;
}

export interface MateriFormulaCard {
  id: string;
  title: string;
  formula: string;
  example: string;
}

export interface MateriExample {
  prompt: string;
  table?: (string | number)[][];
  svg?: SvgSpec;
  steps: string[];
  answer: string;
}

export interface MateriEntry {
  slug: string;
  subtest: Subtest;
  subGroup?: string;
  category: string;
  summaryPoints: string[];
  formulaCards: MateriFormulaCard[];
  examples: MateriExample[];
  commonTraps: string[];
  timeTips: string[];
}

export interface MateriProgressRecord {
  slug: string;
  isRead: boolean;
  isBookmarked: boolean;
  updatedAt: number;
}

export interface AppSettingsRecord {
  key: 'preferences';
  theme: ThemePreference;
  fontSize: FontSizeScale;
}

export type ReminderMode = 'notification' | 'alarm';

export type RingtoneKind = 'chime' | 'digital' | 'morning' | 'silent';

export interface ReminderSchedule {
  id: string;
  title: string;
  message: string;
  /** Format 24 jam "HH:MM" */
  time: string;
  /** Hari aktif: 0=Minggu, 1=Senin ... 6=Sabtu */
  days: number[];
  mode: ReminderMode;
  ringtone: RingtoneKind;
  /** Volume 0.1 sampai 1.0 */
  volume: number;
  targetRoute: string;
  enabled: boolean;
  lastTriggeredKey?: string;
}

export interface DailyParticipantRecord {
  id: string;
  attemptId: string;
  participantName: string;
  normalizedName: string;
  mode: TryoutMode;
  twk: number;
  tiu: number;
  tkp: number;
  total: number;
  maxTotal: number;
  passed: boolean;
  recordedAt: number;
  /** Format tanggal lokal YYYY-MM-DD; otomatis dihapus saat ganti hari / lewat 24 jam. */
  dayKey: string;
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  app: 'HamPNS';
  attempts: Attempt[];
  bookmarks: BookmarkRecord[];
  questionStats: QuestionStat[];
  customQuestions: Question[];
  materiProgress: MateriProgressRecord[];
  reminders?: ReminderSchedule[];
  dailyParticipants?: DailyParticipantRecord[];
}

