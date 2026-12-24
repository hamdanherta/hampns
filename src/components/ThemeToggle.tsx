import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '../hooks/useTheme';

interface ThemeToggleProps {
  compact?: boolean;
  fullWidth?: boolean;
}

export function ThemeToggle({ compact = false, fullWidth = false }: ThemeToggleProps) {
  const { isDark, toggleDark } = useThemeStore();
  const label = isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Malam';

  return (
    <button
      type="button"
      onClick={toggleDark}
      title={label}
      aria-label={label}
      aria-pressed={isDark}
      className={
        compact
          ? 'inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink shadow-card transition active:scale-95'
          : `inline-flex h-11 min-w-[44px] items-center justify-center rounded-full border border-border bg-surface px-3 text-ink shadow-card transition hover:bg-elevated active:scale-95 ${
              fullWidth ? 'w-full' : ''
            }`
      }
    >
      {isDark ? (
        <Sun className="h-[18px] w-[18px] shrink-0 text-accent" aria-hidden="true" />
      ) : (
        <Moon className="h-[18px] w-[18px] shrink-0 text-accent" aria-hidden="true" />
      )}
    </button>
  );
}
