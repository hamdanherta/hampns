import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bookmark,
  BookOpen,
  Brain,
  ClipboardCheck,
  Download,
  FileText,
  Grid3X3,
  History,
  LayoutDashboard,
  RefreshCw,
  Settings,
  Shapes,
} from 'lucide-react';
import { APP_VERSION } from '../config/skdConfig';
import { ThemeToggle } from './ThemeToggle';
import { ToastContainer } from './ToastContainer';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface NavItem {
  to: string;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Beranda', shortLabel: 'Utama', icon: LayoutDashboard },
  { to: '/belajar', label: 'Mode Belajar', shortLabel: 'Belajar', icon: BookOpen },
  { to: '/materi', label: 'Rangkuman Materi', shortLabel: 'Materi', icon: FileText },
  { to: '/tryout', label: 'Tryout CAT', shortLabel: 'Tryout', icon: ClipboardCheck },
  { to: '/tes-iq', label: 'Tes IQ Standar', shortLabel: 'Tes IQ', icon: Brain },
  { to: '/riwayat', label: 'Riwayat & Statistik', shortLabel: 'Skor', icon: History },
  { to: '/pengaturan', label: 'Pengaturan', shortLabel: 'Atur', icon: Settings },
];

const DESKTOP_PINNED_ITEMS = [
  { to: '/belajar/tiu-deret-matriks', label: 'Deret Matriks', icon: Grid3X3 },
  { to: '/belajar/tiu-figural-matriks', label: 'Figural SVG', icon: Shapes },
  { to: '/belajar/bookmark', label: 'Soal Ditandai', icon: Bookmark },
];

const MOBILE_NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Beranda', shortLabel: 'Utama', icon: LayoutDashboard },
  { to: '/belajar', label: 'Mode Belajar', shortLabel: 'Belajar', icon: BookOpen },
  { to: '/tryout', label: 'Tryout CAT', shortLabel: 'Tryout', icon: ClipboardCheck },
  { to: '/tes-iq', label: 'Tes IQ Standar', shortLabel: 'Tes IQ', icon: Brain },
  { to: '/pengaturan', label: 'Pengaturan', shortLabel: 'Atur', icon: Settings },
];

interface AppShellProps {
  children: ReactNode;
  hideNavigation?: boolean;
  updateAvailable?: boolean;
  onApplyUpdate?: () => void;
}

export function AppShell({
  children,
  hideNavigation = false,
  updateAvailable = false,
  onApplyUpdate,
}: AppShellProps) {
  const location = useLocation();
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const logoSrc = `${import.meta.env.BASE_URL}logo.png`;

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const isActivePath = (to: string) => {
    if (to === '/') return location.pathname === '/';
    return location.pathname.startsWith(to);
  };

  return (
    <div className="min-h-dvh-screen flex w-full max-w-full flex-col bg-canvas text-ink lg:flex-row">
      {!hideNavigation && (
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 text-sm font-semibold text-accent-ink"
        >
          Lewati ke konten utama
        </a>
      )}

      {/* Pane 1 — Left Navigation Rail (Web & Windows Desktop: pure white + 1px hairline divider) */}
      {!hideNavigation && (
        <aside
          aria-label="Navigasi utama desktop"
          className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[228px] lg:shrink-0 lg:flex-col lg:border-r lg:border-border lg:bg-surface"
        >
          {/* Brand Header */}
          <div className="flex items-center gap-3 px-5 pb-4 pt-6">
            <Link to="/" className="flex min-w-0 items-center gap-2.5 focus-visible:rounded-xl">
              <img
                src={logoSrc}
                alt="Logo HamPNS"
                width={36}
                height={36}
                className="h-9 w-9 shrink-0 rounded-xl object-contain"
              />
              <div className="min-w-0">
                <span className="block text-[18px] font-bold leading-tight tracking-tight text-ink">
                  HamPNS
                </span>
                <span className="block text-[11px] font-medium text-subtle">SKD CPNS 2026</span>
              </div>
            </Link>
          </div>

          {/* Primary Navigation Stack (active: Royal Cobalt Blue icon + text, no heavy pill boxes) */}
          <nav aria-label="Menu aplikasi" className="flex-1 overflow-y-auto px-3 py-3">
            <div className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActivePath(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2 text-[14px] transition ${
                      active
                        ? 'font-semibold text-accent'
                        : 'font-medium text-subtle hover:bg-elevated hover:text-ink'
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-accent"
                      />
                    )}
                    <Icon
                      className="h-[18px] w-[18px] shrink-0"
                      strokeWidth={active ? 2.3 : 1.9}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Secondary Group (Akses Cepat / Pinned Topics) */}
            <div className="mt-7 border-t border-row pt-5">
              <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-subtle">
                Akses Cepat
              </p>
              <div className="mt-2.5 space-y-1">
                {DESKTOP_PINNED_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`flex min-h-[38px] items-center gap-2.5 rounded-xl px-3.5 py-1.5 text-[13px] transition ${
                        active
                          ? 'font-semibold text-accent'
                          : 'font-medium text-muted hover:bg-elevated hover:text-ink'
                      }`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </nav>

          {/* Bottom Utility Anchor */}
          <div className="space-y-2.5 border-t border-row px-4 py-4">
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstall}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition hover:bg-accent-hover active:scale-[0.98]"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Install Aplikasi</span>
              </button>
            )}
            <ThemeToggle fullWidth />
            <p className="text-center font-mono text-[11px] text-subtle">v{APP_VERSION} · Offline</p>
          </div>
        </aside>
      )}

      {/* Mobile Top Bar (Clean Tactile Monochrome: solid canvas float, no blur, circular toggle) */}
      {!hideNavigation && (
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 bg-canvas px-4 pb-2 pt-3 lg:hidden">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <img
              src={logoSrc}
              alt="Logo HamPNS"
              width={38}
              height={38}
              className="h-9 w-9 shrink-0 rounded-xl object-contain shadow-card"
            />
            <span className="truncate text-[19px] font-bold tracking-tight text-ink">HamPNS</span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstall}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink transition active:scale-95"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Install</span>
              </button>
            )}
            <ThemeToggle compact />
          </div>
        </header>
      )}

      {/* Area Konten Utama */}
      <div className="flex min-w-0 flex-1 flex-col">
        {!hideNavigation && updateAvailable && onApplyUpdate && (
          <div
            role="status"
            className="mx-4 mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-accent-soft px-4 py-2.5 text-sm text-ink lg:mx-7 lg:mt-4"
          >
            <span className="font-medium">Versi terbaru HamPNS tersedia untuk diterapkan.</span>
            <button
              type="button"
              onClick={onApplyUpdate}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-accent-ink transition hover:bg-accent-hover"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Perbarui Sekarang</span>
            </button>
          </div>
        )}

        <main
          id="main-content"
          className={
            hideNavigation
              ? 'w-full max-w-full min-w-0 flex-1'
              : 'mx-auto w-full max-w-[1440px] min-w-0 flex-1 px-4 py-3 pb-24 sm:px-5 lg:px-7 lg:py-6 lg:pb-8'
          }
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Dock (mobile-ui-design: pure white anchored dock, 4 minimalist icons, 4px blue active dot, zero blur) */}
      {!hideNavigation && (
        <nav
          aria-label="Navigasi bawah mobile"
          className="pb-safe fixed inset-x-0 bottom-0 z-30 bg-surface px-4 pt-2 shadow-[0_-6px_22px_rgba(17,17,19,0.055)] dark:shadow-[0_-6px_22px_rgba(0,0,0,0.45)] lg:hidden"
        >
          <div className="mx-auto grid max-w-md grid-cols-4 gap-2">
            {MOBILE_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  aria-label={item.label}
                  className={`flex min-h-[54px] flex-col items-center justify-center gap-1.5 rounded-2xl transition active:scale-95 ${
                    active ? 'text-accent' : 'text-subtle hover:text-ink'
                  }`}
                >
                  <Icon
                    className="h-6 w-6 shrink-0"
                    strokeWidth={active ? 2.25 : 1.85}
                    aria-hidden="true"
                  />
                  <span
                    aria-hidden="true"
                    className={`h-1 w-1 rounded-full transition-opacity ${
                      active ? 'bg-accent opacity-100' : 'opacity-0'
                    }`}
                  />
                  <span className="sr-only">{item.shortLabel}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      <ToastContainer />
    </div>
  );
}
