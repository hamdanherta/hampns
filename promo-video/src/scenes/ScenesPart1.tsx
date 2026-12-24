import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  CheckCircle2,
  ClipboardCheck,
  Monitor,
  MousePointer2,
  Smartphone,
  Target,
  WifiOff,
} from 'lucide-react';
import {
  CAMERA_EASE,
  COLORS,
  EXPO_OUT,
  FONT_FAMILY,
  SPRING_SNAPPY,
  SPRING_TACTILE,
} from '../tokens';

/** Subtle beat-synced pulse on every 15-frame beat (120 BPM @ 30fps) */
export function useBeatPulse(frame: number, intensity = 0.025): number {
  const inBeat = frame % 15;
  return 1 + Math.exp(-inBeat * 0.45) * intensity;
}

const MaskedLine: React.FC<{
  children: React.ReactNode;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, style }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - delay, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });
  const y = interpolate(progress, [0, 1], [115, 0]);
  return (
    <div style={{ overflow: 'hidden', paddingBottom: 6 }}>
      <div
        style={{
          transform: `translateY(${y}%)`,
          opacity: interpolate(progress, [0, 0.25, 1], [0, 1, 1]),
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/**
 * SCENE 1 (0.0s - 3.0s | 90 frames = 6 exact beats @ 15f/beat)
 * Beat 0 (0f): Kick + Headline
 * Beat 2 (30f): Clap + TWK
 * Beat 3 (45f): Kick + TIU MATRIKS
 * Beat 4 (60f): Clap + TKP SKD
 * Beat 5 (75f-90f): Riser + Radial Iris Wipe lands exact on Beat 6 (90f)!
 */
export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const crossRot = interpolate(frame, [0, 90], [0, 90]);

  const wordIdx = frame < 45 ? 0 : frame < 60 ? 1 : 2;
  const words = ['TWK', 'TIU MATRIKS', 'TKP SKD'];
  const activeWord = words[wordIdx];
  const wordLocal = wordIdx === 0 ? frame - 30 : wordIdx === 1 ? frame - 45 : frame - 60;
  const highlightScaleX = interpolate(wordLocal, [0, 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });
  const pillPop = spring({
    frame: Math.max(0, wordLocal),
    fps,
    config: SPRING_SNAPPY,
  });

  // Radial Iris Wipe synced exact to Beat 5 -> Beat 6 (75f - 90f)
  const irisScale = interpolate(frame, [75, 90], [0, 26], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.lightWinCanvas,
        fontFamily: FONT_FAMILY,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 76px',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(${COLORS.blue}18 2px, transparent 2px)`,
          backgroundSize: '48px 48px',
          opacity: 0.55,
        }}
      />

      {[
        { top: 140, left: 76 },
        { top: 140, right: 76 },
        { bottom: 160, left: 76 },
        { bottom: 160, right: 76 },
      ].map((pos, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            ...pos,
            fontSize: 38,
            fontWeight: 300,
            color: COLORS.blue,
            opacity: 0.45,
            transform: `rotate(${crossRot}deg)`,
          }}
        >
          +
        </div>
      ))}

      <div style={{ textAlign: 'center', zIndex: 2, width: '100%' }}>
        <MaskedLine delay={0}>
          <div
            style={{
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: '0.2em',
              color: COLORS.blue,
              textTransform: 'uppercase',
              marginBottom: 24,
            }}
          >
            SIAP CPNS 2026
          </div>
        </MaskedLine>

        <MaskedLine delay={4}>
          <div
            style={{
              fontSize: 108,
              fontWeight: 300,
              lineHeight: 1.02,
              letterSpacing: '-0.03em',
              color: COLORS.ink,
            }}
          >
            Siap Lolos
          </div>
        </MaskedLine>

        <MaskedLine delay={10}>
          <div
            style={{
              fontSize: 122,
              fontWeight: 900,
              lineHeight: 1.0,
              letterSpacing: '-0.04em',
              color: COLORS.ink,
            }}
          >
            CPNS <span style={{ color: COLORS.blue }}>2026?</span>
          </div>
        </MaskedLine>

        <div
          style={{
            marginTop: 58,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: 112,
          }}
        >
          {frame >= 30 && (
            <div
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '22px 54px',
                borderRadius: 9999,
                overflow: 'hidden',
                transform: `scale(${interpolate(pillPop, [0, 1], [0.85, 1])})`,
                boxShadow: '0 20px 50px rgba(11, 87, 208, 0.25)',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: COLORS.blue,
                  transformOrigin: 'left center',
                  transform: `scaleX(${highlightScaleX})`,
                }}
              />
              <span
                style={{
                  position: 'relative',
                  zIndex: 2,
                  fontSize: 48,
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color: COLORS.white,
                }}
              >
                {activeWord}
              </span>
            </div>
          )}
        </div>
      </div>

      {irisScale > 0 && (
        <div
          style={{
            position: 'absolute',
            width: 110,
            height: 110,
            borderRadius: '50%',
            backgroundColor: COLORS.blue,
            transform: `scale(${irisScale})`,
            zIndex: 10,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * SCENE 2 (3.0s - 5.0s | 60 frames = 4 exact beats)
 * Beat 6 (0f local): Impact + Logo Morph ("HamPNS" + "by Herta Devlabs")
 * Beat 7 (15f local): Offline pill pops on beat
 * Beat 9 (45f-60f local): Riser + Vertical Panel Wipe lands exact on Beat 10!
 */
export const Scene2BrandReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = useBeatPulse(frame, 0.032);

  const logoSpring = spring({
    frame,
    fps,
    config: SPRING_TACTILE,
  });

  const logoRadius = interpolate(logoSpring, [0, 1], [140, 56]);
  const logoScale = interpolate(logoSpring, [0, 1], [0.35, 1]) * pulse;

  const ring1 = interpolate(frame, [0, 50], [0.7, 2.3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });
  const ring2 = interpolate(frame, [8, 55], [0.6, 2.8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  const wipeY = interpolate(frame, [45, 60], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.blue,
        fontFamily: FONT_FAMILY,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 420,
          height: 420,
          borderRadius: '50%',
          border: '2px solid rgba(255,255,255,0.24)',
          transform: `scale(${ring1})`,
          opacity: interpolate(frame, [0, 50], [0.85, 0.14]),
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 420,
          height: 420,
          borderRadius: '50%',
          border: '2px dashed rgba(255,255,255,0.22)',
          transform: `scale(${ring2}) rotate(${frame * 0.8}deg)`,
          opacity: interpolate(frame, [8, 55], [0.75, 0.12]),
        }}
      />

      <div style={{ textAlign: 'center', zIndex: 2, padding: '0 64px' }}>
        <MaskedLine delay={0}>
          <div
            style={{
              fontSize: 30,
              fontWeight: 600,
              letterSpacing: '0.18em',
              color: 'rgba(255,255,255,0.85)',
              textTransform: 'uppercase',
              marginBottom: 34,
            }}
          >
            MEMPERKENALKAN
          </div>
        </MaskedLine>

        <div
          style={{
            margin: '0 auto',
            width: 264,
            height: 264,
            borderRadius: logoRadius,
            backgroundColor: COLORS.white,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 32px 80px rgba(7, 29, 77, 0.38)',
            transform: `scale(${logoScale})`,
            padding: 24,
          }}
        >
          <Img
            src={staticFile('assets/logo.png')}
            style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 36 }}
          />
        </div>

        <MaskedLine delay={6}>
          <div
            style={{
              marginTop: 40,
              fontSize: 126,
              fontWeight: 900,
              letterSpacing: '-0.04em',
              color: COLORS.white,
              lineHeight: 1.0,
            }}
          >
            HamPNS
          </div>
        </MaskedLine>

        <MaskedLine delay={11}>
          <div
            style={{
              marginTop: 12,
              fontSize: 36,
              fontWeight: 600,
              color: 'rgba(255,255,255,0.9)',
              letterSpacing: '0.02em',
            }}
          >
            by <strong style={{ fontWeight: 900, color: COLORS.white }}>Herta Devlabs</strong>
          </div>
        </MaskedLine>

        <MaskedLine delay={15}>
          <div
            style={{
              marginTop: 28,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              backgroundColor: 'rgba(255,255,255,0.16)',
              borderRadius: 9999,
              padding: '15px 34px',
              color: COLORS.white,
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            <WifiOff size={28} strokeWidth={2.3} />
            <span>100% Offline · Gratis Tanpa Kuota</span>
          </div>
        </MaskedLine>
      </div>

      {frame >= 45 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: COLORS.lightWinCanvas,
            transform: `translateY(${wipeY}%)`,
            zIndex: 10,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * SCENE 3 (5.0s - 10.0s | 150 frames = 10 exact beats)
 * Beat 10 (0f): Windows 3-Pane rises
 * Beat 12/13/14 (30f, 45f, 60f): 3 advantage pills pop one-per-beat
 * Beat 15 (75f = 7.5s global): EXACT CLAP + CLICK SFX = Cursor clicks "+ Tryout Penuh"!
 * Beat 19 (135f-150f): Riser + Horizontal Dark Wipe lands exact on Beat 20!
 */
export const Scene3WindowsShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame,
    fps,
    config: SPRING_TACTILE,
  });

  const camScale = interpolate(frame, [0, 45, 90, 135], [0.92, 1.02, 1.32, 1.24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });
  const camX = interpolate(frame, [0, 45, 90, 135], [0, 40, -110, 80], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });
  const camY = interpolate(frame, [0, 45, 90, 135], [40, 0, -40, 20], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });

  // Exact click on local frame 75 (= 7.50s global, synced to Clap + Click SFX!)
  const cursorX = interpolate(frame, [45, 74], [840, 620], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });
  const cursorY = interpolate(frame, [45, 74], [1220, 835], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });
  const cursorOpacity = interpolate(frame, [42, 48, 126, 134], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const clickDip =
    frame >= 74 && frame <= 82
      ? interpolate(frame, [74, 77, 82], [1, 0.84, 1], { extrapolateRight: 'clamp' })
      : 1;
  const rippleScale = interpolate(frame, [75, 95], [0.2, 2.9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });
  const rippleOpacity = interpolate(frame, [75, 95], [0.8, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const wipeX = interpolate(frame, [135, 150], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });

  const badges = ['Tampilan Mirip CAT BKN', 'Pintasan Keyboard', '100% Tanpa Internet'];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.lightWinCanvas,
        fontFamily: FONT_FAMILY,
        padding: '110px 56px 90px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ textAlign: 'center', zIndex: 3 }}>
        <MaskedLine delay={0}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              backgroundColor: COLORS.blueSoft,
              color: COLORS.blue,
              padding: '12px 28px',
              borderRadius: 9999,
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            <Monitor size={28} strokeWidth={2.4} />
            <span>UNTUK LAPTOP WINDOWS</span>
          </div>
        </MaskedLine>

        <MaskedLine delay={5}>
          <div
            style={{
              marginTop: 22,
              fontSize: 78,
              fontWeight: 300,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
              color: COLORS.ink,
            }}
          >
            Layar Lega <strong style={{ fontWeight: 900, color: COLORS.blue }}>Fokus</strong>
          </div>
        </MaskedLine>

        <MaskedLine delay={10}>
          <div
            style={{
              fontSize: 66,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              color: COLORS.ink,
            }}
          >
            Simulasi CAT BKN
          </div>
        </MaskedLine>
      </div>

      <div
        style={{
          position: 'relative',
          height: 820,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1400,
          zIndex: 2,
        }}
      >
        <div
          style={{
            width: 960,
            borderRadius: 28,
            overflow: 'hidden',
            backgroundColor: COLORS.white,
            boxShadow:
              '0 34px 90px rgba(15, 35, 95, 0.16), 0 0 0 1px rgba(15, 35, 95, 0.08)',
            transform: `translate(${camX}px, ${camY}px) scale(${
              interpolate(cardEnter, [0, 1], [0.85, 1]) * camScale
            }) rotateY(${interpolate(frame, [0, 60, 135], [-8, 0, 5])}deg)`,
          }}
        >
          <div
            style={{
              height: 44,
              backgroundColor: COLORS.white,
              borderBottom: '1px solid #E5EAF2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Img
                src={staticFile('assets/logo.png')}
                style={{ width: 22, height: 22, borderRadius: 6 }}
              />
              <span style={{ fontSize: 15, fontWeight: 700, color: COLORS.ink }}>
                HamPNS · Simulasi CAT SKD
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#E2E8F0' }} />
              <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#E2E8F0' }} />
              <span style={{ width: 12, height: 12, borderRadius: '50%', background: COLORS.blue }} />
            </div>
          </div>

          <Img
            src={staticFile('assets/win-dashboard.png')}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>

        {frame >= 75 && (
          <div
            style={{
              position: 'absolute',
              bottom: 70,
              right: 26,
              backgroundColor: COLORS.blue,
              color: COLORS.white,
              borderRadius: 9999,
              padding: '18px 34px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontSize: 28,
              fontWeight: 800,
              boxShadow: '0 22px 48px rgba(11, 87, 208, 0.35)',
              transform: `scale(${spring({
                frame: frame - 75,
                fps,
                config: SPRING_SNAPPY,
              })})`,
            }}
          >
            <ClipboardCheck size={30} />
            <span>110 Soal CAT Siap!</span>
          </div>
        )}
      </div>

      {cursorOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            left: cursorX,
            top: cursorY,
            zIndex: 6,
            opacity: cursorOpacity,
            pointerEvents: 'none',
          }}
        >
          {frame >= 75 && (
            <div
              style={{
                position: 'absolute',
                left: -26,
                top: -26,
                width: 60,
                height: 60,
                borderRadius: '50%',
                border: `4px solid ${COLORS.blue}`,
                transform: `scale(${rippleScale})`,
                opacity: rippleOpacity,
              }}
            />
          )}
          <div style={{ transform: `scale(${clickDip})` }}>
            <MousePointer2
              size={52}
              fill={COLORS.ink}
              color={COLORS.white}
              strokeWidth={2}
            />
          </div>
        </div>
      )}

      {/* 3 Advantage Pills popping on exact beats 12 (30f), 13 (45f), 14 (60f) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 16,
          zIndex: 3,
        }}
      >
        {badges.map((label, idx) => {
          const sp = spring({
            frame: Math.max(0, frame - (30 + idx * 15)),
            fps,
            config: SPRING_TACTILE,
          });
          return (
            <div
              key={label}
              style={{
                backgroundColor: COLORS.white,
                color: COLORS.ink,
                borderRadius: 9999,
                padding: '16px 30px',
                fontSize: 26,
                fontWeight: 700,
                boxShadow: '0 10px 28px rgba(15, 35, 95, 0.08)',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                transform: `translateY(${interpolate(sp, [0, 1], [35, 0])}px)`,
                opacity: sp,
              }}
            >
              <CheckCircle2 size={24} color={COLORS.blue} />
              <span>{label}</span>
            </div>
          );
        })}
      </div>

      {frame >= 135 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: COLORS.darkCanvas,
            transform: `translateX(${wipeX}%)`,
            zIndex: 10,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * SCENE 4 (10.0s - 15.0s | 150 frames = 10 exact beats)
 * Beat 20 (0f): 3D Phone rises with Onboarding
 * Beat 23 (45f): Clap -> Slides cleanly to Tactile UI Dashboard
 * Beat 25 (75f): Kick -> Z-Depth Card 1 pops out
 * Beat 26 (90f): Clap -> Z-Depth Card 2 pops out
 * Beats 28-29 (120f-150f): Snare Roll Build-Up -> Phone zooms in toward the BIG DROP at Beat 30!
 */
export const Scene4MobileShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = useBeatPulse(frame, 0.022);

  const phoneSpring = spring({
    frame,
    fps,
    config: SPRING_TACTILE,
  });

  const rotY = interpolate(frame, [0, 30, 90, 120, 150], [22, -6, 4, 0, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });
  const rotX = interpolate(frame, [0, 30], [16, 2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });
  const phoneY = interpolate(phoneSpring, [0, 1], [340, 0]);

  // Snare-roll build-up zoom punch into the 15.0s drop (frames 120 - 150)
  const buildupZoom = interpolate(frame, [120, 150], [1, 1.16], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });

  const showDashboard = frame >= 45;
  const dashSlide = interpolate(frame, [45, 57], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  const breakoutSpring = spring({
    frame: Math.max(0, frame - 75),
    fps,
    config: SPRING_TACTILE,
  });

  const pillSpring2 = spring({
    frame: Math.max(0, frame - 90),
    fps,
    config: SPRING_SNAPPY,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.darkCanvas,
        fontFamily: FONT_FAMILY,
        padding: '105px 56px 86px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '38%',
          left: '50%',
          width: 760,
          height: 760,
          transform: `translate(-50%, -50%) scale(${pulse * buildupZoom})`,
          background: `radial-gradient(circle, ${COLORS.blue}48 0%, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />

      <div style={{ textAlign: 'center', zIndex: 3 }}>
        <MaskedLine delay={0}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              backgroundColor: 'rgba(59, 130, 246, 0.18)',
              border: '1px solid rgba(59, 130, 246, 0.4)',
              color: '#93C5FD',
              padding: '12px 28px',
              borderRadius: 9999,
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            <Smartphone size={28} strokeWidth={2.4} />
            <span>UNTUK HP ANDROID</span>
          </div>
        </MaskedLine>

        <MaskedLine delay={5}>
          <div
            style={{
              marginTop: 22,
              fontSize: 78,
              fontWeight: 300,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
              color: COLORS.white,
            }}
          >
            Belajar <strong style={{ fontWeight: 900, color: COLORS.blueBright }}>Di Mana Saja</strong>
          </div>
        </MaskedLine>
      </div>

      <div
        style={{
          position: 'relative',
          height: 1120,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1600,
          zIndex: 2,
          transform: `scale(${buildupZoom})`,
        }}
      >
        <div
          style={{
            width: 490,
            height: 1020,
            borderRadius: 64,
            backgroundColor: '#1E293B',
            padding: 16,
            boxShadow:
              '0 44px 110px rgba(0, 0, 0, 0.65), 0 0 0 2px rgba(255,255,255,0.12)',
            transform: `translateY(${phoneY}px) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: 50,
              overflow: 'hidden',
              backgroundColor: COLORS.lightMobCanvas,
            }}
          >
            <Img
              src={staticFile('assets/mob-onboarding.png')}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />

            {showDashboard && (
              <Img
                src={staticFile('assets/mob-dashboard.png')}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `translateY(${dashSlide}%)`,
                }}
              />
            )}
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 16,
            top: 250,
            backgroundColor: COLORS.blue,
            color: COLORS.white,
            borderRadius: 30,
            padding: '24px 30px',
            boxShadow: '0 26px 60px rgba(11, 87, 208, 0.5)',
            transform: `scale(${breakoutSpring * pulse}) translateY(${interpolate(
              breakoutSpring,
              [0, 1],
              [60, 0],
            )}px) rotate(-3deg)`,
            opacity: breakoutSpring,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Target size={30} />
            <span style={{ fontSize: 24, fontWeight: 600, opacity: 0.9 }}>Tanpa Kuota</span>
          </div>
          <div style={{ fontSize: 40, fontWeight: 900, marginTop: 6 }}>Ringan 5,3 MB</div>
        </div>

        <div
          style={{
            position: 'absolute',
            right: 14,
            bottom: 210,
            backgroundColor: COLORS.white,
            color: COLORS.inkDark,
            borderRadius: 30,
            padding: '22px 28px',
            boxShadow: '0 28px 65px rgba(0, 0, 0, 0.45)',
            transform: `scale(${pillSpring2}) translateY(${interpolate(
              pillSpring2,
              [0, 1],
              [60, 0],
            )}px) rotate(2.5deg)`,
            opacity: pillSpring2,
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 600, color: '#7A7A82' }}>Nyaman di HP</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: COLORS.inkDark, marginTop: 4 }}>
            Latihan 5 Menit
          </div>
          <div style={{ marginTop: 8, display: 'flex', gap: 10, alignItems: 'center' }}>
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: COLORS.blue,
              }}
            />
            <span style={{ fontSize: 20, fontWeight: 700, color: COLORS.blue }}>
              Langsung Pembahasan
            </span>
          </div>
        </div>
      </div>

      <div
        style={{
          textAlign: 'center',
          fontSize: 30,
          fontWeight: 500,
          color: 'rgba(255,255,255,0.75)',
          zIndex: 3,
        }}
      >
        Belajar cepat kapan saja · Nyaman satu tangan
      </div>
    </AbsoluteFill>
  );
};
