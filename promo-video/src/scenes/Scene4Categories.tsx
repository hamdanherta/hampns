import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  COLORS,
  FONT_MONO,
  FONT_SANS,
  SPRING_SNAPPY,
  SPRING_TACTILE,
  beatPulse,
  easeRange,
} from '../theme';

const STREAM_COL_1 = [
  { tag: 'TWK', title: 'Nasionalisme', accent: COLORS.cobalt, type: 'text' },
  { tag: 'TIU NUMERIK', title: 'Deret Matriks 3×3', accent: '#1D4ED8', type: 'matrix' },
  { tag: 'TKP', title: 'Pelayanan Publik', accent: COLORS.ok, type: 'tkp' },
  { tag: 'TWK', title: 'Pilar Negara', accent: COLORS.cobalt, type: 'text' },
  { tag: 'TIU VERBAL', title: 'Silogisme & Analitis', accent: '#0284C7', type: 'text' },
];

const STREAM_COL_2 = [
  { tag: 'TIU FIGURAL', title: 'Matriks Gambar SVG', accent: '#0369A1', type: 'figural' },
  { tag: 'TKP', title: 'Profesionalisme', accent: COLORS.ok, type: 'tkp' },
  { tag: 'TIU NUMERIK', title: 'Berhitung Cepat', accent: COLORS.cobalt, type: 'text' },
  { tag: 'TWK', title: 'Bela Negara', accent: '#1D4ED8', type: 'text' },
  { tag: 'TIU FIGURAL', title: 'Serial & Analogi', accent: '#0369A1', type: 'figural' },
];

const MiniMatrix: React.FC = () => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: 10,
      marginTop: 18,
      fontFamily: FONT_MONO,
    }}
  >
    {['4', '9', '16', '25', '36', '49', '64', '81', '?'].map((v, i) => (
      <div
        key={i}
        style={{
          height: 54,
          borderRadius: 14,
          backgroundColor: v === '?' ? COLORS.cobalt : COLORS.canvasSoft,
          color: v === '?' ? '#FFFFFF' : COLORS.inkPrimary,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 24,
          fontWeight: 800,
        }}
      >
        {v}
      </div>
    ))}
  </div>
);

const MiniFigural: React.FC = () => (
  <div style={{ display: 'flex', gap: 14, marginTop: 18, alignItems: 'center' }}>
    {[0, 90, 180].map((rot) => (
      <div
        key={rot}
        style={{
          width: 68,
          height: 68,
          borderRadius: 18,
          backgroundColor: COLORS.canvasSoft,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="40" height="40" viewBox="0 0 40 40" style={{ transform: `rotate(${rot}deg)` }}>
          <polygon points="20,4 36,34 4,34" fill={COLORS.cobalt} />
          <circle cx="20" cy="25" r="5" fill="#FFFFFF" />
        </svg>
      </div>
    ))}
    <div
      style={{
        width: 68,
        height: 68,
        borderRadius: 18,
        backgroundColor: COLORS.cobalt,
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 30,
        fontWeight: 900,
      }}
    >
      ?
    </div>
  </div>
);

const MiniTkpBar: React.FC = () => (
  <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
    {[5, 4, 3, 2, 1].map((w) => (
      <div
        key={w}
        style={{
          flex: 1,
          height: 44,
          borderRadius: 12,
          backgroundColor: w === 5 ? COLORS.ok : COLORS.okSoft,
          color: w === 5 ? '#FFFFFF' : COLORS.ok,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 22,
          fontWeight: 800,
        }}
      >
        +{w}
      </div>
    ))}
  </div>
);

export const Scene4Categories: React.FC = () => {
  const frame = useCurrentFrame(); // 0 .. 169 (3 bars: 7.5 -> 10.5)
  const { fps } = useVideoConfig();
  const pulse = beatPulse(frame);

  // Z-Depth Hero Card Breakout at Bar 9.0 (local frame 84)
  const BREAKOUT_FRAME = 84;
  const breakout = spring({
    frame: Math.max(0, frame - BREAKOUT_FRAME),
    fps,
    config: SPRING_SNAPPY,
  });

  // Angled parallax scroll across entire full-bleed canvas
  const scrollUp = interpolate(frame, [0, 169], [160, -520]);
  const scrollDown = interpolate(frame, [0, 169], [-460, 180]);

  const bgBlur = interpolate(breakout, [0, 1], [0, 10]);
  const bgScale = interpolate(breakout, [0, 1], [1.05, 0.96]);

  const titleIn = spring({ frame, fps, config: SPRING_TACTILE });

  // Animated counter 0 -> 21
  const catCount = Math.round(easeRange(frame, BREAKOUT_FRAME, BREAKOUT_FRAME + 22, 1, 21));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.canvasSoft,
        fontFamily: FONT_SANS,
        overflow: 'hidden',
      }}
    >
      {/* Full-Canvas 3D Angled Scroll & Card Streams (Edge-to-Edge, NO boxed window!) */}
      <div
        style={{
          position: 'absolute',
          inset: -140,
          display: 'flex',
          gap: 36,
          justifyContent: 'center',
          transform: `perspective(1200px) rotateX(12deg) rotateZ(-8deg) scale(${bgScale})`,
          filter: `blur(${bgBlur}px)`,
          opacity: interpolate(breakout, [0, 1], [1, 0.48]),
        }}
      >
        {/* Column 1 — Scrolling Up */}
        <div
          style={{
            width: 510,
            display: 'flex',
            flexDirection: 'column',
            gap: 30,
            transform: `translateY(${scrollUp}px)`,
          }}
        >
          {STREAM_COL_1.map((item, i) => (
            <div
              key={i}
              style={{
                backgroundColor: COLORS.surface,
                borderRadius: 34,
                padding: '34px 36px',
                boxShadow: '0 18px 44px rgba(15, 29, 58, 0.08)',
                border: `2px solid ${COLORS.borderSubtle}`,
              }}
            >
              <div
                style={{
                  display: 'inline-block',
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  color: item.accent,
                  backgroundColor: `${item.accent}18`,
                  padding: '8px 18px',
                  borderRadius: 999,
                  marginBottom: 14,
                }}
              >
                {item.tag}
              </div>
              <div style={{ fontSize: 38, fontWeight: 800, color: COLORS.inkPrimary }}>
                {item.title}
              </div>
              {item.type === 'matrix' && <MiniMatrix />}
              {item.type === 'tkp' && <MiniTkpBar />}
              {item.type === 'text' && (
                <div style={{ marginTop: 14, fontSize: 24, color: COLORS.inkSecondary, fontWeight: 500 }}>
                  Smart Randomizer + Pembahasan Lengkap
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Column 2 — Scrolling Down */}
        <div
          style={{
            width: 510,
            display: 'flex',
            flexDirection: 'column',
            gap: 30,
            transform: `translateY(${scrollDown}px)`,
          }}
        >
          {STREAM_COL_2.map((item, i) => (
            <div
              key={i}
              style={{
                backgroundColor: COLORS.surface,
                borderRadius: 34,
                padding: '34px 36px',
                boxShadow: '0 18px 44px rgba(15, 29, 58, 0.08)',
                border: `2px solid ${COLORS.borderSubtle}`,
              }}
            >
              <div
                style={{
                  display: 'inline-block',
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  color: item.accent,
                  backgroundColor: `${item.accent}18`,
                  padding: '8px 18px',
                  borderRadius: 999,
                  marginBottom: 14,
                }}
              >
                {item.tag}
              </div>
              <div style={{ fontSize: 38, fontWeight: 800, color: COLORS.inkPrimary }}>
                {item.title}
              </div>
              {item.type === 'figural' && <MiniFigural />}
              {item.type === 'tkp' && <MiniTkpBar />}
              {item.type === 'text' && (
                <div style={{ marginTop: 14, fontSize: 24, color: COLORS.inkSecondary, fontWeight: 500 }}>
                  Latihan Ulang Soal Pernah Salah
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Top Floating Frosted Liquid-Glass Header Pill */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 56,
          right: 56,
          display: 'flex',
          justifyContent: 'center',
          opacity: titleIn * (1 - breakout * 0.85),
          transform: `translateY(${(1 - titleIn) * -36}px)`,
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.86)',
            backdropFilter: 'blur(18px)',
            border: '2px solid rgba(255, 255, 255, 0.95)',
            borderRadius: 999,
            padding: '20px 44px',
            boxShadow: '0 18px 44px rgba(15, 29, 58, 0.12)',
            fontSize: 34,
            fontWeight: 800,
            color: COLORS.inkPrimary,
          }}
        >
          Mode Belajar <span style={{ color: COLORS.cobalt }}>Per Kategori</span>
        </div>
      </div>

      {/* Z-Depth Hero Card Breakout on Bar 9.0 */}
      {frame >= BREAKOUT_FRAME && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '0 64px',
          }}
        >
          <div
            style={{
              width: '100%',
              backgroundColor: 'rgba(255, 255, 255, 0.94)',
              backdropFilter: 'blur(24px)',
              border: '3px solid #FFFFFF',
              borderRadius: 44,
              padding: '56px 48px',
              boxShadow: '0 40px 100px rgba(11, 87, 208, 0.24)',
              transform: `scale(${0.72 + breakout * 0.28 + pulse * 0.018})`,
              opacity: breakout,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: '0.18em',
                color: COLORS.cobalt,
                textTransform: 'uppercase',
              }}
            >
              BANK SOAL &amp; GENERATOR OTOMATIS
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 28,
                marginTop: 36,
              }}
            >
              {/* Stat 1: 21 Kategori */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: COLORS.cobalt,
                  color: '#FFFFFF',
                  borderRadius: 32,
                  padding: '34px 20px',
                }}
              >
                <div
                  style={{
                    fontSize: 108,
                    fontWeight: 900,
                    lineHeight: 0.95,
                    letterSpacing: '-0.04em',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {catCount}
                </div>
                <div style={{ fontSize: 28, fontWeight: 600, marginTop: 12, opacity: 0.92 }}>
                  Kategori SKD
                </div>
              </div>

              {/* Stat 2: Unlimited Generator */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: COLORS.navyDark,
                  color: '#FFFFFF',
                  borderRadius: 32,
                  padding: '34px 20px',
                }}
              >
                <div
                  style={{
                    fontSize: 112,
                    fontWeight: 900,
                    lineHeight: 0.95,
                    color: '#60A5FA',
                  }}
                >
                  ∞
                </div>
                <div style={{ fontSize: 28, fontWeight: 600, marginTop: 12, opacity: 0.92 }}>
                  Soal Numerik &amp; Figural
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: 32,
                fontSize: 30,
                fontWeight: 400,
                color: COLORS.inkSecondary,
              }}
            >
              Soal baru <strong style={{ color: COLORS.inkPrimary, fontWeight: 800 }}>tak pernah habis</strong> setiap kali latihan
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
