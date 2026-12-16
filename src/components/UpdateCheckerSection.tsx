import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  RefreshCw,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import { APP_VERSION, GITHUB_REPO_URL } from '../config/skdConfig';
import {
  checkGithubUpdate,
  isAndroidNativeApp,
  type UpdateCheckResult,
} from '../engine/updater';
import { useToastStore } from '../hooks/useToast';

interface UpdateCheckerSectionProps {
  fetcher?: typeof fetch;
}

export function UpdateCheckerSection({ fetcher }: UpdateCheckerSectionProps) {
  const pushToast = useToastStore((s) => s.pushToast);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<UpdateCheckResult | null>(null);
  const nativeAndroid = isAndroidNativeApp();

  const handleCheckUpdate = async () => {
    setChecking(true);
    try {
      // Pada Web/PWA, ikut periksa apakah Service Worker baru tersedia.
      if (!nativeAndroid && 'serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        await reg?.update().catch(() => {});
      }

      const res = await checkGithubUpdate(APP_VERSION, fetcher);
      setResult(res);
      if (res.status === 'update_available') {
        pushToast(`Pembaruan v${res.latestVersion} tersedia di GitHub!`, 'success');
      } else if (res.status === 'up_to_date') {
        pushToast('HamPNS sudah versi terbaru.', 'info');
      } else if (res.status === 'offline') {
        pushToast('Perangkat offline. Hubungkan internet untuk cek update.', 'warning');
      }
    } finally {
      setChecking(false);
    }
  };

  const handleDownloadAndInstall = () => {
    if (!result) return;
    const downloadTarget = result.apkDownloadUrl || result.releasePageUrl;
    if (result.apkDownloadUrl) {
      const a = document.createElement('a');
      a.href = result.apkDownloadUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.download = result.apkFileName || `HamPNS-v${result.latestVersion}.apk`;
      a.click();
      pushToast(
        nativeAndroid
          ? 'Mengunduh file APK. Buka notifikasi unduhan Android untuk langsung install.'
          : 'Mengunduh paket pembaruan terbaru dari GitHub.',
        'success',
      );
      return;
    }
    window.open(downloadTarget, '_blank', 'noopener,noreferrer');
  };

  const formatSizeMb = (bytes?: number) => {
    if (!bytes) return '';
    return ` (${(bytes / (1024 * 1024)).toFixed(1)} MB)`;
  };

  return (
    <section
      aria-label="Cek pembaruan aplikasi dari GitHub"
      className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <Smartphone className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-ink">Cek Update Aplikasi (GitHub)</h2>
            <p className="font-mono text-xs text-muted">
              v{APP_VERSION} · {nativeAndroid ? 'Android APK Offline' : 'Web / PWA Offline'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={checking}
          onClick={() => void handleCheckUpdate()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-accent-ink transition active:scale-[0.98] disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{checking ? 'Memeriksa...' : 'Cek Update Sekarang'}</span>
        </button>
      </div>

      {result && (
        <div
          role="status"
          className={`mt-4 rounded-xl border p-4 ${
            result.status === 'update_available'
              ? 'border-accent bg-accent-soft/60'
              : result.status === 'up_to_date'
                ? 'border-ok bg-ok-soft/50'
                : result.status === 'offline'
                  ? 'border-warn bg-warn-soft/50'
                  : 'border-danger bg-danger-soft/50'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {result.status === 'up_to_date' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-ok" aria-hidden="true" />
            ) : result.status === 'offline' ? (
              <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-warn" aria-hidden="true" />
            ) : (
              <Download className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
            )}

            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-sm font-bold text-ink">{result.message}</p>

              {result.releaseNotes && (
                <p className="whitespace-pre-line break-words text-xs leading-relaxed text-muted">
                  {result.releaseNotes}
                </p>
              )}

              {result.status === 'update_available' && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadAndInstall}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-accent-ink"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {result.apkDownloadUrl
                        ? `Download & Install APK v${result.latestVersion}${formatSizeMb(result.apkSizeBytes)}`
                        : `Buka & Install Update v${result.latestVersion}`}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>Sumber pembaruan: github.com/hamdanherta/hampns</span>
        <a
          href={`${GITHUB_REPO_URL}/releases`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-accent hover:underline"
        >
          <span>Halaman Rilis GitHub</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

