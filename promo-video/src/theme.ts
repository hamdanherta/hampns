import { Easing, interpolate } from 'remotion';

// ============================================================================
// HamPNS Exact Color Palette (Never pitch-black #000000!)
// ============================================================================
export const COLORS = {
  canvasLight: '#F6F8FC',
  canvasSoft: '#E8F0FE',
  surface: '#FFFFFF',
  elevated: '#F0F4FA',
  navyDark: '#0F1D3A',
  navyCard: '#17284D',
  navyElevated: '#1F3463',
  cobalt: '#0B57D0',
  cobaltBright: '#237BFF',
  cobaltDeep: '#0944A3',
  inkPrimary: '#0F1D3A',
  inkSecondary: '#4B5874',
  inkMuted: '#8FA2BE',
  borderSubtle: '#E2E8F4',
  ok: '#0B6E4F',
  okBright: '#10B981',
  okSoft: '#E6F6EF',
  warn: '#D97706',
  warnSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
} as const;

// ============================================================================
// Beat-Sync Timing Constants (128 BPM @ 30 FPS)
// ============================================================================
export const FPS = 30;
export const BPM = 128;
export const FRAMES_PER_BEAT = (60 / BPM) * FPS; // 14.0625
export const FRAMES_PER_BAR = FRAMES_PER_BEAT * 4; // 56.25

export const barToFrame = (bar: number) => Math.round(bar * FRAMES_PER_BAR);
export const beatToFrame = (beat: number) => Math.round(beat * FRAMES_PER_BEAT);

export const TOTAL_BARS = 22;
export const TOTAL_FRAMES = barToFrame(TOTAL_BARS); // 1238 frames (41.27s)

// Scene boundaries locked to exact musical bars
export const SCENES = {
  s1Hook: { start: barToFrame(0), end: barToFrame(2.5) },         // 0 - 141
  s2Hero: { start: barToFrame(2.5), end: barToFrame(4.5) },       // 141 - 253
  s3Cat: { start: barToFrame(4.5), end: barToFrame(7.5) },        // 253 - 422
  s4Categories: { start: barToFrame(7.5), end: barToFrame(10.5) },// 422 - 591
  s5Strobe: { start: barToFrame(10.5), end: barToFrame(12.5) },   // 591 - 703
  s6Analytics: { start: barToFrame(12.5), end: barToFrame(15.5) },// 703 - 872
  s7Platforms: { start: barToFrame(15.5), end: barToFrame(18.5) },// 872 - 1041
  s8Outro: { start: barToFrame(18.5), end: TOTAL_FRAMES },        // 1041 - 1238
} as const;

// ============================================================================
// Signature Easing Curves (AI-Skill-MG Section 2)
// ============================================================================
export const EASE_EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_QUART_IN_OUT = Easing.bezier(0.76, 0, 0.24, 1);

export const SPRING_TACTILE = {
  mass: 0.85,
  stiffness: 220,
  damping: 20,
};

export const SPRING_SNAPPY = {
  mass: 0.75,
  stiffness: 260,
  damping: 22,
};

/**
 * Returns a rhythmic 0..1 beat pulse that peaks right on each 128 BPM beat
 * and decays sharply, keeping subtle kinetic life synced to the kick drum.
 */
export function beatPulse(globalFrame: number, decay = 5.5): number {
  const beatPos = (globalFrame % FRAMES_PER_BEAT) / FRAMES_PER_BEAT;
  return Math.exp(-beatPos * decay);
}

/**
 * Clamped eased interpolation helper.
 */
export function easeRange(
  frame: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number,
  easing = EASE_EXPO_OUT,
): number {
  return interpolate(frame, [inStart, inEnd], [outStart, outEnd], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });
}

// ============================================================================
// Typography Font Families
// ============================================================================
export const FONT_SANS = '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
export const FONT_MONO = '"JetBrains Mono", ui-monospace, monospace';
