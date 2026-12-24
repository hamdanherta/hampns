import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  COLORS,
  EASE_EXPO_OUT,
  FONT_SANS,
  SPRING_SNAPPY,
  SPRING_TACTILE,
  easeRange,
} from '../theme';

export const Scene8Outro: React.FC = () => {
  const frame = useCurrentFrame(); // 0 .. 197 (3.5 bars: 18.5 -> 22.0 = 6.57s)
  const { fps } = useVideoConfig();

  // 1. Dedicated Logo Animation: SVG stroke-trim draw -> spring logo fill -> specular sheen
  const perimeter = 1120;
  const strokeOffset = easeRange(frame, 0, 24, perimeter, 0, EASE_EXPO_OUT);
  const logoSpring = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: SPRING_TACTILE,
  });

  // Diagonal specular light-bloom sheen sweeping across logo (frames 28 -> 56)
  const sheenX = easeRange(frame, 28, 56, -340, 420, EASE_EXPO_OUT);

  // 2. Wordmark & Tagline
  const wordSpring = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: SPRING_SNAPPY,
  });

  // 3. Developer Credit Pill ("Dikembangkan oleh Herta Devlabs")
  const devSpring = spring({
    frame: Math.max(0, frame - 40),
    fps,
    config: SPRING_TACTILE,
  });

  // 4. Primary CTA & Download URL ("Download Sekarang di portoda.my.id")
  const ctaSpring = spring({
    frame: Math.max(0, frame - 56),
    fps,
    config: SPRING_SNAPPY,
  });

  const underlinePct = easeRange(frame, 70, 96, 0, 100, EASE_EXPO_OUT);

  // Gentle breathing pulse on CTA during clean hold
  const ctaBreath = frame > 80 ? 1 + Math.sin((frame - 80) * 0.14) * 0.022 : 1;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.canvasLight,
        fontFamily: FONT_SANS,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 64px',
      }}
    >
      {/* Subtle architectural dot texture */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(${COLORS.inkMuted}2E 2px, transparent 2px)`,
          backgroundSize: '48px 48px',
        }}
      />

      {/* Soft brand-tinted ambient glow behind logo (NO circular waves!) */}
      <div
        style={{
          position: 'absolute',
          width: 820,
          height: 820,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${COLORS.cobalt}1E 0%, transparent 65%)`,
          filter: 'blur(42px)',
          transform: 'translateY(-160px)',
        }}
      />

      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          width: '100%',
        }}
      >
        {/* Dedicated Animated Logo Container (SVG Stroke-Trim + Spring + Specular Sheen) */}
        <div
          style={{
            position: 'relative',
            width: 310,
            height: 310,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* SVG Stroke-Trim Rounded Square Border */}
          <svg
            width="310"
            height="310"
            viewBox="0 0 310 310"
            style={{ position: 'absolute', inset: 0 }}
          >
            <rect
              x="8"
              y="8"
              width="294"
              height="294"
              rx="70"
              ry="70"
              fill="none"
              stroke={COLORS.cobalt}
              strokeWidth="8"
              strokeDasharray={perimeter}
              strokeDashoffset={strokeOffset}
              strokeLinecap="round"
            />
          </svg>

          {/* Logo Image with Spring Settle & Specular Sheen */}
          <div
            style={{
              position: 'relative',
              width: 266,
              height: 266,
              borderRadius: 58,
              overflow: 'hidden',
              backgroundColor: COLORS.cobaltBright,
              boxShadow: '0 28px 72px rgba(11, 87, 208, 0.28)',
              transform: `scale(${logoSpring})`,
              opacity: logoSpring,
            }}
          >
            <Img
              src={staticFile('logo.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            {/* Diagonal Specular Light Sheen */}
            <div
              style={{
                position: 'absolute',
                top: -60,
                bottom: -60,
                width: 90,
                background:
                  'linear-gradient(90deg, transparent, rgba(255,255,255,0.58), transparent)',
                transform: `translateX(${sheenX}px) rotate(24deg)`,
              }}
            />
          </div>
        </div>

        {/* Bold Brand Wordmark */}
        <div
          style={{
            marginTop: 42,
            fontSize: 124,
            fontWeight: 900,
            letterSpacing: '-0.04em',
            lineHeight: 0.98,
            color: COLORS.inkPrimary,
            opacity: wordSpring,
            transform: `translateY(${(1 - wordSpring) * 32}px)`,
          }}
        >
          Ham<span style={{ color: COLORS.cobalt }}>PNS</span>
        </div>

        {/* Tagline */}
        <div
          style={{
            marginTop: 18,
            fontSize: 36,
            fontWeight: 400,
            color: COLORS.inkSecondary,
            letterSpacing: '-0.01em',
            opacity: wordSpring,
            transform: `translateY(${(1 - wordSpring) * 24}px)`,
          }}
        >
          Latihan &amp; Simulasi CAT SKD CPNS Offline
        </div>

        {/* Developer Credit Pill (Mandatory: Dikembangkan oleh Herta Devlabs) */}
        <div
          style={{
            marginTop: 48,
            padding: '18px 40px',
            borderRadius: 999,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(12px)',
            border: `2px solid ${COLORS.borderSubtle}`,
            boxShadow: '0 12px 34px rgba(15, 29, 58, 0.06)',
            fontSize: 30,
            fontWeight: 400,
            color: COLORS.inkSecondary,
            opacity: devSpring,
            transform: `translateY(${(1 - devSpring) * 28}px) scale(${0.92 + devSpring * 0.08})`,
          }}
        >
          Dikembangkan oleh{' '}
          <strong style={{ fontWeight: 800, color: COLORS.inkPrimary }}>Herta Devlabs</strong>
        </div>

        {/* Primary CTA Button + Download URL (Mandatory: Download Sekarang di portoda.my.id) */}
        <div
          style={{
            marginTop: 56,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: ctaSpring,
            transform: `translateY(${(1 - ctaSpring) * 36}px) scale(${ctaSpring * ctaBreath})`,
          }}
        >
          <div
            style={{
              backgroundColor: COLORS.cobalt,
              color: '#FFFFFF',
              padding: '28px 64px',
              borderRadius: 999,
              fontSize: 38,
              fontWeight: 800,
              letterSpacing: '-0.01em',
              boxShadow: '0 24px 60px rgba(11, 87, 208, 0.36)',
            }}
          >
            Download Sekarang
          </div>

          <div
            style={{
              marginTop: 28,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div style={{ fontSize: 30, fontWeight: 400, color: COLORS.inkSecondary }}>
              Gratis untuk Windows &amp; Android di
            </div>
            <div
              style={{
                position: 'relative',
                marginTop: 10,
                fontSize: 58,
                fontWeight: 900,
                letterSpacing: '-0.03em',
                color: COLORS.cobalt,
              }}
            >
              portoda.my.id
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  bottom: -6,
                  height: 7,
                  width: `${underlinePct}%`,
                  borderRadius: 999,
                  backgroundColor: COLORS.cobaltBright,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
