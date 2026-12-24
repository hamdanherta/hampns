import { useEffect, useState, type FormEvent } from 'react';
import { Bell, BellRing, Plus, Trash2, Volume2 } from 'lucide-react';
import { playRingtoneOnce, RINGTONE_LABELS } from '../engine/alarmSound';
import {
  DAY_LABELS,
  formatDaysShort,
  REMINDER_TARGETS,
  requestBrowserNotificationPermission,
} from '../engine/reminderEngine';
import { useReminderStore } from '../hooks/useReminderStore';
import { useToastStore } from '../hooks/useToast';
import type { ReminderMode, ReminderSchedule, RingtoneKind } from '../types';

export function ReminderSettingsSection() {
  const {
    reminders,
    loaded,
    globalEnabled,
    loadReminders,
    setGlobalEnabled,
    saveReminder,
    toggleReminder,
    deleteReminder,
    triggerAlarmNow,
    triggerNotificationNow,
  } = useReminderStore();
  const pushToast = useToastStore((s) => s.pushToast);

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [time, setTime] = useState('19:30');
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [mode, setMode] = useState<ReminderMode>('alarm');
  const [ringtone, setRingtone] = useState<RingtoneKind>('chime');
  const [volume, setVolume] = useState(0.8);
  const [targetRoute, setTargetRoute] = useState<string>(REMINDER_TARGETS[0].route);
  const [formError, setFormError] = useState<string | null>(null);
  const [notifPermission, setNotifPermission] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported',
  );

  useEffect(() => {
    if (!loaded) void loadReminders();
  }, [loaded, loadReminders]);

  const toggleDay = (dayIdx: number) => {
    setDays((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx].sort(),
    );
  };

  const handleRequestPermission = async () => {
    const res = await requestBrowserNotificationPermission();
    setNotifPermission(res);
    if (res === 'granted') {
      pushToast('Izin notifikasi diaktifkan.', 'success');
    } else if (res === 'denied') {
      pushToast('Izin notifikasi ditolak browser. Alarm modal dalam aplikasi tetap berjalan.', 'warning');
    } else {
      pushToast('Browser ini memakai notifikasi dalam aplikasi dan alarm modal.', 'info');
    }
  };

  const handleAddSchedule = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Judul pengingat wajib diisi.');
      return;
    }
    if (days.length === 0) {
      setFormError('Pilih minimal satu hari aktif.');
      return;
    }
    setFormError(null);

    const next: ReminderSchedule = {
      id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: title.trim(),
      message:
        message.trim() || 'Waktunya sesi belajar SKD CPNS hari ini. Tetap konsisten!',
      time,
      days,
      mode,
      ringtone,
      volume,
      targetRoute,
      enabled: true,
    };

    await saveReminder(next);
    setTitle('');
    setMessage('');
    pushToast(`Jadwal "${next.title}" (${next.time}) disimpan.`, 'success');
  };

  const handleTestAlarmModal = () => {
    triggerAlarmNow({
      id: 'test-alarm',
      title: title.trim() || 'Alarm Belajar SKD CPNS',
      message: message.trim() || 'Waktunya latihan 15 menit soal TIU Matriks & TWK!',
      time,
      days,
      mode: 'alarm',
      ringtone,
      volume,
      targetRoute,
      enabled: true,
    });
  };

  const handleTestNotification = () => {
    triggerNotificationNow({
      id: 'test-notif',
      title: title.trim() || 'Notifikasi Belajar HamPNS',
      message: message.trim() || 'Yuk lanjutkan target belajar SKD hari ini!',
      time,
      days,
      mode: 'notification',
      ringtone,
      volume,
      targetRoute,
      enabled: true,
    });
  };

  return (
    <section
      aria-label="Pengaturan pengingat dan alarm belajar"
      className="rounded-[22px] bg-surface p-5 shadow-card sm:rounded-[20px] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <BellRing className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-ink">Pengingat & Alarm Belajar</h2>
            <p className="text-xs text-muted">
              Atur jadwal, pilih notifikasi biasa atau alarm modal tengah, serta nada dering.
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={globalEnabled}
          onClick={() => void setGlobalEnabled(!globalEnabled)}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition active:scale-95 ${
            globalEnabled
              ? 'bg-accent text-accent-ink'
              : 'bg-elevated text-muted'
          }`}
        >
          <span>{globalEnabled ? 'Pengingat Aktif' : 'Pengingat Nonaktif'}</span>
        </button>
      </div>

      {/* Bar Izin Notifikasi & Tombol Uji Cepat */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleRequestPermission()}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-elevated px-4 py-2 text-xs font-semibold text-ink transition hover:bg-accent-soft hover:text-accent active:scale-95"
        >
          <Bell className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>
            {notifPermission === 'granted' ? 'Izin Notifikasi: Aktif' : 'Aktifkan Izin Notifikasi'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleTestAlarmModal}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-accent-soft px-4 py-2 text-xs font-semibold text-accent transition active:scale-95"
        >
          <BellRing className="h-4 w-4" aria-hidden="true" />
          <span>Tes Alarm Modal</span>
        </button>

        <button
          type="button"
          onClick={handleTestNotification}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-elevated px-4 py-2 text-xs font-semibold text-ink transition hover:bg-accent-soft hover:text-accent active:scale-95"
        >
          <Volume2 className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>Tes Notifikasi Biasa</span>
        </button>
      </div>

      {/* Form Tambah Jadwal Pengingat */}
      <form
        onSubmit={(e) => void handleAddSchedule(e)}
        noValidate
        className="mt-5 space-y-4 border-t border-border pt-4"
      >
        <h3 className="text-sm font-bold text-ink">Tambah Jadwal Pengingat Baru</h3>

        {formError && (
          <div role="alert" className="rounded-xl border border-danger bg-danger-soft p-3 text-xs text-danger">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="rem-title" className="block text-xs font-bold text-ink">
              Judul Pengingat
            </label>
            <input
              id="rem-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Misal: Latihan Harian TIU Matriks"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="rem-time" className="block text-xs font-bold text-ink">
              Jam Pengingat
            </label>
            <input
              id="rem-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 py-2 font-mono text-sm text-ink"
            />
          </div>
        </div>

        <div>
          <label htmlFor="rem-message" className="block text-xs font-bold text-ink">
            Pesan Motivasi / Catatan (opsional)
          </label>
          <input
            id="rem-message"
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Misal: Target 20 soal deret matriks dan review materi TWK"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink"
          />
        </div>

        {/* Pilih Hari */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-ink">Hari Aktif</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setDays([0, 1, 2, 3, 4, 5, 6])}
                className="rounded-lg border border-border bg-elevated px-2 py-1 text-[11px] font-semibold text-ink hover:border-accent"
              >
                Setiap Hari
              </button>
              <button
                type="button"
                onClick={() => setDays([1, 2, 3, 4, 5])}
                className="rounded-lg border border-border bg-elevated px-2 py-1 text-[11px] font-semibold text-ink hover:border-accent"
              >
                Sen - Jum
              </button>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {DAY_LABELS.map((dayLabel, idx) => {
              const selected = days.includes(idx);
              return (
                <button
                  key={dayLabel}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleDay(idx)}
                  className={`min-h-[40px] min-w-[44px] rounded-xl border px-2.5 text-xs font-bold transition ${
                    selected
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-border bg-elevated text-muted hover:text-ink'
                  }`}
                >
                  {dayLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Jenis Pengingat, Nada Dering, Volume, Tujuan */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="rem-mode" className="block text-xs font-bold text-ink">
              Jenis Pengingat
            </label>
            <select
              id="rem-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as ReminderMode)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink"
            >
              <option value="alarm">Alarm Modal Tengah Layar (Berulang)</option>
              <option value="notification">Notifikasi Biasa (Toast + Notif)</option>
            </select>
          </div>

          <div>
            <label htmlFor="rem-target" className="block text-xs font-bold text-ink">
              Buka Halaman Saat Ditekan
            </label>
            <select
              id="rem-target"
              value={targetRoute}
              onChange={(e) => setTargetRoute(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink"
            >
              {REMINDER_TARGETS.map((t) => (
                <option key={t.route} value={t.route}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rem-ringtone" className="block text-xs font-bold text-ink">
              Nada Dering (Offline)
            </label>
            <div className="mt-1 flex gap-2">
              <select
                id="rem-ringtone"
                value={ringtone}
                onChange={(e) => setRingtone(e.target.value as RingtoneKind)}
                className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink"
              >
                {(Object.keys(RINGTONE_LABELS) as RingtoneKind[]).map((key) => (
                  <option key={key} value={key}>
                    {RINGTONE_LABELS[key]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => playRingtoneOnce(ringtone, volume)}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border border-border bg-elevated px-3 text-xs font-semibold text-ink hover:border-accent"
              >
                <Volume2 className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Tes Nada</span>
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="rem-volume" className="block text-xs font-bold text-ink">
              Volume Nada ({Math.round(volume * 100)}%)
            </label>
            <input
              id="rem-volume"
              type="range"
              min={0.1}
              max={1}
              step={0.1}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="mt-3 w-full accent-accent"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition hover:bg-accent-hover active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Simpan Jadwal Pengingat</span>
        </button>
      </form>

      {/* Daftar Jadwal Tersimpan */}
      <div className="mt-5 border-t border-border pt-4">
        <h3 className="text-sm font-bold text-ink">Jadwal Pengingat ({reminders.length})</h3>
        {reminders.length === 0 ? (
          <p className="mt-1 text-xs text-muted">Belum ada jadwal pengingat tersimpan.</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {reminders.map((rem) => (
              <li
                key={rem.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-elevated/50 p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-accent-soft px-2 py-0.5 font-mono text-xs font-bold text-accent">
                      {rem.time}
                    </span>
                    <span className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-bold text-ink">
                      {rem.mode === 'alarm' ? 'Alarm Modal' : 'Notifikasi'}
                    </span>
                    <span className="text-[11px] text-muted">{formatDaysShort(rem.days)}</span>
                    <span className="text-[11px] text-muted">· {RINGTONE_LABELS[rem.ringtone]}</span>
                  </div>
                  <p className="mt-1 break-words text-sm font-bold text-ink">{rem.title}</p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      rem.mode === 'alarm'
                        ? triggerAlarmNow(rem)
                        : triggerNotificationNow(rem)
                    }
                    className="min-h-[40px] rounded-xl border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-accent hover:border-accent"
                  >
                    Tes
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={rem.enabled}
                    aria-label={`Aktifkan jadwal ${rem.title}`}
                    onClick={() => void toggleReminder(rem.id)}
                    className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-bold ${
                      rem.enabled
                        ? 'border-ok bg-ok-soft text-ok'
                        : 'border-border bg-surface text-muted'
                    }`}
                  >
                    {rem.enabled ? 'Aktif' : 'Mati'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteReminder(rem.id)}
                    aria-label={`Hapus jadwal ${rem.title}`}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-danger hover:border-danger"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

