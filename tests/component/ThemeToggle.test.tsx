import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { ThemeToggle } from '../../src/components/ThemeToggle';
import { useThemeStore } from '../../src/hooks/useTheme';

describe('ThemeToggle', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
    useThemeStore.getState().setTheme('light');
  });

  it('mengganti kelas dark pada html dan menyimpan pilihan ke localStorage', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    const btn = screen.getByRole('button', { name: /ganti ke mode malam/i });
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    await user.click(btn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem('hampns-theme')).toBe('dark');

    const backBtn = screen.getByRole('button', { name: /ganti ke mode terang/i });
    await user.click(backBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(window.localStorage.getItem('hampns-theme')).toBe('light');
  });
});

