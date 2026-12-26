import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { SleekPhone } from '../components/DeviceMockups';
import {
  ClayCube,
  ClayStar,
  LuminousCanvas,
  OdometerNumber,
} from '../components/StudioPrimitives';
import { EXPO_OUT, sceneFocusStyle, springPop, THEME, TIMELINE } from '../theme';

const BARS = [
  { label: 'TO1', score: 328, pct: 64 },
  { label: 'TO2', score: 356, pct: 72 },
  { label: 'TO3', score: 374, pct: 78 },
  { label: 'TO4', score: 392, pct: 84 },
  { label: 'TO5', score: 418, pct: 96, latest: true },
];

const HISTORY_ROWS = [
  { mode: 'Tryout CAT Penuh', score: 418, date: 'Hari ini' },
  { mode: 'Mini Tryout 30 mnt', score: 392, date: 'Kemarin' },
  { mode: 'Drill TIU Matriks', score: 374, date: '2 hari lalu' },
  { mode: 'Tryout CAT Penuh', score: 356, date: '4 hari lalu' },
  { mode: 'Latihan TWK & TKP', score: 328, date: '1 minggu lalu' },
];

export const Scene5Scale: React.FC = () => {
  const frame = useCurrentFrame();
  const focus = sceneFocusStyle(frame, TIMELINE.s5.dur, false, false);

  const phonePop = springPop(frame, 4);

  // Smooth list scroll inside phone with directional vertical motion blur
  const scrollY = interpolate(frame, [38, 128], [0, -185], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });
  const scrollVel = frame >= 38 && frame <= 110 ? Math.sin(((frame - 38) / 72) * Math.PI) : 0;
  const scrollBlur = scrollVel * 2.2;

  const leftMetricPop = springPop(frame, 14);
  const rightMetricPop = springPop(frame, 28);

  // Mini progress ring draw
  const ringPct = interpolate(frame, [32, 85], [0, 0.92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  return (
    <AbsoluteFill style={{ ...focus }}>
      <LuminousCanvas mistPosition="corners" mistIntensity={1.0} />

      <ClayCube x={130} y={1680} size={112} dofBlur={3.4} phase={0.8} />
      <ClayStar x={950} y={240} size={120} dofBlur={2.8} phase={2.4} />

      {/* Archetype E — Center-Flanked 3-Zone Composition */}

      {/* Zone 1 (Upper-Left Flank): Giant Rolling Metric 110 */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 170,
          width: 440,
          opacity: leftMetricPop,
          transform: `translateY(${(1 - leftMetricPop) * 28}px)`,
          fontFamily: THEME.fontFamily,
          zIndex: 15,
        }}
      >
        <OdometerNumber target={110} startFrame={16} durationFrames={28} fontSize={124} accent />
        <div
          style={{
            marginTop: 8,
            fontSize: 30,
            fontWeight: 700,
            color: THEME.inkPrimary,
            letterSpacing: '-0.025em',
            lineHeight: 1.18,
          }}
        >
          Soal Acak Standar BKN
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 22,
            fontWeight: 500,
            color: THEME.inkSecondary,
          }}
        >
          Generator baru tiap sesi
        </div>
      </div>

      {/* Zone 2 (Center Hero): Tall Centered Smartphone Scrolling Tryout Trends */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 980,
          transform: `translate(-50%, -50%) scale(${0.92 + phonePop * 0.08})`,
          opacity: phonePop,
          zIndex: 10,
        }}
      >
        <SleekPhone width={470} height={940}>
          <div
            style={{
              padding: '24px 22px',
              backgroundColor: THEME.bgSurface,
              fontFamily: THEME.fontFamily,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: THEME.accent, letterSpacing: '0.06em' }}>
                STATISTIK &amp; RIWAYAT
              </div>
              <div style={{ fontSize: 24, fontWeight: 700, color: THEME.inkPrimary, marginTop: 2 }}>
                Tren Skor Tryout
              </div>
            </div>

            {/* Capsule Bar Chart Card (Authentic HamPNS Mobile UI) */}
            <div
              style={{
                padding: '22px 20px 18px',
                borderRadius: 24,
                backgroundColor: THEME.bgCanvas,
                boxShadow: THEME.shadowCard,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: THEME.inkSecondary }}>5 Sesi Terakhir</span>
                <span style={{ fontSize: 16, fontWeight: 800, color: THEME.ok, fontVariantNumeric: 'tabular-nums' }}>
                  +90 poin
                </span>
              </div>
              <div
                style={{
                  marginTop: 24,
                  height: 180,
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  gap: 14,
                  padding: '0 8px',
                }}
              >
                {BARS.map((bar, idx) => {
                  const grow = springPop(frame, 18 + idx * 5);
                  const h = bar.pct * 1.45 * grow;
                  return (
                    <div
                      key={bar.label}
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: bar.latest ? THEME.accent : THEME.inkMuted,
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {bar.score}
                      </span>
                      <div
                        style={{
                          width: 34,
                          height: Math.max(18, h),
                          borderRadius: 99,
                          background: bar.latest ? THEME.accentGradient : THEME.bgElevated,
                          boxShadow: bar.latest ? '0 8px 18px rgba(11,87,208,0.28)' : 'none',
                        }}
                      />
                      <span style={{ fontSize: 13, fontWeight: 600, color: THEME.inkSecondary }}>{bar.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Scrolling History Feed with Vertical Motion Blur */}
            <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  transform: `translateY(${scrollY}px)`,
                  filter: scrollBlur > 0.2 ? `blur(${scrollBlur.toFixed(1)}px)` : 'none',
                }}
              >
                {HISTORY_ROWS.map((row, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '16px 18px',
                      borderRadius: 18,
                      backgroundColor: THEME.bgCanvas,
                      boxShadow: THEME.shadowCard,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: THEME.inkPrimary }}>{row.mode}</div>
                      <div style={{ fontSize: 13, color: THEME.inkMuted, marginTop: 2 }}>{row.date}</div>
                    </div>
                    <div
                      style={{
                        fontSize: 22,
                        fontWeight: 800,
                        color: THEME.accent,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {row.score}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SleekPhone>
      </div>

      {/* Zone 3 (Lower-Right Flank): Rolling 100% Offline + Progress Ring */}
      <div
        style={{
          position: 'absolute',
          right: 54,
          bottom: 135,
          width: 440,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          textAlign: 'right',
          opacity: rightMetricPop,
          transform: `translateY(${(1 - rightMetricPop) * 28}px)`,
          fontFamily: THEME.fontFamily,
          zIndex: 15,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {/* Clean Mini Progress Ring */}
          <svg width="72" height="72" viewBox="0 0 72 72">
            <circle cx="36" cy="36" r="28" fill="none" stroke={THEME.bgElevated} strokeWidth="7" />
            <circle
              cx="36"
              cy="36"
              r="28"
              fill="none"
              stroke={THEME.accent}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={176}
              strokeDashoffset={176 * (1 - ringPct)}
              transform="rotate(-90 36 36)"
            />
          </svg>
          <OdometerNumber target={100} suffix="%" startFrame={30} durationFrames={26} fontSize={106} />
        </div>
        <div
          style={{
            marginTop: 8,
            fontSize: 30,
            fontWeight: 700,
            color: THEME.inkPrimary,
            letterSpacing: '-0.025em',
          }}
        >
          Offline Tanpa Kuota
        </div>
        <div
          style={{
            marginTop: 4,
            fontSize: 22,
            fontWeight: 500,
            color: THEME.inkSecondary,
          }}
        >
          Semua data aman di perangkat
        </div>
      </div>
    </AbsoluteFill>
  );
};
