import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  COLORS,
  EASE_QUART_IN_OUT,
  FONT_SANS,
  SPRING_SNAPPY,
  beatPulse,
  easeRange,
} from '../theme';

const STROBE_ITEMS = [
  {
    eyebrow: 'KEUNGGULAN 01',
    title: '100% OFFLINE',
    sub: 'Tanpa Kuota & Tanpa Login',
    accent: '#38BDF8',
    icon: (
      <svg width="84" height="84" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
  },
  {
    eyebrow: 'KEUNGGULAN 02',
    title: 'RUMUS CEPAT',
    sub: 'Rangkuman Materi & Flashcard',
    accent: '#60A5FA',
    icon: (
      <svg width="84" height="84" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        <path d="M8 7h8M8 11h6" />
      </svg>
    ),
  },
  {
    eyebrow: 'KEUNGGULAN 03',
    title: 'PEMBAHASAN',
    sub: 'Langkah Jelas + Bobot TKP 1–5',
    accent: '#34D399',
    icon: (
      <svg width="84" height="84" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    eyebrow: 'KEUNGGULAN 04',
    title: 'ALARM BELAJAR',
    sub: 'Jadwal Harian & Nada Dering',
    accent: '#FBBF24',
    icon: (
      <svg width="84" height="84" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
  },
];

export const Scene5Strobe: React.FC = () => {
  const frame = useCurrentFrame(); // 0 .. 112 (2 bars: 10.5 -> 12.5)
  const { fps } = useVideoConfig();
  const pulse = beatPulse(frame);

  // Hard-cut every 2 beats (28 frames)
  const STEP = 28;
  const activeIdx = Math.min(3, Math.floor(frame / STEP));
  const localFrame = frame - activeIdx * STEP;
  const item = STROBE_ITEMS[activeIdx];

  const snap = spring({
    frame: localFrame,
    fps,
    config: SPRING_SNAPPY,
  });

  // Color-Block Panel Wipe Upward into Scene 6 (frames 96 -> 112)
  const wipeUp = easeRange(frame, 96, 112, 0, 1, EASE_QUART_IN_OUT);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.navyDark, // Deep Navy (HamPNS Dark Mode — NOT pitch-black!)
        fontFamily: FONT_SANS,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Soft tinted glow matching active strobe accent */}
      <div
        style={{
          position: 'absolute',
          width: 760,
          height: 760,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${item.accent}2A 0%, transparent 65%)`,
          filter: 'blur(40px)',
          transform: `scale(${1 + pulse * 0.1})`,
        }}
      />

      {/* Centered Rapid-Fire Strobe Unit */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0 64px',
          transform: `scale(${0.88 + snap * 0.12})`,
        }}
      >
        {/* Icon Container */}
        <div
          style={{
            width: 176,
            height: 176,
            borderRadius: 44,
            backgroundColor: `${item.accent}20`,
            border: `3px solid ${item.accent}66`,
            color: item.accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 24px 60px ${item.accent}28`,
            transform: `rotate(${(1 - snap) * -12}deg)`,
          }}
        >
          {item.icon}
        </div>

        {/* Eyebrow */}
        <div
          style={{
            marginTop: 48,
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: '0.2em',
            color: item.accent,
          }}
        >
          {item.eyebrow}
        </div>

        {/* Heavy Strobe Headline */}
        <div
          style={{
            marginTop: 18,
            fontSize: 102,
            fontWeight: 900,
            letterSpacing: '-0.04em',
            lineHeight: 0.98,
            color: '#FFFFFF',
          }}
        >
          {item.title}
        </div>

        {/* Light Supporting Copy */}
        <div
          style={{
            marginTop: 24,
            fontSize: 38,
            fontWeight: 400,
            color: 'rgba(241, 245, 249, 0.82)',
            letterSpacing: '-0.01em',
          }}
        >
          {item.sub}
        </div>

        {/* Segmented Progress Bar underneath */}
        <div
          style={{
            marginTop: 88,
            display: 'flex',
            gap: 16,
            width: 560,
          }}
        >
          {STROBE_ITEMS.map((s, idx) => {
            const isPast = idx < activeIdx;
            const isCurr = idx === activeIdx;
            const fillPct = isPast ? 100 : isCurr ? Math.min(100, (localFrame / STEP) * 100) : 0;
            return (
              <div
                key={s.title}
                style={{
                  flex: 1,
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255,255,255,0.16)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${fillPct}%`,
                    height: '100%',
                    borderRadius: 999,
                    backgroundColor: s.accent,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Color-Block Panel Wipe Upward into Scene 6 Light Canvas */}
      {wipeUp > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: '100%',
            backgroundColor: COLORS.canvasLight,
            borderTopLeftRadius: wipeUp < 0.9 ? 64 : 0,
            borderTopRightRadius: wipeUp < 0.9 ? 64 : 0,
            transform: `translateY(${interpolate(wipeUp, [0, 1], [1920, 0])}px)`,
            zIndex: 25,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
