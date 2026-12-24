import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  COLORS,
  EASE_EXPO_OUT,
  EASE_QUART_IN_OUT,
  FONT_SANS,
  FRAMES_PER_BEAT,
  SPRING_SNAPPY,
  SPRING_TACTILE,
  beatPulse,
  easeRange,
} from '../theme';

const SUBTESTS = [
  { label: 'TWK', desc: 'Wawasan Kebangsaan', bg: COLORS.cobalt },
  { label: 'TIU', desc: 'Intelegensi Umum', bg: '#1D4ED8' },
  { label: 'TKP', desc: 'Karakteristik Pribadi', bg: COLORS.ok },
];

const CHAOS_PILLS = [
  { text: 'Soal Terbatas?', x: -240, y: -420, rot: -8, delay: 42 },
  { text: 'Butuh Internet?', x: 230, y: -350, rot: 7, delay: 48 },
  { text: 'Wajib Login?', x: -210, y: 380, rot: 6, delay: 54 },
  { text: 'Timer Tidak Realistis?', x: 180, y: 450, rot: -5, delay: 60 },
];

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = beatPulse(frame);

  // Beat 0..3: Masked Baseline Rise ("Siap Lolos" + "SKD CPNS?")
  const line1Y = easeRange(frame, 0, 14, 120, 0, EASE_EXPO_OUT);
  const line2Y = easeRange(frame, 6, 20, 120, 0, EASE_EXPO_OUT);
  const eyebrowOp = easeRange(frame, 0, 10, 0, 1);

  // Beat 4, 5, 6 (frames ~56, 70, 84): Highlighter Marker Bar Swap [TWK -> TIU -> TKP]
  const b4 = Math.round(4 * FRAMES_PER_BEAT); // 56
  const b5 = Math.round(5 * FRAMES_PER_BEAT); // 70
  const b6 = Math.round(6 * FRAMES_PER_BEAT); // 84
  const activeIdx = frame < b5 ? 0 : frame < b6 ? 1 : 2;
  const activeSub = SUBTESTS[activeIdx];

  const barIn = spring({
    frame: Math.max(0, frame - (b4 - 6)),
    fps,
    config: SPRING_TACTILE,
  });

  const swapTriggerFrame = activeIdx === 0 ? b4 : activeIdx === 1 ? b5 : b6;
  const swapPop = spring({
    frame: Math.max(0, frame - swapTriggerFrame),
    fps,
    config: SPRING_SNAPPY,
  });

  // Bar 2.0 -> 2.5 (frames 112 -> 141): Radial Iris Expansion wipe into Royal Cobalt
  const irisStart = 114;
  const irisProgress = easeRange(frame, irisStart, 141, 0, 1, EASE_QUART_IN_OUT);
  const irisScale = interpolate(irisProgress, [0, 1], [0, 26]);

  // Subtle camera drift for always-alive feel
  const camScale = 1 + easeRange(frame, 0, 114, 0, 0.045) + pulse * 0.008;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.canvasLight,
        fontFamily: FONT_SANS,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Subtle architectural dot grid texture (no circular waves!) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(${COLORS.inkMuted}33 2px, transparent 2px)`,
          backgroundSize: '48px 48px',
          opacity: 0.55,
        }}
      />

      {/* Soft brand-tinted diffused ambient glow */}
      <div
        style={{
          position: 'absolute',
          width: 820,
          height: 820,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${COLORS.cobalt}18 0%, transparent 70%)`,
          filter: 'blur(40px)',
          transform: `scale(${1 + pulse * 0.06})`,
        }}
      />

      {/* Main kinetic container */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `scale(${camScale})`,
          padding: '0 64px',
          textAlign: 'center',
        }}
      >
        {/* Eyebrow */}
        <div
          style={{
            opacity: eyebrowOp,
            fontSize: 26,
            fontWeight: 600,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: COLORS.cobalt,
            marginBottom: 28,
            padding: '12px 28px',
            borderRadius: 999,
            backgroundColor: COLORS.canvasSoft,
          }}
        >
          PERSIAPAN CASN 2026
        </div>

        {/* Masked Baseline Rise — Line 1 (Light 300 lead-in) */}
        <div style={{ overflow: 'hidden', paddingBottom: 8 }}>
          <div
            style={{
              fontSize: 96,
              fontWeight: 300,
              letterSpacing: '-0.03em',
              lineHeight: 1.05,
              color: COLORS.inkPrimary,
              transform: `translateY(${line1Y}%)`,
            }}
          >
            Siap Lolos
          </div>
        </div>

        {/* Masked Baseline Rise — Line 2 (Black 900 power keyword) */}
        <div style={{ overflow: 'hidden', paddingBottom: 14 }}>
          <div
            style={{
              fontSize: 132,
              fontWeight: 900,
              letterSpacing: '-0.04em',
              lineHeight: 0.98,
              color: COLORS.inkPrimary,
              transform: `translateY(${line2Y}%)`,
            }}
          >
            SKD <span style={{ color: COLORS.cobalt }}>CPNS?</span>
          </div>
        </div>

        {/* Highlighter Marker Bar Swap [TWK -> TIU -> TKP] */}
        <div
          style={{
            marginTop: 52,
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            opacity: barIn,
            transform: `translateY(${(1 - barIn) * 40}px) scale(${0.92 + barIn * 0.08})`,
          }}
        >
          <span
            style={{
              fontSize: 44,
              fontWeight: 400,
              color: COLORS.inkSecondary,
              letterSpacing: '-0.02em',
            }}
          >
            Kuasai
          </span>

          <div
            style={{
              position: 'relative',
              backgroundColor: activeSub.bg,
              color: '#FFFFFF',
              padding: '16px 40px',
              borderRadius: 28,
              fontSize: 56,
              fontWeight: 900,
              letterSpacing: '-0.02em',
              transform: `scale(${0.86 + swapPop * 0.14})`,
              boxShadow: `0 18px 40px ${activeSub.bg}44`,
            }}
          >
            {activeSub.label}
          </div>
        </div>

        {/* Dynamic subtest description */}
        <div
          style={{
            marginTop: 22,
            opacity: barIn * 0.85,
            fontSize: 32,
            fontWeight: 600,
            color: COLORS.inkSecondary,
            transform: `translateY(${(1 - swapPop) * 14}px)`,
          }}
        >
          {activeSub.desc}
        </div>
      </div>

      {/* Floating Chaos Pills that pop in then scatter as iris approaches */}
      {CHAOS_PILLS.map((pill, i) => {
        const pIn = spring({
          frame: Math.max(0, frame - pill.delay),
          fps,
          config: SPRING_TACTILE,
        });
        const scatter = easeRange(frame, 102, 122, 0, 1, EASE_EXPO_OUT);
        const driftY = Math.sin((frame + i * 17) * 0.09) * 10;
        return (
          <div
            key={pill.text}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: `translate(-50%, -50%) translate(${pill.x * (1 + scatter * 0.6)}px, ${
                pill.y * (1 + scatter * 0.5) + driftY
              }px) rotate(${pill.rot}deg) scale(${pIn * (1 - scatter * 0.4)})`,
              opacity: pIn * (1 - scatter),
              backgroundColor: 'rgba(255, 255, 255, 0.88)',
              backdropFilter: 'blur(12px)',
              border: `2px solid ${COLORS.borderSubtle}`,
              borderRadius: 999,
              padding: '18px 34px',
              fontSize: 30,
              fontWeight: 700,
              color: COLORS.inkSecondary,
              boxShadow: '0 14px 36px rgba(15, 29, 58, 0.08)',
              whiteSpace: 'nowrap',
            }}
          >
            {pill.text}
          </div>
        );
      })}

      {/* Radial Iris Expansion Wipe into Scene 2 Royal Cobalt */}
      {frame >= irisStart && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 110,
            height: 110,
            borderRadius: '50%',
            backgroundColor: COLORS.cobalt,
            transform: `translate(-50%, -50%) scale(${irisScale})`,
            zIndex: 20,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
