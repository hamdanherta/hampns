/**
 * Perhitungan timer ujian berbasis timestamp agar tetap akurat
 * meskipun tab browser di-background atau layar HP sempat terkunci.
 */
export function computeEndTimestamp(remainingMs: number, now: number = Date.now()): number {
  return now + Math.max(0, Math.floor(remainingMs));
}

export function computeRemainingMs(endTimestamp: number, now: number = Date.now()): number {
  return Math.max(0, endTimestamp - now);
}

export function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

