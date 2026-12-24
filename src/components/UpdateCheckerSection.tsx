import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Monitor,
  RefreshCw,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import { APP_VERSION, GITHUB_REPO_URL } from '../config/skdConfig';
import {
  checkGithubUpdate,
  getDesktopBridge,
  isAndroidNativeApp,
  isWindowsDesktopApp,
  type UpdateCheckResult,
} from '../engine/updater';
import { useToastStore } from '../hooks/useToast';

interface UpdateCheckerSectionProps {
  fetcher?: typeof fetch;
}

export function UpdateCheckerSection({ fetcher }: UpdateCheckerSectionProps) {
  const pushToast = useToastStore((s) => s.pushToast);
  const [checking, setChecking] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadPercent, setDownloadPercent] = useState<number>(0);
  const [result, setResult] = useState<UpdateCheckResult | null>(null);

  const nativeAndroid = isAndroidNativeApp();
  const windowsDesktop = isWindowsDesktopApp();

  useEffect(() => {
    const bridge = getDesktopBridge();
    if (!bridge) return;
    return bridge.onUpdateProgress((progress) => {
      setDownloadPercent(progress.percent);
    });
  }, []);

  const handleCheckUpdate = async () => {
    setChecking(true);
    try {
      if (!nativeAndroid && !windowsDesktop && 'serviceWorker' in navigator) {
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

  const handleDownloadAndInstall = async () => {
    if (!result) return;

    // Mode Desktop Windows (.exe): unduh langsung ke folder temp lalu buka installer NSIS otomatis.
    const desktopBridge = getDesktopBridge();
    if (desktopBridge && result.exeDownloadUrl) {
      setDownloading(true);
      setDownloadPercent(0);
      try {
        const fileName = result.exeFileName || `HamPNS-Setup-v${result.latestVersion}.exe`;
        const outcome = await desktopBridge.downloadAndInstallUpdate(result.exeDownloadUrl, fileName);
        if (outcome.ok) {
          pushToast('Installer Windows berhasil diunduh dan sedang dibuka untuk pembaruan...', 'success');
        } else {
          pushToast(outcome.error || 'Gagal mengunduh installer Windows.', 'error');
        }
      } finally {
        setDownloading(false);
      }
      return;
    }

    // Mode Android APK atau fallback browser
    const preferredUrl = windowsDesktop
      ? result.exeDownloadUrl || result.releasePageUrl
      : result.apkDownloadUrl || result.exeDownloadUrl || result.releasePageUrl;
    const preferredName = windowsDesktop
      ? result.exeFileName || `HamPNS-Setup-v${result.latestVersion}.exe`
      : result.apkFileName || `HamPNS-v${result.latestVersion}.apk`;

    if (result.apkDownloadUrl || result.exeDownloadUrl) {
      const a = document.createElement('a');
      a.href = preferredUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.download = preferredName;
      a.click();
      pushToast(
        nativeAndroid
          ? 'Mengunduh file APK. Buka notifikasi unduhan Android untuk langsung install.'
          : 'Mengunduh paket pembaruan terbaru dari GitHub.',
        'success',
      );
      return;
    }

    window.open(result.releasePageUrl, '_blank', 'noopener,noreferrer');
  };

  const formatSizeMb = (bytes?: number) => {
    if (!bytes) return '';
    return ` (${(bytes / (1024 * 1024)).toFixed(1)} MB)`;
  };

  const platformLabel = nativeAndroid
    ? 'Android APK Offline'
    : windowsDesktop
      ? 'Windows Desktop (.exe) Offline'
      : 'Web / PWA Offline';

  const primaryInstallLabel = () => {
    if (!result) return '';
    if (windowsDesktop && result.exeDownloadUrl) {
      return `Download & Install Windows v${result.latestVersion}${formatSizeMb(result.exeSizeBytes)}`;
    }
    if (result.apkDownloadUrl) {
      return `Download & Install APK v${result.latestVersion}${formatSizeMb(result.apkSizeBytes)}`;
    }
    if (result.exeDownloadUrl) {
      return `Download Installer Windows v${result.latestVersion}${formatSizeMb(result.exeSizeBytes)}`;
    }
    return `Buka Halaman Rilis v${result.latestVersion}`;
  };

  return (
    <section
      aria-label="Cek pembaruan aplikasi dari GitHub"
      className="rounded-[22px] bg-surface p-5 shadow-card sm:rounded-[20px] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-accent-soft text-accent">
            {windowsDesktop ? (
              <Monitor className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <h2 className="text-[16px] font-semibold text-ink">Cek Update Aplikasi (GitHub)</h2>
            <p className="tabular-nums font-mono text-xs text-muted">
              v{APP_VERSION} · {platformLabel}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={checking || downloading}
          onClick={() => void handleCheckUpdate()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-5 py-2 text-xs font-semibold text-accent-ink transition hover:bg-accent-hover active:scale-95 disabled:opacity-60 sm:text-sm"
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

              {downloading && (
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-ink">
                    <span>Mengunduh installer dari GitHub...</span>
                    <span className="font-mono">{downloadPercent}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-elevated">
                    <div
                      className="h-full rounded-full bg-accent transition-all duration-200"
                      style={{ width: `${downloadPercent}%` }}
                    />
                  </div>
                </div>
              )}

              {result.status === 'update_available' && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    disabled={downloading}
                    onClick={() => void handleDownloadAndInstall()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-accent-ink transition hover:bg-accent-hover active:scale-95 disabled:opacity-60"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{downloading ? `Mengunduh (${downloadPercent}%)...` : primaryInstallLabel()}</span>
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
          className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
        >
          <span>Halaman Rilis GitHub</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
