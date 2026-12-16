import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { MateriEntry, MateriProgressRecord } from '../types';
import { MateriContent } from './MateriContent';

interface MateriDrawerProps {
  entry: MateriEntry | null;
  progress?: MateriProgressRecord;
  onClose: () => void;
  onToggleRead?: (slug: string) => void;
  onToggleBookmark?: (slug: string) => void;
}

/**
 * Bottom sheet (mobile) / modal panel (desktop) untuk melihat rangkuman materi
 * langsung di dalam sesi Mode Belajar tanpa kehilangan posisi soal.
 */
export function MateriDrawer({
  entry,
  progress,
  onClose,
  onToggleRead,
  onToggleBookmark,
}: MateriDrawerProps) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const isOpen = Boolean(entry);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  if (!entry) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Rangkuman materi ${entry.category}`}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[86dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-border bg-surface shadow-lift sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-wide text-accent">
              {entry.subGroup ?? entry.subtest}
            </span>
            <h2 className="truncate text-base font-bold text-ink sm:text-lg">
              Rangkuman: {entry.category}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup rangkuman materi"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-elevated text-ink hover:border-accent"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
          <MateriContent
            entry={entry}
            progress={progress}
            onToggleRead={onToggleRead}
            onToggleBookmark={onToggleBookmark}
            showPracticeLink={false}
          />
        </div>
      </div>
    </div>
  );
}

