import { useEffect, useState } from 'react';
import { BookOpen, Grid3X3, WifiOff } from 'lucide-react';
import { APP_DEVELOPER, APP_VERSION } from '../config/skdConfig';
import { isAndroidNativeApp } from '../engine/updater';

interface MobileOnboardingSplashProps {
  /** Durasi tampilan onboarding dalam milidetik (default 2000ms = 2 detik). */
  durationMs?: number;
  /** Paksa tampil untuk pengujian otomatis atau pratinjau. */
  forceShow?: boolean;
}

function shouldShowOnboarding(forceShow?: boolean): boolean {
  if (forceShow) return true;
  if (typeof window === 'undefined') return false;
  if (isAndroidNativeApp()) return true;
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('onboarding') === '1';
  } catch {
    return false;
  }
}

export function MobileOnboardingSplash({
  durationMs = 2000,
  forceShow = false,
}: MobileOnboardingSplashProps) {
  const [visible, setVisible] = useState<boolean>(() => shouldShowOnboarding(forceShow));
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (!visible) return;

    const fadeLeadMs = Math.min(220, Math.floor(durationMs * 0.15));
    const fadeTimer = window.setTimeout(() => {
      setFadingOut(true);
    }, Math.max(0, durationMs - fadeLeadMs));

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, durationMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [durationMs, visible]);

  if (!visible) return null;

  const logoSrc = `${import.meta.env.BASE_URL}logo.png`;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Layar sambutan HamPNS"
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-between bg-canvas px-6 py-10 text-center transition-opacity duration-200 ${
        fadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Badge versi di atas */}
      <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-bold tracking-wide text-accent shadow-sm">
        <span>SKD CPNS 2026</span>
        <span className="text-muted">·</span>
        <span className="font-mono text-muted">v{APP_VERSION}</span>
      </div>

      {/* Konten utama di tengah */}
      <div className="flex w-full max-w-xs flex-col items-center">
        <div className="rounded-3xl border border-accent/25 bg-surface p-3.5 shadow-card">
          <img
            src={logoSrc}
            alt="Logo HamPNS"
            width={96}
            height={96}
            className="h-24 w-24 rounded-2xl object-contain"
          />
        </div>

        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-ink">HamPNS</h1>
        <p className="mt-1.5 text-sm font-medium text-muted">
          Simulasi CAT &amp; Belajar SKD CPNS
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink shadow-sm">
            <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>TWK · TIU · TKP</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink shadow-sm">
            <Grid3X3 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Matriks &amp; Figural</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink shadow-sm">
            <WifiOff className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>100% Offline</span>
          </span>
        </div>

        {/* Progress bar 2 detik */}
        <div
          aria-hidden="true"
          className="mt-7 h-1.5 w-48 overflow-hidden rounded-full bg-elevated"
        >
          <div className="animate-onboarding-progress h-full w-full rounded-full bg-accent" />
        </div>
      </div>

      {/* Identitas pengembang di bagian bawah */}
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Dikembangkan Oleh
        </p>
        <p className="text-sm font-bold text-ink">Pengembang {APP_DEVELOPER}</p>
      </div>
    </div>
  );
}

