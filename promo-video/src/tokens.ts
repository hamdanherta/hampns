import { Easing } from 'remotion';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL_FRAMES = 900; // 30.00 detik exact

// Fixed Easing DNA dari motion-graphic-style SKILL.md
export const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const CAMERA_EASE = Easing.bezier(0.76, 0, 0.24, 1);

export const SPRING_TACTILE = {
  mass: 0.85,
  stiffness: 210,
  damping: 20,
};

export const SPRING_SNAPPY = {
  mass: 0.75,
  stiffness: 250,
  damping: 22,
};

// Adaptive Palette — 100% mengikuti warna aplikasi HamPNS v1.3.0 (Royal Cobalt Blue)
export const COLORS = {
  blue: '#0B57D0',
  blueHover: '#0944A3',
  blueBright: '#3B82F6',
  blueSoft: '#E8F0FE',
  lightWinCanvas: '#F6F8FC',
  lightMobCanvas: '#F4F4F6',
  white: '#FFFFFF',
  recessed: '#F0F0F3',
  ink: '#0F1D3A',
  inkDark: '#111113',
  muted: '#4B5874',
  subtle: '#8FA2BE',
  darkCanvas: '#0B0F1A',
  darkSurface: '#121827',
  darkBorder: '#24314A',
  emerald: '#10B981',
  emeraldSoft: '#DCFCE7',
} as const;

export const FONT_FAMILY =
  '"Plus Jakarta Sans", "Segoe UI Variable", "Segoe UI", "Inter", system-ui, -apple-system, sans-serif';
