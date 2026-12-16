import { useEffect, useRef, useState } from 'react';
import { computeEndTimestamp, computeRemainingMs } from '../engine/timer';

interface UseExamTimerOptions {
  /** Kunci sesi agar timestamp hanya direset saat berganti attempt, bukan saat autosave. */
  sessionKey?: string;
  initialRemainingMs: number;
  running: boolean;
  onExpire: () => void;
  onTick?: (remainingMs: number) => void;
}

/**
 * Hook hitung mundur berbasis timestamp (bukan pengurangan manual per tick)
 * dengan pelindung anti-dobel-submit saat waktu mencapai 0.
 */
export function useExamTimer({
  sessionKey = 'default',
  initialRemainingMs,
  running,
  onExpire,
  onTick,
}: UseExamTimerOptions): number {
  const [remainingMs, setRemainingMs] = useState<number>(Math.max(0, initialRemainingMs));
  const endTimestampRef = useRef<number>(computeEndTimestamp(initialRemainingMs));
  const expiredRef = useRef<boolean>(false);
  const onExpireRef = useRef(onExpire);
  const onTickRef = useRef(onTick);
  const initialRef = useRef(initialRemainingMs);

  onExpireRef.current = onExpire;
  onTickRef.current = onTick;
  initialRef.current = initialRemainingMs;

  useEffect(() => {
    endTimestampRef.current = computeEndTimestamp(initialRef.current);
    expiredRef.current = false;
    setRemainingMs(Math.max(0, initialRef.current));
  }, [sessionKey]);

  useEffect(() => {
    if (!running) return;

    const sync = () => {
      const next = computeRemainingMs(endTimestampRef.current, Date.now());
      setRemainingMs(next);
      onTickRef.current?.(next);
      if (next <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpireRef.current();
      }
    };

    sync();
    const intervalId = window.setInterval(sync, 500);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        sync();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [running]);

  return remainingMs;
}

