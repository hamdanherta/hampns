import { describe, expect, it } from 'vitest';
import {
  computeDailyStandings,
  getTodayDayKey,
  isDailyRecordExpired,
  ONE_DAY_MS,
} from '../../src/engine/dailyLeaderboard';
import type { DailyParticipantRecord } from '../../src/types';

function makeRec(
  id: string,
  name: string,
  total: number,
  recordedAt: number,
  dayKey: string,
  passed = true,
): DailyParticipantRecord {
  return {
    id,
    attemptId: `att-${id}`,
    participantName: name,
    normalizedName: name.trim().toLowerCase(),
    mode: 'full',
    twk: 100,
    tiu: 110,
    tkp: total - 210,
    total,
    maxTotal: 550,
    passed,
    recordedAt,
    dayKey,
  };
}

describe('Daily Leaderboard & Auto-Reset 24 Jam / Ganti Hari', () => {
  it('menghapus otomatis catatan yang berbeda hari atau lewat 24 jam', () => {
    const now = new Date(2026, 11, 25, 10, 0, 0).getTime();
    const todayKey = getTodayDayKey(now);
    const yesterdayKey = getTodayDayKey(now - ONE_DAY_MS);

    const activeRec = makeRec('1', 'Budi', 410, now - 1000, todayKey);
    const prevDayRec = makeRec('2', 'Ani', 430, now - 2 * 3600 * 1000, yesterdayKey);
    const over24hRec = makeRec('3', 'Cici', 450, now - ONE_DAY_MS - 1000, todayKey);

    expect(isDailyRecordExpired(activeRec, now)).toBe(false);
    expect(isDailyRecordExpired(prevDayRec, now)).toBe(true);
    expect(isDailyRecordExpired(over24hRec, now)).toBe(true);

    const standings = computeDailyStandings([activeRec, prevDayRec, over24hRec], now);
    expect(standings).toHaveLength(1);
    expect(standings[0]?.name).toBe('Budi');
  });

  it('mengurutkan klasemen berdasarkan skor terbaik dan menghitung tren per orang', () => {
    const now = new Date(2026, 11, 25, 14, 0, 0).getTime();
    const todayKey = getTodayDayKey(now);

    const records: DailyParticipantRecord[] = [
      makeRec('1', 'Dina', 360, now - 3600_000, todayKey, true),
      makeRec('2', 'Dina', 420, now - 1800_000, todayKey, true),
      makeRec('3', 'Arif', 450, now - 2400_000, todayKey, true),
      makeRec('4', 'Arif', 410, now - 1200_000, todayKey, true),
    ];

    const standings = computeDailyStandings(records, now);
    expect(standings).toHaveLength(2);
    expect(standings[0]?.name).toBe('Arif');
    expect(standings[0]?.rank).toBe(1);
    expect(standings[0]?.bestScore).toBe(450);
    expect(standings[0]?.trendDirection).toBe('down');
    expect(standings[0]?.trendDelta).toBe(-40);

    expect(standings[1]?.name).toBe('Dina');
    expect(standings[1]?.rank).toBe(2);
    expect(standings[1]?.bestScore).toBe(420);
    expect(standings[1]?.trendDirection).toBe('up');
    expect(standings[1]?.trendDelta).toBe(60);
  });
});
