import React from 'react';
import { THEME } from '../theme';

/* ============================================================================
   1. Realistic Thin-Bezel Smartphone (NO decorative outer pastel boxes!)
   ============================================================================ */
export const SleekPhone: React.FC<{
  width?: number;
  height?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ width = 460, height = 940, children, style }) => {
  const radius = Math.round(width * 0.115);
  const bezel = Math.round(width * 0.026);

  return (
    <div
      style={{
        width,
        height,
        borderRadius: radius,
        padding: bezel,
        background: 'linear-gradient(145deg, #1E293B 0%, #0F172A 60%, #1E293B 100%)',
        boxShadow: `${THEME.shadowDevice}, inset 0 0 0 2px rgba(255,255,255,0.14)`,
        position: 'relative',
        flexShrink: 0,
        ...style,
      }}
    >
      {/* Inner screen */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: radius - bezel,
          backgroundColor: THEME.bgSurface,
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Realistic Mobile Status Bar + Dynamic Island */}
        <div
          style={{
            height: 46,
            padding: '0 26px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: THEME.bgCanvas,
            flexShrink: 0,
            position: 'relative',
            zIndex: 10,
          }}
        >
          <span
            style={{
              fontFamily: THEME.fontFamily,
              fontSize: 15,
              fontWeight: 700,
              color: THEME.inkPrimary,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            09:41
          </span>

          {/* Dynamic Island */}
          <div
            style={{
              width: Math.round(width * 0.25),
              height: 24,
              borderRadius: 999,
              backgroundColor: '#0B0F1A',
            }}
          />

          {/* Crisp Vector Signal + Battery */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <svg width="16" height="12" viewBox="0 0 16 12" fill={THEME.inkPrimary}>
              <rect x="0" y="7" width="3" height="5" rx="1" />
              <rect x="4.5" y="4.5" width="3" height="7.5" rx="1" />
              <rect x="9" y="2" width="3" height="10" rx="1" />
              <rect x="13" y="0" width="3" height="12" rx="1" opacity="0.35" />
            </svg>
            <svg width="22" height="12" viewBox="0 0 24 12" fill="none">
              <rect
                x="1"
                y="1"
                width="19"
                height="10"
                rx="3"
                stroke={THEME.inkPrimary}
                strokeWidth="1.6"
              />
              <rect x="3.2" y="3.2" width="14.5" height="5.6" rx="1.4" fill={THEME.inkPrimary} />
              <rect x="21.5" y="4" width="2" height="4" rx="1" fill={THEME.inkPrimary} />
            </svg>
          </div>
        </div>

        {/* App Viewport */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>{children}</div>

        {/* Subtle Studio Glass Reflection */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(125deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 34%, transparent 55%)',
            pointerEvents: 'none',
            zIndex: 20,
          }}
        />
      </div>
    </div>
  );
};

/* ============================================================================
   2. Minimal Studio Desktop Monitor (Windows Desktop 3-Pane Showcase)
   ============================================================================ */
export const StudioMonitor: React.FC<{
  width?: number;
  height?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ width = 880, height = 560, children, style }) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        ...style,
      }}
    >
      {/* Display Panel */}
      <div
        style={{
          width,
          height,
          borderRadius: 24,
          padding: 12,
          background: 'linear-gradient(155deg, #1E293B 0%, #0F172A 100%)',
          boxShadow: `${THEME.shadowDevice}, inset 0 0 0 1.5px rgba(255,255,255,0.16)`,
          position: 'relative',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 14,
            backgroundColor: THEME.bgSurface,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
          }}
        >
          {/* Minimal Windows Titlebar */}
          <div
            style={{
              height: 30,
              padding: '0 14px',
              backgroundColor: THEME.bgCanvas,
              borderBottom: `1px solid ${THEME.borderHairline}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  background: THEME.accentGradient,
                }}
              />
              <span
                style={{
                  fontFamily: THEME.fontFamily,
                  fontSize: 11,
                  fontWeight: 700,
                  color: THEME.inkPrimary,
                }}
              >
                HamPNS — Windows Desktop
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div style={{ width: 9, height: 1.5, backgroundColor: THEME.inkMuted }} />
              <div
                style={{
                  width: 8,
                  height: 8,
                  border: `1.4px solid ${THEME.inkMuted}`,
                  borderRadius: 1.5,
                }}
              />
              <div style={{ width: 9, height: 1.5, backgroundColor: THEME.inkMuted, transform: 'rotate(45deg)' }} />
            </div>
          </div>

          <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>{children}</div>
        </div>
      </div>

      {/* Minimal Aluminum Stand */}
      <div
        style={{
          width: 112,
          height: 54,
          background: 'linear-gradient(180deg, #CBD5E1 0%, #E2E8F0 55%, #94A3B8 100%)',
          clipPath: 'polygon(14% 0%, 86% 0%, 100% 100%, 0% 100%)',
        }}
      />
      <div
        style={{
          width: 240,
          height: 10,
          borderRadius: 999,
          background: 'linear-gradient(90deg, #CBD5E1 0%, #F1F5F9 50%, #CBD5E1 100%)',
          boxShadow: '0 12px 24px rgba(15, 29, 58, 0.16)',
        }}
      />
    </div>
  );
};
