import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { SleekPhone, StudioMonitor } from '../components/DeviceMockups';
import {
  ClayDiamond,
  ClayTorus,
  KineticHeadline,
  LuminousCanvas,
} from '../components/StudioPrimitives';
import { EXPO_OUT, sceneFocusStyle, springPop, THEME, TIMELINE } from '../theme';

export const Scene6Platforms: React.FC = () => {
  const frame = useCurrentFrame();
  const focus = sceneFocusStyle(frame, TIMELINE.s6.dur, false, false);

  const monitorPop = springPop(frame, 10);
  const phonePop = springPop(frame, 28);
  const labelsFade = interpolate(frame, [42, 58], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  // Subtle living 3D float on both devices
  const floatMonitor = Math.sin(frame * 0.045) * 6;
  const floatPhone = Math.cos(frame * 0.05) * 8;

  return (
    <AbsoluteFill style={{ ...focus }}>
      <LuminousCanvas mistPosition="center-right" mistIntensity={1.1} />

      <ClayTorus x={115} y={340} size={126} dofBlur={3.2} phase={0.5} />
      <ClayDiamond x={945} y={1680} size={102} dofBlur={3.6} phase={2.2} />

      {/* Archetype G — Concise Top Two-Tone Caption + Landscape Desktop Monitor & Android Hero */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 155,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '0 64px',
        }}
      >
        <KineticHeadline
          words={[
            { text: 'Hadir' },
            { text: 'di' },
            { text: '2', accent: true },
            { text: 'Platform', accent: true },
          ]}
          startFrame={2}
          stagger={5}
          fontSize={88}
          lineHeight={1.06}
        />
        <div
          style={{
            marginTop: 18,
            fontFamily: THEME.fontFamily,
            fontSize: 30,
            fontWeight: 500,
            color: THEME.inkSecondary,
            opacity: interpolate(frame, [18, 32], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}
        >
          Satu aplikasi, fleksibel di laptop maupun genggaman
        </div>
      </div>

      {/* Landscape Studio Desktop Monitor (HamPNS Windows 3-Pane Workspace) */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 470 + floatMonitor,
          transform: `scale(${0.88 + monitorPop * 0.12}) translateY(${(1 - monitorPop) * 50}px)`,
          opacity: monitorPop,
          zIndex: 8,
        }}
      >
        <StudioMonitor width={880} height={540}>
          {/* Authentic HamPNS 3-Pane Windows Desktop Workspace */}
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'grid',
              gridTemplateColumns: '150px 1fr 205px',
              backgroundColor: THEME.bgSurface,
              fontFamily: THEME.fontFamily,
            }}
          >
            {/* Pane 1: Sidebar */}
            <div
              style={{
                backgroundColor: THEME.bgCanvas,
                borderRight: `1px solid ${THEME.borderHairline}`,
                padding: '18px 12px',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 800, color: THEME.inkPrimary, padding: '0 8px 10px' }}>
                HamPNS
              </div>
              {['Beranda', 'Tryout CAT', 'Mode Belajar', 'Materi', 'Tes IQ', 'Pengaturan'].map(
                (nav, idx) => (
                  <div
                    key={nav}
                    style={{
                      padding: '9px 12px',
                      borderRadius: 10,
                      background: idx === 0 ? THEME.accent : 'transparent',
                      color: idx === 0 ? '#FFFFFF' : THEME.inkSecondary,
                      fontSize: 12,
                      fontWeight: idx === 0 ? 700 : 600,
                    }}
                  >
                    {nav}
                  </div>
                ),
              )}
            </div>

            {/* Pane 2: Center Main Workspace */}
            <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: THEME.inkPrimary }}>
                Selamat belajar di HamPNS
              </div>
              {/* Motivation Card */}
              <div
                style={{
                  padding: '16px 18px',
                  borderRadius: 14,
                  background: THEME.accentGradient,
                  color: '#FFFFFF',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.85 }}>TARGET SKD CPNS 2026</div>
                <div style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>
                  Konsisten latihan hari ini, lulus passing grade esok hari.
                </div>
              </div>
              {/* Focus Tiles */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    backgroundColor: THEME.accent,
                    color: '#FFFFFF',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700 }}>Tryout Penuh</div>
                  <div style={{ fontSize: 10, opacity: 0.85, marginTop: 4 }}>110 soal · 100 mnt</div>
                </div>
                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    backgroundColor: THEME.bgCanvas,
                    border: `1px solid ${THEME.borderHairline}`,
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700, color: THEME.inkPrimary }}>TWK &amp; TIU</div>
                  <div style={{ fontSize: 10, color: THEME.inkSecondary, marginTop: 4 }}>PG 65 · PG 80</div>
                </div>
                <div
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    backgroundColor: THEME.bgCanvas,
                    border: `1px solid ${THEME.borderHairline}`,
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700, color: THEME.inkPrimary }}>TKP</div>
                  <div style={{ fontSize: 10, color: THEME.inkSecondary, marginTop: 4 }}>Skala 1–5 · PG 166</div>
                </div>
              </div>
              {/* Mini History Strip */}
              <div
                style={{
                  flex: 1,
                  padding: 14,
                  borderRadius: 12,
                  backgroundColor: THEME.bgCanvas,
                  border: `1px solid ${THEME.borderHairline}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: THEME.inkPrimary }}>Riwayat Terbaru</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: THEME.inkSecondary }}>
                  <span>Tryout CAT Penuh</span>
                  <span style={{ fontWeight: 800, color: THEME.ok }}>418 · Lulus PG</span>
                </div>
              </div>
            </div>

            {/* Pane 3: Right Inspector Rail */}
            <div
              style={{
                backgroundColor: THEME.bgCanvas,
                borderLeft: `1px solid ${THEME.borderHairline}`,
                padding: '18px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: THEME.inkPrimary }}>Progres Materi</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <svg width="46" height="46" viewBox="0 0 46 46">
                  <circle cx="23" cy="23" r="18" fill="none" stroke={THEME.bgElevated} strokeWidth="5" />
                  <circle
                    cx="23"
                    cy="23"
                    r="18"
                    fill="none"
                    stroke={THEME.accent}
                    strokeWidth="5"
                    strokeDasharray="113"
                    strokeDashoffset="20"
                    strokeLinecap="round"
                    transform="rotate(-90 23 23)"
                  />
                </svg>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: THEME.inkPrimary }}>82%</div>
                  <div style={{ fontSize: 10, color: THEME.inkSecondary }}>Topik selesai</div>
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: THEME.inkPrimary, marginTop: 4 }}>Ambang Batas</div>
              {[
                ['TWK', '65+'],
                ['TIU', '80+'],
                ['TKP', '166+'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                  <span style={{ color: THEME.inkSecondary }}>{k}</span>
                  <span style={{ fontWeight: 700, color: THEME.inkPrimary }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </StudioMonitor>
      </div>

      {/* Overlapping Modern Android Smartphone (3D Pivot Entry) */}
      <div
        style={{
          position: 'absolute',
          right: 68,
          top: 900 + floatPhone,
          transform: `translateX(${(1 - phonePop) * 140}px) rotate(${interpolate(phonePop, [0, 1], [10, -4])}deg) scale(${0.86 + phonePop * 0.14})`,
          opacity: phonePop,
          zIndex: 16,
        }}
      >
        <SleekPhone width={360} height={700}>
          <div
            style={{
              padding: '20px 18px',
              backgroundColor: THEME.bgSurface,
              fontFamily: THEME.fontFamily,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 700, color: THEME.inkPrimary }}>HamPNS Android</div>
            <div
              style={{
                padding: 16,
                borderRadius: 18,
                background: THEME.accentGradient,
                color: '#FFFFFF',
              }}
            >
              <div style={{ fontSize: 11, opacity: 0.85 }}>SKOR TERAKHIR</div>
              <div style={{ fontSize: 38, fontWeight: 800, fontVariantNumeric: 'tabular-nums', marginTop: 2 }}>
                418
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4 }}>Lulus Passing Grade</div>
            </div>
            {['Tryout CAT Penuh', '25 Kategori Belajar', 'Rangkuman Materi', 'Tes IQ Standar'].map((item) => (
              <div
                key={item}
                style={{
                  padding: '14px 16px',
                  borderRadius: 14,
                  backgroundColor: THEME.bgCanvas,
                  boxShadow: THEME.shadowCard,
                  fontSize: 14,
                  fontWeight: 700,
                  color: THEME.inkPrimary,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>{item}</span>
                <span style={{ color: THEME.accent }}>›</span>
              </div>
            ))}
          </div>
        </SleekPhone>
      </div>

      {/* Clean Direct Platform Specifications on Left-Bottom Canvas (NO Pills!) */}
      <div
        style={{
          position: 'absolute',
          left: 76,
          top: 1200,
          width: 480,
          opacity: labelsFade,
          transform: `translateY(${(1 - labelsFade) * 20}px)`,
          fontFamily: THEME.fontFamily,
          display: 'flex',
          flexDirection: 'column',
          gap: 44,
        }}
      >
        <div style={{ borderLeft: `4px solid ${THEME.accent}`, paddingLeft: 24 }}>
          <div style={{ fontSize: 40, fontWeight: 700, color: THEME.inkPrimary, letterSpacing: '-0.03em' }}>
            Windows Desktop
          </div>
          <div style={{ fontSize: 24, fontWeight: 500, color: THEME.inkSecondary, marginTop: 6 }}>
            Tampilan lega untuk simulasi fokus di laptop &amp; PC (.exe)
          </div>
        </div>

        <div style={{ borderLeft: `4px solid ${THEME.accentLight}`, paddingLeft: 24 }}>
          <div style={{ fontSize: 40, fontWeight: 700, color: THEME.inkPrimary, letterSpacing: '-0.03em' }}>
            Android Mobile
          </div>
          <div style={{ fontSize: 24, fontWeight: 500, color: THEME.inkSecondary, marginTop: 6 }}>
            Ringan, cepat &amp; praktis belajar kapan saja (.apk)
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
