import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HamPNSDB } from '../../src/db/database';
import { createRepository } from '../../src/db/repository';
import {
  computeSnoozeTimestamp,
  formatDaysShort,
  getMinuteKey,
  shouldTriggerReminder,
} from '../../src/engine/reminderEngine';
import type { ReminderSchedule } from '../../src/types';

const sampleReminder: ReminderSchedule = {
  id: 'rem-1',
  title: 'Latihan Matriks',
  message: 'Ayo latihan 15 menit',
  time: '07:30',
  days: [1, 3, 5], // Sen, Rab, Jum
  mode: 'alarm',
  ringtone: 'chime',
  volume: 0.8,
  targetRoute: '/belajar/tiu-deret-matriks',
  enabled: true,
};

describe('Engine Pengingat & Alarm Belajar', () => {
  it('hanya memicu alarm jika hari, jam:menit cocok, aktif, dan belum pernah berbunyi di menit yang sama', () => {
    // Senin 07:30 (2026-12-14 adalah Senin)
    const monday0730 = new Date(2026, 11, 14, 7, 30, 12);
    expect(monday0730.getDay()).toBe(1);
    expect(shouldTriggerReminder(sampleReminder, monday0730)).toBe(true);

    // Tidak boleh berbunyi dua kali di menit yang sama
    const triggered = { ...sampleReminder, lastTriggeredKey: getMinuteKey(monday0730) };
    expect(shouldTriggerReminder(triggered, monday0730)).toBe(false);

    // Selasa (hari 2) tidak cocok
    const tuesday0730 = new Date(2026, 11, 15, 7, 30, 0);
    expect(shouldTriggerReminder(sampleReminder, tuesday0730)).toBe(false);

    // Jam berbeda tidak cocok
    const monday0731 = new Date(2026, 11, 14, 7, 31, 0);
    expect(shouldTriggerReminder(sampleReminder, monday0731)).toBe(false);

    // Nonaktif tidak cocok
    expect(shouldTriggerReminder({ ...sampleReminder, enabled: false }, monday0730)).toBe(false);
  });

  it('memformat label hari dan menghitung snooze dengan benar', () => {
    expect(formatDaysShort([0, 1, 2, 3, 4, 5, 6])).toBe('Setiap hari');
    expect(formatDaysShort([1, 2, 3, 4, 5])).toBe('Sen - Jum');
    expect(formatDaysShort([1, 3, 5])).toBe('Sen, Rab, Jum');
    expect(computeSnoozeTimestamp(1000, 5)).toBe(1000 + 5 * 60 * 1000);
  });

  describe('Persistensi Reminder di IndexedDB dan Backup/Restore', () => {
    let testDb: HamPNSDB;
    let repository: ReturnType<typeof createRepository>;

    beforeEach(() => {
      testDb = new HamPNSDB(`HamPNSRem_${Date.now()}_${Math.random().toString(36).slice(2)}`);
      repository = createRepository(testDb);
    });

    afterEach(async () => {
      await testDb.delete();
    });

    it('menyimpan, mengekspor, dan memulihkan jadwal reminder', async () => {
      await repository.saveReminder(sampleReminder);
      expect(await repository.listReminders()).toHaveLength(1);

      const backupRaw = JSON.stringify(await repository.exportBackup());
      await repository.resetAllData();
      expect(await repository.listReminders()).toHaveLength(0);

      const res = await repository.importBackup(backupRaw, 'replace');
      expect(res.ok).toBe(true);
      const restored = await repository.listReminders();
      expect(restored).toHaveLength(1);
      expect(restored[0]?.title).toBe('Latihan Matriks');
    });
  });
});

