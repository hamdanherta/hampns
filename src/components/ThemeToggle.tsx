import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '../hooks/useTheme';

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { isDark, toggleDark } = useThemeStore();

  return (
    <button
      type="button"
      onClick={toggleDark}
      aria-label={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Malam'}
      aria-pressed={isDark}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-medium text-ink transition hover:bg-elevated active:scale-[0.98]"
    >
      {isDark ? (
        <Sun className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
      )}
      {!compact && <span>{isDark ? 'Mode Terang' : 'Mode Malam'}</span>}
    </button>
  );
}

