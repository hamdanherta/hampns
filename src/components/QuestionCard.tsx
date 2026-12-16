import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, XCircle, BookOpen, Lightbulb } from 'lucide-react';
import type { OptionId, Question } from '../types';
import { MathText } from './MathText';
import { MatrixTable } from './MatrixTable';
import { SvgCellView, SvgFigure } from './SvgFigure';

interface QuestionCardProps {
  question: Question;
  questionNumber?: number;
  totalQuestions?: number;
  selectedId: OptionId | null;
  onSelect?: (id: OptionId) => void;
  showExplanation?: boolean;
  readOnly?: boolean;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  /** Sembunyikan tautan materi selama Tryout CAT aktif. */
  allowMateriLink?: boolean;
  onOpenMateriDrawer?: (slug: string) => void;
}

const SOURCE_LABEL: Record<Question['source'], string> = {
  bank: 'Bank Latihan',
  generated: 'Generator Dinamis',
  custom: 'Soal Kustom',
};

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedId,
  onSelect,
  showExplanation = false,
  readOnly = false,
  isBookmarked = false,
  onToggleBookmark,
  allowMateriLink = false,
  onOpenMateriDrawer,
}: QuestionCardProps) {
  const isTkp = question.subtest === 'TKP';
  const hasSvgOptions = question.options.some((o) => Boolean(o.svg));

  const getOptionStateStyle = (id: OptionId, weight?: number) => {
    const isSelected = selectedId === id;
    if (showExplanation) {
      if (isTkp) {
        if (weight === 5) return 'border-ok bg-ok-soft text-ink';
        if (isSelected) return 'border-accent bg-accent-soft text-ink';
        return 'border-border bg-surface text-ink opacity-90';
      }
      if (id === question.correctId) return 'border-ok bg-ok-soft text-ink';
      if (isSelected && id !== question.correctId) return 'border-danger bg-danger-soft text-ink';
      return 'border-border bg-surface text-ink opacity-85';
    }
    if (isSelected) {
      return 'border-accent bg-accent-soft text-ink dark:neon-focus-ring';
    }
    return 'border-border bg-surface text-ink hover:border-accent hover:bg-elevated/60';
  };

  return (
    <article className="w-full max-w-full min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6">
      {/* Header Metadata Soal */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {questionNumber !== undefined && (
            <span className="rounded-lg bg-accent px-2.5 py-1 font-mono text-xs font-bold text-accent-ink">
              No. {questionNumber}
              {totalQuestions !== undefined ? ` / ${totalQuestions}` : ''}
            </span>
          )}
          <span className="rounded-lg border border-border bg-elevated px-2.5 py-1 text-xs font-bold text-ink">
            {question.subtest}
          </span>
          <span className="truncate text-xs font-semibold text-muted">{question.category}</span>
          <span className="rounded-md bg-elevated px-2 py-0.5 text-[11px] font-medium text-muted">
            {SOURCE_LABEL[question.source]}
          </span>
        </div>

        {onToggleBookmark && (
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={isBookmarked ? 'Hapus tanda bookmark soal' : 'Tandai soal (bookmark)'}
            aria-pressed={isBookmarked}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition active:scale-[0.98] ${
              isBookmarked
                ? 'border-warn bg-warn-soft text-warn'
                : 'border-border bg-elevated text-muted hover:text-ink'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 shrink-0 ${isBookmarked ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{isBookmarked ? 'Ditandai' : 'Tandai'}</span>
          </button>
        )}
      </div>

      {/* Isi Soal */}
      <div className="question-prose mt-4 text-ink">
        <MathText text={question.body} />
      </div>

      {/* Tabel / Matriks jika ada */}
      {question.table && (
        <MatrixTable
          table={question.table}
          highlight={question.tableHighlight}
          showHighlight={showExplanation}
        />
      )}

      {/* Figural SVG jika ada */}
      {question.svg && <SvgFigure spec={question.svg} />}

      {/* Pilihan Jawaban A-E */}
      <div
        role="radiogroup"
        aria-label="Pilihan jawaban"
        className={`mt-5 grid gap-2.5 ${
          hasSvgOptions ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-1'
        }`}
      >
        {question.options.map((opt) => {
          const isSelected = selectedId === opt.id;
          const isCorrect = !isTkp && opt.id === question.correctId;
          const isWrongChoice = !isTkp && showExplanation && isSelected && !isCorrect;

          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={readOnly}
              onClick={() => !readOnly && onSelect?.(opt.id)}
              className={`group flex min-h-[48px] w-full min-w-0 items-start gap-3 rounded-xl border-2 p-3 text-left transition active:scale-[0.99] disabled:opacity-100 ${
                hasSvgOptions ? 'flex-col items-center p-2 text-center' : ''
              } ${getOptionStateStyle(opt.id, opt.weight)}`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                  isSelected
                    ? 'bg-accent text-accent-ink'
                    : showExplanation && (isCorrect || (isTkp && opt.weight === 5))
                      ? 'bg-ok text-white dark:text-canvas'
                      : 'bg-elevated text-ink'
                }`}
              >
                {opt.id}
              </span>

              {opt.svg ? (
                <div className="w-full max-w-[96px]">
                  <SvgCellView cell={opt.svg} />
                </div>
              ) : (
                <div className="question-prose min-w-0 flex-1">
                  <MathText text={opt.text} />
                </div>
              )}

              {showExplanation && (
                <span className="ml-auto flex shrink-0 items-center gap-1 self-center font-mono text-xs font-bold">
                  {isTkp && typeof opt.weight === 'number' && (
                    <span
                      className={`rounded-md px-2 py-0.5 ${
                        opt.weight === 5
                          ? 'bg-ok text-white dark:text-canvas'
                          : 'bg-elevated text-muted'
                      }`}
                    >
                      Poin {opt.weight}
                    </span>
                  )}
                  {!isTkp && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 text-ok" aria-label="Jawaban benar" />
                  )}
                  {isWrongChoice && (
                    <XCircle className="h-5 w-5 text-danger" aria-label="Jawaban salah" />
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Blok Pembahasan */}
      {showExplanation && (
        <section
          aria-label="Pembahasan soal"
          className="mt-5 rounded-xl border border-border bg-elevated/60 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-ink">
              {isTkp
                ? 'Pembahasan & Pemeringkatan Bobot TKP (1-5)'
                : `Pembahasan (Kunci: ${question.correctId ?? '-'})`}
            </h3>
            {allowMateriLink && question.materiSlug && (
              onOpenMateriDrawer ? (
                <button
                  type="button"
                  onClick={() => onOpenMateriDrawer(question.materiSlug!)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-accent bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Materi terkait</span>
                </button>
              ) : (
                <Link
                  to={`/materi/${question.materiSlug}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-accent bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Materi terkait</span>
                </Link>
              )
            )}
          </div>

          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink">
            {question.explanation.map((step, idx) => (
              <li key={idx} className="break-words">
                <MathText text={step} />
              </li>
            ))}
          </ol>

          {/* Rincian bobot TKP atau alasan opsi TWK jika tersedia */}
          {question.options.some((o) => Boolean(o.reason)) && (
            <div className="mt-4 space-y-1.5 border-t border-border pt-3">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">
                {isTkp ? 'Alasan Bobot Setiap Opsi' : 'Evaluasi Opsi Jawaban'}
              </p>
              <ul className="space-y-1.5 text-xs leading-relaxed text-ink sm:text-sm">
                {[...question.options]
                  .sort((a, b) => (isTkp ? (b.weight ?? 0) - (a.weight ?? 0) : a.id.localeCompare(b.id)))
                  .map((opt) => (
                    <li
                      key={opt.id}
                      className="flex flex-wrap items-baseline gap-1.5 rounded-lg bg-surface px-2.5 py-1.5"
                    >
                      <span className="font-mono font-bold text-accent">
                        {opt.id}
                        {isTkp && opt.weight ? ` (Poin ${opt.weight})` : ''}:
                      </span>
                      <span className="min-w-0 flex-1 break-words text-muted">
                        {opt.reason ?? opt.text}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          )}

          {question.quickTip && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-accent/40 bg-accent-soft/60 p-3 text-xs text-ink sm:text-sm">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <span className="font-bold">Trik cepat: </span>
                <MathText text={question.quickTip} />
              </div>
            </div>
          )}
        </section>
      )}
    </article>
  );
}

