import { create } from 'zustand';
import { repo } from '../db/repository';
import { playRingtoneOnce, startAlarmLoop, stopAlarmLoop } from '../engine/alarmSound';
import {
  computeSnoozeTimestamp,
  createDefaultReminders,
  getMinuteKey,
  shouldTriggerReminder,
  showBrowserNotification,
  syncNativeAndroidNotifications,
} from '../engine/reminderEngine';
import type { ReminderSchedule } from '../types';
import { useToastStore } from './useToast';

const GLOBAL_REMINDER_KEY = 'hampns-reminders-enabled';

function readGlobalEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const raw = window.localStorage.getItem(GLOBAL_REMINDER_KEY);
  return raw === null ? true : raw === 'true';
}

export interface SnoozedItem {
  reminder: ReminderSchedule;
  triggerAt: number;
}

interface ReminderStoreState {
  reminders: ReminderSchedule[];
  loaded: boolean;
  globalEnabled: boolean;
  activeAlarm: ReminderSchedule | null;
  snoozedQueue: SnoozedItem[];
  loadReminders: () => Promise<void>;
  setGlobalEnabled: (enabled: boolean) => Promise<void>;
  saveReminder: (reminder: ReminderSchedule) => Promise<void>;
  toggleReminder: (id: string) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  triggerAlarmNow: (reminder: ReminderSchedule) => void;
  triggerNotificationNow: (reminder: ReminderSchedule) => void;
  snoozeActiveAlarm: (minutes?: number) => void;
  dismissActiveAlarm: () => void;
  checkDueReminders: (now?: Date) => Promise<void>;
}

export const useReminderStore = create<ReminderStoreState>((set, get) => ({
  reminders: [],
  loaded: false,
  globalEnabled: readGlobalEnabled(),
  activeAlarm: null,
  snoozedQueue: [],

  loadReminders: async () => {
    let list = await repo.listReminders();
    if (list.length === 0) {
      const defaults = createDefaultReminders();
      for (const item of defaults) {
        await repo.saveReminder(item);
      }
      list = defaults;
    }
    set({ reminders: list, loaded: true });
    void syncNativeAndroidNotifications(list, get().globalEnabled);
  },

  setGlobalEnabled: async (enabled) => {
    try {
      window.localStorage.setItem(GLOBAL_REMINDER_KEY, String(enabled));
    } catch {
      // Abaikan jika storage dibatasi.
    }
    set({ globalEnabled: enabled });
    if (!enabled) {
      stopAlarmLoop();
      set({ activeAlarm: null, snoozedQueue: [] });
    }
    await syncNativeAndroidNotifications(get().reminders, enabled);
  },

  saveReminder: async (reminder) => {
    await repo.saveReminder(reminder);
    const list = await repo.listReminders();
    set({ reminders: list });
    await syncNativeAndroidNotifications(list, get().globalEnabled);
  },

  toggleReminder: async (id) => {
    const target = get().reminders.find((r) => r.id === id);
    if (!target) return;
    await get().saveReminder({ ...target, enabled: !target.enabled });
  },

  deleteReminder: async (id) => {
    await repo.deleteReminder(id);
    const list = await repo.listReminders();
    set({ reminders: list });
    await syncNativeAndroidNotifications(list, get().globalEnabled);
  },

  triggerAlarmNow: (reminder) => {
    set({ activeAlarm: reminder });
    startAlarmLoop(reminder.ringtone, reminder.volume);
    showBrowserNotification(`Alarm Belajar: ${reminder.title}`, reminder.message);
  },

  triggerNotificationNow: (reminder) => {
    playRingtoneOnce(reminder.ringtone, reminder.volume);
    showBrowserNotification(`Pengingat Belajar: ${reminder.title}`, reminder.message);
    useToastStore.getState().pushToast(`${reminder.title}: ${reminder.message}`, 'info');
  },

  snoozeActiveAlarm: (minutes = 5) => {
    const current = get().activeAlarm;
    stopAlarmLoop();
    if (!current) return;
    const triggerAt = computeSnoozeTimestamp(Date.now(), minutes);
    set((state) => ({
      activeAlarm: null,
      snoozedQueue: [...state.snoozedQueue, { reminder: current, triggerAt }],
    }));
    useToastStore.getState().pushToast(`Alarm "${current.title}" ditunda ${minutes} menit.`, 'info');
  },

  dismissActiveAlarm: () => {
    stopAlarmLoop();
    set({ activeAlarm: null });
  },

  checkDueReminders: async (now = new Date()) => {
    const { globalEnabled, reminders, snoozedQueue } = get();
    if (!globalEnabled) return;

    const nowMs = now.getTime();
    const dueSnoozed = snoozedQueue.filter((item) => nowMs >= item.triggerAt);
    if (dueSnoozed.length > 0) {
      set({ snoozedQueue: snoozedQueue.filter((item) => nowMs < item.triggerAt) });
      const first = dueSnoozed[0]!;
      get().triggerAlarmNow(first.reminder);
      return;
    }

    const minuteKey = getMinuteKey(now);
    for (const rem of reminders) {
      if (shouldTriggerReminder(rem, now)) {
        const updated = { ...rem, lastTriggeredKey: minuteKey };
        await repo.saveReminder(updated);
        set((state) => ({
          reminders: state.reminders.map((r) => (r.id === rem.id ? updated : r)),
        }));
        if (rem.mode === 'alarm') {
          get().triggerAlarmNow(updated);
        } else {
          get().triggerNotificationNow(updated);
        }
        break;
      }
    }
  },
}));

