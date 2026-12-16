import type { ReminderSchedule } from '../types';

export const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as const;

export const REMINDER_TARGETS = [
  { route: '/belajar', label: 'Mode Belajar (Semua Kategori)' },
  { route: '/belajar/tiu-deret-matriks', label: 'Latihan Deret Tabel & Matriks' },
  { route: '/belajar/tiu-figural-matriks', label: 'Latihan Figural Matriks SVG' },
  { route: '/tryout?mode=mini', label: 'Mini Tryout (30 Menit)' },
  { route: '/tryout?mode=full', label: 'Tryout Penuh (100 Menit)' },
  { route: '/materi', label: 'Rangkuman Materi & Rumus Cepat' },
] as const;

export function getTimeHHMM(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function getMinuteKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}-${getTimeHHMM(date)}`;
}

/**
 * Mengecek apakah sebuah jadwal pengingat harus berbunyi tepat pada menit saat ini.
 */
export function shouldTriggerReminder(reminder: ReminderSchedule, now: Date): boolean {
  if (!reminder.enabled) return false;
  if (!reminder.days.includes(now.getDay())) return false;
  if (reminder.time !== getTimeHHMM(now)) return false;
  const key = getMinuteKey(now);
  if (reminder.lastTriggeredKey === key) return false;
  return true;
}

export function computeSnoozeTimestamp(nowMs: number, snoozeMinutes = 5): number {
  return nowMs + Math.max(1, snoozeMinutes) * 60 * 1000;
}

export function formatDaysShort(days: readonly number[]): string {
  const unique = Array.from(new Set(days)).sort((a, b) => a - b);
  if (unique.length === 0) return 'Tidak ada hari';
  if (unique.length === 7) return 'Setiap hari';
  if (unique.join(',') === '1,2,3,4,5') return 'Sen - Jum';
  if (unique.join(',') === '0,6') return 'Akhir pekan';
  return unique.map((d) => DAY_LABELS[d] ?? '').filter(Boolean).join(', ');
}

export function createDefaultReminders(): ReminderSchedule[] {
  return [
    {
      id: 'rem-default-pagi',
      title: 'Latihan Pagi TIU Matriks',
      message: 'Luangkan 15 menit melatih kecepatan pola matriks dan berhitung cepat.',
      time: '07:00',
      days: [1, 2, 3, 4, 5],
      mode: 'notification',
      ringtone: 'morning',
      volume: 0.7,
      targetRoute: '/belajar/tiu-deret-matriks',
      enabled: false,
    },
    {
      id: 'rem-default-malam',
      title: 'Alarm Mini Tryout Malam',
      message: 'Waktunya simulasi 33 soal selama 30 menit untuk menjaga ritme CAT.',
      time: '20:00',
      days: [0, 1, 2, 3, 4, 5, 6],
      mode: 'alarm',
      ringtone: 'chime',
      volume: 0.8,
      targetRoute: '/tryout?mode=mini',
      enabled: false,
    },
  ];
}

export async function requestBrowserNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function showBrowserNotification(title: string, body: string): boolean {
  if (typeof window === 'undefined') return false;

  // Jika berjalan di Aplikasi Desktop Windows (Electron), pakai notifikasi native Windows.
  const desktopBridge = (
    window as unknown as {
      hampnsDesktop?: { isDesktopApp?: boolean; showNotification?: (t: string, b: string) => Promise<boolean> };
    }
  ).hampnsDesktop;
  if (desktopBridge?.isDesktopApp && desktopBridge.showNotification) {
    void desktopBridge.showNotification(title, body);
    return true;
  }

  if (!('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  try {
    const baseUrl = import.meta.env.BASE_URL || '/';
    new Notification(title, {
      body,
      icon: `${baseUrl}icons/icon-192.png`,
      badge: `${baseUrl}favicon-64.png`,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Sinkronisasi jadwal pengingat ke notifikasi lokal native Android bila berjalan di Capacitor APK.
 */
export async function syncNativeAndroidNotifications(
  reminders: readonly ReminderSchedule[],
  globalEnabled: boolean,
): Promise<void> {
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  if (!cap?.isNativePlatform?.()) return;

  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      await LocalNotifications.requestPermissions();
    }

    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel({ notifications: pending.notifications });
    }

    if (!globalEnabled) return;

    const toSchedule: Array<{
      id: number;
      title: string;
      body: string;
      schedule: { on: { weekday: number; hour: number; minute: number }; repeats: boolean; allowWhileIdle: boolean };
    }> = [];

    let notifId = 1000;
    for (const rem of reminders) {
      if (!rem.enabled) continue;
      const [hStr, mStr] = rem.time.split(':');
      const hour = Number(hStr);
      const minute = Number(mStr);
      if (!Number.isInteger(hour) || !Number.isInteger(minute)) continue;

      for (const jsDay of rem.days) {
        // Capacitor weekday: 1=Minggu, 2=Senin ... 7=Sabtu
        toSchedule.push({
          id: notifId++,
          title: rem.title,
          body: rem.message,
          schedule: {
            on: { weekday: jsDay + 1, hour, minute },
            repeats: true,
            allowWhileIdle: true,
          },
        });
      }
    }

    if (toSchedule.length > 0) {
      await LocalNotifications.schedule({ notifications: toSchedule });
    }
  } catch {
    // Abaikan jika plugin native tidak tersedia pada browser web biasa.
  }
}

