import type { RingtoneKind } from '../types';

export const RINGTONE_LABELS: Record<RingtoneKind, string> = {
  chime: 'Chime Lembut',
  digital: 'Digital Klasik',
  morning: 'Fokus Pagi',
  silent: 'Senyap (Tanpa Suara)',
};

let activeCtx: AudioContext | null = null;
let loopTimerId: number | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!activeCtx || activeCtx.state === 'closed') {
    activeCtx = new Ctor();
  }
  if (activeCtx.state === 'suspended') {
    void activeCtx.resume().catch(() => {});
  }
  return activeCtx;
}

function scheduleTone(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  volume: number,
  type: OscillatorType,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffsetSec);

  const safeVol = Math.max(0.02, Math.min(0.6, volume * 0.45));
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffsetSec);
  gain.gain.exponentialRampToValueAtTime(safeVol, ctx.currentTime + startOffsetSec + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffsetSec + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime + startOffsetSec);
  osc.stop(ctx.currentTime + startOffsetSec + durationSec + 0.02);
}

/**
 * Memainkan 1 siklus nada dering secara offline memakai Web Audio API.
 */
export function playRingtoneOnce(ringtone: RingtoneKind, volume = 0.7): void {
  if (ringtone === 'silent' || volume <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ringtone === 'chime') {
      scheduleTone(ctx, 523.25, 0, 0.35, volume, 'sine'); // C5
      scheduleTone(ctx, 659.25, 0.16, 0.35, volume, 'sine'); // E5
      scheduleTone(ctx, 783.99, 0.32, 0.45, volume, 'sine'); // G5
      scheduleTone(ctx, 1046.5, 0.5, 0.65, volume, 'triangle'); // C6
    } else if (ringtone === 'digital') {
      scheduleTone(ctx, 880, 0, 0.14, volume, 'square');
      scheduleTone(ctx, 880, 0.2, 0.14, volume, 'square');
      scheduleTone(ctx, 1046.5, 0.44, 0.22, volume, 'square');
    } else if (ringtone === 'morning') {
      scheduleTone(ctx, 440, 0, 0.24, volume, 'triangle'); // A4
      scheduleTone(ctx, 554.37, 0.18, 0.24, volume, 'triangle'); // C#5
      scheduleTone(ctx, 659.25, 0.36, 0.28, volume, 'triangle'); // E5
      scheduleTone(ctx, 880, 0.56, 0.5, volume, 'sine'); // A5
    }
  } catch {
    // Abaikan jika browser memblokir autoplay sebelum interaksi pengguna.
  }
}

export function stopAlarmLoop(): void {
  if (loopTimerId !== null && typeof window !== 'undefined') {
    window.clearInterval(loopTimerId);
    loopTimerId = null;
  }
}

export function startAlarmLoop(ringtone: RingtoneKind, volume = 0.7): void {
  stopAlarmLoop();
  if (ringtone === 'silent' || volume <= 0) return;

  playRingtoneOnce(ringtone, volume);
  if (typeof window !== 'undefined') {
    loopTimerId = window.setInterval(() => {
      playRingtoneOnce(ringtone, volume);
    }, 2200);
  }
}

