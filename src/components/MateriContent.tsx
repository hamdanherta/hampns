import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RotateCw,
  ArrowRight,
} from 'lucide-react';
import type { MateriEntry, MateriProgressRecord } from '../types';
import { MathText } from './MathText';
import { MatrixTable } from './MatrixTable';
import { SvgFigure } from './SvgFigure';

interface MateriContentProps {
  entry: MateriEntry;
  progress?: MateriProgressRecord;
  onToggleRead?: (slug: string) => void;
  onToggleBookmark?: (slug: string) => void;
  showPracticeLink?: boolean;
}

export function MateriContent({
  entry,
  progress,
  onToggleRead,
  onToggleBookmark,
  showPracticeLink = true,
}: MateriContentProps) {
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  const toggleCard = (id: string) => {
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-5">
      {/* Baris Aksi */}
      <div className="flex flex-wrap items-center gap-2">
        {onToggleRead && (
          <button
            type="button"
            onClick={() => onToggleRead(entry.slug)}
            aria-pressed={Boolean(progress?.isRead)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition active:scale-[0.98] ${
              progress?.isRead
                ? 'border-ok bg-ok-soft text-ok'
                : 'border-border bg-elevated text-ink hover:border-accent'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{progress?.isRead ? 'Sudah dibaca' : 'Tandai sudah dibaca'}</span>
          </button>
        )}

        {onToggleBookmark && (
          <button
            type="button"
            onClick={() => onToggleBookmark(entry.slug)}
            aria-pressed={Boolean(progress?.isBookmarked)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition active:scale-[0.98] ${
              progress?.isBookmarked
                ? 'border-warn bg-warn-soft text-warn'
                : 'border-border bg-elevated text-ink hover:border-accent'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 shrink-0 ${progress?.isBookmarked ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{progress?.isBookmarked ? 'Materi ditandai' : 'Bookmark materi'}</span>
          </button>
        )}

        {showPracticeLink && (
          <Link
            to={`/belajar/${entry.slug}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink transition active:scale-[0.98]"
          >
            <span>Latihan kategori ini</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        )}
      </div>

      {/* 1. Ringkasan Konsep */}
      <section>
        <h3 className="text-sm font-bold text-ink">1. Ringkasan Konsep</h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink">
          {entry.summaryPoints.map((pt, idx) => (
            <li key={idx} className="break-words">
              <MathText text={pt} />
            </li>
          ))}
        </ul>
      </section>

      {/* 2. Kartu Rumus / Trik Cepat (Flashcard) */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-1">
          <h3 className="text-sm font-bold text-ink">2. Kartu Rumus & Trik Cepat</h3>
          <span className="text-xs text-muted">Ketuk kartu untuk melihat rumus dan contoh</span>
        </div>
        <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {entry.formulaCards.map((card) => {
            const isFlipped = Boolean(flippedCards[card.id]);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => toggleCard(card.id)}
                aria-expanded={isFlipped}
                className={`flex min-h-[112px] w-full flex-col justify-between rounded-xl border-2 p-3.5 text-left transition active:scale-[0.99] ${
                  isFlipped
                    ? 'border-accent bg-accent-soft/60 text-ink'
                    : 'border-border bg-elevated/60 text-ink hover:border-accent'
                }`}
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-accent">
                    {card.title}
                  </span>
                  <RotateCw className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                </div>

                {isFlipped ? (
                  <div className="mt-2 w-full min-w-0 space-y-2">
                    <div className="max-w-full overflow-x-auto rounded-lg bg-surface p-2 text-sm font-semibold text-ink">
                      <MathText text={`$$${card.formula}$$`} />
                    </div>
                    <p className="text-xs leading-relaxed text-muted">
                      <span className="font-semibold text-ink">Contoh: </span>
                      <MathText text={card.example} />
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-muted">
                    Ketuk untuk membalik kartu dan melihat rumus/pola cepat.
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Contoh Soal + Langkah */}
      <section>
        <h3 className="text-sm font-bold text-ink">3. Contoh Soal & Langkah Penyelesaian</h3>
        <div className="mt-2.5 space-y-3">
          {entry.examples.map((ex, idx) => (
            <div key={idx} className="rounded-xl border border-border bg-elevated/40 p-3.5">
              <p className="text-sm font-semibold text-ink">
                Contoh {idx + 1}: <MathText text={ex.prompt} />
              </p>
              {ex.table && <MatrixTable table={ex.table} />}
              {ex.svg && <SvgFigure spec={ex.svg} />}
              <ol className="mt-2.5 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-ink sm:text-sm">
                {ex.steps.map((s, sIdx) => (
                  <li key={sIdx} className="break-words">
                    <MathText text={s} />
                  </li>
                ))}
              </ol>
              <p className="mt-2.5 rounded-lg bg-ok-soft px-3 py-1.5 text-xs font-semibold text-ok sm:text-sm">
                Jawaban: <MathText text={ex.answer} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Kesalahan Umum & 5. Tips Waktu */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <section className="rounded-xl border border-warn/50 bg-warn-soft/50 p-3.5">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-warn">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>4. Jebakan & Kesalahan Umum</span>
          </h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink sm:text-sm">
            {entry.commonTraps.map((trap, idx) => (
              <li key={idx} className="break-words">
                <MathText text={trap} />
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-border bg-elevated/50 p-3.5">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-accent">
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>5. Tips Manajemen Waktu</span>
          </h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink sm:text-sm">
            {entry.timeTips.map((tip, idx) => (
              <li key={idx} className="break-words">
                <MathText text={tip} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

