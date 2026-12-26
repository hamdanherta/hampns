import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import {
  ClayCube,
  ClayDiamond,
  ClayStar,
  ClayTorus,
  KineticHeadline,
  LuminousCanvas,
} from '../components/StudioPrimitives';
import { EXPO_OUT, sceneFocusStyle, springPop, THEME, TIMELINE } from '../theme';

export const Scene8Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const focus = sceneFocusStyle(frame, TIMELINE.s8.dur, false, true);

  const ringDraw = interpolate(frame, [4, 34], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });
  const logoPop = springPop(frame, 8);

  const wordmarkReveal = interpolate(frame, [20, 38], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  const urlPop = springPop(frame, 48);
  const underlineSweep = interpolate(frame, [56, 84], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  const creditFade = interpolate(frame, [70, 90], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  return (
    <AbsoluteFill style={{ ...focus }}>
      <LuminousCanvas mistPosition="bottom" mistIntensity={1.25} />

      {/* Gently Bobbing Peripheral 3D Clay Primitives */}
      <ClayTorus x={130} y={290} size={142} dofBlur={3} phase={0.3} />
      <ClayCube x={950} y={350} size={118} dofBlur={3.4} phase={1.7} />
      <ClayStar x={910} y={1580} size={134} dofBlur={2.4} phase={2.9} />
      <ClayDiamond x={145} y={1600} size={102} dofBlur={3.8} phase={4.0} />

      {/* Center Brand Lockup & Download CTA (Clean Open Canvas — ZERO Pill Wraps!) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 72px',
          textAlign: 'center',
          fontFamily: THEME.fontFamily,
        }}
      >
        {/* Continuous-Stroke Draw-On + Logo */}
        <div
          style={{
            position: 'relative',
            width: 280,
            height: 280,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="280" height="280" viewBox="0 0 280 280" style={{ position: 'absolute', inset: 0 }}>
            <rect
              x="14"
              y="14"
              width="252"
              height="252"
              rx="68"
              fill="none"
              stroke={THEME.accent}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray="960"
              strokeDashoffset={960 * ringDraw}
              opacity={0.45}
            />
          </svg>

          <div
            style={{
              width: 204,
              height: 204,
              borderRadius: 52,
              overflow: 'hidden',
              boxShadow: THEME.shadowTinted,
              transform: `scale(${logoPop})`,
              opacity: interpolate(logoPop, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            <Img
              src={staticFile('logo.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>

        {/* Wide-Tracked Uppercase Outro Brand Wordmark */}
        <div
          style={{
            marginTop: 42,
            fontSize: 38,
            fontWeight: 600,
            letterSpacing: '0.42em',
            textIndent: '0.42em',
            textTransform: 'uppercase',
            color: THEME.inkPrimary,
            opacity: wordmarkReveal,
            transform: `translateY(${(1 - wordmarkReveal) * 16}px)`,
          }}
        >
          HAMPNS
        </div>

        {/* Two-Tone Final CTA Headline */}
        <div style={{ marginTop: 64 }}>
          <KineticHeadline
            words={[
              { text: 'Belum' },
              { text: 'Download?', breakAfter: true },
              { text: 'Download', accent: true },
              { text: 'Sekarang', accent: true },
            ]}
            startFrame={26}
            stagger={5}
            fontSize={80}
            lineHeight={1.1}
          />
        </div>

        {/* Crisp Direct Domain Typography + Subtle Animated Accent Underline (NO Pill!) */}
        <div
          style={{
            marginTop: 54,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transform: `translateY(${(1 - urlPop) * 24}px) scale(${0.92 + urlPop * 0.08})`,
            opacity: urlPop,
          }}
        >
          <div
            style={{
              fontSize: 70,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              backgroundImage: THEME.accentGradient,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            portoda.my.id
          </div>
          <div
            style={{
              marginTop: 12,
              width: 480,
              height: 5,
              borderRadius: 99,
              background: THEME.accentGradient,
              transform: `scaleX(${underlineSweep})`,
              transformOrigin: 'center',
            }}
          />
        </div>

        {/* Clean Single-Line Subtitle */}
        <div
          style={{
            marginTop: 34,
            fontSize: 28,
            fontWeight: 500,
            color: THEME.inkSecondary,
            opacity: creditFade,
          }}
        >
          Gratis · Windows Desktop &amp; Android · 100% Offline
        </div>

        {/* Developer Attribution */}
        <div
          style={{
            marginTop: 92,
            fontSize: 24,
            fontWeight: 600,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: THEME.inkMuted,
            opacity: creditFade,
          }}
        >
          Dikembangkan oleh{' '}
          <span style={{ color: THEME.inkPrimary, fontWeight: 700 }}>Herta Devlabs</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
