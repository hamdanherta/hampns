import { create } from 'zustand';
import type { FontSizeScale, ThemePreference } from '../types';

const THEME_STORAGE_KEY = 'hampns-theme';
const FONT_STORAGE_KEY = 'hampns-font-size';

function readStoredTheme(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  return 'system';
}

function readStoredFontSize(): FontSizeScale {
  if (typeof window === 'undefined') return 'medium';
  const raw = window.localStorage.getItem(FONT_STORAGE_KEY);
  if (raw === 'small' || raw === 'medium' || raw === 'large') return raw;
  return 'medium';
}

function resolveDark(pref: ThemePreference): boolean {
  if (pref === 'dark') return true;
  if (pref === 'light') return false;
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function applyThemeToDom(pref: ThemePreference): boolean {
  const isDark = resolveDark(pref);
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#0B0F1A' : '#0B57D0');
    }
  }
  return isDark;
}

export function applyFontSizeToDom(scale: FontSizeScale): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.fontSize = scale;
  }
}

interface ThemeStoreState {
  theme: ThemePreference;
  isDark: boolean;
  fontSize: FontSizeScale;
  setTheme: (theme: ThemePreference) => void;
  toggleDark: () => void;
  setFontSize: (scale: FontSizeScale) => void;
  syncSystemTheme: () => void;
}

const initialTheme = readStoredTheme();
const initialFontSize = readStoredFontSize();

export const useThemeStore = create<ThemeStoreState>((set, get) => ({
  theme: initialTheme,
  isDark: resolveDark(initialTheme),
  fontSize: initialFontSize,
  setTheme: (theme) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Abaikan bila storage dibatasi.
    }
    const isDark = applyThemeToDom(theme);
    set({ theme, isDark });
  },
  toggleDark: () => {
    const next: ThemePreference = get().isDark ? 'light' : 'dark';
    get().setTheme(next);
  },
  setFontSize: (fontSize) => {
    try {
      window.localStorage.setItem(FONT_STORAGE_KEY, fontSize);
    } catch {
      // Abaikan bila storage dibatasi.
    }
    applyFontSizeToDom(fontSize);
    set({ fontSize });
  },
  syncSystemTheme: () => {
    const current = get().theme;
    if (current === 'system') {
      const isDark = applyThemeToDom('system');
      set({ isDark });
    }
  },
}));

