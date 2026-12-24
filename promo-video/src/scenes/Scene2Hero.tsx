import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  COLORS,
  EASE_EXPO_OUT,
  EASE_QUART_IN_OUT,
  FONT_SANS,
  SPRING_SNAPPY,
  SPRING_TACTILE,
  beatPulse,
  easeRange,
} from '../theme';

export const Scene2Hero: React.FC = () => {
  const frame = useCurrentFrame(); // 0 .. 112 (2 bars)
  const { fps } = useVideoConfig();
  const pulse = beatPulse(frame);

  // Tactile spring pop-in for logo
  const logoSpring = spring({
    frame,
    fps,
    config: SPRING_TACTILE,
  });

  // Accent-Flash Spring Pop-In for Wordmark
  const wordSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: SPRING_SNAPPY,
  });

  const pillSpring = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: SPRING_TACTILE,
  });

  const subOp = easeRange(frame, 14, 28, 0, 1);

  // Orbiting geometric accent around the hero logo (no circular waves!)
  const orbitAngle = frame * 0.055;
  const orbitX = Math.cos(orbitAngle) * 230;
  const orbitY = Math.sin(orbitAngle) * 145;

  // Rack-Focus Punch-In exit (frames 92 -> 112)
  const exitProgress = easeRange(frame, 90, 112, 0, 1, EASE_QUART_IN_OUT);
  const punchScale = interpolate(exitProgress, [0, 1], [1, 3.2]);
  const flankBlur = interpolate(exitProgress, [0, 1], [0, 22]);
  const flankSpread = interpolate(exitProgress, [0, 1], [0, 180]);
  const exitWhiteFade = easeRange(frame, 98, 112, 0, 1, EASE_EXPO_OUT);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cobalt,
        fontFamily: FONT_SANS,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Subtle architectural diagonal sheen */}
      <div
        style={{
          position: 'absolute',
          inset: -200,
          background: `linear-gradient(135deg, ${COLORS.cobaltBright}55 0%, transparent 45%, ${COLORS.cobaltDeep}88 100%)`,
        }}
      />

      {/* Diffused ambient light bloom behind logo */}
      <div
        style={{
          position: 'absolute',
          width: 780,
          height: 780,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.28) 0%, transparent 65%)',
          filter: 'blur(36px)',
          transform: `scale(${1 + pulse * 0.08})`,
        }}
      />

      {/* Orbiting crisp app-matched rounded-pill geometric accent */}
      <div
        style={{
          position: 'absolute',
          width: 34,
          height: 34,
          borderRadius: 12,
          backgroundColor: '#FFFFFF',
          opacity: 0.85 * (1 - exitProgress),
          transform: `translate(${orbitX}px, ${orbitY - 110}px) rotate(${frame * 3}deg)`,
          boxShadow: '0 8px 24px rgba(255,255,255,0.45)',
        }}
      />

      {/* Main Content */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0 72px',
          transform: `scale(${punchScale})`,
        }}
      >
        {/* Eyebrow — pushes upward & blurs on rack-focus exit */}
        <div
          style={{
            opacity: pillSpring * (1 - exitProgress),
            filter: `blur(${flankBlur}px)`,
            transform: `translateY(${(1 - pillSpring) * -30 - flankSpread}px)`,
            marginBottom: 46,
            padding: '14px 34px',
            borderRadius: 999,
            backgroundColor: 'rgba(255, 255, 255, 0.16)',
            border: '1.5px solid rgba(255, 255, 255, 0.36)',
            backdropFilter: 'blur(14px)',
            color: '#FFFFFF',
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
          }}
        >
          100% OFFLINE • TANPA LOGIN
        </div>

        {/* Hero Logo Card */}
        <div
          style={{
            width: 290,
            height: 290,
            borderRadius: 64,
            backgroundColor: '#FFFFFF',
            padding: 20,
            boxShadow: '0 32px 80px rgba(9, 25, 68, 0.35), 0 0 0 8px rgba(255,255,255,0.18)',
            transform: `scale(${logoSpring * (1 + pulse * 0.025)}) rotate(${(1 - logoSpring) * -10}deg)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Img
            src={staticFile('logo.png')}
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 48,
              objectFit: 'cover',
            }}
          />
        </div>

        {/* Wordmark */}
        <div
          style={{
            marginTop: 48,
            fontSize: 138,
            fontWeight: 900,
            letterSpacing: '-0.04em',
            lineHeight: 0.98,
            color: '#FFFFFF',
            opacity: wordSpring * (1 - exitProgress),
            filter: `blur(${flankBlur}px)`,
            transform: `translateY(${(1 - wordSpring) * 44 + flankSpread * 0.5}px) scale(${0.92 + wordSpring * 0.08})`,
          }}
        >
          HamPNS
        </div>

        {/* Subtitle */}
        <div
          style={{
            marginTop: 22,
            fontSize: 40,
            fontWeight: 400,
            letterSpacing: '-0.01em',
            lineHeight: 1.3,
            color: 'rgba(255, 255, 255, 0.9)',
            maxWidth: 760,
            opacity: subOp * (1 - exitProgress),
            filter: `blur(${flankBlur}px)`,
            transform: `translateY(${flankSpread}px)`,
          }}
        >
          Latihan Soal &amp; Simulasi{' '}
          <span style={{ fontWeight: 800, color: '#FFFFFF' }}>CAT SKD CPNS</span>
        </div>
      </div>

      {/* Smooth light-bloom reveal into Scene 3 */}
      {exitWhiteFade > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: COLORS.canvasLight,
            opacity: exitWhiteFade,
            zIndex: 20,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
