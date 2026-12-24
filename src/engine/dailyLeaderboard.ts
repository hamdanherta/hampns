import type { DailyParticipantRecord } from '../types';

export const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Mengembalikan kunci tanggal lokal perangkat dalam format YYYY-MM-DD.
 */
export function getTodayDayKey(now: number = Date.now()): string {
  const d = new Date(now);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeParticipantName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function formatParticipantDisplayName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

/**
 * Sebuah catatan peserta harian dianggap kedaluwarsa apabila:
 * 1. Sudah berganti hari (dayKey berbeda dari hari ini), ATAU
 * 2. Usianya sudah >= 24 jam dari waktu tercatat.
 */
export function isDailyRecordExpired(
  record: Pick<DailyParticipantRecord, 'dayKey' | 'recordedAt'>,
  now: number = Date.now(),
): boolean {
  if (record.dayKey !== getTodayDayKey(now)) return true;
  if (now - record.recordedAt >= ONE_DAY_MS) return true;
  return false;
}

export function formatCountdownToMidnight(now: number = Date.now()): string {
  const cur = new Date(now);
  const nextMidnight = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 1, 0, 0, 0, 0);
  const diffMs = Math.max(0, nextMidnight.getTime() - now);
  const hours = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  return `${hours}j ${mins}m`;
}

export interface DailyStandingRow {
  rank: number;
  name: string;
  normalizedName: string;
  bestScore: number;
  bestMaxTotal: number;
  avgScore: number;
  latestScore: number;
  attemptCount: number;
  passedCount: number;
  bestPassed: boolean;
  /** Selisih skor sesi terakhir dibanding sesi sebelumnya (atau sesi pertama). */
  trendDelta: number;
  trendDirection: 'up' | 'down' | 'flat';
  /** Riwayat percobaan peserta hari ini berurutan kronologis (lama -> baru). */
  entries: DailyParticipantRecord[];
}

export function computeDailyStandings(
  records: readonly DailyParticipantRecord[],
  now: number = Date.now(),
): DailyStandingRow[] {
  const active = records.filter((r) => !isDailyRecordExpired(r, now));
  const grouped = new Map<string, DailyParticipantRecord[]>();

  for (const rec of active) {
    const key = rec.normalizedName || normalizeParticipantName(rec.participantName);
    const list = grouped.get(key) ?? [];
    list.push(rec);
    grouped.set(key, list);
  }

  const rows: Omit<DailyStandingRow, 'rank'>[] = [];
  for (const [normalizedName, list] of grouped.entries()) {
    const sorted = [...list].sort((a, b) => a.recordedAt - b.recordedAt);
    const latest = sorted[sorted.length - 1]!;
    let best = sorted[0]!;
    let sum = 0;
    let passedCount = 0;

    for (const item of sorted) {
      sum += item.total;
      if (item.passed) passedCount++;
      if (item.total > best.total || (item.total === best.total && item.passed && !best.passed)) {
        best = item;
      }
    }

    const avgScore = Math.round(sum / sorted.length);
    const prev = sorted.length >= 2 ? sorted[sorted.length - 2]! : latest;
    const trendDelta = latest.total - prev.total;
    const trendDirection: 'up' | 'down' | 'flat' =
      trendDelta > 0 ? 'up' : trendDelta < 0 ? 'down' : 'flat';

    rows.push({
      name: latest.participantName,
      normalizedName,
      bestScore: best.total,
      bestMaxTotal: best.maxTotal,
      avgScore,
      latestScore: latest.total,
      attemptCount: sorted.length,
      passedCount,
      bestPassed: best.passed,
      trendDelta,
      trendDirection,
      entries: sorted,
    });
  }

  rows.sort((a, b) => {
    if (b.bestScore !== a.bestScore) return b.bestScore - a.bestScore;
    if (b.avgScore !== a.avgScore) return b.avgScore - a.avgScore;
    return a.name.localeCompare(b.name, 'id-ID');
  });

  return rows.map((row, idx) => ({
    ...row,
    rank: idx + 1,
  }));
}
