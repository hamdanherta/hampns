import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { SleekPhone } from '../components/DeviceMockups';
import { ClayDiamond, ClayTorus, LuminousCanvas } from '../components/StudioPrimitives';
import { EXPO_OUT, sceneFocusStyle, THEME, TIMELINE } from '../theme';

const FEATURES = [
  {
    title: '25 Kategori Acak',
    sub: 'TWK, TIU Matriks & Figural',
  },
  {
    title: 'Materi & Rumus',
    sub: 'Rangkuman cepat + Flashcard',
  },
  {
    title: 'Tes IQ Standar',
    sub: 'Sertifikat kartu skor JPG',
  },
  {
    title: 'Offline & Alarm',
    sub: 'Pengingat belajar harian',
  },
];

// Active screen inside SleekPhone synced 100% to scroll wheel index
const PhoneFeatureScreen: React.FC<{ activeIndex: number; localFrame: number }> = ({
  activeIndex,
  localFrame,
}) => {
  const fadeIn = interpolate(localFrame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '28px 24px',
        backgroundColor: THEME.bgSurface,
        fontFamily: THEME.fontFamily,
        opacity: fadeIn,
        transform: `translateY(${(1 - fadeIn) * 14}px)`,
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      {activeIndex === 0 && (
        <>
          <div style={{ fontSize: 15, fontWeight: 700, color: THEME.accent, letterSpacing: '0.06em' }}>
            MODE BELAJAR · GENERATOR ACAK
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, color: THEME.inkPrimary, letterSpacing: '-0.02em' }}>
            TIU Deret Matriks 3×3
          </div>
          <div
            style={{
              padding: 20,
              borderRadius: 22,
              backgroundColor: THEME.bgCanvas,
              boxShadow: THEME.shadowCard,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 12,
            }}
          >
            {['14', '21', '28', '18', '27', '36', '22', '33', '?'].map((cell, i) => (
              <div
                key={i}
                style={{
                  height: 76,
                  borderRadius: 16,
                  background: cell === '?' ? THEME.accentGradient : THEME.bgSurface,
                  color: cell === '?' ? '#FFFFFF' : THEME.inkPrimary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                  fontWeight: 800,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {cell}
              </div>
            ))}
          </div>
          <div
            style={{
              padding: '18px 20px',
              borderRadius: 18,
              backgroundColor: THEME.bgCanvas,
              boxShadow: THEME.shadowCard,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 17, fontWeight: 600, color: THEME.inkSecondary }}>Pola Baris +7 / +9 / +11</span>
            <span style={{ fontSize: 20, fontWeight: 800, color: THEME.accent }}>44</span>
          </div>
        </>
      )}

      {activeIndex === 1 && (
        <>
          <div style={{ fontSize: 15, fontWeight: 700, color: THEME.accent, letterSpacing: '0.06em' }}>
            RANGKUMAN MATERI SKD
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, color: THEME.inkPrimary, letterSpacing: '-0.02em' }}>
            Rumus Cepat &amp; Flashcard
          </div>
          {[
            { tag: 'TWK', title: 'Pilar Negara & UUD 1945', pct: '100%' },
            { tag: 'TIU', title: 'Trik Silogisme & Perbandingan', pct: '85%' },
            { tag: 'TKP', title: 'Kata Kunci Pelayanan Publik', pct: '92%' },
          ].map((m) => (
            <div
              key={m.tag}
              style={{
                padding: '20px 22px',
                borderRadius: 20,
                backgroundColor: THEME.bgCanvas,
                boxShadow: THEME.shadowCard,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 14, fontWeight: 800, color: THEME.accent }}>{m.tag}</span>
                <span style={{ fontSize: 15, fontWeight: 700, color: THEME.ok, fontVariantNumeric: 'tabular-nums' }}>{m.pct}</span>
              </div>
              <div style={{ fontSize: 19, fontWeight: 700, color: THEME.inkPrimary }}>{m.title}</div>
              <div style={{ height: 7, borderRadius: 99, backgroundColor: THEME.bgElevated, overflow: 'hidden' }}>
                <div style={{ width: m.pct, height: '100%', background: THEME.accentGradient, borderRadius: 99 }} />
              </div>
            </div>
          ))}
        </>
      )}

      {activeIndex === 2 && (
        <>
          <div style={{ fontSize: 15, fontWeight: 700, color: THEME.accent, letterSpacing: '0.06em' }}>
            KARTU SERTIFIKAT SKOR IQ
          </div>
          <div
            style={{
              padding: '32px 24px',
              borderRadius: 26,
              background: THEME.accentGradient,
              color: '#FFFFFF',
              boxShadow: THEME.shadowTinted,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span style={{ fontSize: 15, fontWeight: 600, opacity: 0.85, letterSpacing: '0.1em' }}>
              ESTIMASI SKOR IQ STANDAR
            </span>
            <span style={{ fontSize: 82, fontWeight: 800, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
              124
            </span>
            <span style={{ fontSize: 20, fontWeight: 700 }}>Kategori: Superior</span>
          </div>
          <div
            style={{
              padding: '20px 22px',
              borderRadius: 20,
              backgroundColor: THEME.bgCanvas,
              boxShadow: THEME.shadowCard,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 17, fontWeight: 700, color: THEME.inkPrimary }}>Simpan Kartu Hasil</div>
              <div style={{ fontSize: 14, color: THEME.inkSecondary }}>Ekspor otomatis format JPG</div>
            </div>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                backgroundColor: THEME.accentSoft,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={THEME.accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </div>
          </div>
        </>
      )}

      {activeIndex === 3 && (
        <>
          <div style={{ fontSize: 15, fontWeight: 700, color: THEME.accent, letterSpacing: '0.06em' }}>
            100% OFFLINE · PENGINGAT HARIAN
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, color: THEME.inkPrimary, letterSpacing: '-0.02em' }}>
            Jadwal Alarm Belajar
          </div>
          {[
            { time: '07:00', desc: 'Drill 15 Soal TIU Pagi', on: true },
            { time: '20:00', desc: 'Mini Tryout SKD 30 Menit', on: true },
          ].map((al) => (
            <div
              key={al.time}
              style={{
                padding: '22px',
                borderRadius: 22,
                backgroundColor: THEME.bgCanvas,
                boxShadow: THEME.shadowCard,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: 32, fontWeight: 800, color: THEME.inkPrimary, fontVariantNumeric: 'tabular-nums' }}>
                  {al.time}
                </div>
                <div style={{ fontSize: 15, fontWeight: 500, color: THEME.inkSecondary }}>{al.desc}</div>
              </div>
              <div
                style={{
                  width: 56,
                  height: 32,
                  borderRadius: 99,
                  background: THEME.accentGradient,
                  padding: 4,
                  display: 'flex',
                  justifyContent: 'flex-end',
                }}
              >
                <div style={{ width: 24, height: 24, borderRadius: '50%', backgroundColor: '#FFFFFF' }} />
              </div>
            </div>
          ))}
          <div
            style={{
              marginTop: 4,
              padding: '18px 20px',
              borderRadius: 18,
              backgroundColor: THEME.okSoft,
              color: THEME.ok,
              fontSize: 16,
              fontWeight: 700,
              textAlign: 'center',
            }}
          >
            Aktif Tanpa Koneksi Internet
          </div>
        </>
      )}
    </div>
  );
};

export const Scene4FeaturesWheel: React.FC = () => {
  const frame = useCurrentFrame();
  const focus = sceneFocusStyle(frame, TIMELINE.s4.dur, false, false);

  // 4 steps across TIMELINE.s4.dur frames
  const stepDur = TIMELINE.s4.dur / 4;
  const activeIndex = Math.min(3, Math.floor(frame / stepDur));
  const localFrame = frame - activeIndex * stepDur;

  // Smooth continuous wheel position snapping cleanly on every 60-frame bar boundary
  const wheelPos = (() => {
    const idx = Math.min(3, Math.floor(frame / stepDur));
    const rem = frame - idx * stepDur;
    if (idx === 0) return 0;
    const snap = interpolate(rem, [0, 14], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: EXPO_OUT,
    });
    return idx - 1 + snap;
  })();

  const phoneEnter = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  return (
    <AbsoluteFill style={{ ...focus }}>
      <LuminousCanvas mistPosition="center-left" mistIntensity={1.0} />

      <ClayTorus x={960} y={240} size={130} dofBlur={3.4} phase={1.2} />
      <ClayDiamond x={120} y={1720} size={96} dofBlur={3.8} phase={2.8} />

      {/* Archetype D — Sleek Smartphone Anchored Left + Vertical Kinetic Scroll Wheel Right */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          padding: '0 44px',
          gap: 44,
        }}
      >
        {/* Left: Sleek Smartphone */}
        <div
          style={{
            transform: `translateX(${(1 - phoneEnter) * -90}px)`,
            opacity: phoneEnter,
          }}
        >
          <SleekPhone width={480} height={960}>
            <PhoneFeatureScreen activeIndex={activeIndex} localFrame={localFrame} />
          </SleekPhone>
        </div>

        {/* Right: Synced Vertical Kinetic Scroll Wheel (NO Pill Tags!) */}
        <div
          style={{
            flex: 1,
            height: 920,
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {FEATURES.map((feat, i) => {
            const dist = i - wheelPos; // 0 when centered/active
            const absDist = Math.abs(dist);
            const yOffset = dist * 210;
            const scale = interpolate(absDist, [0, 1, 2], [1, 0.82, 0.68], {
              extrapolateRight: 'clamp',
            });
            const opacity = interpolate(absDist, [0, 0.8, 1.8], [1, 0.34, 0.12], {
              extrapolateRight: 'clamp',
            });
            const blur = interpolate(absDist, [0, 0.9, 2], [0, 2.4, 5], {
              extrapolateRight: 'clamp',
            });

            return (
              <div
                key={feat.title}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: '50%',
                  transform: `translateY(calc(-50% + ${yOffset}px)) scale(${scale.toFixed(3)})`,
                  transformOrigin: 'left center',
                  opacity,
                  filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none',
                  fontFamily: THEME.fontFamily,
                }}
              >
                <div
                  style={{
                    fontSize: 52,
                    fontWeight: 700,
                    letterSpacing: '-0.035em',
                    lineHeight: 1.08,
                    ...(absDist < 0.35
                      ? {
                          backgroundImage: THEME.accentGradient,
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                        }
                      : { color: THEME.inkPrimary }),
                  }}
                >
                  {feat.title}
                </div>
                <div
                  style={{
                    marginTop: 10,
                    fontSize: 26,
                    fontWeight: 500,
                    color: THEME.inkSecondary,
                    lineHeight: 1.3,
                  }}
                >
                  {feat.sub}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
