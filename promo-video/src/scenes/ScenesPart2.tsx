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
  BellRing,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Globe,
  Grid3X3,
  Monitor,
  MousePointer2,
  RefreshCw,
  Shapes,
  Smartphone,
} from 'lucide-react';
import {
  CAMERA_EASE,
  COLORS,
  EXPO_OUT,
  FONT_FAMILY,
  SPRING_SNAPPY,
  SPRING_TACTILE,
} from '../tokens';
import { useBeatPulse } from './ScenesPart1';

const STROBE_ITEMS = [
  {
    light: '110 Soal',
    bold: 'Tryout CAT',
    sub: 'TWK · TIU · TKP · 100 Menit',
    bg: COLORS.lightWinCanvas,
    fg: COLORS.ink,
    accent: COLORS.blue,
    icon: ClipboardCheck,
  },
  {
    light: 'Deret Tabel',
    bold: 'Matriks 3×3',
    sub: 'Pola angka baru di setiap sesi',
    bg: COLORS.blue,
    fg: COLORS.white,
    accent: COLORS.white,
    icon: Grid3X3,
  },
  {
    light: 'TIU Figural',
    bold: 'Pola Gambar',
    sub: 'Serial · Analogi · Matriks Gambar',
    bg: COLORS.darkCanvas,
    fg: COLORS.white,
    accent: COLORS.blueBright,
    icon: Shapes,
  },
  {
    light: '21 Topik',
    bold: 'Rumus Cepat',
    sub: 'Rangkuman materi & flashcard',
    bg: COLORS.lightMobCanvas,
    fg: COLORS.inkDark,
    accent: COLORS.blue,
    icon: BookOpen,
  },
  {
    light: 'Pengingat',
    bold: 'Alarm Belajar',
    sub: 'Jadwal rutin + nada dering pilihan',
    bg: COLORS.blue,
    fg: COLORS.white,
    accent: COLORS.white,
    icon: BellRing,
  },
  {
    light: 'Skor & Grafik',
    bold: 'Evaluasi Instan',
    sub: 'Pantau progres lulus passing grade',
    bg: COLORS.darkCanvas,
    fg: COLORS.white,
    accent: COLORS.blueBright,
    icon: RefreshCw,
  },
];

/**
 * SCENE 5 (15.0s - 18.0s | 90 frames = 6 EXACT 120 BPM BEATS @ 15f/beat!)
 * Every single feature hard-cuts on an exact Kick + Supersaw Drop hit!
 */
export const Scene5FeatureStrobe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beatLen = 15; // 0.50s exact = 1 beat @ 120 BPM!
  const idx = Math.min(STROBE_ITEMS.length - 1, Math.floor(frame / beatLen));
  const local = frame - idx * beatLen;
  const item = STROBE_ITEMS[idx];
  const Icon = item.icon;

  const snap = spring({
    frame: local,
    fps,
    config: { mass: 0.65, stiffness: 320, damping: 22 },
  });

  const sweepX = interpolate(frame, [81, 90], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: item.bg,
        fontFamily: FONT_FAMILY,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 76px',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 130,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: '0.2em',
          color: item.fg,
          opacity: 0.65,
        }}
      >
        FITUR UNGGULAN · 0{idx + 1}/06
      </div>

      <div
        style={{
          textAlign: 'center',
          transform: `scale(${interpolate(snap, [0, 1], [0.82, 1])})`,
        }}
      >
        <div
          style={{
            margin: '0 auto 44px',
            width: 170,
            height: 170,
            borderRadius: 46,
            backgroundColor:
              item.bg === COLORS.blue
                ? 'rgba(255,255,255,0.18)'
                : item.bg === COLORS.darkCanvas
                  ? 'rgba(59, 130, 246, 0.18)'
                  : COLORS.blueSoft,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: item.accent,
          }}
        >
          <Icon size={86} strokeWidth={2.1} />
        </div>

        <div
          style={{
            fontSize: 82,
            fontWeight: 300,
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
            color: item.fg,
          }}
        >
          {item.light}
        </div>
        <div
          style={{
            fontSize: 102,
            fontWeight: 900,
            lineHeight: 1.02,
            letterSpacing: '-0.04em',
            color: item.accent,
          }}
        >
          {item.bold}
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 32,
            fontWeight: 500,
            color: item.fg,
            opacity: 0.78,
          }}
        >
          {item.sub}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 150,
          left: 84,
          right: 84,
          display: 'flex',
          gap: 14,
        }}
      >
        {STROBE_ITEMS.map((_, sIdx) => {
          const fill = sIdx < idx ? 1 : sIdx > idx ? 0 : Math.min(1, local / beatLen);
          return (
            <div
              key={sIdx}
              style={{
                flex: 1,
                height: 10,
                borderRadius: 9999,
                backgroundColor:
                  item.bg === COLORS.lightWinCanvas || item.bg === COLORS.lightMobCanvas
                    ? 'rgba(15, 29, 58, 0.14)'
                    : 'rgba(255, 255, 255, 0.22)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${fill * 100}%`,
                  height: '100%',
                  backgroundColor: item.accent,
                  borderRadius: 9999,
                }}
              />
            </div>
          );
        })}
      </div>

      {frame >= 81 && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(11, 87, 208, 0.5)',
              transform: `translateX(${sweepX * 1.15}%)`,
              zIndex: 9,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: COLORS.lightWinCanvas,
              transform: `translateX(${sweepX}%)`,
              zIndex: 10,
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};

/**
 * SCENE 6 (18.0s - 23.0s | 150 frames = 10 exact beats)
 * Beat 36-39 (0f-45f): Matrix Scan-Beam sweeps
 * Beat 39-43 (45f-105f): Rolling Score 0 -> 435 & SVG trend line draws
 * Beat 43 (105f = 21.5s global): EXACT CLAP + CHIME SFX = LULUS PG badge pops!
 * Beat 45 (135f-150f): Radial Dark Ring Wipe lands exact on Beat 46!
 */
export const Scene6LiveDataDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scanY = interpolate(frame, [4, 52], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });

  const scoreProgress = interpolate(frame, [45, 105], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });
  const totalScore = Math.round(scoreProgress * 435);
  const twk = Math.round(scoreProgress * 115);
  const tiu = Math.round(scoreProgress * 135);
  const tkp = Math.round(scoreProgress * 185);

  const pathLength = 620;
  const chartOffset = interpolate(frame, [52, 105], [pathLength, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EXPO_OUT,
  });

  // Exact Beat 43 (local 105f = 21.50s global) LULUS PG pop!
  const passBadge = spring({
    frame: Math.max(0, frame - 105),
    fps,
    config: SPRING_SNAPPY,
  });

  const iris = interpolate(frame, [135, 150], [0, 26], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.lightWinCanvas,
        fontFamily: FONT_FAMILY,
        padding: '104px 56px 90px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: '0.18em',
            color: COLORS.blue,
            textTransform: 'uppercase',
          }}
        >
          SOAL ACAK &amp; SKOR LANGSUNG
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 74,
            fontWeight: 300,
            lineHeight: 1.06,
            letterSpacing: '-0.03em',
            color: COLORS.ink,
          }}
        >
          Soal Selalu <strong style={{ fontWeight: 900, color: COLORS.blue }}>Baru</strong>
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          borderRadius: 32,
          overflow: 'hidden',
          backgroundColor: COLORS.white,
          boxShadow: '0 24px 64px rgba(15, 35, 95, 0.1)',
          height: 520,
        }}
      >
        <Img
          src={staticFile('assets/win-matriks.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '70% 25%',
            transform: `scale(${interpolate(frame, [0, 150], [1.05, 1.14])})`,
          }}
        />
        {frame >= 4 && frame <= 56 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: `${scanY}%`,
              height: 6,
              backgroundColor: COLORS.blue,
              boxShadow: `0 0 32px 10px ${COLORS.blue}99`,
            }}
          />
        )}
        <div
          style={{
            position: 'absolute',
            top: 22,
            right: 22,
            backgroundColor: COLORS.blue,
            color: COLORS.white,
            padding: '10px 24px',
            borderRadius: 9999,
            fontSize: 22,
            fontWeight: 800,
          }}
        >
          Pola Baru Tiap Sesi
        </div>
      </div>

      <div
        style={{
          borderRadius: 34,
          backgroundColor: COLORS.white,
          padding: '38px 40px',
          boxShadow: '0 24px 64px rgba(15, 35, 95, 0.09)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: 24, fontWeight: 600, color: COLORS.subtle }}>
              Total Skor SKD
            </div>
            <div
              style={{
                fontSize: 108,
                fontWeight: 900,
                lineHeight: 0.98,
                letterSpacing: '-0.04em',
                color: COLORS.ink,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {totalScore}
              <span style={{ fontSize: 38, fontWeight: 500, color: COLORS.subtle }}> / 550</span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: COLORS.emeraldSoft,
              color: '#065F46',
              borderRadius: 9999,
              padding: '16px 28px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 26,
              fontWeight: 800,
              transform: `scale(${passBadge})`,
            }}
          >
            <CheckCircle2 size={30} color={COLORS.emerald} />
            <span>LULUS PG</span>
          </div>
        </div>

        <div
          style={{
            marginTop: 28,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
          }}
        >
          {[
            { label: 'TWK', val: twk, pg: 'PG 65' },
            { label: 'TIU', val: tiu, pg: 'PG 80' },
            { label: 'TKP', val: tkp, pg: 'PG 166' },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                backgroundColor: COLORS.lightWinCanvas,
                borderRadius: 22,
                padding: '18px 22px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.subtle }}>{s.label}</div>
              <div
                style={{
                  fontSize: 46,
                  fontWeight: 900,
                  color: COLORS.blue,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {s.val}
              </div>
              <div style={{ fontSize: 18, fontWeight: 600, color: COLORS.muted }}>{s.pg}</div>
            </div>
          ))}
        </div>

        <svg
          viewBox="0 0 600 130"
          style={{ width: '100%', height: 130, marginTop: 26, overflow: 'visible' }}
        >
          <path
            d="M 10 112 C 110 105, 150 75, 230 72 C 310 68, 360 44, 440 38 C 510 32, 545 14, 590 10"
            fill="none"
            stroke={COLORS.blueSoft}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 10 112 C 110 105, 150 75, 230 72 C 310 68, 360 44, 440 38 C 510 32, 545 14, 590 10"
            fill="none"
            stroke={COLORS.blue}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={pathLength}
            strokeDashoffset={chartOffset}
          />
          <circle cx="590" cy="10" r="11" fill={COLORS.blue} opacity={frame >= 105 ? 1 : 0} />
        </svg>
      </div>

      {iris > 0 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 110,
            height: 110,
            marginLeft: -55,
            marginTop: -55,
            borderRadius: '50%',
            backgroundColor: COLORS.darkCanvas,
            transform: `scale(${iris})`,
            zIndex: 10,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * SCENE 7 (23.0s - 26.0s | 90 frames = 6 exact beats)
 * Beat 46 (0f): Bounding Box + Windows .EXE card
 * Beat 47 (15f): Clap -> Android .APK card
 * Beat 49 (45f = 24.50s global): EXACT CLICK SFX -> Auto-Update turns green!
 * Beat 51 (75f-90f): Pill Sweep lands exact on Beat 52 Finale!
 */
export const Scene7DualPlatform: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const winCard = spring({ frame, fps, config: SPRING_TACTILE });
  const mobCard = spring({ frame: Math.max(0, frame - 15), fps, config: SPRING_TACTILE });

  const clicked = frame >= 45;
  const cursorX = interpolate(frame, [24, 44], [840, 560], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });
  const cursorY = interpolate(frame, [24, 44], [1640, 1455], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });

  const sweepX = interpolate(frame, [75, 90], [-115, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.darkCanvas,
        fontFamily: FONT_FAMILY,
        padding: '120px 60px 100px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ textAlign: 'center', position: 'relative', padding: '36px 28px' }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            border: `2px dashed ${COLORS.blueBright}88`,
            borderRadius: 20,
          }}
        />
        {[
          { top: -9, left: -9 },
          { top: -9, right: -9 },
          { bottom: -9, left: -9 },
          { bottom: -9, right: -9 },
        ].map((c, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              ...c,
              width: 18,
              height: 18,
              backgroundColor: COLORS.white,
              border: `3px solid ${COLORS.blueBright}`,
              borderRadius: 4,
            }}
          />
        ))}
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: '0.18em',
            color: '#93C5FD',
            textTransform: 'uppercase',
          }}
        >
          TERSEDIA DI LAPTOP &amp; HP
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 78,
            fontWeight: 300,
            lineHeight: 1.06,
            letterSpacing: '-0.03em',
            color: COLORS.white,
          }}
        >
          Belajar <strong style={{ fontWeight: 900, color: COLORS.blueBright }}>Lebih Fleksibel</strong>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div
          style={{
            backgroundColor: COLORS.darkSurface,
            border: `1px solid ${COLORS.darkBorder}`,
            borderRadius: 34,
            padding: '38px 40px',
            display: 'flex',
            alignItems: 'center',
            gap: 30,
            transform: `translateX(${interpolate(winCard, [0, 1], [-120, 0])}px)`,
            opacity: winCard,
          }}
        >
          <div
            style={{
              width: 108,
              height: 108,
              borderRadius: 28,
              backgroundColor: COLORS.blue,
              color: COLORS.white,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Monitor size={54} />
          </div>
          <div>
            <div style={{ fontSize: 40, fontWeight: 800, color: COLORS.white }}>
              Versi Laptop Windows
            </div>
            <div style={{ fontSize: 26, color: '#94A3B8', marginTop: 6 }}>
              Simulasi CAT layar penuh &amp; pintasan keyboard
            </div>
          </div>
        </div>

        <div
          style={{
            backgroundColor: COLORS.darkSurface,
            border: `1px solid ${COLORS.darkBorder}`,
            borderRadius: 34,
            padding: '38px 40px',
            display: 'flex',
            alignItems: 'center',
            gap: 30,
            transform: `translateX(${interpolate(mobCard, [0, 1], [120, 0])}px)`,
            opacity: mobCard,
          }}
        >
          <div
            style={{
              width: 108,
              height: 108,
              borderRadius: 28,
              backgroundColor: 'rgba(59, 130, 246, 0.2)',
              color: '#93C5FD',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Smartphone size={54} />
          </div>
          <div>
            <div style={{ fontSize: 40, fontWeight: 800, color: COLORS.white }}>
              Versi HP Android
            </div>
            <div style={{ fontSize: 26, color: '#94A3B8', marginTop: 6 }}>
              Ringan 5,3 MB · Bisa belajar tanpa kuota
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            backgroundColor: clicked ? COLORS.emerald : COLORS.blue,
            color: COLORS.white,
            borderRadius: 9999,
            padding: '26px 52px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 16,
            fontSize: 34,
            fontWeight: 800,
            boxShadow: clicked
              ? '0 22px 54px rgba(16, 185, 129, 0.4)'
              : '0 22px 54px rgba(11, 87, 208, 0.42)',
            transform: `scale(${frame >= 44 && frame <= 50 ? 0.93 : 1})`,
          }}
        >
          {clicked ? <CheckCircle2 size={36} /> : <Download size={36} />}
          <span>{clicked ? 'Pembaruan 1 Klik Siap ✓' : 'Update Soal & Fitur Mudah'}</span>
        </div>
      </div>

      {frame >= 24 && frame <= 68 && (
        <div
          style={{
            position: 'absolute',
            left: cursorX,
            top: cursorY,
            zIndex: 6,
          }}
        >
          <MousePointer2 size={50} fill={COLORS.white} color={COLORS.darkCanvas} />
        </div>
      )}

      {frame >= 75 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: COLORS.blue,
            transform: `translateX(${sweepX}%)`,
            zIndex: 10,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * SCENE 8 (26.0s - 30.0s | 120 frames = 8 exact beats — 4.0s Celebratory Finale)
 * Beat 52 (0f): Finale Chord + Logo + HamPNS + by Herta Devlabs
 * Beat 53 (15f): "Belajar."
 * Beat 54 (30f): "Latihan."
 * Beat 55 (45f): "Lulus."
 * Beat 56 (60f): Clap + Chime -> "Download Sekarang di portoda.my.id" pill pops!
 */
export const Scene8EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = useBeatPulse(frame, 0.024);

  const logoPop = spring({ frame, fps, config: SPRING_TACTILE });
  const ctaPop = spring({ frame: Math.max(0, frame - 60), fps, config: SPRING_SNAPPY });

  const words = [
    { text: 'Belajar.', delay: 15, bold: false },
    { text: 'Latihan.', delay: 30, bold: false },
    { text: 'Lulus.', delay: 45, bold: true },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.blue,
        fontFamily: FONT_FAMILY,
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '170px 56px 130px',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '44%',
          left: '50%',
          width: 920,
          height: 920,
          transform: `translate(-50%, -50%) scale(${interpolate(frame, [0, 120], [0.92, 1.1]) * pulse})`,
          borderRadius: '50%',
          border: '2px solid rgba(255,255,255,0.18)',
        }}
      />

      <div
        style={{
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: '0.2em',
          color: 'rgba(255,255,255,0.85)',
          textTransform: 'uppercase',
          zIndex: 2,
        }}
      >
        SKD CPNS 2026 · WINDOWS &amp; ANDROID
      </div>

      {/* Center Lockup */}
      <div style={{ textAlign: 'center', zIndex: 2, width: '100%' }}>
        <div
          style={{
            margin: '0 auto',
            width: 248,
            height: 248,
            borderRadius: 58,
            backgroundColor: COLORS.white,
            padding: 24,
            boxShadow: '0 34px 90px rgba(6, 26, 70, 0.42)',
            transform: `scale(${logoPop * pulse})`,
          }}
        >
          <Img
            src={staticFile('assets/logo.png')}
            style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 34 }}
          />
        </div>

        <div
          style={{
            marginTop: 40,
            fontSize: 122,
            fontWeight: 900,
            letterSpacing: '-0.04em',
            color: COLORS.white,
            lineHeight: 1.0,
          }}
        >
          HamPNS
        </div>

        <div
          style={{
            marginTop: 14,
            fontSize: 38,
            fontWeight: 600,
            color: 'rgba(255,255,255,0.9)',
          }}
        >
          by <strong style={{ fontWeight: 900, color: COLORS.white }}>Herta Devlabs</strong>
        </div>

        {/* Staggered 3-word tagline synced on Beats 53, 54, 55 */}
        <div
          style={{
            marginTop: 34,
            display: 'flex',
            justifyContent: 'center',
            gap: 20,
            fontSize: 48,
            color: COLORS.white,
          }}
        >
          {words.map((w) => {
            const p = interpolate(frame - w.delay, [0, 9], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: EXPO_OUT,
            });
            return (
              <span
                key={w.text}
                style={{
                  fontWeight: w.bold ? 900 : 300,
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [28, 0])}px)`,
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>

        {/* Pure White Capsule CTA: Download Sekarang di portoda.my.id */}
        <div
          style={{
            marginTop: 58,
            display: 'inline-flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            backgroundColor: COLORS.white,
            color: COLORS.blue,
            borderRadius: 42,
            padding: '28px 54px',
            boxShadow: '0 24px 64px rgba(6, 26, 70, 0.36)',
            transform: `scale(${ctaPop * (frame >= 60 ? pulse : 1)})`,
            opacity: ctaPop,
          }}
        >
          <span
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: COLORS.muted,
              letterSpacing: '0.02em',
            }}
          >
            Download Sekarang di
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Globe size={38} strokeWidth={2.4} color={COLORS.blue} />
            <span
              style={{
                fontSize: 46,
                fontWeight: 900,
                letterSpacing: '-0.02em',
                color: COLORS.blue,
              }}
            >
              portoda.my.id
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Developer Credit */}
      <div style={{ textAlign: 'center', zIndex: 2 }}>
        <div
          style={{
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: '0.16em',
            color: 'rgba(255,255,255,0.74)',
            textTransform: 'uppercase',
          }}
        >
          DIKEMBANGKAN OLEH
        </div>
        <div
          style={{
            marginTop: 8,
            fontSize: 32,
            fontWeight: 800,
            color: COLORS.white,
          }}
        >
          Herta Devlabs · by Hamdani
        </div>
      </div>
    </AbsoluteFill>
  );
};
