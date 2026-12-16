import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  ClipboardCheck,
  History,
  Settings,
  Download,
  RefreshCw,
} from 'lucide-react';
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
  { to: '/riwayat', label: 'Riwayat & Statistik', shortLabel: 'Skor', icon: History },
  { to: '/pengaturan', label: 'Pengaturan', shortLabel: 'Atur', icon: Settings },
];

const MOBILE_NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Beranda', shortLabel: 'Utama', icon: LayoutDashboard },
  { to: '/belajar', label: 'Mode Belajar', shortLabel: 'Belajar', icon: BookOpen },
  { to: '/tryout', label: 'Tryout CAT', shortLabel: 'Tryout', icon: ClipboardCheck },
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
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-ink"
        >
          Lewati ke konten utama
        </a>
      )}

      {/* Sidebar Desktop */}
      {!hideNavigation && (
        <aside
          aria-label="Navigasi utama desktop"
          className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-border lg:bg-surface"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <Link to="/" className="flex items-center gap-2.5 focus-visible:rounded-lg">
              <img
                src={logoSrc}
                alt="Logo HamPNS"
                width={38}
                height={38}
                className="h-9 w-9 shrink-0 rounded-xl object-contain"
              />
              <div className="min-w-0">
                <span className="block text-base font-bold tracking-tight text-ink">HamPNS</span>
                <span className="block text-xs text-muted">Simulasi SKD 2026</span>
              </div>
            </Link>
          </div>

          <nav aria-label="Menu aplikasi" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-accent-soft text-accent dark:neon-focus-ring'
                      : 'text-muted hover:bg-elevated hover:text-ink'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="space-y-2 border-t border-border p-3">
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstall}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-ink transition active:scale-[0.98]"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Install Aplikasi</span>
              </button>
            )}
            <div className="flex items-center justify-between gap-2">
              <ThemeToggle />
            </div>
          </div>
        </aside>
      )}

      {/* Header Mobile / Tablet (solid tanpa blur, logo & teks lebih besar) */}
      {!hideNavigation && (
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-border bg-surface px-4 py-3 shadow-sm lg:hidden">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <img
              src={logoSrc}
              alt="Logo HamPNS"
              width={42}
              height={42}
              className="h-10 w-10 shrink-0 rounded-xl object-contain"
            />
            <span className="truncate text-xl font-extrabold tracking-tight text-ink">HamPNS</span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstall}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-bold text-accent-ink"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Install</span>
              </button>
            )}
            <ThemeToggle compact />
          </div>
        </header>
      )}

      {/* Area Konten Utama (posisi DOM stabil agar komponen anak tidak unmount saat mode ujian penuh) */}
      <div className="flex min-w-0 flex-1 flex-col">
        {!hideNavigation && updateAvailable && onApplyUpdate && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 border-b border-accent bg-accent-soft px-4 py-2.5 text-sm text-ink"
          >
            <span>Versi terbaru HamPNS tersedia untuk diterapkan.</span>
            <button
              type="button"
              onClick={onApplyUpdate}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-ink"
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
              : 'mx-auto w-full max-w-6xl min-w-0 flex-1 px-3 py-4 pb-28 sm:px-5 sm:py-6 lg:px-8 lg:pb-8'
          }
        >
          {children}
        </main>
      </div>

      {/* Bottom Navigation Mobile / Tablet (4 menu utama, solid tanpa blur, ikon & teks lebih besar) */}
      {!hideNavigation && (
        <nav
          aria-label="Navigasi bawah mobile"
          className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface px-2 py-2 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] dark:shadow-[0_-4px_16px_rgba(0,0,0,0.45)] lg:hidden"
        >
          <div className="mx-auto grid max-w-xl grid-cols-4 gap-1.5">
            {MOBILE_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  aria-label={item.label}
                  className={`flex min-h-[62px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[13px] font-bold transition ${
                    active ? 'bg-accent-soft text-accent' : 'text-muted hover:bg-elevated hover:text-ink'
                  }`}
                >
                  <Icon className="h-6 w-6 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  <span className="max-w-full truncate leading-tight">{item.shortLabel}</span>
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

