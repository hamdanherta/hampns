import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  COLORS,
  EASE_QUART_IN_OUT,
  FONT_MONO,
  FONT_SANS,
  SPRING_SNAPPY,
  SPRING_TACTILE,
  beatPulse,
  easeRange,
} from '../theme';

export const Scene7Platforms: React.FC = () => {
  const frame = useCurrentFrame(); // 0 .. 169 (3 bars: 15.5 -> 18.5)
  const { fps } = useVideoConfig();
  const pulse = beatPulse(frame);

  const headerIn = spring({ frame, fps, config: SPRING_TACTILE });
  // Windows Desktop mockup pops in at frame 14 (Bar 15.75)
  const desktopIn = spring({ frame: Math.max(0, frame - 14), fps, config: SPRING_TACTILE });
  // Android Smartphone mockup pops in at frame 42 (Bar 16.25)
  const mobileIn = spring({ frame: Math.max(0, frame - 42), fps, config: SPRING_SNAPPY });

  // CTA Pill-to-Icon Collapse -> Full-Frame Radial Expansion (Bar 18.0 -> 18.5 = frames 141 -> 169)
  const collapse = easeRange(frame, 138, 152, 0, 1, EASE_QUART_IN_OUT);
  const expand = easeRange(frame, 152, 169, 0, 1, EASE_QUART_IN_OUT);
  const pillWidth = interpolate(collapse, [0, 1], [540, 108]);
  const expandScale = interpolate(expand, [0, 1], [1, 26]);

  const floatA = Math.sin(frame * 0.08) * 10;
  const floatB = Math.cos(frame * 0.08) * 12;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.cobalt,
        fontFamily: FONT_SANS,
        overflow: 'hidden',
        padding: '100px 56px 76px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Subtle diagonal gradient depth */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(160deg, ${COLORS.cobaltBright}55 0%, ${COLORS.cobalt} 45%, ${COLORS.cobaltDeep} 100%)`,
        }}
      />

      {/* Header */}
      <div
        style={{
          position: 'relative',
          textAlign: 'center',
          opacity: headerIn,
          transform: `translateY(${(1 - headerIn) * -32}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.18em',
            color: '#FFFFFF',
            backgroundColor: 'rgba(255,255,255,0.16)',
            border: '1.5px solid rgba(255,255,255,0.32)',
            padding: '12px 30px',
            borderRadius: 999,
            textTransform: 'uppercase',
          }}
        >
          TERSEDIA DI 2 VERSI PLATFORM
        </div>

        <div
          style={{
            marginTop: 26,
            fontSize: 78,
            fontWeight: 300,
            letterSpacing: '-0.03em',
            lineHeight: 1.04,
            color: '#FFFFFF',
          }}
        >
          Satu Aplikasi,{' '}
          <strong style={{ fontWeight: 900, display: 'block' }}>2 Platform</strong>
        </div>
      </div>

      {/* ====================================================================
          2.5D DUAL-PLATFORM SHOWCASE (Windows Desktop + Android Smartphone)
          Explicitly permitted by AI-Skill-MG ONLY for 2-platform showcases!
         ==================================================================== */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 20,
        }}
      >
        {/* 1. Windows Desktop / Laptop Mockup (Upper Left-Center, 2.5D Depth) */}
        <div
          style={{
            width: 860,
            transform: `translateY(${(1 - desktopIn) * 80 + floatA - 70}px) translateX(-28px) perspective(1100px) rotateY(7deg) rotateX(4deg) scale(${desktopIn})`,
            opacity: desktopIn,
            zIndex: 4,
          }}
        >
          {/* Laptop Screen Frame */}
          <div
            style={{
              backgroundColor: COLORS.navyDark,
              borderRadius: 36,
              padding: 18,
              boxShadow: '0 36px 80px rgba(9, 25, 68, 0.42)',
              border: '3px solid rgba(255,255,255,0.22)',
            }}
          >
            {/* App Screen inside Desktop (3-pane HamPNS Windows UI) */}
            <div
              style={{
                backgroundColor: COLORS.canvasLight,
                borderRadius: 24,
                height: 440,
                padding: 22,
                display: 'flex',
                gap: 18,
              }}
            >
              {/* Left Sidebar */}
              <div
                style={{
                  width: 170,
                  backgroundColor: COLORS.surface,
                  borderRadius: 20,
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 900, color: COLORS.cobalt }}>HamPNS</div>
                {['Dashboard', 'Tryout CAT', 'Belajar', 'Materi', 'Riwayat'].map((m, idx) => (
                  <div
                    key={m}
                    style={{
                      fontSize: 18,
                      fontWeight: idx === 1 ? 800 : 600,
                      color: idx === 1 ? '#FFFFFF' : COLORS.inkSecondary,
                      backgroundColor: idx === 1 ? COLORS.cobalt : 'transparent',
                      padding: '10px 14px',
                      borderRadius: 12,
                    }}
                  >
                    {m}
                  </div>
                ))}
              </div>

              {/* Center Question Pane */}
              <div
                style={{
                  flex: 1,
                  backgroundColor: COLORS.surface,
                  borderRadius: 20,
                  padding: 22,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 18, fontWeight: 800, color: COLORS.cobalt }}>
                    WINDOWS DESKTOP
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 18,
                      fontWeight: 800,
                      backgroundColor: COLORS.navyDark,
                      color: '#FFFFFF',
                      padding: '6px 14px',
                      borderRadius: 999,
                    }}
                  >
                    98:24
                  </span>
                </div>

                <div>
                  <div style={{ height: 14, width: '92%', borderRadius: 8, backgroundColor: COLORS.elevated }} />
                  <div style={{ height: 14, width: '74%', borderRadius: 8, backgroundColor: COLORS.elevated, marginTop: 10 }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {['A', 'B', 'C'].map((k, idx) => (
                    <div
                      key={k}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '10px 14px',
                        borderRadius: 14,
                        backgroundColor: idx === 0 ? COLORS.cobalt : COLORS.canvasLight,
                        color: idx === 0 ? '#FFFFFF' : COLORS.inkPrimary,
                        fontWeight: 700,
                        fontSize: 18,
                      }}
                    >
                      <span>{k}</span>
                      <div
                        style={{
                          height: 10,
                          width: idx === 0 ? '68%' : '54%',
                          borderRadius: 6,
                          backgroundColor: idx === 0 ? 'rgba(255,255,255,0.7)' : COLORS.borderSubtle,
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Windows Platform Badge */}
          <div
            style={{
              marginTop: 20,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              backgroundColor: 'rgba(255,255,255,0.95)',
              color: COLORS.inkPrimary,
              padding: '14px 28px',
              borderRadius: 999,
              fontSize: 26,
              fontWeight: 800,
              boxShadow: '0 14px 32px rgba(9, 25, 68, 0.22)',
            }}
          >
            <span style={{ color: COLORS.cobalt }}>■</span> Windows Desktop (.exe)
          </div>
        </div>

        {/* 2. Android Smartphone Mockup (Overlapping Lower-Right Foreground) */}
        <div
          style={{
            position: 'absolute',
            right: 16,
            bottom: 44,
            width: 340,
            transform: `translateY(${(1 - mobileIn) * 120 + floatB}px) perspective(1000px) rotateY(-8deg) rotateZ(2deg) scale(${mobileIn * (1 + pulse * 0.015)})`,
            opacity: mobileIn,
            zIndex: 8,
          }}
        >
          <div
            style={{
              backgroundColor: COLORS.navyDark,
              borderRadius: 48,
              padding: 14,
              boxShadow: '0 40px 90px rgba(9, 25, 68, 0.5)',
              border: '3px solid rgba(255,255,255,0.32)',
            }}
          >
            {/* Phone Screen */}
            <div
              style={{
                backgroundColor: COLORS.canvasLight,
                borderRadius: 36,
                height: 540,
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              {/* Notch pill */}
              <div
                style={{
                  width: 96,
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: COLORS.navyDark,
                  alignSelf: 'center',
                  opacity: 0.18,
                }}
              />

              <div
                style={{
                  backgroundColor: COLORS.cobalt,
                  color: '#FFFFFF',
                  borderRadius: 24,
                  padding: '20px 18px',
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 700, opacity: 0.85 }}>ANDROID OFFLINE</div>
                <div style={{ fontSize: 28, fontWeight: 900, marginTop: 4 }}>Mini Tryout</div>
                <div style={{ fontSize: 18, opacity: 0.9, marginTop: 2 }}>33 Soal • 30 Menit</div>
              </div>

              {/* Mobile Stat Tiles */}
              <div style={{ display: 'flex', gap: 12 }}>
                <div
                  style={{
                    flex: 1,
                    backgroundColor: COLORS.surface,
                    borderRadius: 20,
                    padding: 16,
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.inkMuted }}>SKOR</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: COLORS.ok }}>445</div>
                </div>
                <div
                  style={{
                    flex: 1,
                    backgroundColor: COLORS.surface,
                    borderRadius: 20,
                    padding: 16,
                  }}
                >
                  <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.inkMuted }}>ALARM</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: COLORS.cobalt }}>07:00</div>
                </div>
              </div>

              <div
                style={{
                  marginTop: 'auto',
                  backgroundColor: COLORS.surface,
                  borderRadius: 20,
                  padding: '16px 18px',
                  fontSize: 18,
                  fontWeight: 800,
                  color: COLORS.inkPrimary,
                  textAlign: 'center',
                  border: `2px solid ${COLORS.borderSubtle}`,
                }}
              >
                Belajar di Mana Saja
              </div>
            </div>
          </div>

          {/* Android Badge */}
          <div
            style={{
              marginTop: 18,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              backgroundColor: COLORS.okSoft,
              color: COLORS.ok,
              padding: '14px 26px',
              borderRadius: 999,
              fontSize: 25,
              fontWeight: 800,
              boxShadow: '0 14px 32px rgba(9, 25, 68, 0.25)',
            }}
          >
            ● Android (.apk)
          </div>
        </div>
      </div>

      {/* Bottom CTA Pill-to-Icon Collapse -> Full-Frame Radial Expansion into Scene 8 */}
      <div
        style={{
          position: 'relative',
          height: 112,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 30,
        }}
      >
        <div
          style={{
            width: pillWidth,
            height: 108,
            borderRadius: 999,
            backgroundColor: COLORS.canvasLight,
            color: COLORS.cobalt,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 34,
            fontWeight: 900,
            boxShadow: '0 22px 54px rgba(9, 25, 68, 0.34)',
            transform: `scale(${expandScale})`,
            overflow: 'hidden',
            whiteSpace: 'nowrap',
          }}
        >
          {collapse < 0.65 ? (
            <span style={{ opacity: 1 - collapse * 1.5 }}>Siap Mulai Latihan →</span>
          ) : expand < 0.25 ? (
            <span style={{ fontSize: 44 }}>↓</span>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
