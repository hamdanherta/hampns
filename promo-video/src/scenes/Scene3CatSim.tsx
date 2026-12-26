import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { OdometerNumber, StudioCursor } from '../components/StudioPrimitives';
import { EXPO_OUT, sceneFocusStyle, springPop, THEME, TIMELINE, WHIP_EASE } from '../theme';

const OPTIONS = [
  { key: 'A', text: '42' },
  { key: 'B', text: '48' },
  { key: 'C', text: '54' },
  { key: 'D', text: '60' },
  { key: 'E', text: '64' },
];

export const Scene3CatSim: React.FC = () => {
  const frame = useCurrentFrame();
  const focus = sceneFocusStyle(frame, TIMELINE.s3.dur, false, false);

  // Frame-exact synced interaction choreography:
  // f=0..74: CAT Exam Live Screen; Cursor moves to Option C (540, 1110) and clicks at f=75!
  // f=90..119: Cursor moves to "Selesai Tryout" (825, 1690) and clicks at f=120!
  // f=124..240: Full-bleed transition into Passing Grade Verdict (LULUS PG · 418)!

  const optionCSelected = frame >= 75;
  const clickCCompress = frame >= 75 && frame <= 80;
  const finishClicked = frame >= 120;
  const clickFinishCompress = frame >= 120 && frame <= 125;

  // Live countdown timer (01:39:58 -> 01:39:54)
  const secElapsed = Math.floor(frame / 30);
  const secs = Math.max(0, 58 - secElapsed);
  const timerText = `01:39:${String(secs).padStart(2, '0')}`;

  // Cursor exact coordinates locked to UI hitboxes
  const cursorToC = interpolate(frame, [38, 70], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });
  const cursorToFinish = interpolate(frame, [88, 115], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  const cursorX =
    frame < 88
      ? interpolate(cursorToC, [0, 1], [860, 540])
      : interpolate(cursorToFinish, [0, 1], [540, 855]);
  const cursorY =
    frame < 88
      ? interpolate(cursorToC, [0, 1], [1360, 965])
      : interpolate(cursorToFinish, [0, 1], [965, 1810]);

  const cursorOpacity =
    interpolate(frame, [32, 42], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) *
    interpolate(frame, [126, 134], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Subtle camera pan/zoom following cursor focus (Archetype C — Full-Bleed Push-In)
  const camZoom =
    frame < 124
      ? interpolate(frame, [0, 20, 75, 120], [1.06, 1.0, 1.03, 1.01], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: EXPO_OUT,
        })
      : 1;

  // Transition from Exam UI to Verdict UI at frame 126
  const verdictReveal = interpolate(frame, [126, 142], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: WHIP_EASE,
  });

  const checkDraw = interpolate(frame, [144, 164], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  return (
    <AbsoluteFill style={{ ...focus, backgroundColor: THEME.bgSurface }}>
      {/* ====================================================================
          PHASE 1: FULL-BLEED CAT TRYOUT INTERFACE (Zero outer decorative boxes)
          ==================================================================== */}
      <AbsoluteFill
        style={{
          transform: `scale(${camZoom}) translateY(${-verdictReveal * 80}px)`,
          opacity: 1 - verdictReveal,
          filter: verdictReveal > 0.05 ? `blur(${(verdictReveal * 14).toFixed(1)}px)` : 'none',
          padding: '88px 60px 64px',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: THEME.fontFamily,
        }}
      >
        {/* Top CAT Navigation Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 32,
            borderBottom: `1.5px solid ${THEME.borderHairline}`,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: THEME.accent,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              Simulasi CAT Penuh
            </div>
            <div
              style={{
                fontSize: 38,
                fontWeight: 700,
                color: THEME.inkPrimary,
                letterSpacing: '-0.03em',
                marginTop: 4,
              }}
            >
              Soal 36 / 110 · TIU Deret
            </div>
          </div>

          {/* Live Tabular Countdown */}
          <div
            style={{
              padding: '16px 28px',
              borderRadius: 18,
              backgroundColor: THEME.bgCanvas,
              border: `1.5px solid ${THEME.borderHairline}`,
              boxShadow: THEME.shadowCard,
              fontSize: 34,
              fontWeight: 700,
              color: THEME.accent,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {timerText}
          </div>
        </div>

        {/* Clean Progress Bar */}
        <div
          style={{
            marginTop: 28,
            height: 10,
            borderRadius: 999,
            backgroundColor: THEME.bgElevated,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: optionCSelected ? '74%' : '71%',
              height: '100%',
              borderRadius: 999,
              background: THEME.accentGradient,
              transition: 'width 180ms ease',
            }}
          />
        </div>

        {/* Question Prompt Area (Full-bleed clean white surface) */}
        <div
          style={{
            marginTop: 36,
            padding: '44px 42px',
            borderRadius: 28,
            backgroundColor: THEME.bgCanvas,
            boxShadow: THEME.shadowCard,
            border: `1px solid ${THEME.borderHairline}`,
          }}
        >
          <div
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: THEME.inkMuted,
              marginBottom: 16,
            }}
          >
            TES INTELEGENSIA UMUM · POLA BILANGAN
          </div>
          <div
            style={{
              fontSize: 36,
              fontWeight: 600,
              lineHeight: 1.45,
              color: THEME.inkPrimary,
              letterSpacing: '-0.02em',
            }}
          >
            Tentukan angka selanjutnya pada barisan bilangan berikut:
          </div>
          <div
            style={{
              marginTop: 28,
              padding: '24px 32px',
              borderRadius: 20,
              backgroundColor: THEME.bgSurface,
              fontSize: 44,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: THEME.accent,
              fontVariantNumeric: 'tabular-nums',
              textAlign: 'center',
            }}
          >
            6, 12, 18, 30, 42, ...
          </div>
        </div>

        {/* Answer Options A - E */}
        <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {OPTIONS.map((opt) => {
            const isC = opt.key === 'C';
            const selected = isC && optionCSelected;
            const pressScale = isC && clickCCompress ? 0.96 : 1;

            return (
              <div
                key={opt.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                  padding: '24px 30px',
                  borderRadius: 22,
                  background: selected ? THEME.accentGradient : THEME.bgCanvas,
                  border: selected
                    ? '1.5px solid transparent'
                    : `1.5px solid ${THEME.borderHairline}`,
                  boxShadow: selected ? THEME.shadowTinted : THEME.shadowCard,
                  transform: `scale(${pressScale})`,
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 15,
                    backgroundColor: selected ? 'rgba(255,255,255,0.22)' : THEME.accentSoft,
                    color: selected ? '#FFFFFF' : THEME.accent,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 26,
                    fontWeight: 800,
                  }}
                >
                  {opt.key}
                </div>
                <span
                  style={{
                    fontSize: 34,
                    fontWeight: 700,
                    color: selected ? '#FFFFFF' : THEME.inkPrimary,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {opt.text}
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom CAT Action Bar */}
        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 28,
          }}
        >
          <div
            style={{
              fontSize: 26,
              fontWeight: 600,
              color: THEME.inkSecondary,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            Terjawab: <span style={{ color: THEME.inkPrimary, fontWeight: 700 }}>{optionCSelected ? 110 : 109} / 110</span>
          </div>

          <div
            style={{
              padding: '24px 48px',
              borderRadius: 20,
              background: finishClicked ? THEME.ok : THEME.accentGradient,
              color: '#FFFFFF',
              fontSize: 30,
              fontWeight: 700,
              boxShadow: THEME.shadowTinted,
              transform: `scale(${clickFinishCompress ? 0.94 : 1})`,
            }}
          >
            Selesai Tryout
          </div>
        </div>
      </AbsoluteFill>

      {/* Pixel-Locked Studio Cursor */}
      <StudioCursor
        x={cursorX}
        y={cursorY}
        clicking={clickCCompress || clickFinishCompress}
        opacity={cursorOpacity}
      />

      {/* ====================================================================
          PHASE 2: PASSING GRADE VERDICT SCREEN (LULUS PG · 418)
          ==================================================================== */}
      {frame >= 122 && (
        <AbsoluteFill
          style={{
            opacity: verdictReveal,
            transform: `scale(${interpolate(verdictReveal, [0, 1], [0.94, 1])})`,
            filter: verdictReveal < 0.98 ? `blur(${((1 - verdictReveal) * 14).toFixed(1)}px)` : 'none',
            padding: '160px 72px 120px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: `linear-gradient(180deg, ${THEME.bgCanvas} 0%, ${THEME.bgSurface} 100%)`,
            fontFamily: THEME.fontFamily,
          }}
        >
          {/* Crisp Emerald Checkmark Ring */}
          <div
            style={{
              width: 156,
              height: 156,
              borderRadius: 48,
              backgroundColor: THEME.okSoft,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${springPop(frame, 134)})`,
              boxShadow: '0 24px 56px -12px rgba(11, 110, 79, 0.24)',
            }}
          >
            <svg width="84" height="84" viewBox="0 0 64 64" fill="none">
              <path
                d="M14 33 L27 46 L50 19"
                stroke={THEME.ok}
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="80"
                strokeDashoffset={80 * checkDraw}
              />
            </svg>
          </div>

          <div
            style={{
              marginTop: 42,
              fontSize: 32,
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: THEME.ok,
            }}
          >
            Lulus Passing Grade
          </div>

          {/* Rolling Total Score Odometer */}
          <div style={{ marginTop: 18 }}>
            <OdometerNumber target={418} startFrame={138} durationFrames={30} fontSize={172} accent />
          </div>

          <div
            style={{
              marginTop: 12,
              fontSize: 30,
              fontWeight: 500,
              color: THEME.inkSecondary,
            }}
          >
            Total Skor SKD · Standar Ambang Batas BKN
          </div>

          {/* 3 Clean Horizontal Sub-Scores (TWK, TIU, TKP) */}
          <div
            style={{
              marginTop: 72,
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            {[
              { code: 'TWK', score: 115, pg: 'PG 65', delay: 152 },
              { code: 'TIU', score: 135, pg: 'PG 80', delay: 160 },
              { code: 'TKP', score: 168, pg: 'PG 166', delay: 168 },
            ].map((sub) => {
              const p = springPop(frame, sub.delay);
              return (
                <div
                  key={sub.code}
                  style={{
                    flex: 1,
                    padding: '34px 24px',
                    borderRadius: 26,
                    backgroundColor: THEME.bgCanvas,
                    border: `1px solid ${THEME.borderHairline}`,
                    boxShadow: THEME.shadowCard,
                    textAlign: 'center',
                    transform: `translateY(${(1 - p) * 28}px) scale(${0.92 + p * 0.08})`,
                    opacity: p,
                  }}
                >
                  <div style={{ fontSize: 24, fontWeight: 700, color: THEME.accent }}>{sub.code}</div>
                  <div style={{ marginTop: 10 }}>
                    <OdometerNumber target={sub.score} startFrame={sub.delay} durationFrames={22} fontSize={68} />
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      fontSize: 21,
                      fontWeight: 600,
                      color: THEME.ok,
                    }}
                  >
                    {sub.pg} · Lulus
                  </div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
