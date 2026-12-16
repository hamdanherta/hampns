import { APP_VERSION, GITHUB_OWNER, GITHUB_REPO, GITHUB_REPO_URL } from '../config/skdConfig';

export type UpdateStatus = 'up_to_date' | 'update_available' | 'offline' | 'error';

export interface UpdateCheckResult {
  status: UpdateStatus;
  currentVersion: string;
  latestVersion: string;
  releaseTitle?: string;
  releaseNotes?: string;
  publishedAt?: string;
  apkDownloadUrl?: string;
  apkFileName?: string;
  apkSizeBytes?: number;
  exeDownloadUrl?: string;
  exeFileName?: string;
  exeSizeBytes?: number;
  releasePageUrl: string;
  message: string;
}

export interface DesktopUpdateProgress {
  percent: number;
  receivedBytes: number;
  totalBytes: number;
}

export interface HampnsDesktopBridge {
  isDesktopApp: boolean;
  platform: string;
  getAppInfo: () => Promise<{ version: string; platform: string; isPackaged: boolean }>;
  showNotification: (title: string, body: string) => Promise<boolean>;
  downloadAndInstallUpdate: (
    url: string,
    fileName: string,
  ) => Promise<{ ok: boolean; filePath?: string; error?: string }>;
  onUpdateProgress: (cb: (progress: DesktopUpdateProgress) => void) => () => void;
}

export function getDesktopBridge(): HampnsDesktopBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  const bridge = (window as unknown as { hampnsDesktop?: HampnsDesktopBridge }).hampnsDesktop;
  return bridge?.isDesktopApp ? bridge : undefined;
}

export function isWindowsDesktopApp(): boolean {
  return Boolean(getDesktopBridge());
}

export function normalizeVersion(raw: string): [number, number, number] {
  const cleaned = raw.trim().replace(/^v/i, '').split('-')[0] ?? '0.0.0';
  const parts = cleaned.split('.').map((p) => Number.parseInt(p, 10));
  return [
    Number.isFinite(parts[0]) ? parts[0]! : 0,
    Number.isFinite(parts[1]) ? parts[1]! : 0,
    Number.isFinite(parts[2]) ? parts[2]! : 0,
  ];
}

/**
 * Mengembalikan -1 jika current < latest (ada update), 0 jika sama, 1 jika current > latest.
 */
export function compareSemver(current: string, latest: string): -1 | 0 | 1 {
  const a = normalizeVersion(current);
  const b = normalizeVersion(latest);
  for (let i = 0; i < 3; i++) {
    if (a[i]! < b[i]!) return -1;
    if (a[i]! > b[i]!) return 1;
  }
  return 0;
}

export function isAndroidNativeApp(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

interface GithubAsset {
  name?: string;
  browser_download_url?: string;
  size?: number;
}

interface GithubReleaseResponse {
  tag_name?: string;
  name?: string;
  body?: string;
  html_url?: string;
  published_at?: string;
  assets?: GithubAsset[];
}

/**
 * Memeriksa pembaruan terbaru dari GitHub Releases (hamdanherta/hampns)
 * dengan fallback ke package.json cabang main bila belum ada tag rilis.
 */
export async function checkGithubUpdate(
  currentVersion: string = APP_VERSION,
  fetcher: typeof fetch = fetch,
): Promise<UpdateCheckResult> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      status: 'offline',
      currentVersion,
      latestVersion: currentVersion,
      releasePageUrl: `${GITHUB_REPO_URL}/releases`,
      message: 'Perangkat sedang offline. Sambungkan internet untuk memeriksa update dari GitHub.',
    };
  }

  const releaseApiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;
  try {
    const res = await fetcher(releaseApiUrl, {
      headers: { Accept: 'application/vnd.github+json' },
    });

    if (res.ok) {
      const data = (await res.json()) as GithubReleaseResponse;
      const latestTag = (data.tag_name ?? currentVersion).replace(/^v/i, '');
      const apkAsset = data.assets?.find((a) => a.name?.toLowerCase().endsWith('.apk'));
      const exeAsset = data.assets?.find((a) => a.name?.toLowerCase().endsWith('.exe'));
      const cmp = compareSemver(currentVersion, latestTag);

      if (cmp < 0) {
        return {
          status: 'update_available',
          currentVersion,
          latestVersion: latestTag,
          releaseTitle: data.name || `HamPNS v${latestTag}`,
          releaseNotes: data.body?.trim() || 'Pembaruan fitur, bank soal, dan perbaikan bug.',
          publishedAt: data.published_at,
          apkDownloadUrl: apkAsset?.browser_download_url,
          apkFileName: apkAsset?.name,
          apkSizeBytes: apkAsset?.size,
          exeDownloadUrl: exeAsset?.browser_download_url,
          exeFileName: exeAsset?.name,
          exeSizeBytes: exeAsset?.size,
          releasePageUrl: data.html_url || `${GITHUB_REPO_URL}/releases/latest`,
          message: `Tersedia versi baru v${latestTag} di GitHub!`,
        };
      }

      return {
        status: 'up_to_date',
        currentVersion,
        latestVersion: latestTag,
        releaseTitle: data.name,
        publishedAt: data.published_at,
        apkDownloadUrl: apkAsset?.browser_download_url,
        apkFileName: apkAsset?.name,
        exeDownloadUrl: exeAsset?.browser_download_url,
        exeFileName: exeAsset?.name,
        releasePageUrl: data.html_url || `${GITHUB_REPO_URL}/releases`,
        message: `Aplikasi sudah menggunakan versi terbaru (v${currentVersion}).`,
      };
    }

    // Fallback bila belum ada GitHub Release (404): cek versi di package.json main.
    if (res.status === 404) {
      const pkgRes = await fetcher(
        `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/main/package.json`,
      );
      if (pkgRes.ok) {
        const pkg = (await pkgRes.json()) as { version?: string };
        const latestVer = pkg.version ?? currentVersion;
        if (compareSemver(currentVersion, latestVer) < 0) {
          return {
            status: 'update_available',
            currentVersion,
            latestVersion: latestVer,
            releasePageUrl: `${GITHUB_REPO_URL}/releases`,
            message: `Tersedia pembaruan v${latestVer} di repositori GitHub.`,
          };
        }
        return {
          status: 'up_to_date',
          currentVersion,
          latestVersion: latestVer,
          releasePageUrl: `${GITHUB_REPO_URL}/releases`,
          message: `Aplikasi sudah versi terbaru (v${currentVersion}). Belum ada paket rilis APK baru di GitHub Releases.`,
        };
      }
    }

    return {
      status: 'error',
      currentVersion,
      latestVersion: currentVersion,
      releasePageUrl: `${GITHUB_REPO_URL}/releases`,
      message: `Gagal memeriksa GitHub (HTTP ${res.status}). Coba lagi beberapa saat lagi.`,
    };
  } catch {
    return {
      status: 'error',
      currentVersion,
      latestVersion: currentVersion,
      releasePageUrl: `${GITHUB_REPO_URL}/releases`,
      message: 'Tidak dapat terhubung ke GitHub saat ini. Pastikan koneksi internet aktif.',
    };
  }
}

