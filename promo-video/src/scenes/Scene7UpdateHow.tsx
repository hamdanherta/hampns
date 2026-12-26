import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { SleekPhone } from '../components/DeviceMockups';
import {
  ClayCube,
  ClayStar,
  KineticHeadline,
  LuminousCanvas,
  StudioTapPointer,
} from '../components/StudioPrimitives';
import { EXPO_OUT, sceneFocusStyle, springPop, THEME, TIMELINE } from '../theme';

const STEPS = [
  { num: '01', label: 'Buka menu Pengaturan' },
  { num: '02', label: 'Tekan Cek Update Sekarang' },
  { num: '03', label: 'Klik Download & Install' },
];

export const Scene7UpdateHow: React.FC = () => {
  const frame = useCurrentFrame();
  const focus = sceneFocusStyle(frame, TIMELINE.s7.dur, false, false);

  // =========================================================================
  // 100% PIXEL & FRAME SYNCHRONIZED UPDATE WALKTHROUGH (210 frames = 7.0s)
  // f=0..59:   Pengaturan screen (v1.6.1). Finger sweeps in to "Cek Update Sekarang"
  // f=60:      EXACT BEAT TAP #1 -> Button compresses -> "Memeriksa..." spinner
  // f=88:      "Versi Baru v1.7.1 Tersedia!" card pops in with "Download & Install" button
  // f=120:     EXACT BEAT TAP #2 -> Button compresses -> Progress bar 0% -> 100% (f=124..166)
  // f=168:     Emerald Checkmark Confirmation: "Berhasil Diperbarui ke v1.7.1!"
  // =========================================================================

  const checking = frame >= 60 && frame < 88;
  const updateFound = frame >= 88;
  const downloading = frame >= 120 && frame < 168;
  const installed = frame >= 168;

  const tap1Press = frame >= 60 && frame <= 66;
  const tap2Press = frame >= 120 && frame <= 126;

  const activeStep = frame < 55 ? 0 : frame < 115 ? 1 : 2;

  const dlPct = Math.round(
    interpolate(frame, [122, 166], [0, 100], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: EXPO_OUT,
    }),
  );

  // Exact pointer coordinates aligned to the two buttons inside the right-positioned SleekPhone
  // Phone sits at left: 465, top: 685 (width: 530, height: 1020)
  // Button 1 ("Cek Update Sekarang") center: ~(730, 1068)
  // Button 2 ("Download & Install v1.7.1") center: ~(730, 1418)
  const sweepIn = interpolate(frame, [34, 56], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });
  const moveToBtn2 = interpolate(frame, [96, 116], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });
  const retractOut = interpolate(frame, [132, 152], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  const fingerX =
    frame < 96
      ? interpolate(sweepIn, [0, 1], [860, 730])
      : frame < 132
        ? interpolate(moveToBtn2, [0, 1], [730, 730])
        : interpolate(retractOut, [0, 1], [730, 910]);

  const fingerY =
    frame < 96
      ? interpolate(sweepIn, [0, 1], [1980, 965])
      : frame < 132
        ? interpolate(moveToBtn2, [0, 1], [965, 1265])
        : interpolate(retractOut, [0, 1], [1265, 2020]);

  const fingerOpacity =
    interpolate(frame, [30, 42], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) *
    (1 - retractOut);

  const phonePop = springPop(frame, 8);
  const foundCardPop = springPop(frame, 88);
  const spinDeg = (frame - 60) * 16;

  return (
    <AbsoluteFill style={{ ...focus }}>
      <LuminousCanvas mistPosition="center-right" mistIntensity={1.05} />

      <ClayCube x={110} y={1660} size={110} dofBlur={3.4} phase={1.1} />
      <ClayStar x={960} y={260} size={120} dofBlur={2.8} phase={3.2} />

      {/* Archetype B — Asymmetric Split (Headline & Steps Left / Angled Interactive Phone Right) */}

      {/* Top-Left Bold 2-Line Kinetic Action Headline */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 165,
          width: 920,
        }}
      >
        <KineticHeadline
          words={[
            { text: 'Sudah' },
            { text: 'Download?', breakAfter: true },
            { text: 'Update', accent: true },
            { text: 'Sekarang', accent: true },
          ]}
          startFrame={2}
          stagger={5}
          fontSize={82}
          align="left"
          lineHeight={1.08}
        />
      </div>

      {/* Left Column: Clean 3-Step Guide (ZERO Pill Badges!) */}
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 790,
          width: 370,
          display: 'flex',
          flexDirection: 'column',
          gap: 44,
          fontFamily: THEME.fontFamily,
        }}
      >
        {STEPS.map((st, idx) => {
          const isActive = idx === activeStep;
          const isDone = idx < activeStep || installed;
          return (
            <div
              key={st.num}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                opacity: isActive || isDone ? 1 : 0.38,
                transform: `translateX(${isActive ? 8 : 0}px)`,
              }}
            >
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  color: isDone ? THEME.ok : isActive ? THEME.accent : THEME.inkMuted,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {isDone ? 'SELESAI' : `LANGKAH ${st.num}`}
              </span>
              <span
                style={{
                  fontSize: 32,
                  fontWeight: 700,
                  lineHeight: 1.2,
                  letterSpacing: '-0.02em',
                  color: THEME.inkPrimary,
                }}
              >
                {st.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Right Column: Interactive SleekPhone Showing HamPNS Pengaturan -> Update Flow */}
      <div
        style={{
          position: 'absolute',
          left: 465,
          top: 675,
          transform: `translateY(${(1 - phonePop) * 60}px) scale(${0.92 + phonePop * 0.08})`,
          opacity: phonePop,
          zIndex: 12,
        }}
      >
        <SleekPhone width={530} height={1040}>
          <div
            style={{
              padding: '28px 26px',
              backgroundColor: THEME.bgSurface,
              fontFamily: THEME.fontFamily,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            {/* App Top Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: THEME.accent, letterSpacing: '0.06em' }}>
                  PENGATURAN
                </div>
                <div style={{ fontSize: 28, fontWeight: 700, color: THEME.inkPrimary, marginTop: 2 }}>
                  Pembaruan Aplikasi
                </div>
              </div>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 15,
                  backgroundColor: THEME.accentSoft,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={THEME.accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                  <path d="M16 16h5v5" />
                </svg>
              </div>
            </div>

            {/* Version Card + Primary Button 1: Cek Update Sekarang */}
            <div
              style={{
                padding: '26px 24px',
                borderRadius: 24,
                backgroundColor: THEME.bgCanvas,
                boxShadow: THEME.shadowCard,
                border: `1px solid ${THEME.borderHairline}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 19, fontWeight: 700, color: THEME.inkPrimary }}>
                    Versi Terpasang
                  </div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 600,
                      color: THEME.inkSecondary,
                      marginTop: 4,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {installed ? 'v1.7.1 · Versi Terbaru' : 'v1.6.1 · Offline App'}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 800,
                    color: installed ? THEME.ok : THEME.accent,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {installed ? 'v1.7.1' : 'v1.6.1'}
                </span>
              </div>

              {/* Button 1: Cek Update Sekarang (Target of Tap #1 at f=60) */}
              <div
                style={{
                  height: 66,
                  borderRadius: 18,
                  background: THEME.accentGradient,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  fontSize: 22,
                  fontWeight: 700,
                  boxShadow: THEME.shadowTinted,
                  transform: `scale(${tap1Press ? 0.94 : 1})`,
                }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ transform: checking ? `rotate(${spinDeg}deg)` : 'none' }}
                >
                  <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                  <path d="M16 16h5v5" />
                </svg>
                <span>{checking ? 'Memeriksa Pembaruan...' : 'Cek Update Sekarang'}</span>
              </div>
            </div>

            {/* Update Result Card (Appears cleanly at frame 88) */}
            {updateFound && (
              <div
                style={{
                  padding: '26px 24px',
                  borderRadius: 24,
                  backgroundColor: installed ? THEME.okSoft : THEME.accentSoft,
                  border: `1.5px solid ${installed ? THEME.ok : THEME.accent}`,
                  transform: `translateY(${(1 - foundCardPop) * 26}px) scale(${0.94 + foundCardPop * 0.06})`,
                  opacity: foundCardPop,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 800,
                      color: installed ? THEME.ok : THEME.inkPrimary,
                    }}
                  >
                    {installed ? 'Berhasil Diperbarui!' : 'Versi Baru v1.7.1 Tersedia!'}
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 500, color: THEME.inkSecondary, marginTop: 6, lineHeight: 1.4 }}>
                    {installed
                      ? 'HamPNS v1.7.1 sudah aktif dengan bank soal & fitur terbaru.'
                      : 'Pembaruan bank soal SKD, peningkatan performa, dan fitur terbaru.'}
                  </div>
                </div>

                {/* Progress Bar during download (f=120..167) */}
                {downloading && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 16,
                        fontWeight: 700,
                        color: THEME.inkPrimary,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      <span>Mengunduh paket pembaruan...</span>
                      <span>{dlPct}%</span>
                    </div>
                    <div style={{ height: 12, borderRadius: 99, backgroundColor: '#FFFFFF', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${dlPct}%`,
                          height: '100%',
                          borderRadius: 99,
                          background: THEME.accentGradient,
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Button 2: Download & Install -> Morphs into Emerald Checkmark Confirmation */}
                <div
                  style={{
                    height: 68,
                    borderRadius: 18,
                    background: installed ? THEME.ok : THEME.accentGradient,
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 12,
                    fontSize: 21,
                    fontWeight: 700,
                    boxShadow: THEME.shadowTinted,
                    transform: `scale(${tap2Press ? 0.94 : 1})`,
                  }}
                >
                  {installed ? (
                    <>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Terpasang · v1.7.1</span>
                    </>
                  ) : (
                    <>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                      <span>{downloading ? `Mengunduh (${dlPct}%)` : 'Download & Install v1.7.1'}</span>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </SleekPhone>
      </div>

      {/* Realistic Tactile Studio Finger Locked to Exact Tap Frames & Hitboxes */}
      <StudioTapPointer
        x={fingerX}
        y={fingerY}
        pressing={tap1Press || tap2Press}
        opacity={fingerOpacity}
      />
    </AbsoluteFill>
  );
};
