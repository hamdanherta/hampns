import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import {
  ClayCube,
  ClayDiamond,
  ClayStar,
  ClayTorus,
  KineticHeadline,
  LuminousCanvas,
} from '../components/StudioPrimitives';
import { EXPO_OUT, sceneFocusStyle, springPop, THEME, TIMELINE } from '../theme';

const PAIN_POINTS = [
  {
    title: 'Materi Terpencar',
    sub: 'PDF & catatan berantakan di mana-mana',
    icon: 'layers',
    delay: 90,
  },
  {
    title: 'Soal Monoton',
    sub: 'Latihan berulang tanpa variasi pola baru',
    icon: 'repeat',
    delay: 112,
  },
  {
    title: 'Harus Terus Online',
    sub: 'Simulasi terhambat saat sinyal hilang',
    icon: 'wifiOff',
    delay: 134,
  },
] as const;

const PainIcon: React.FC<{ kind: 'layers' | 'repeat' | 'wifiOff' }> = ({ kind }) => {
  if (kind === 'layers') {
    return (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={THEME.accent} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    );
  }
  if (kind === 'repeat') {
    return (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={THEME.accent} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="17 1 21 5 17 9" />
        <path d="M3 11V9a4 4 0 0 1 4-4h14" />
        <polyline points="7 23 3 19 7 15" />
        <path d="M21 13v2a4 4 0 0 1-4 4H3" />
      </svg>
    );
  }
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={THEME.accent} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <line x1="2" y1="2" x2="22" y2="22" />
      <path d="M8.5 16.5a5 5 0 0 1 7 0" />
      <path d="M2 8.82a15 15 0 0 1 4.17-2.65" />
      <path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76" />
      <path d="M16.85 11.25a10 10 0 0 1 2.22 1.68" />
      <path d="M5 13a10 10 0 0 1 5.24-2.76" />
      <line x1="12" y1="20" x2="12.01" y2="20" />
    </svg>
  );
};

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const focus = sceneFocusStyle(frame, TIMELINE.s1.dur, true, false);

  // Beat 2 shift: headline lifts cleanly at frame 84 to open space for floating problem strips
  const shiftProgress = interpolate(frame, [82, 102], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  const headlineY = interpolate(shiftProgress, [0, 1], [690, 290]);
  const headlineScale = interpolate(shiftProgress, [0, 1], [1, 0.82]);

  // Subtle decorative Bezier curve motif drawing behind pain strips
  const curveDraw = interpolate(frame, [85, 145], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  return (
    <AbsoluteFill style={{ ...focus }}>
      <LuminousCanvas mistPosition="corners" mistIntensity={1.05} />

      {/* Peripheral Glossy 3D Clay Primitives with DoF Blur */}
      <ClayTorus x={130} y={240} size={150} dofBlur={3} phase={0.2} rotateBase={-18} />
      <ClayCube x={950} y={360} size={118} dofBlur={3.5} phase={1.6} rotateBase={22} />
      <ClayStar x={920} y={1620} size={136} dofBlur={2.4} phase={2.9} rotateBase={12} />
      <ClayDiamond x={140} y={1560} size={104} dofBlur={4} phase={4.1} rotateBase={40} />

      {/* Subtle Motion-Design Bezier Keyframe Curve Motif */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, opacity: 0.28 * shiftProgress, pointerEvents: 'none' }}
      >
        <path
          d="M 80 1440 C 310 1240, 770 1120, 990 780"
          fill="none"
          stroke={THEME.accentLight}
          strokeWidth="3"
          strokeDasharray="1400"
          strokeDashoffset={1400 * curveDraw}
          strokeLinecap="round"
        />
        <rect
          x="74"
          y="1434"
          width="12"
          height="12"
          fill={THEME.accent}
          transform="rotate(45 80 1440)"
        />
        <rect
          x="984"
          y="774"
          width="12"
          height="12"
          fill={THEME.accent}
          transform="rotate(45 990 780)"
        />
      </svg>

      {/* Archetype A — Open-Canvas Kinetic Two-Tone Headline (NO Pill Shapes) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: headlineY,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `scale(${headlineScale})`,
          transformOrigin: 'center top',
          padding: '0 72px',
        }}
      >
        <KineticHeadline
          words={[
            { text: 'Susah' },
            { text: 'cari', breakAfter: true },
            { text: 'materi' },
            { text: 'belajar', breakAfter: true },
            { text: 'SKD', accent: true },
            { text: 'CPNS?', accent: true },
          ]}
          startFrame={4}
          stagger={5}
          fontSize={96}
          lineHeight={1.06}
        />

        <div
          style={{
            marginTop: 28,
            fontFamily: THEME.fontFamily,
            fontSize: 32,
            fontWeight: 500,
            color: THEME.inkSecondary,
            letterSpacing: '-0.015em',
            opacity: interpolate(frame, [34, 48], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: EXPO_OUT,
            }) * (1 - shiftProgress * 0.7),
          }}
        >
          Persiapan ujian seharusnya tidak serumit itu.
        </div>
      </div>

      {/* Beat 2 — Floating Clean Studio Friction Strips (Staggered on 120 BPM Beat) */}
      <div
        style={{
          position: 'absolute',
          left: 84,
          right: 84,
          top: 760,
          display: 'flex',
          flexDirection: 'column',
          gap: 32,
        }}
      >
        {PAIN_POINTS.map((item, i) => {
          const pop = springPop(frame, item.delay);
          const slideX = interpolate(pop, [0, 1], [i % 2 === 0 ? -120 : 120, 0]);
          const blur = interpolate(pop, [0, 1], [10, 0], { extrapolateRight: 'clamp' });
          const offsetX = i === 1 ? 36 : i === 2 ? -18 : 0;

          return (
            <div
              key={item.title}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                padding: '34px 38px',
                borderRadius: 28,
                backgroundColor: THEME.bgCanvas,
                border: `1px solid ${THEME.borderHairline}`,
                boxShadow: THEME.shadowTinted,
                opacity: interpolate(pop, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
                transform: `translateX(${slideX + offsetX}px) scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
                filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none',
              }}
            >
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 20,
                  backgroundColor: THEME.accentSoft,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <PainIcon kind={item.icon} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span
                  style={{
                    fontFamily: THEME.fontFamily,
                    fontSize: 36,
                    fontWeight: 700,
                    letterSpacing: '-0.025em',
                    color: THEME.inkPrimary,
                  }}
                >
                  {item.title}
                </span>
                <span
                  style={{
                    fontFamily: THEME.fontFamily,
                    fontSize: 25,
                    fontWeight: 500,
                    color: THEME.inkSecondary,
                  }}
                >
                  {item.sub}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
