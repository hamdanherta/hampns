import { Easing, interpolate, spring } from 'remotion';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

// 120 BPM: 1 beat = 0.50s = 15 frames; 1 bar = 2.00s = 60 frames
export const BPM = 120;
export const FRAMES_PER_BEAT = 15;
export const FRAMES_PER_BAR = 60;

// Swappable Brand Palette Tokens — HamPNS Royal Cobalt Blue + Luminous Studio White
export const THEME = {
  bgCanvas: '#FFFFFF',
  bgSurface: '#F6F8FC',
  bgElevated: '#EEF2F9',
  inkPrimary: '#0F1D3A',
  inkSecondary: '#4B5874',
  inkMuted: '#8FA2BE',
  borderHairline: 'rgba(15, 29, 58, 0.07)',
  accent: '#0B57D0',
  accentHover: '#0944A3',
  accentLight: '#3B82F6',
  accentGlow: '#60A5FA',
  accentSoft: '#E8F0FE',
  accentGradient: 'linear-gradient(135deg, #0B57D0 0%, #3B82F6 100%)',
  ok: '#0B6E4F',
  okLight: '#10B981',
  okSoft: '#E6F6EF',
  warn: '#B45309',
  warnSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  shadowTinted: '0 26px 64px -14px rgba(11, 87, 208, 0.18)',
  shadowDevice: '0 32px 72px -16px rgba(15, 29, 58, 0.22), 0 12px 28px -8px rgba(11, 87, 208, 0.14)',
  shadowCard: '0 14px 34px -10px rgba(15, 29, 58, 0.08)',
  fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
} as const;

// Core Easing Curves (motion-graphic-style Section 4.1)
export const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const WHIP_EASE = Easing.bezier(0.76, 0, 0.24, 1);
export const TACTILE_OVERSHOOT = Easing.bezier(0.34, 1.4, 0.64, 1);

export const springPop = (frame: number, delay = 0) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps: FPS,
    config: { stiffness: 300, damping: 22, mass: 0.9 },
  });

export const springSmooth = (frame: number, delay = 0) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps: FPS,
    config: { stiffness: 200, damping: 26, mass: 1.0 },
  });

// Optical Focus-Blur Transition wrapper helper (in: 0..10f, out: last 8f)
export const sceneFocusStyle = (frame: number, durationInFrames: number, isFirst = false, isLast = false) => {
  const inDur = 10;
  const outDur = 8;

  const inProgress = isFirst
    ? 1
    : interpolate(frame, [0, inDur], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: EXPO_OUT,
      });

  const outProgress = isLast
    ? 0
    : interpolate(frame, [durationInFrames - outDur, durationInFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: WHIP_EASE,
      });

  const blurIn = (1 - inProgress) * 14;
  const blurOut = outProgress * 16;
  const scaleIn = interpolate(inProgress, [0, 1], [0.955, 1]);
  const scaleOut = interpolate(outProgress, [0, 1], [1, 1.05]);
  const opacity = inProgress * (1 - outProgress);

  return {
    opacity,
    transform: `scale(${(scaleIn * scaleOut).toFixed(4)})`,
    filter: blurIn + blurOut > 0.2 ? `blur(${(blurIn + blurOut).toFixed(1)}px)` : 'none',
  };
};

// Beat pulse helper (subtle organic energy on every 120 BPM downbeat)
export const beatPulse = (globalFrame: number, strength = 1) => {
  const inBeat = globalFrame % FRAMES_PER_BEAT;
  return Math.exp(-inBeat * 0.35) * strength;
};

// Scene timeline aligned to 120 BPM half-bars (30f = 1.0s) & measured VO durations (Total: 59.0s)
export const TIMELINE = {
  s1: { from: 0, dur: 240 },      // 0.0s - 8.0s (4.0 bars)
  s2: { from: 240, dur: 210 },    // 8.0s - 15.0s (3.5 bars)
  s3: { from: 450, dur: 240 },    // 15.0s - 23.0s (4.0 bars)
  s4: { from: 690, dur: 270 },    // 23.0s - 32.0s (4.5 bars)
  s5: { from: 960, dur: 180 },    // 32.0s - 38.0s (3.0 bars)
  s6: { from: 1140, dur: 210 },   // 38.0s - 45.0s (3.5 bars)
  s7: { from: 1350, dur: 210 },   // 45.0s - 52.0s (3.5 bars)
  s8: { from: 1560, dur: 210 },   // 52.0s - 59.0s (3.5 bars)
  totalFrames: 1770,              // 59.0s @ 30fps
} as const;
