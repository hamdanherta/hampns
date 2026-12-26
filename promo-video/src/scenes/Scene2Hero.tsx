import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import {
  ClayCube,
  ClayStar,
  ClayTorus,
  KineticHeadline,
  LuminousCanvas,
} from '../components/StudioPrimitives';
import { EXPO_OUT, sceneFocusStyle, springPop, THEME, TIMELINE } from '../theme';

const ORBIT_ITEMS = [
  { code: 'TWK', label: 'Wawasan Kebangsaan', angleOffset: 0 },
  { code: 'TIU', label: 'Intelegensia Umum', angleOffset: Math.PI * 0.5 },
  { code: 'TKP', label: 'Karakteristik Pribadi', angleOffset: Math.PI },
  { code: 'IQ', label: 'Tes Skor Standar', angleOffset: Math.PI * 1.5 },
];

export const Scene2Hero: React.FC = () => {
  const frame = useCurrentFrame();
  const focus = sceneFocusStyle(frame, TIMELINE.s2.dur, false, false);

  // Continuous single-path SVG emblem ring draw-on
  const ringDraw = interpolate(frame, [4, 34], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  // Hero logo spring pop-in
  const logoPop = springPop(frame, 10);

  // Camera subtle push-in near end of scene to dive into Scene 3 CAT UI
  const diveScale = interpolate(frame, [148, 180], [1, 1.16], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  // 3D Elliptical Orbit angle
  const baseAngle = frame * 0.032 - 0.6;
  const rx = 385;
  const ry = 132;
  const centerX = 540;
  const centerY = 790;

  return (
    <AbsoluteFill style={{ ...focus }}>
      <LuminousCanvas mistPosition="bottom" mistIntensity={1.15} />

      <AbsoluteFill style={{ transform: `scale(${diveScale})`, transformOrigin: '540px 800px' }}>
        {/* Peripheral 3D Clay Primitives */}
        <ClayTorus x={120} y={280} size={135} dofBlur={3.2} phase={0.7} />
        <ClayCube x={950} y={320} size={110} dofBlur={3.6} phase={2.1} />
        <ClayStar x={910} y={1640} size={126} dofBlur={2.6} phase={3.4} />

        {/* Archetype F — 3D Elliptical Orbit Ring (Rear Z-Plane Items) */}
        {ORBIT_ITEMS.map((item) => {
          const theta = baseAngle + item.angleOffset;
          const sinT = Math.sin(theta);
          if (sinT >= 0) return null; // Front items render after logo
          const cosT = Math.cos(theta);
          const x = centerX + cosT * rx;
          const y = centerY + sinT * ry;
          const depth = (sinT + 1) / 2; // 0 (back) -> 0.5 (mid)
          const scale = 0.72 + depth * 0.34;
          const blur = (1 - depth * 2) * 3.8;
          const appear = springPop(frame, 20);

          return (
            <div
              key={item.code}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                transform: `translate(-50%, -50%) scale(${(scale * appear).toFixed(3)})`,
                opacity: (0.58 + depth * 0.4) * appear,
                filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none',
                padding: '20px 28px',
                borderRadius: 22,
                backgroundColor: THEME.bgCanvas,
                border: `1px solid ${THEME.borderHairline}`,
                boxShadow: THEME.shadowCard,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                zIndex: 5,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: THEME.accentGradient,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: THEME.fontFamily,
                  fontSize: 19,
                  fontWeight: 800,
                }}
              >
                {item.code}
              </div>
              <span
                style={{
                  fontFamily: THEME.fontFamily,
                  fontSize: 22,
                  fontWeight: 700,
                  color: THEME.inkPrimary,
                  whiteSpace: 'nowrap',
                }}
              >
                {item.label}
              </span>
            </div>
          );
        })}

        {/* Center Hero Emblem + Continuous-Stroke Draw-On */}
        <div
          style={{
            position: 'absolute',
            left: centerX,
            top: centerY,
            transform: 'translate(-50%, -50%)',
            width: 340,
            height: 340,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 12,
          }}
        >
          {/* Single-path rounded stroke draw-on */}
          <svg
            width="340"
            height="340"
            viewBox="0 0 340 340"
            style={{ position: 'absolute', inset: 0 }}
          >
            <defs>
              <linearGradient id="heroRingStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={THEME.accent} />
                <stop offset="100%" stopColor={THEME.accentLight} />
              </linearGradient>
            </defs>
            <rect
              x="16"
              y="16"
              width="308"
              height="308"
              rx="84"
              fill="none"
              stroke="url(#heroRingStroke)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray="1160"
              strokeDashoffset={1160 * ringDraw}
              opacity={0.42}
            />
          </svg>

          {/* Actual HamPNS Logo */}
          <div
            style={{
              width: 248,
              height: 248,
              borderRadius: 62,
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

        {/* Archetype F — 3D Elliptical Orbit Ring (Front Z-Plane Sharp Items) */}
        {ORBIT_ITEMS.map((item) => {
          const theta = baseAngle + item.angleOffset;
          const sinT = Math.sin(theta);
          if (sinT < 0) return null;
          const cosT = Math.cos(theta);
          const x = centerX + cosT * rx;
          const y = centerY + sinT * ry;
          const depth = (sinT + 1) / 2; // 0.5 -> 1.0
          const scale = 0.78 + depth * 0.3;
          const appear = springPop(frame, 20);

          return (
            <div
              key={item.code}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                transform: `translate(-50%, -50%) scale(${(scale * appear).toFixed(3)})`,
                opacity: appear,
                padding: '22px 30px',
                borderRadius: 24,
                backgroundColor: THEME.bgCanvas,
                border: `1px solid ${THEME.borderHairline}`,
                boxShadow: THEME.shadowTinted,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                zIndex: 20,
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 15,
                  background: THEME.accentGradient,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: THEME.fontFamily,
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                {item.code}
              </div>
              <span
                style={{
                  fontFamily: THEME.fontFamily,
                  fontSize: 23,
                  fontWeight: 700,
                  color: THEME.inkPrimary,
                  whiteSpace: 'nowrap',
                }}
              >
                {item.label}
              </span>
            </div>
          );
        })}

        {/* Brand Title + Clear App Purpose + Herta Devlabs Credit (Direct on Canvas, ZERO Pills) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 1120,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '0 76px',
            textAlign: 'center',
          }}
        >
          <KineticHeadline
            words={[
              { text: 'Kenalin,' },
              { text: 'HamPNS', accent: true },
            ]}
            startFrame={16}
            stagger={7}
            fontSize={98}
            lineHeight={1.06}
          />

          <div
            style={{
              marginTop: 28,
              maxWidth: 820,
              fontFamily: THEME.fontFamily,
              fontSize: 36,
              fontWeight: 600,
              lineHeight: 1.32,
              letterSpacing: '-0.02em',
              color: THEME.inkSecondary,
              opacity: interpolate(frame, [38, 54], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: EXPO_OUT,
              }),
              transform: `translateY(${interpolate(frame, [38, 54], [14, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: EXPO_OUT,
              })}px)`,
            }}
          >
            Aplikasi Belajar &amp; Simulasi CAT SKD CPNS{' '}
            <span style={{ color: THEME.accent, fontWeight: 700 }}>100% Offline</span>
          </div>

          <div
            style={{
              marginTop: 52,
              fontFamily: THEME.fontFamily,
              fontSize: 25,
              fontWeight: 600,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: THEME.inkMuted,
              opacity: interpolate(frame, [62, 80], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: EXPO_OUT,
              }),
            }}
          >
            Dikembangkan oleh{' '}
            <span style={{ color: THEME.inkPrimary, fontWeight: 700 }}>Herta Devlabs</span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
