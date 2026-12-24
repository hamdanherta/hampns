import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flag,
  Grid,
  Lock,
  Play,
  Timer,
  Trash2,
  User,
} from 'lucide-react';
import { SKD_CONFIG } from '../config/skdConfig';
import { repo } from '../db/repository';
import {
  formatParticipantDisplayName,
  getTodayDayKey,
  normalizeParticipantName,
} from '../engine/dailyLeaderboard';
import { buildTryoutQuestions } from '../engine/examBuilder';
import { calculateAttemptScore } from '../engine/scoring';
import { formatClock } from '../engine/timer';
import { useExamTimer } from '../hooks/useExamTimer';
import { useToastStore } from '../hooks/useToast';
import type { Attempt, OptionId, TryoutMode } from '../types';
import { DailyLeaderboardSection } from '../components/DailyLeaderboardSection';
import { FinishConfirmDialog } from '../components/FinishConfirmDialog';
import { NavPanel } from '../components/NavPanel';
import { QuestionCard } from '../components/QuestionCard';
import { ThemeToggle } from '../components/ThemeToggle';
import { CompositionBar } from '../components/VisualMotifs';

interface TryoutPageProps {
  onExamActiveChange?: (active: boolean) => void;
}

export function TryoutPage({ onExamActiveChange }: TryoutPageProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const pushToast = useToastStore((s) => s.pushToast);

  const [pendingAttempt, setPendingAttempt] = useState<Attempt | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<Attempt | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [nameModalMode, setNameModalMode] = useState<TryoutMode | null>(null);
  const [participantInput, setParticipantInput] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [todayNames, setTodayNames] = useState<string[]>([]);

  const submittingRef = useRef(false);
  const lastSavedTickRef = useRef(0);
  const attemptRef = useRef<Attempt | null>(null);
  attemptRef.current = activeAttempt;

  useEffect(() => {
    let mounted = true;
    void Promise.all([
      repo.getInProgressAttempt(),
      repo.listBookmarks(),
      repo.listTodayParticipants(),
    ]).then(([inProg, bms, daily]) => {
      if (!mounted) return;
      if (inProg) setPendingAttempt(inProg);
      setBookmarkedIds(new Set(bms.map((b) => b.questionId)));
      const uniqueNames = Array.from(new Set(daily.map((d) => d.participantName)));
      setTodayNames(uniqueNames);
      setIsLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    onExamActiveChange?.(Boolean(activeAttempt));
    return () => onExamActiveChange?.(false);
  }, [activeAttempt, onExamActiveChange]);

  const submitExam = useCallback(
    async (isTimeout = false) => {
      const current = attemptRef.current;
      if (!current || submittingRef.current) return;
      submittingRef.current = true;

      const now = Date.now();
      const score = calculateAttemptScore(current.mode, current.questions, current.answers);
      const completed: Attempt = {
        ...current,
        status: 'completed',
        endedAt: now,
        remainingMs: isTimeout ? 0 : current.remainingMs ?? 0,
        score,
      };

      await repo.saveAttempt(completed);

      // Catat ke klasemen & grafik harian (otomatis reset tiap 24 jam / ganti hari).
      const displayName = formatParticipantDisplayName(current.participantName || 'Peserta');
      await repo.recordDailyParticipant({
        id: `daily-${completed.id}`,
        attemptId: completed.id,
        participantName: displayName,
        normalizedName: normalizeParticipantName(displayName),
        mode: completed.mode,
        twk: score.twk,
        tiu: score.tiu,
        tkp: score.tkp,
        total: score.total,
        maxTotal: score.maxTotal,
        passed: score.passed,
        recordedAt: now,
        dayKey: current.dayKey ?? getTodayDayKey(now),
      });

      // Rekam statistik per soal untuk Smart Randomizer dan Latihan Soal Pernah Salah.
      await Promise.all(
        current.questions.map((q) => {
          const ans = current.answers[q.id] ?? null;
          const isCorrect =
            q.subtest === 'TKP'
              ? (q.options.find((o) => o.id === ans)?.weight ?? 0) === 5
              : ans !== null && ans === q.correctId;
          return repo.recordQuestionOutcome(q, isCorrect);
        }),
      );

      setConfirmOpen(false);
      setActiveAttempt(null);
      setPendingAttempt(null);
      onExamActiveChange?.(false);

      pushToast(
        isTimeout
          ? 'Waktu habis! Jawaban dikumpulkan otomatis.'
          : 'Tryout selesai! Skor langsung ditampilkan.',
        isTimeout ? 'warning' : 'success',
      );
      navigate(`/hasil/${completed.id}`, { replace: true });
    },
    [navigate, onExamActiveChange, pushToast],
  );

  const initialRemainingMs = activeAttempt
    ? activeAttempt.remainingMs ?? activeAttempt.durationMs
    : 0;

  const remainingMs = useExamTimer({
    sessionKey: activeAttempt?.id ?? 'idle',
    initialRemainingMs,
    running: Boolean(activeAttempt),
    onExpire: () => {
      void submitExam(true);
    },
    onTick: (ms) => {
      const cur = attemptRef.current;
      if (!cur) return;
      cur.remainingMs = ms;
      const now = Date.now();
      // Autosave sisa waktu setiap 5 detik agar resume setelah refresh akurat.
      if (now - lastSavedTickRef.current >= 5000) {
        lastSavedTickRef.current = now;
        void repo.saveAttempt({ ...cur, remainingMs: ms });
      }
    },
  });

  const openNameModal = (mode: TryoutMode) => {
    setNameError(null);
    setNameModalMode(mode);
  };

  const startNewTryout = async (mode: TryoutMode, rawName: string) => {
    const cleanName = formatParticipantDisplayName(rawName);
    if (!cleanName) {
      setNameError('Masukkan nama peserta terlebih dahulu sebelum memulai tryout.');
      return;
    }

    submittingRef.current = false;
    const [statsMap, customQs] = await Promise.all([
      repo.getQuestionStatsMap(),
      repo.listCustomQuestions(),
    ]);
    const cfg = SKD_CONFIG[mode];
    const questions = buildTryoutQuestions(mode, statsMap, customQs);
    const answers: Record<string, OptionId | null> = {};
    for (const q of questions) answers[q.id] = null;

    const startedAt = Date.now();
    const newAttempt: Attempt = {
      id: `att-${startedAt}-${Math.random().toString(36).slice(2, 6)}`,
      mode,
      status: 'in_progress',
      participantName: cleanName,
      dayKey: getTodayDayKey(startedAt),
      startedAt,
      durationMs: cfg.durationMs,
      remainingMs: cfg.durationMs,
      questions,
      answers,
      flagged: [],
      currentIndex: 0,
    };

    await repo.saveAttempt(newAttempt);
    setNameModalMode(null);
    setNameError(null);
    setPendingAttempt(null);
    setCurrentIndex(0);
    setActiveAttempt(newAttempt);
  };

  const resumePendingAttempt = () => {
    if (!pendingAttempt) return;
    submittingRef.current = false;
    setCurrentIndex(pendingAttempt.currentIndex ?? 0);
    setActiveAttempt(pendingAttempt);
    setPendingAttempt(null);
  };

  const discardPendingAttempt = async () => {
    if (!pendingAttempt) return;
    await repo.deleteAttempt(pendingAttempt.id);
    setPendingAttempt(null);
    pushToast('Tryout tertunda dibatalkan.', 'info');
  };

  const persistUpdate = useCallback((updated: Attempt) => {
    setActiveAttempt(updated);
    void repo.saveAttempt(updated);
  }, []);

  const handleSelectOption = useCallback(
    (optId: OptionId) => {
      const cur = attemptRef.current;
      if (!cur) return;
      const q = cur.questions[currentIndex];
      if (!q) return;
      persistUpdate({
        ...cur,
        answers: { ...cur.answers, [q.id]: optId },
        currentIndex,
        remainingMs,
      });
    },
    [currentIndex, persistUpdate, remainingMs],
  );

  const handleToggleFlag = useCallback(() => {
    const cur = attemptRef.current;
    if (!cur) return;
    const q = cur.questions[currentIndex];
    if (!q) return;
    const exists = cur.flagged.includes(q.id);
    const nextFlagged = exists ? cur.flagged.filter((id) => id !== q.id) : [...cur.flagged, q.id];
    persistUpdate({
      ...cur,
      flagged: nextFlagged,
      currentIndex,
      remainingMs,
    });
  }, [currentIndex, persistUpdate, remainingMs]);

  const handleMoveIndex = useCallback(
    (nextIdx: number) => {
      const cur = attemptRef.current;
      if (!cur) return;
      const bounded = Math.max(0, Math.min(cur.questions.length - 1, nextIdx));
      setCurrentIndex(bounded);
      persistUpdate({ ...cur, currentIndex: bounded, remainingMs });
    },
    [persistUpdate, remainingMs],
  );

  const handleToggleBookmark = async () => {
    if (!activeAttempt) return;
    const q = activeAttempt.questions[currentIndex];
    if (!q) return;
    const saved = await repo.toggleBookmark(q);
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (saved) next.add(q.id);
      else next.delete(q.id);
      return next;
    });
    pushToast(saved ? 'Soal ditandai ke bookmark.' : 'Tanda bookmark dilepas.', 'info');
  };

  // Dukungan shortcut keyboard di desktop: A-E pilih jawaban, panah kiri/kanan navigasi, R ragu-ragu.
  useEffect(() => {
    if (!activeAttempt || confirmOpen || drawerOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toUpperCase();
      if (key === 'A' || key === 'B' || key === 'C' || key === 'D' || key === 'E') {
        e.preventDefault();
        handleSelectOption(key);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleMoveIndex(currentIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleMoveIndex(currentIndex - 1);
      } else if (key === 'R') {
        e.preventDefault();
        handleToggleFlag();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeAttempt, confirmOpen, drawerOpen, currentIndex, handleMoveIndex, handleSelectOption, handleToggleFlag]);

  const highlightedMode = searchParams.get('mode') === 'mini' ? 'mini' : 'full';

  // --- LOBBY PILIH TRYOUT ---
  if (!activeAttempt) {
    const full = SKD_CONFIG.full;
    const mini = SKD_CONFIG.mini;

    return (
      <div className="space-y-5">
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-surface p-4 shadow-card sm:rounded-[20px] sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-accent-soft text-accent">
              <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="text-[20px] font-bold tracking-[-0.02em] text-ink sm:text-[24px]">
                Simulasi Tryout CAT SKD CPNS
              </h1>
              <p className="text-[13px] text-muted">Soal acak otomatis · Generator TIU &amp; Matriks baru</p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-elevated px-3.5 py-1.5 text-xs font-semibold text-muted">
            <Lock className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
            <span>Materi dikunci selama ujian</span>
          </span>
        </section>

        {isLoading && (
          <div className="rounded-2xl border border-border bg-surface p-5 text-sm text-muted">
            Memeriksa sesi tryout tersimpan...
          </div>
        )}

        {/* Banner Lanjutkan Tryout Tertunda */}
        {pendingAttempt && (
          <section
            aria-label="Lanjutkan tryout tertunda"
            className="rounded-2xl border-2 border-accent bg-accent-soft/60 p-4 shadow-card sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-bold uppercase tracking-wide text-accent">
                  Sesi Belum Selesai
                </span>
                <h2 className="mt-0.5 text-base font-bold text-ink">
                  {SKD_CONFIG[pendingAttempt.mode].label} ({pendingAttempt.questions.length} soal)
                </h2>
                <p className="mt-1 font-mono text-xs text-muted">
                  Sisa{' '}
                  <strong className="text-ink">
                    {formatClock(pendingAttempt.remainingMs ?? pendingAttempt.durationMs)}
                  </strong>{' '}
                  · Terjawab{' '}
                  <strong className="text-ink">
                    {Object.values(pendingAttempt.answers).filter(Boolean).length}/
                    {pendingAttempt.questions.length}
                  </strong>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={resumePendingAttempt}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-accent-ink"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Lanjutkan Tryout</span>
                </button>
                <button
                  type="button"
                  onClick={() => void discardPendingAttempt()}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-semibold text-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Batalkan</span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Pilihan Tryout Penuh & Mini (Clean Ambient Cards + Full Capsule CTAs) */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <article
            className={`flex flex-col justify-between rounded-[22px] bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift ${
              highlightedMode === 'full' ? 'ring-2 ring-accent/25' : ''
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-accent-soft text-accent">
                  <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="tabular-nums flex items-center gap-1.5 text-xs font-semibold">
                  <span className="rounded-full bg-elevated px-3 py-1 text-ink">
                    {full.totalQuestions} Soal
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-3 py-1 text-accent">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {full.durationMinutes} mnt
                  </span>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold text-ink">{full.label}</h2>
                <p className="text-xs text-muted">Standar penuh CAT BKN</p>
              </div>

              <CompositionBar
                twk={full.subtests.TWK.count}
                tiu={full.subtests.TIU.count}
                tkp={full.subtests.TKP.count}
              />

              <div className="tabular-nums flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span className="rounded-full bg-elevated px-2.5 py-1 text-muted">
                  PG TWK {full.subtests.TWK.passingGrade}
                </span>
                <span className="rounded-full bg-elevated px-2.5 py-1 text-muted">
                  PG TIU {full.subtests.TIU.passingGrade}
                </span>
                <span className="rounded-full bg-elevated px-2.5 py-1 text-muted">
                  PG TKP {full.subtests.TKP.passingGrade}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openNameModal('full')}
              className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition hover:bg-accent-hover active:scale-[0.98]"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Mulai Tryout Penuh</span>
            </button>
          </article>

          <article
            className={`flex flex-col justify-between rounded-[22px] bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift ${
              highlightedMode === 'mini' ? 'ring-2 ring-accent/25' : ''
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-elevated text-accent">
                  <Timer className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="tabular-nums flex items-center gap-1.5 text-xs font-semibold">
                  <span className="rounded-full bg-elevated px-3 py-1 text-ink">
                    {mini.totalQuestions} Soal
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-elevated px-3 py-1 text-muted">
                    <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    {mini.durationMinutes} mnt
                  </span>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold text-ink">{mini.label}</h2>
                <p className="text-xs text-muted">Latihan cepat proporsional</p>
              </div>

              <CompositionBar
                twk={mini.subtests.TWK.count}
                tiu={mini.subtests.TIU.count}
                tkp={mini.subtests.TKP.count}
              />

              <div className="tabular-nums flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span className="rounded-full bg-elevated px-2.5 py-1 text-muted">
                  PG TWK {mini.subtests.TWK.passingGrade}
                </span>
                <span className="rounded-full bg-elevated px-2.5 py-1 text-muted">
                  PG TIU {mini.subtests.TIU.passingGrade}
                </span>
                <span className="rounded-full bg-elevated px-2.5 py-1 text-muted">
                  PG TKP {mini.subtests.TKP.passingGrade}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openNameModal('mini')}
              className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-elevated px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-accent-soft hover:text-accent active:scale-[0.98]"
            >
              <Play className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>Mulai Mini Tryout</span>
            </button>
          </article>
        </div>

        {/* Klasemen & Grafik Peserta Hari Ini */}
        <DailyLeaderboardSection />

        {/* Modal Masukkan Nama Peserta Sebelum Tryout */}
        {nameModalMode && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="participant-name-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={() => setNameModalMode(null)}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void startNewTryout(nameModalMode, participantInput);
              }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-border bg-surface p-5 shadow-lift sm:p-6"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                  <User className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="participant-name-title" className="text-base font-bold text-ink sm:text-lg">
                    Masukkan Nama Peserta
                  </h2>
                  <p className="text-xs text-muted">
                    {SKD_CONFIG[nameModalMode].label} · Tercatat di klasemen hari ini (reset tiap ganti hari)
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="tryout-participant-name"
                  className="block text-xs font-semibold text-muted"
                >
                  Nama Lengkap / Panggilan
                </label>
                <input
                  id="tryout-participant-name"
                  type="text"
                  autoFocus
                  maxLength={40}
                  value={participantInput}
                  onChange={(e) => {
                    setParticipantInput(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  placeholder="Contoh: Budi Santoso"
                  className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-border bg-canvas px-4 py-2.5 text-sm font-semibold text-ink focus:border-accent focus:outline-none"
                />
                {nameError && (
                  <p role="alert" className="mt-1.5 text-xs font-semibold text-danger">
                    {nameError}
                  </p>
                )}
              </div>

              {todayNames.length > 0 && (
                <div className="mt-3">
                  <p className="text-[11px] font-semibold text-subtle">Pilih cepat peserta hari ini:</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {todayNames.slice(0, 6).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => {
                          setParticipantInput(n);
                          setNameError(null);
                        }}
                        className="rounded-full bg-elevated px-3 py-1 text-xs font-semibold text-ink transition hover:bg-accent-soft hover:text-accent"
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNameModalMode(null)}
                  className="min-h-[44px] rounded-full border border-border bg-elevated px-4 py-2 text-sm font-semibold text-ink"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-accent-ink transition hover:bg-accent-hover"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Mulai Ujian</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // --- LAYAR UJIAN CAT AKTIF ---
  const currentQuestion = activeAttempt.questions[currentIndex]!;
  const isFlagged = activeAttempt.flagged.includes(currentQuestion.id);
  const answeredCount = Object.values(activeAttempt.answers).filter(Boolean).length;
  const isLowTime = remainingMs <= 5 * 60 * 1000;

  return (
    <div className="min-h-dvh-screen flex w-full max-w-full flex-col bg-canvas text-ink">
      {/* Header Ujian CAT */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 px-2.5 py-2 backdrop-blur-sm sm:px-5 sm:py-2.5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="hidden truncate text-sm font-bold text-ink sm:block sm:text-base">
              {SKD_CONFIG[activeAttempt.mode].label}
            </h1>
            <p className="truncate font-mono text-xs font-bold text-ink sm:font-sans sm:font-normal sm:text-muted">
              {currentIndex + 1}/{activeAttempt.questions.length} · {currentQuestion.subtest}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div
              aria-label="Sisa waktu ujian"
              data-testid="exam-timer"
              className={`inline-flex min-h-[40px] items-center gap-1 rounded-xl border px-2 py-1.5 font-mono text-xs font-bold tabular-nums sm:gap-1.5 sm:px-3 sm:text-sm ${
                isLowTime
                  ? 'border-danger bg-danger-soft text-danger'
                  : 'border-accent bg-accent-soft text-accent'
              }`}
            >
              <Clock className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              <span>{formatClock(remainingMs)}</span>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Buka panel nomor soal"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl border border-border bg-elevated px-2 py-2 text-xs font-semibold text-ink lg:hidden"
            >
              <Grid className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Nomor</span>
            </button>

            <div className="hidden sm:block">
              <ThemeToggle compact />
            </div>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-ok px-2.5 py-2 text-xs font-bold text-white transition active:scale-[0.98] dark:text-canvas sm:gap-1.5 sm:px-4 sm:text-sm"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Selesai</span>
            </button>
          </div>
        </div>
      </header>

      {/* Body 2 Kolom Desktop / 1 Kolom Mobile */}
      <main className="mx-auto grid w-full max-w-7xl min-w-0 flex-1 grid-cols-1 gap-5 px-3 py-4 pb-28 sm:px-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:pb-8">
        <div className="min-w-0 space-y-4">
          <QuestionCard
            question={currentQuestion}
            questionNumber={currentIndex + 1}
            totalQuestions={activeAttempt.questions.length}
            selectedId={activeAttempt.answers[currentQuestion.id] ?? null}
            onSelect={handleSelectOption}
            showExplanation={false}
            isBookmarked={bookmarkedIds.has(currentQuestion.id)}
            onToggleBookmark={() => void handleToggleBookmark()}
            allowMateriLink={false}
          />

          {/* Tombol Aksi Desktop */}
          <div className="hidden items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-3.5 shadow-card lg:flex">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => handleMoveIndex(currentIndex - 1)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-elevated px-4 py-2 text-sm font-semibold text-ink disabled:opacity-45"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>

            <button
              type="button"
              onClick={handleToggleFlag}
              aria-pressed={isFlagged}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                isFlagged
                  ? 'border-warn bg-warn-soft text-warn'
                  : 'border-border bg-elevated text-ink hover:border-warn'
              }`}
            >
              <Flag className="h-4 w-4" aria-hidden="true" />
              <span>{isFlagged ? 'Batal Ragu-ragu' : 'Ragu-ragu'}</span>
            </button>

            <button
              type="button"
              disabled={currentIndex === activeAttempt.questions.length - 1}
              onClick={() => handleMoveIndex(currentIndex + 1)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-accent-ink disabled:opacity-45"
            >
              <span>Selanjutnya</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="hidden text-xs text-muted lg:block">
            Pintasan keyboard: tombol A sampai E memilih jawaban, panah kiri/kanan pindah soal, tombol R menandai Ragu-ragu.
          </p>
        </div>

        {/* Panel Navigasi Desktop */}
        <div className="hidden lg:sticky lg:top-20 lg:block lg:self-start">
          <NavPanel
            questions={activeAttempt.questions}
            answers={activeAttempt.answers}
            flagged={activeAttempt.flagged}
            currentIndex={currentIndex}
            onSelectIndex={handleMoveIndex}
          />
        </div>
      </main>

      {/* Sticky Action Bar Mobile (terjangkau jempol + safe-area) */}
      <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-2.5 pt-2 backdrop-blur-sm lg:hidden">
        <div className="mx-auto grid max-w-xl grid-cols-3 gap-2">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => handleMoveIndex(currentIndex - 1)}
            aria-label="Soal sebelumnya"
            className="inline-flex min-h-[46px] items-center justify-center gap-1 rounded-xl border border-border bg-elevated px-2 text-xs font-semibold text-ink disabled:opacity-45"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">Kembali</span>
            <span className="hidden sm:inline">Sebelumnya</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFlag}
            aria-pressed={isFlagged}
            className={`inline-flex min-h-[46px] items-center justify-center gap-1 rounded-xl border px-2 text-xs font-semibold ${
              isFlagged
                ? 'border-warn bg-warn-soft text-warn'
                : 'border-border bg-elevated text-ink'
            }`}
          >
            <Flag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Ragu</span>
          </button>

          <button
            type="button"
            disabled={currentIndex === activeAttempt.questions.length - 1}
            onClick={() => handleMoveIndex(currentIndex + 1)}
            className="inline-flex min-h-[46px] items-center justify-center gap-1 rounded-xl bg-accent px-2 text-xs font-semibold text-accent-ink disabled:opacity-45"
          >
            <span className="truncate">Lanjut</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Drawer Nomor Soal Mobile */}
      <NavPanel
        questions={activeAttempt.questions}
        answers={activeAttempt.answers}
        flagged={activeAttempt.flagged}
        currentIndex={currentIndex}
        onSelectIndex={handleMoveIndex}
        isDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Dialog Konfirmasi Selesai */}
      <FinishConfirmDialog
        isOpen={confirmOpen}
        totalQuestions={activeAttempt.questions.length}
        answeredCount={answeredCount}
        flaggedCount={activeAttempt.flagged.length}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void submitExam(false)}
      />
    </div>
  );
}
