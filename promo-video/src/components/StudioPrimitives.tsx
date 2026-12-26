import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { EXPO_OUT, THEME } from '../theme';

/* ============================================================================
   1. Luminous Studio Canvas + Soft Diffused Ambient Glow (ZERO circular waves)
   ============================================================================ */
export const LuminousCanvas: React.FC<{
  mistPosition?: 'corners' | 'bottom' | 'center-right' | 'center-left';
  mistIntensity?: number;
}> = ({ mistPosition = 'corners', mistIntensity = 1 }) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame * 0.025) * 14;
  const driftY = Math.cos(frame * 0.021) * 12;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${THEME.bgCanvas} 0%, ${THEME.bgSurface} 100%)`,
        overflow: 'hidden',
      }}
    >
      {mistPosition === 'corners' && (
        <>
          <div
            style={{
              position: 'absolute',
              top: -180 + driftY,
              right: -160 + driftX,
              width: 720,
              height: 720,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(59, 130, 246, ${0.22 * mistIntensity}) 0%, rgba(59, 130, 246, 0) 70%)`,
              filter: 'blur(110px)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: -220 - driftY,
              left: -180 - driftX,
              width: 780,
              height: 780,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(11, 87, 208, ${0.18 * mistIntensity}) 0%, rgba(11, 87, 208, 0) 70%)`,
              filter: 'blur(120px)',
            }}
          />
        </>
      )}

      {mistPosition === 'bottom' && (
        <div
          style={{
            position: 'absolute',
            bottom: -260 + driftY,
            left: '50%',
            transform: `translateX(calc(-50% + ${driftX}px))`,
            width: 1120,
            height: 720,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(11, 87, 208, ${0.26 * mistIntensity}) 0%, rgba(59, 130, 246, ${0.12 * mistIntensity}) 45%, rgba(59, 130, 246, 0) 72%)`,
            filter: 'blur(115px)',
          }}
        />
      )}

      {mistPosition === 'center-right' && (
        <div
          style={{
            position: 'absolute',
            top: 420 + driftY,
            right: -140 + driftX,
            width: 820,
            height: 820,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(59, 130, 246, ${0.24 * mistIntensity}) 0%, rgba(11, 87, 208, 0) 70%)`,
            filter: 'blur(120px)',
          }}
        />
      )}

      {mistPosition === 'center-left' && (
        <div
          style={{
            position: 'absolute',
            top: 460 - driftY,
            left: -160 + driftX,
            width: 820,
            height: 820,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(11, 87, 208, ${0.22 * mistIntensity}) 0%, rgba(59, 130, 246, 0) 70%)`,
            filter: 'blur(120px)',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/* ============================================================================
   2. Glossy Soft-Clay 3D Primitives with DoF Blur & Sinusoidal Idle Motion
   ============================================================================ */
interface ClayProps {
  x: number;
  y: number;
  size: number;
  dofBlur?: number;
  phase?: number;
  rotateBase?: number;
  opacity?: number;
}

export const ClayTorus: React.FC<ClayProps> = ({
  x,
  y,
  size,
  dofBlur = 2.5,
  phase = 0,
  rotateBase = -14,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const bobY = Math.sin(frame * 0.055 + phase) * 10;
  const rot = rotateBase + Math.cos(frame * 0.04 + phase) * 6;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        opacity,
        transform: `translate(-50%, -50%) translateY(${bobY}px) rotate(${rot}deg)`,
        filter: dofBlur > 0 ? `blur(${dofBlur}px)` : 'none',
        pointerEvents: 'none',
      }}
    >
      <svg viewBox="0 0 120 120" width={size} height={size}>
        <defs>
          <radialGradient id={`torusGrad-${phase}`} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="38%" stopColor="#2563EB" />
            <stop offset="85%" stopColor="#0B57D0" />
            <stop offset="100%" stopColor="#083B8E" />
          </radialGradient>
        </defs>
        <circle
          cx="60"
          cy="60"
          r="38"
          fill="none"
          stroke={`url(#torusGrad-${phase})`}
          strokeWidth="22"
        />
        {/* Top-left studio specular highlight */}
        <path
          d="M 32 42 A 34 34 0 0 1 68 26"
          fill="none"
          stroke="rgba(255,255,255,0.68)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

export const ClayCube: React.FC<ClayProps> = ({
  x,
  y,
  size,
  dofBlur = 3,
  phase = 1.4,
  rotateBase = 18,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const bobY = Math.sin(frame * 0.05 + phase) * 11;
  const rot = rotateBase + Math.sin(frame * 0.038 + phase) * 5.5;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        opacity,
        borderRadius: size * 0.28,
        background: 'linear-gradient(135deg, #DBEAFE 0%, #93C5FD 48%, #3B82F6 100%)',
        boxShadow:
          'inset 4px 5px 12px rgba(255,255,255,0.85), inset -6px -8px 16px rgba(11,87,208,0.28), 0 22px 42px -10px rgba(11,87,208,0.24)',
        transform: `translate(-50%, -50%) translateY(${bobY}px) rotate(${rot}deg)`,
        filter: dofBlur > 0 ? `blur(${dofBlur}px)` : 'none',
        pointerEvents: 'none',
      }}
    />
  );
};

export const ClayStar: React.FC<ClayProps> = ({
  x,
  y,
  size,
  dofBlur = 1.8,
  phase = 2.6,
  rotateBase = 8,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const bobY = Math.sin(frame * 0.06 + phase) * 9;
  const rot = rotateBase + Math.cos(frame * 0.045 + phase) * 7;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        opacity,
        transform: `translate(-50%, -50%) translateY(${bobY}px) rotate(${rot}deg)`,
        filter: dofBlur > 0 ? `blur(${dofBlur}px)` : 'none',
        pointerEvents: 'none',
      }}
    >
      <svg viewBox="0 0 120 120" width={size} height={size}>
        <defs>
          <linearGradient id={`starGrad-${phase}`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="45%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#0B57D0" />
          </linearGradient>
        </defs>
        <path
          d="M60 8 C66 40 80 54 112 60 C80 66 66 80 60 112 C54 80 40 66 8 60 C40 54 54 40 60 8 Z"
          fill={`url(#starGrad-${phase})`}
        />
        <path
          d="M54 26 C52 41 44 49 30 53"
          fill="none"
          stroke="rgba(255,255,255,0.62)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

export const ClayDiamond: React.FC<ClayProps> = ({
  x,
  y,
  size,
  dofBlur = 3.5,
  phase = 3.8,
  rotateBase = 45,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const bobY = Math.sin(frame * 0.052 + phase) * 10;
  const rot = rotateBase + Math.sin(frame * 0.042 + phase) * 5;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        opacity,
        borderRadius: size * 0.22,
        background: 'linear-gradient(145deg, #60A5FA 0%, #0B57D0 72%, #083B8E 100%)',
        boxShadow:
          'inset 3px 4px 10px rgba(255,255,255,0.55), 0 20px 38px -10px rgba(11,87,208,0.28)',
        transform: `translate(-50%, -50%) translateY(${bobY}px) rotate(${rot}deg)`,
        filter: dofBlur > 0 ? `blur(${dofBlur}px)` : 'none',
        pointerEvents: 'none',
      }}
    />
  );
};

/* ============================================================================
   3. Kinetic Text — Optical Focus-Pull + Two-Tone Emphasis (NO Pill Wraps!)
   ============================================================================ */
export interface KineticWord {
  text: string;
  accent?: boolean;
  breakAfter?: boolean;
}

export const KineticHeadline: React.FC<{
  words: KineticWord[];
  startFrame?: number;
  stagger?: number;
  fontSize?: number;
  align?: 'center' | 'left';
  lineHeight?: number;
  maxWidth?: number;
}> = ({
  words,
  startFrame = 0,
  stagger = 4,
  fontSize = 84,
  align = 'center',
  lineHeight = 1.08,
  maxWidth = 920,
}) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        maxWidth,
        textAlign: align,
        fontFamily: THEME.fontFamily,
        fontSize,
        fontWeight: 700,
        letterSpacing: '-0.038em',
        lineHeight,
        color: THEME.inkPrimary,
      }}
    >
      {words.map((w, idx) => {
        const t = interpolate(frame, [startFrame + idx * stagger, startFrame + idx * stagger + 9], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: EXPO_OUT,
        });
        const blur = (1 - t) * 9;
        const y = (1 - t) * 18;

        const spanStyle: React.CSSProperties = {
          display: 'inline-block',
          marginRight: '0.24em',
          opacity: t,
          transform: `translateY(${y.toFixed(1)}px)`,
          filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none',
          ...(w.accent
            ? {
                backgroundImage: THEME.accentGradient,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                color: THEME.accent,
              }
            : {}),
        };

        return (
          <React.Fragment key={idx}>
            <span style={spanStyle}>{w.text}</span>
            {w.breakAfter && <br />}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ============================================================================
   4. Rolling Odometer Number (tabular-nums + vertical motion blur)
   ============================================================================ */
export const OdometerNumber: React.FC<{
  target: number;
  startFrame: number;
  durationFrames?: number;
  suffix?: string;
  fontSize?: number;
  accent?: boolean;
}> = ({ target, startFrame, durationFrames = 26, suffix = '', fontSize = 112, accent = false }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  const val = Math.round(target * progress);
  const velocity = progress > 0.02 && progress < 0.88 ? Math.sin(progress * Math.PI) : 0;
  const blurY = velocity * 3.5;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        overflow: 'hidden',
        fontFamily: THEME.fontFamily,
        fontSize,
        fontWeight: 700,
        letterSpacing: '-0.04em',
        lineHeight: 1,
        fontVariantNumeric: 'tabular-nums',
        filter: blurY > 0.2 ? `blur(${blurY.toFixed(1)}px)` : 'none',
        ...(accent
          ? {
              backgroundImage: THEME.accentGradient,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }
          : { color: THEME.inkPrimary }),
      }}
    >
      <span>{val}</span>
      {suffix && (
        <span style={{ fontSize: fontSize * 0.62, marginLeft: 4, fontWeight: 600 }}>{suffix}</span>
      )}
    </div>
  );
};

/* ============================================================================
   5. Minimalist Pointer Cursor (Locked to exact hitbox coordinates)
   ============================================================================ */
export const StudioCursor: React.FC<{
  x: number;
  y: number;
  clicking?: boolean;
  opacity?: number;
}> = ({ x, y, clicking = false, opacity = 1 }) => {
  const scale = clicking ? 0.86 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity,
        transform: `translate(-4px, -3px) scale(${scale})`,
        transformOrigin: '4px 3px',
        filter: 'drop-shadow(0 8px 14px rgba(15, 29, 58, 0.26))',
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      <svg width="42" height="48" viewBox="0 0 36 42" fill="none">
        <path
          d="M4 3L31 21.5L18.2 23.6L23.8 35.8L18.4 38.4L12.8 26.2L4 34V3Z"
          fill="#0F1D3A"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/* ============================================================================
   6. Tactile Studio Finger Tap Indicator (Sweeps cleanly from bottom edge)
   ============================================================================ */
export const StudioTapPointer: React.FC<{
  x: number;
  y: number;
  pressing?: boolean;
  opacity?: number;
}> = ({ x, y, pressing = false, opacity = 1 }) => {
  const scale = pressing ? 0.91 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity,
        transform: `translate(-24px, -16px) scale(${scale})`,
        transformOrigin: '24px 16px',
        filter: 'drop-shadow(0 18px 28px rgba(15, 29, 58, 0.24))',
        pointerEvents: 'none',
        zIndex: 70,
      }}
    >
      {/* Tactile studio touch contact glow (only during press impact) */}
      {pressing && (
        <div
          style={{
            position: 'absolute',
            left: 6,
            top: -2,
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'rgba(11, 87, 208, 0.26)',
            border: '2px solid rgba(255, 255, 255, 0.9)',
          }}
        />
      )}
      <svg width="96" height="118" viewBox="0 0 96 118" fill="none">
        <defs>
          <linearGradient id="handSkin" x1="20%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#FFE4CF" />
            <stop offset="55%" stopColor="#F4C5A3" />
            <stop offset="100%" stopColor="#DFA57E" />
          </linearGradient>
        </defs>
        {/* Clean modern studio hand silhouette with index finger extended */}
        <path
          d="M24 14C24 8.5 28.5 4 34 4C39.5 4 44 8.5 44 14V44C46.5 42.5 50 42 53 43.2C56.5 44.5 59 47.5 59.5 51C62 49.8 65.5 50 68.5 51.8C71.5 53.5 73.5 56.5 74 60C77 59.5 80 60.5 82.5 63C85.5 66 87 70 86.5 75L84 92C82.5 103 73.5 112 62 113H39C28 113 19.5 105.5 17 95L9.5 67C8 61.5 11 56 16.5 54.5C20 53.5 22.5 54.5 24 56V14Z"
          fill="url(#handSkin)"
          stroke="rgba(15,29,58,0.12)"
          strokeWidth="2"
        />
        {/* Fingernail highlight */}
        <rect x="29" y="8" width="10" height="11" rx="5" fill="rgba(255,255,255,0.68)" />
      </svg>
    </div>
  );
};
