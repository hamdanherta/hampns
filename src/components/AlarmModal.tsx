import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BellRing, Clock, Play, Volume2, X } from 'lucide-react';
import { RINGTONE_LABELS } from '../engine/alarmSound';
import { useReminderStore } from '../hooks/useReminderStore';

/**
 * Modal Alarm Belajar di tengah layar dengan nada dering berulang,
 * tombol mulai belajar langsung, tunda 5 menit (snooze), dan matikan alarm.
 */
export function AlarmModal() {
  const navigate = useNavigate();
  const activeAlarm = useReminderStore((s) => s.activeAlarm);
  const dismissActiveAlarm = useReminderStore((s) => s.dismissActiveAlarm);
  const snoozeActiveAlarm = useReminderStore((s) => s.snoozeActiveAlarm);

  useEffect(() => {
    if (!activeAlarm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissActiveAlarm();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeAlarm, dismissActiveAlarm]);

  if (!activeAlarm) return null;

  const handleStartStudy = () => {
    const dest = activeAlarm.targetRoute || '/belajar';
    dismissActiveAlarm();
    navigate(dest);
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="alarm-modal-title"
      aria-describedby="alarm-modal-desc"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md overflow-hidden rounded-[26px] bg-surface p-6 text-center shadow-lift">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={dismissActiveAlarm}
            aria-label="Matikan dan tutup alarm"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-elevated text-ink transition hover:bg-accent-soft hover:text-accent active:scale-95"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-ink shadow-lift">
          <BellRing className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3.5 py-1 font-mono text-xs font-semibold text-accent">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{activeAlarm.time}</span>
          <span>·</span>
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{RINGTONE_LABELS[activeAlarm.ringtone]}</span>
        </div>

        <h2 id="alarm-modal-title" className="mt-3 text-xl font-bold tracking-tight text-ink">
          {activeAlarm.title}
        </h2>
        <p id="alarm-modal-desc" className="mt-1.5 text-sm leading-relaxed text-muted">
          {activeAlarm.message}
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={handleStartStudy}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink shadow-lift transition hover:bg-accent-hover active:scale-[0.98]"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Mulai Belajar Sekarang</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => snoozeActiveAlarm(5)}
              className="min-h-[44px] rounded-full bg-elevated px-3.5 py-2 text-sm font-semibold text-ink transition hover:bg-accent-soft hover:text-accent active:scale-95"
            >
              Tunda 5 Menit
            </button>
            <button
              type="button"
              onClick={dismissActiveAlarm}
              className="min-h-[44px] rounded-full bg-danger-soft px-3.5 py-2 text-sm font-semibold text-danger transition active:scale-95"
            >
              Matikan Alarm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

