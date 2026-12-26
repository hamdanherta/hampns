import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Clock,
  Eye,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  User,
} from 'lucide-react';
import { IqResultCard } from '../components/IqResultCard';
import { QuestionCard } from '../components/QuestionCard';
import { ThemeToggle } from '../components/ThemeToggle';
import { saveIqCardJpg, shareIqCardJpg } from '../engine/iqCardExport';
import {
  buildIqTestQuestions,
  calculateIqResult,
  IQ_DOMAIN_META,
  IQ_MODE_CONFIG,
  loadIqHistory,
  saveIqHistory,
  type IqQuestionItem,
  type IqResult,
  type IqTestMode,
} from '../engine/iqEngine';
import { formatClock } from '../engine/timer';
import { useExamTimer } from '../hooks/useExamTimer';
import { useToastStore } from '../hooks/useToast';
import type { OptionId } from '../types';

interface TesIqPageProps {
  onExamActiveChange?: (active: boolean) => void;
}

const DIFF_LABEL = {
  easy: 'Dasar',
  medium: 'Menengah',
  hard: 'Lanjut',
} as const;

export function TesIqPage({ onExamActiveChange }: TesIqPageProps) {
  const pushToast = useToastStore((s) => s.pushToast);

  const [participantName, setParticipantName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [history, setHistory] = useState<IqResult[]>(() => loadIqHistory());

  // Sesi aktif
  const [activeMode, setActiveMode] = useState<IqTestMode | null>(null);
  const [sessionId, setSessionId] = useState('idle');
  const [items, setItems] = useState<IqQuestionItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, OptionId | null>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startedAt, setStartedAt] = useState(0);

  // Hasil aktif
  const [activeResult, setActiveResult] = useState<IqResult | null>(null);
  const [lastItems, setLastItems] = useState<IqQuestionItem[]>([]);
  const [lastAnswers, setLastAnswers] = useState<Record<string, OptionId | null>>({});
  const [showReview, setShowReview] = useState(false);
  const [exporting, setExporting] = useState(false);

  const submittingRef = useRef(false);
  const logoUrl = `${import.meta.env.BASE_URL}logo.png`;

  useEffect(() => {
    onExamActiveChange?.(Boolean(activeMode));
    return () => onExamActiveChange?.(false);
  }, [activeMode, onExamActiveChange]);

  const finishIqTest = useCallback(
    (isTimeout = false) => {
      if (!activeMode || submittingRef.current) return;
      submittingRef.current = true;

      const cfg = IQ_MODE_CONFIG[activeMode];
      const elapsedSec = isTimeout
        ? Math.round(cfg.durationMs / 1000)
        : Math.max(1, Math.round((Date.now() - startedAt) / 1000));

      const result = calculateIqResult({
        participantName: participantName.trim() || 'Peserta',
        mode: activeMode,
        items,
        answers,
        elapsedSec,
        durationSec: Math.round(cfg.durationMs / 1000),
      });

      const nextHistory = saveIqHistory(result);
      setHistory(nextHistory);
      setLastItems(items);
      setLastAnswers(answers);
      setActiveResult(result);
      setShowReview(false);
      setActiveMode(null);
      onExamActiveChange?.(false);

      pushToast(
        isTimeout
          ? 'Waktu Tes IQ habis! Skor langsung dihitung.'
          : `Tes IQ selesai! Estimasi skor IQ kamu: ${result.iqScore}.`,
        isTimeout ? 'warning' : 'success',
      );
    },
    [activeMode, answers, items, onExamActiveChange, participantName, pushToast, startedAt],
  );

  const remainingMs = useExamTimer({
    sessionKey: sessionId,
    initialRemainingMs: activeMode ? IQ_MODE_CONFIG[activeMode].durationMs : 0,
    running: Boolean(activeMode),
    onExpire: () => finishIqTest(true),
  });

  const handleStartTest = (mode: IqTestMode) => {
    const clean = participantName.trim();
    if (!clean) {
      setNameError('Masukkan namamu terlebih dahulu agar tercantum di Kartu Skor IQ.');
      return;
    }
    setNameError(null);
    submittingRef.current = false;

    const generated = buildIqTestQuestions(mode);
    const initAnswers: Record<string, OptionId | null> = {};
    for (const item of generated) {
      initAnswers[item.question.id] = null;
    }

    setItems(generated);
    setAnswers(initAnswers);
    setCurrentIndex(0);
    setStartedAt(Date.now());
    setSessionId(`iq-${Date.now()}`);
    setActiveResult(null);
    setShowReview(false);
    setActiveMode(mode);
  };

  const handleSelectOption = useCallback(
    (optId: OptionId) => {
      const cur = items[currentIndex];
      if (!cur) return;
      setAnswers((prev) => ({ ...prev, [cur.question.id]: optId }));
    },
    [currentIndex, items],
  );

  // Pintasan keyboard desktop A-E dan panah kiri/kanan
  useEffect(() => {
    if (!activeMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const key = e.key.toUpperCase();
      if (key === 'A' || key === 'B' || key === 'C' || key === 'D' || key === 'E') {
        e.preventDefault();
        handleSelectOption(key);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIndex((i) => Math.min(items.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeMode, handleSelectOption, items.length]);

  const handleSaveJpg = async () => {
    if (!activeResult || exporting) return;
    setExporting(true);
    try {
      const out = await saveIqCardJpg(activeResult, logoUrl);
      if (!out.cancelled) {
        pushToast(out.message, out.ok ? 'success' : 'error');
      }
    } catch {
      pushToast('Gagal membuat file JPG kartu skor IQ.', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleShareSosmed = async () => {
    if (!activeResult || exporting) return;
    setExporting(true);
    try {
      const out = await shareIqCardJpg(activeResult, logoUrl);
      if (!out.cancelled) {
        pushToast(out.message, out.ok ? 'success' : 'error');
      }
    } catch {
      pushToast('Gagal membagikan kartu skor IQ.', 'error');
    } finally {
      setExporting(false);
    }
  };

  // --- 1. LAYAR UJIAN TES IQ AKTIF ---
  if (activeMode && items[currentIndex]) {
    const curItem = items[currentIndex]!;
    const answeredCount = Object.values(answers).filter(Boolean).length;
    const isLowTime = remainingMs <= 2 * 60 * 1000;
    const progressPct = Math.round(((currentIndex + 1) / items.length) * 100);

    return (
      <div className="space-y-4">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 rounded-[20px] bg-surface/95 px-4 py-3 shadow-card backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Brain className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold text-ink">
                {IQ_MODE_CONFIG[activeMode].label} · {participantName}
              </p>
              <p className="text-[11px] font-semibold text-muted">
                {IQ_DOMAIN_META[curItem.domain].label} · Tingkat {DIFF_LABEL[curItem.difficulty]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-elevated px-3 py-1 font-mono text-xs font-bold text-ink">
              {answeredCount}/{items.length}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-xs font-bold ${
                isLowTime ? 'bg-danger-soft text-danger' : 'bg-accent-soft text-accent'
              }`}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatClock(remainingMs)}
            </span>
            <ThemeToggle compact />
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </header>

        <QuestionCard
          question={curItem.question}
          questionNumber={currentIndex + 1}
          totalQuestions={items.length}
          selectedId={answers[curItem.question.id] ?? null}
          onSelect={handleSelectOption}
          showExplanation={false}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[20px] bg-surface p-3.5 shadow-card">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-elevated px-4 py-2 text-xs font-semibold text-ink disabled:opacity-40 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          <div className="flex items-center gap-2">
            {currentIndex < items.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(items.length - 1, i + 1))}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-accent px-5 py-2 text-xs font-bold text-accent-ink sm:text-sm"
              >
                <span>Selanjutnya</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => finishIqTest(false)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-ok px-5 py-2 text-xs font-bold text-white sm:text-sm"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Selesai &amp; Hitung Skor IQ</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- 2. LAYAR HASIL & KARTU SERTIFIKAT SKOR IQ ---
  if (activeResult) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-surface p-4 shadow-card sm:p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-accent-soft text-accent">
              <Brain className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-ink sm:text-xl">Hasil Tes IQ Standar</h1>
              <p className="text-xs text-muted">
                Simpan kartu sebagai JPG atau bagikan langsung ke media sosial.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveResult(null)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-elevated px-4 py-2 text-xs font-semibold text-ink hover:text-accent"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Tes IQ Lagi</span>
          </button>
        </div>

        <IqResultCard
          result={activeResult}
          onSaveJpg={() => void handleSaveJpg()}
          onShareSosmed={() => void handleShareSosmed()}
          exporting={exporting}
        />

        {lastItems.length > 0 && (
          <section className="rounded-[22px] bg-surface p-4 shadow-card sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-ink sm:text-base">
                  Pembahasan Soal Tes IQ ({lastItems.length} Soal)
                </h2>
                <p className="text-xs text-muted">
                  Pelajari pola jawaban dari setiap domain kognitif.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReview((v) => !v)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-accent-soft px-4 py-1.5 text-xs font-bold text-accent"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>{showReview ? 'Sembunyikan' : 'Lihat Pembahasan'}</span>
              </button>
            </div>

            {showReview && (
              <div className="mt-4 space-y-4">
                {lastItems.map((item, idx) => (
                  <QuestionCard
                    key={item.question.id}
                    question={item.question}
                    questionNumber={idx + 1}
                    totalQuestions={lastItems.length}
                    selectedId={lastAnswers[item.question.id] ?? null}
                    showExplanation
                    readOnly
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    );
  }

  // --- 3. LOBBY TES IQ ---
  return (
    <div className="space-y-5">
      <section className="rounded-[22px] bg-surface p-5 shadow-card sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <Brain className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="text-[20px] font-bold tracking-[-0.02em] text-ink sm:text-[24px]">
              Tes IQ Standar Psikometri
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
              Mengukur 4 domain kognitif resmi (<strong>Figural &amp; Spasial</strong>,{' '}
              <strong>Numerik &amp; Pola</strong>, <strong>Logika &amp; Analitis</strong>,{' '}
              <strong>Verbal &amp; Konsep</strong>) menggunakan skala deviasi standar (Mean 100, SD 15).
              Hasil langsung menjadi kartu sertifikat JPG siap bagikan ke sosial media.
            </p>
          </div>
        </div>

        {/* Input Nama Peserta untuk Sertifikat IQ */}
        <div className="mt-5 rounded-2xl border border-border bg-elevated/50 p-4">
          <label
            htmlFor="iq-participant-name"
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted"
          >
            <User className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Nama Peserta (Tercantum di Kartu Sertifikat IQ)</span>
          </label>
          <input
            id="iq-participant-name"
            type="text"
            maxLength={40}
            value={participantName}
            onChange={(e) => {
              setParticipantName(e.target.value);
              if (nameError) setNameError(null);
            }}
            placeholder="Masukkan nama lengkap atau panggilan..."
            className="mt-2 min-h-[46px] w-full rounded-2xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink focus:border-accent focus:outline-none"
          />
          {nameError && (
            <p role="alert" className="mt-1.5 text-xs font-semibold text-danger">
              {nameError}
            </p>
          )}
        </div>
      </section>

      {/* Pilihan Mode Tes IQ */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <article className="flex flex-col justify-between rounded-[22px] bg-surface p-5 shadow-card ring-2 ring-accent/25">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-accent-soft text-accent">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <span className="rounded-full bg-elevated px-3 py-1 text-ink">
                  {IQ_MODE_CONFIG.standard.totalQuestions} Soal
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-3 py-1 text-accent">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {IQ_MODE_CONFIG.standard.durationMinutes} mnt
                </span>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-ink">{IQ_MODE_CONFIG.standard.label}</h2>
              <p className="mt-0.5 text-xs text-muted">{IQ_MODE_CONFIG.standard.description}</p>
            </div>

            <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
              {Object.values(IQ_DOMAIN_META).map((d) => (
                <span key={d.label} className="rounded-full bg-elevated px-2.5 py-1 text-muted">
                  7 {d.shortLabel}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleStartTest('standard')}
            className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-accent-ink transition hover:bg-accent-hover active:scale-[0.98]"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Mulai Tes IQ Standar</span>
          </button>
        </article>

        <article className="flex flex-col justify-between rounded-[22px] bg-surface p-5 shadow-card">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-elevated text-accent">
                <Timer className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <span className="rounded-full bg-elevated px-3 py-1 text-ink">
                  {IQ_MODE_CONFIG.quick.totalQuestions} Soal
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-elevated px-3 py-1 text-muted">
                  <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  {IQ_MODE_CONFIG.quick.durationMinutes} mnt
                </span>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-ink">{IQ_MODE_CONFIG.quick.label}</h2>
              <p className="mt-0.5 text-xs text-muted">{IQ_MODE_CONFIG.quick.description}</p>
            </div>

            <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
              {Object.values(IQ_DOMAIN_META).map((d) => (
                <span key={d.label} className="rounded-full bg-elevated px-2.5 py-1 text-muted">
                  4 {d.shortLabel}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleStartTest('quick')}
            className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-elevated px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-accent-soft hover:text-accent active:scale-[0.98]"
          >
            <Play className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>Mulai Tes IQ Cepat</span>
          </button>
        </article>
      </div>

      {/* Riwayat Tes IQ Sebelumnya */}
      {history.length > 0 && (
        <section className="rounded-[22px] bg-surface p-4 shadow-card sm:p-5">
          <h2 className="text-sm font-bold text-ink sm:text-base">Riwayat Skor IQ Tersimpan</h2>
          <p className="mt-0.5 text-xs text-muted">
            Klik salah satu hasil untuk membuka kembali kartu sertifikat &amp; simpan/bagikan JPG.
          </p>
          <div className="mt-3 space-y-2">
            {history.slice(0, 8).map((res) => (
              <button
                key={res.id}
                type="button"
                onClick={() => {
                  setLastItems([]);
                  setLastAnswers({});
                  setActiveResult(res);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-elevated/40 p-3.5 text-left transition hover:border-accent"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">{res.participantName}</p>
                  <p className="text-xs text-muted">
                    {IQ_MODE_CONFIG[res.mode].label} · {res.classification.shortLabel} ·{' '}
                    {new Date(res.completedAt).toLocaleDateString('id-ID')}
                  </p>
                </div>
                <div className="text-right">
                  <span className="block font-mono text-xl font-black text-accent">
                    {res.iqScore}
                  </span>
                  <span className="block text-[10px] font-semibold text-muted">
                    Persentil {res.percentile}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
