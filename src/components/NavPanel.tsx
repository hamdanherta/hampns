import { useEffect } from 'react';
import { Check, Flag, X } from 'lucide-react';
import type { OptionId, Question } from '../types';

interface NavPanelProps {
  questions: readonly Question[];
  answers: Record<string, OptionId | null>;
  flagged: readonly string[];
  currentIndex: number;
  onSelectIndex: (idx: number) => void;
  /** Mode drawer untuk mobile */
  isDrawer?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}

export function NavPanel({
  questions,
  answers,
  flagged,
  currentIndex,
  onSelectIndex,
  isDrawer = false,
  isOpen = true,
  onClose,
}: NavPanelProps) {
  useEffect(() => {
    if (!isDrawer || !isOpen || !onClose) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawer, isOpen, onClose]);

  if (isDrawer && !isOpen) return null;

  const flaggedSet = new Set(flagged);
  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const emptyCount = questions.length - answeredCount;

  const content = (
    <div className="flex h-full max-h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div>
          <h2 className="text-sm font-bold text-ink">Navigasi Nomor Soal</h2>
          <p className="text-xs text-muted">
            Terjawab {answeredCount} | Ragu {flagged.length} | Kosong {emptyCount}
          </p>
        </div>
        {isDrawer && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel nomor soal"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-elevated text-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Legenda non-warna-saja */}
      <div className="flex flex-wrap gap-2 border-b border-border px-4 py-2 text-[11px] font-medium text-muted">
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-ok-soft text-ok">
            <Check className="h-3 w-3" aria-hidden="true" />
          </span>
          Terjawab
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-warn-soft text-warn">
            <Flag className="h-3 w-3" aria-hidden="true" />
          </span>
          Ragu
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-4 w-4 rounded border border-dashed border-border bg-surface" />
          Kosong
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-4 w-4 rounded border-2 border-accent bg-accent-soft" />
          Aktif
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-6 lg:grid-cols-5">
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = Boolean(answers[q.id]);
            const isFlagged = flaggedSet.has(q.id);

            const statusLabel = isCurrent
              ? 'sedang dibuka'
              : isFlagged
                ? 'ragu-ragu'
                : isAnswered
                  ? 'terjawab'
                  : 'belum dijawab';

            const styleClass = isCurrent
              ? 'border-2 border-accent bg-accent text-accent-ink font-bold'
              : isFlagged
                ? 'border border-warn bg-warn-soft text-warn font-bold'
                : isAnswered
                  ? 'border border-ok bg-ok-soft text-ok font-semibold'
                  : 'border border-dashed border-border bg-surface text-muted hover:border-accent hover:text-ink';

            return (
              <button
                key={q.id}
                type="button"
                aria-label={`Soal nomor ${idx + 1} (${q.subtest}), ${statusLabel}`}
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => {
                  onSelectIndex(idx);
                  if (isDrawer && onClose) onClose();
                }}
                className={`relative flex min-h-[44px] flex-col items-center justify-center rounded-xl font-mono text-xs transition active:scale-[0.96] ${styleClass}`}
              >
                <span>{idx + 1}</span>
                {isFlagged ? (
                  <Flag className="mt-0.5 h-3 w-3" aria-hidden="true" />
                ) : isAnswered ? (
                  <Check className="mt-0.5 h-3 w-3" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  if (!isDrawer) {
    return (
      <aside
        aria-label="Panel navigasi nomor soal"
        className="flex h-[calc(100dvh-6rem)] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card"
      >
        {content}
      </aside>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panel navigasi nomor soal"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="flex max-h-[82dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-border bg-surface shadow-lift"
        onClick={(e) => e.stopPropagation()}
      >
        {content}
      </div>
    </div>
  );
}

