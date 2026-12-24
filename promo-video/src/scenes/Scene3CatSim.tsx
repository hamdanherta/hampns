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

const OPTIONS = [
  {
    id: 'A',
    text: 'Menolak secara sopan dan menjelaskan layanan tidak dipungut biaya.',
  },
  {
    id: 'B',
    text: 'Menerima karena seluruh berkas pelayanan sudah selesai.',
  },
  {
    id: 'C',
    text: 'Menerima untuk dimasukkan ke kas sosial kantor.',
  },
  {
    id: 'D',
    text: 'Menitipkannya kepada petugas keamanan di depan loket.',
  },
];

export const Scene3CatSim: React.FC = () => {
  const frame = useCurrentFrame(); // 0 .. 169 (3 bars: 4.5 -> 7.5)
  const { fps } = useVideoConfig();

  // Exact beat of click: Bar 6.0 = local frame 84 (1.5 bars into Scene 3)
  const CLICK_FRAME = 84;
  const isClicked = frame >= CLICK_FRAME;

  // Entrance stagger
  const headerIn = spring({ frame, fps, config: SPRING_TACTILE });
  const cardIn = spring({ frame: Math.max(0, frame - 6), fps, config: SPRING_TACTILE });

  // Live ticking countdown timer (99:48 -> 99:43)
  const secondsElapsed = Math.floor(frame / 30);
  const timerSec = 48 - secondsElapsed;
  const timerStr = `99:${String(timerSec).padStart(2, '0')}`;

  // Simulated Human Interaction:
  // Cursor glides smoothly from bottom-right to Option A (frames 44 -> 80)
  const cursorMove = easeRange(frame, 44, 80, 0, 1, EASE_QUART_IN_OUT);
  const cursorOp = easeRange(frame, 40, 50, 0, 1) * (1 - easeRange(frame, 128, 140, 0, 1));
  const cursorX = interpolate(cursorMove, [0, 1], [860, 420]);
  const cursorY = interpolate(cursorMove, [0, 1], [1540, 995]);

  // Tactile click dip: 1.0 -> 0.94 -> 1.0 over 8 frames
  const clickDip =
    frame >= CLICK_FRAME && frame < CLICK_FRAME + 9
      ? interpolate(frame, [CLICK_FRAME, CLICK_FRAME + 3, CLICK_FRAME + 9], [1, 0.93, 1])
      : 1;

  // Expanding touch ripple ring on click
  const rippleProgress = easeRange(frame, CLICK_FRAME, CLICK_FRAME + 18, 0, 1, EASE_EXPO_OUT);

  // Macro Zoom + Rack-Focus Isolation on click!
  // Camera zooms into Option A while sibling cards blur & recede
  const focusProgress = spring({
    frame: Math.max(0, frame - CLICK_FRAME),
    fps,
    config: SPRING_SNAPPY,
  });

  const camZoom = interpolate(focusProgress, [0, 1], [1.0, 1.11]);
  const camY = interpolate(focusProgress, [0, 1], [0, -78]);
  const siblingBlur = interpolate(focusProgress, [0, 1], [0, 8]);
  const siblingOpacity = interpolate(focusProgress, [0, 1], [1, 0.42]);

  // Bottom mode pills pop in at Bar 6.75 (local frame 126)
  const modePillSpring = spring({
    frame: Math.max(0, frame - 120),
    fps,
    config: SPRING_TACTILE,
  });

  // Sweeping Diagonal Ribbon Wipe Exit (frames 148 -> 169)
  const wipeProgress = easeRange(frame, 148, 169, 0, 1, EASE_QUART_IN_OUT);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.canvasLight,
        fontFamily: FONT_SANS,
        overflow: 'hidden',
      }}
    >
      {/* Full-Canvas Edge-to-Edge CAT Exam Interface (NO device box!) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          padding: '96px 56px 72px',
          display: 'flex',
          flexDirection: 'column',
          transform: `translateY(${camY}px) scale(${camZoom})`,
          transformOrigin: '50% 54%',
        }}
      >
        {/* Top Feature Eyebrow + Live CAT Bar */}
        <div
          style={{
            opacity: headerIn,
            transform: `translateY(${(1 - headerIn) * -32}px)`,
            filter: `blur(${siblingBlur * 0.45}px)`,
          }}
        >
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: COLORS.cobalt,
              marginBottom: 18,
            }}
          >
            SIMULASI CAT REALISTIS
          </div>

          {/* Live HUD Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: COLORS.surface,
              borderRadius: 32,
              padding: '22px 30px',
              boxShadow: '0 12px 34px rgba(15, 29, 58, 0.06)',
              border: `2px solid ${COLORS.borderSubtle}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  backgroundColor: COLORS.canvasSoft,
                  color: COLORS.cobalt,
                  fontWeight: 800,
                  fontSize: 26,
                  padding: '10px 22px',
                  borderRadius: 999,
                }}
              >
                TWK • Soal 12 / 110
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                backgroundColor: COLORS.navyDark,
                color: '#FFFFFF',
                fontFamily: FONT_MONO,
                fontWeight: 700,
                fontSize: 32,
                padding: '10px 26px',
                borderRadius: 999,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  backgroundColor: '#38BDF8',
                }}
              />
              {timerStr}
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div
          style={{
            marginTop: 32,
            backgroundColor: COLORS.surface,
            borderRadius: 36,
            padding: '40px 40px 36px',
            boxShadow: '0 16px 44px rgba(15, 29, 58, 0.065)',
            border: `2px solid ${COLORS.borderSubtle}`,
            opacity: cardIn * (isClicked ? 0.72 : 1),
            filter: `blur(${siblingBlur * 0.55}px)`,
            transform: `translateY(${(1 - cardIn) * 44}px)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 20,
            }}
          >
            <span
              style={{
                fontSize: 24,
                fontWeight: 700,
                color: COLORS.cobalt,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              INTEGRITAS
            </span>
            <span
              style={{
                fontSize: 22,
                fontWeight: 600,
                color: COLORS.ok,
                backgroundColor: COLORS.okSoft,
                padding: '8px 18px',
                borderRadius: 999,
              }}
            >
              Autosave Aktif
            </span>
          </div>

          <div
            style={{
              fontSize: 36,
              fontWeight: 600,
              lineHeight: 1.42,
              color: COLORS.inkPrimary,
              letterSpacing: '-0.015em',
            }}
          >
            Seorang petugas loket ditawari uang terima kasih oleh pemohon setelah berkas selesai.
            Sikap paling tepat adalah...
          </div>
        </div>

        {/* Interactive Options Stack */}
        <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {OPTIONS.map((opt, idx) => {
            const isTarget = idx === 0;
            const optIn = spring({
              frame: Math.max(0, frame - (12 + idx * 4)),
              fps,
              config: SPRING_TACTILE,
            });

            const activeScale = isTarget
              ? clickDip * interpolate(focusProgress, [0, 1], [1, 1.055])
              : interpolate(focusProgress, [0, 1], [1, 0.96]);

            return (
              <div
                key={opt.id}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                  backgroundColor: isTarget && isClicked ? COLORS.cobalt : COLORS.surface,
                  color: isTarget && isClicked ? '#FFFFFF' : COLORS.inkPrimary,
                  borderRadius: 30,
                  padding: '28px 32px',
                  border: `2.5px solid ${
                    isTarget && isClicked ? COLORS.cobalt : COLORS.borderSubtle
                  }`,
                  boxShadow:
                    isTarget && isClicked
                      ? '0 26px 60px rgba(11, 87, 208, 0.34)'
                      : '0 8px 24px rgba(15, 29, 58, 0.045)',
                  opacity: optIn * (isTarget ? 1 : siblingOpacity),
                  filter: isTarget ? 'none' : `blur(${siblingBlur}px)`,
                  transform: `translateY(${(1 - optIn) * 32}px) scale(${activeScale})`,
                  zIndex: isTarget ? 10 : 1,
                }}
              >
                {/* Option Letter Badge */}
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 20,
                    flexShrink: 0,
                    backgroundColor:
                      isTarget && isClicked ? 'rgba(255,255,255,0.22)' : COLORS.canvasSoft,
                    color: isTarget && isClicked ? '#FFFFFF' : COLORS.cobalt,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 30,
                    fontWeight: 900,
                  }}
                >
                  {isTarget && isClicked ? '✓' : opt.id}
                </div>

                <div
                  style={{
                    fontSize: 29,
                    fontWeight: isTarget && isClicked ? 700 : 500,
                    lineHeight: 1.35,
                    flex: 1,
                  }}
                >
                  {opt.text}
                </div>

                {isTarget && isClicked && (
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      color: COLORS.cobalt,
                      fontSize: 22,
                      fontWeight: 800,
                      padding: '10px 20px',
                      borderRadius: 999,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Tersimpan
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Dual Tryout Mode Callout */}
        <div
          style={{
            marginTop: 'auto',
            paddingTop: 28,
            display: 'flex',
            gap: 20,
            opacity: modePillSpring,
            transform: `translateY(${(1 - modePillSpring) * 40}px)`,
          }}
        >
          <div
            style={{
              flex: 1,
              backgroundColor: COLORS.navyDark,
              color: '#FFFFFF',
              borderRadius: 28,
              padding: '24px 28px',
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 600, color: '#93C5FD' }}>TRYOUT PENUH</div>
            <div style={{ fontSize: 34, fontWeight: 900, marginTop: 4 }}>110 Soal • 100 mnt</div>
          </div>
          <div
            style={{
              flex: 1,
              backgroundColor: COLORS.surface,
              color: COLORS.inkPrimary,
              border: `2px solid ${COLORS.borderSubtle}`,
              borderRadius: 28,
              padding: '24px 28px',
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 600, color: COLORS.cobalt }}>MINI TRYOUT</div>
            <div style={{ fontSize: 34, fontWeight: 900, marginTop: 4 }}>33 Soal • 30 mnt</div>
          </div>
        </div>
      </div>

      {/* Touch Ripple Ring on exact click point */}
      {isClicked && rippleProgress < 1 && (
        <div
          style={{
            position: 'absolute',
            left: 420,
            top: 995,
            width: 160,
            height: 160,
            borderRadius: '50%',
            border: `5px solid ${COLORS.cobaltBright}`,
            transform: `translate(-50%, -50%) scale(${0.3 + rippleProgress * 1.4})`,
            opacity: 1 - rippleProgress,
            pointerEvents: 'none',
            zIndex: 18,
          }}
        />
      )}

      {/* Clean Vector Pointer Cursor */}
      {cursorOp > 0 && (
        <div
          style={{
            position: 'absolute',
            left: cursorX,
            top: cursorY,
            opacity: cursorOp,
            transform: `scale(${clickDip})`,
            zIndex: 20,
            filter: 'drop-shadow(0 12px 20px rgba(15, 29, 58, 0.25))',
            pointerEvents: 'none',
          }}
        >
          <svg width="64" height="64" viewBox="0 0 32 32" fill="none">
            <path
              d="M6 4L25 14.5L16.2 17.4L12.5 26L6 4Z"
              fill={COLORS.navyDark}
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* Sweeping Diagonal Ribbon Wipe into Scene 4 */}
      {wipeProgress > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: -400,
            backgroundColor: COLORS.canvasSoft,
            borderLeft: `48px solid ${COLORS.cobalt}`,
            transform: `rotate(-14deg) translateX(${interpolate(wipeProgress, [0, 1], [1700, 0])}px)`,
            zIndex: 30,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
