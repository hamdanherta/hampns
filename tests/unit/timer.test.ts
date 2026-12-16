import { renderHook, act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { computeEndTimestamp, computeRemainingMs, formatClock } from '../../src/engine/timer';
import { useExamTimer } from '../../src/hooks/useExamTimer';

describe('Timer ujian berbasis timestamp', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-16T10:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('menghitung sisa waktu akurat walau loncat waktu besar (simulasi tab di-background)', () => {
    const start = Date.now();
    const end = computeEndTimestamp(100 * 60 * 1000, start);
    // Loncat 42 menit 15 detik
    const afterBackground = start + (42 * 60 + 15) * 1000;
    const remaining = computeRemainingMs(end, afterBackground);
    expect(remaining).toBe((57 * 60 + 45) * 1000);
    expect(formatClock(remaining)).toBe('57:45');
  });

  it('memicu auto-submit tepat sekali saat waktu mencapai nol', () => {
    const onExpire = vi.fn();
    renderHook(() =>
      useExamTimer({
        initialRemainingMs: 3000,
        running: true,
        onExpire,
      }),
    );

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onExpire).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onExpire).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it('memulihkan sisa waktu dengan benar saat resume', () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() =>
      useExamTimer({
        initialRemainingMs: 45_000,
        running: true,
        onExpire,
      }),
    );
    expect(result.current).toBe(45_000);

    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(result.current).toBe(35_000);
  });
});

