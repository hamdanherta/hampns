import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  COLORS,
  EASE_EXPO_OUT,
  EASE_QUART_IN_OUT,
  FONT_MONO,
  FONT_SANS,
  SPRING_SNAPPY,
  SPRING_TACTILE,
  easeRange,
} from '../theme';

const SUBTEST_BARS = [
  { label: 'TWK', score: 115, max: 150, pg: 65, color: COLORS.cobalt },
  { label: 'TIU', score: 140, max: 175, pg: 80, color: '#237BFF' },
  { label: 'TKP', score: 190, max: 225, pg: 166, color: COLORS.ok },
];

export const Scene6Analytics: React.FC = () => {
  const frame = useCurrentFrame(); // 0 .. 169 (3 bars: 12.5 -> 15.5)
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame, fps, config: SPRING_TACTILE });
  const scoreCardIn = spring({ frame: Math.max(0, frame - 6), fps, config: SPRING_TACTILE });

  // Rolling KPI counter 0 -> 445 (frames 8 -> 74)
  const scoreVal = Math.round(easeRange(frame, 8, 74, 0, 445, EASE_EXPO_OUT));

  // Lulus Passing Grade badge pops on Bar 14.0 (local frame 84)
  const lulusSpring = spring({
    frame: Math.max(0, frame - 84),
    fps,
    config: SPRING_SNAPPY,
  });

  // SVG Trend Line Draw (frames 36 -> 115)
  const pathLength = 960;
  const lineDraw = easeRange(frame, 36, 115, pathLength, 0, EASE_EXPO_OUT);

  // Bottom feature pills
  const pillsIn = spring({ frame: Math.max(0, frame - 96), fps, config: SPRING_TACTILE });

  // Layered Translucent Card Sweep exit into Scene 7 Royal Cobalt (frames 146 -> 169)
  const sweep = easeRange(frame, 146, 169, 0, 1, EASE_QUART_IN_OUT);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.canvasLight,
        fontFamily: FONT_SANS,
        overflow: 'hidden',
        padding: '104px 56px 76px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <div
        style={{
          opacity: headerIn,
          transform: `translateY(${(1 - headerIn) * -28}px)`,
        }}
      >
        <div
          style={{
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.16em',
            color: COLORS.cobalt,
            textTransform: 'uppercase',
          }}
        >
          ANALITIK &amp; EVALUASI SKOR
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: 64,
            fontWeight: 300,
            letterSpacing: '-0.03em',
            lineHeight: 1.05,
            color: COLORS.inkPrimary,
          }}
        >
          Pantau <strong style={{ fontWeight: 900, color: COLORS.cobalt }}>Progresmu</strong>
        </div>
      </div>

      {/* Hero KPI Score Card */}
      <div
        style={{
          marginTop: 36,
          backgroundColor: COLORS.surface,
          borderRadius: 40,
          padding: '40px 44px',
          boxShadow: '0 20px 56px rgba(15, 29, 58, 0.07)',
          border: `2px solid ${COLORS.borderSubtle}`,
          opacity: scoreCardIn,
          transform: `translateY(${(1 - scoreCardIn) * 40}px)`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 24, fontWeight: 600, color: COLORS.inkSecondary }}>
              TOTAL SKOR TRYOUT
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 6 }}>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 118,
                  fontWeight: 800,
                  letterSpacing: '-0.04em',
                  lineHeight: 0.95,
                  color: COLORS.inkPrimary,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {scoreVal}
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 38,
                  fontWeight: 600,
                  color: COLORS.inkMuted,
                }}
              >
                / 550
              </span>
            </div>
          </div>

          {/* Lulus Badge Pops on Bar 14.0 */}
          <div
            style={{
              backgroundColor: COLORS.okSoft,
              color: COLORS.ok,
              border: `2.5px solid ${COLORS.ok}44`,
              borderRadius: 999,
              padding: '16px 28px',
              fontSize: 26,
              fontWeight: 800,
              transform: `scale(${lulusSpring})`,
              opacity: lulusSpring,
              whiteSpace: 'nowrap',
            }}
          >
            ✓ LULUS PG
          </div>
        </div>

        {/* 3 Animated Subtest Gauges with Passing Grade Markers */}
        <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: 22 }}>
          {SUBTEST_BARS.map((bar, idx) => {
            const fillPct = easeRange(
              frame,
              18 + idx * 10,
              76 + idx * 8,
              0,
              (bar.score / bar.max) * 100,
              EASE_EXPO_OUT,
            );
            const pgPct = (bar.pg / bar.max) * 100;
            const curNum = Math.round(
              easeRange(frame, 18 + idx * 10, 76 + idx * 8, 0, bar.score, EASE_EXPO_OUT),
            );
            return (
              <div key={bar.label}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 10,
                    fontSize: 26,
                  }}
                >
                  <span style={{ fontWeight: 800, color: COLORS.inkPrimary }}>
                    {bar.label}{' '}
                    <span style={{ fontWeight: 500, color: COLORS.inkMuted, fontSize: 22 }}>
                      (PG {bar.pg})
                    </span>
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontWeight: 800,
                      color: bar.color,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {curNum} / {bar.max}
                  </span>
                </div>

                <div
                  style={{
                    position: 'relative',
                    height: 22,
                    borderRadius: 999,
                    backgroundColor: COLORS.elevated,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${fillPct}%`,
                      height: '100%',
                      borderRadius: 999,
                      backgroundColor: bar.color,
                    }}
                  />
                  {/* Passing grade marker */}
                  <div
                    style={{
                      position: 'absolute',
                      left: `${pgPct}%`,
                      top: 0,
                      bottom: 0,
                      width: 4,
                      backgroundColor: COLORS.navyDark,
                      opacity: 0.45,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SVG Stroke-Draw Score Trend Chart Card */}
      <div
        style={{
          marginTop: 28,
          backgroundColor: COLORS.surface,
          borderRadius: 40,
          padding: '34px 40px',
          boxShadow: '0 16px 44px rgba(15, 29, 58, 0.06)',
          border: `2px solid ${COLORS.borderSubtle}`,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.inkPrimary }}>
            Tren Skor Tryout
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: COLORS.ok,
              backgroundColor: COLORS.okSoft,
              padding: '8px 18px',
              borderRadius: 999,
            }}
          >
            +135 Poin Meningkat
          </div>
        </div>

        <svg width="100%" height="260" viewBox="0 0 880 260" style={{ overflow: 'visible', marginTop: 16 }}>
          <defs>
            <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={COLORS.cobalt} stopOpacity="0.24" />
              <stop offset="100%" stopColor={COLORS.cobalt} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal grid lines */}
          {[40, 110, 180, 240].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="880"
              y2={y}
              stroke={COLORS.borderSubtle}
              strokeWidth="2"
              strokeDasharray="8 8"
            />
          ))}

          {/* Area fill */}
          <path
            d="M 20 215 C 160 205, 210 155, 320 135 C 440 112, 520 96, 620 74 C 720 52, 790 38, 860 28 L 860 240 L 20 240 Z"
            fill="url(#trendFill)"
            opacity={easeRange(frame, 56, 115, 0, 1)}
          />

          {/* Main animated stroke line */}
          <path
            d="M 20 215 C 160 205, 210 155, 320 135 C 440 112, 520 96, 620 74 C 720 52, 790 38, 860 28"
            fill="none"
            stroke={COLORS.cobalt}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={pathLength}
            strokeDashoffset={lineDraw}
          />

          {/* Data dots */}
          {[
            { x: 20, y: 215, d: 38 },
            { x: 320, y: 135, d: 62 },
            { x: 620, y: 74, d: 86 },
            { x: 860, y: 28, d: 106 },
          ].map((pt, i) => {
            const pScale = spring({
              frame: Math.max(0, frame - pt.d),
              fps,
              config: SPRING_SNAPPY,
            });
            return (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r={14 * pScale}
                fill="#FFFFFF"
                stroke={COLORS.cobalt}
                strokeWidth="7"
              />
            );
          })}
        </svg>

        {/* Extra polish badges */}
        <div
          style={{
            display: 'flex',
            gap: 14,
            opacity: pillsIn,
            transform: `translateY(${(1 - pillsIn) * 20}px)`,
          }}
        >
          {['Mode Malam', 'Soal Kustom', 'Backup & Restore'].map((tag) => (
            <div
              key={tag}
              style={{
                flex: 1,
                textAlign: 'center',
                backgroundColor: COLORS.canvasSoft,
                color: COLORS.cobalt,
                fontSize: 22,
                fontWeight: 700,
                padding: '14px 12px',
                borderRadius: 999,
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>

      {/* Layered Translucent Card Sweep Transition into Scene 7 Royal Cobalt */}
      {sweep > 0 && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: -200,
              backgroundColor: 'rgba(35, 123, 255, 0.35)',
              borderRadius: 80,
              transform: `translateX(${interpolate(sweep, [0, 1], [1400, -100])}px) rotate(-8deg)`,
              zIndex: 25,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: -200,
              backgroundColor: COLORS.cobalt,
              borderRadius: 80,
              transform: `translateX(${interpolate(sweep, [0.14, 1], [1500, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })}px) rotate(-6deg)`,
              zIndex: 26,
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
