import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useToastStore, type ToastVariant } from '../hooks/useToast';

const VARIANT_STYLES: Record<ToastVariant, string> = {
  info: 'border-accent bg-surface text-ink',
  success: 'border-ok bg-surface text-ink',
  warning: 'border-warn bg-surface text-ink',
  error: 'border-danger bg-surface text-ink',
};

function ToastIcon({ variant }: { variant: ToastVariant }) {
  switch (variant) {
    case 'success':
      return <CheckCircle2 className="h-5 w-5 shrink-0 text-ok" aria-hidden="true" />;
    case 'warning':
      return <AlertTriangle className="h-5 w-5 shrink-0 text-warn" aria-hidden="true" />;
    case 'error':
      return <XCircle className="h-5 w-5 shrink-0 text-danger" aria-hidden="true" />;
    default:
      return <Info className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />;
  }
}

export function ToastContainer() {
  const { toasts, dismissToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 bottom-20 z-50 flex flex-col items-end gap-2 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:max-w-sm"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex w-full items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 shadow-lift ${VARIANT_STYLES[toast.variant]}`}
        >
          <ToastIcon variant={toast.variant} />
          <p className="min-w-0 flex-1 break-words text-sm font-medium">{toast.message}</p>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Tutup notifikasi"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-elevated hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}

