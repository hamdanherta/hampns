import { useEffect } from 'react';
import { useReminderStore } from '../hooks/useReminderStore';
import { AlarmModal } from './AlarmModal';

/**
 * Pengelola jadwal pengingat & alarm latar belakang untuk seluruh halaman aplikasi.
 */
export function ReminderManager() {
  const loadReminders = useReminderStore((s) => s.loadReminders);
  const checkDueReminders = useReminderStore((s) => s.checkDueReminders);

  useEffect(() => {
    void loadReminders();
  }, [loadReminders]);

  useEffect(() => {
    const tick = () => {
      void checkDueReminders(new Date());
    };
    const intervalId = window.setInterval(tick, 10_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [checkDueReminders]);

  return <AlarmModal />;
}

