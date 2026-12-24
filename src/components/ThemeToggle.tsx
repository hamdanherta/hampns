import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '../hooks/useTheme';

interface ThemeToggleProps {
  compact?: boolean;
  fullWidth?: boolean;
}

export function ThemeToggle({ compact = false, fullWidth = false }: ThemeToggleProps) {
  const { isDark, toggleDark } = useThemeStore();

  return (
    <button
      type="button"
      onClick={toggleDark}
      aria-label={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Malam'}
      aria-pressed={isDark}
      className={
        compact
          ? 'inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink shadow-card transition active:scale-95'
          : `inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink transition hover:bg-elevated active:scale-[0.98] ${
              fullWidth ? 'w-full' : ''
            }`
      }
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
