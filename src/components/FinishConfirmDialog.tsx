import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface FinishConfirmDialogProps {
  isOpen: boolean;
  totalQuestions: number;
  answeredCount: number;
  flaggedCount: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export function FinishConfirmDialog({
  isOpen,
  totalQuestions,
  answeredCount,
  flaggedCount,
  onCancel,
  onConfirm,
}: FinishConfirmDialogProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const unansweredCount = Math.max(0, totalQuestions - answeredCount);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="finish-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onCancel}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-lift"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-3.5">
          <h2 id="finish-dialog-title" className="text-base font-bold text-ink">
            Konfirmasi Selesai Tryout
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup dialog konfirmasi"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-elevated text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-5">
          <p className="text-sm text-muted">
            Pastikan jawabanmu sudah diperiksa. Setelah dikumpulkan, skor TWK, TIU, TKP dan status kelulusan langsung dihitung.
          </p>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-border bg-elevated p-3">
              <span className="block font-mono text-lg font-bold text-ok">{answeredCount}</span>
              <span className="text-xs text-muted">Terjawab</span>
            </div>
            <div className="rounded-xl border border-border bg-elevated p-3">
              <span className="block font-mono text-lg font-bold text-warn">{flaggedCount}</span>
              <span className="text-xs text-muted">Ragu-ragu</span>
            </div>
            <div className="rounded-xl border border-border bg-elevated p-3">
              <span className="block font-mono text-lg font-bold text-danger">
                {unansweredCount}
              </span>
              <span className="text-xs text-muted">Belum dijawab</span>
            </div>
          </div>

          {unansweredCount > 0 && (
            <div className="flex items-start gap-2 rounded-xl border border-warn bg-warn-soft p-3 text-xs text-warn">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Masih ada <strong>{unansweredCount} soal belum dijawab</strong>. Soal kosong bernilai 0 pada TWK, TIU, maupun TKP.
              </span>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] flex-1 rounded-xl border border-border bg-elevated px-4 py-2 text-sm font-semibold text-ink sm:flex-none"
            >
              Periksa Lagi
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="min-h-[44px] flex-1 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-ink sm:flex-none"
            >
              Kumpulkan Sekarang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

