import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import {
  Scene1Hook,
  Scene2BrandReveal,
  Scene3WindowsShowcase,
  Scene4MobileShowcase,
} from './scenes/ScenesPart1';
import {
  Scene5FeatureStrobe,
  Scene6LiveDataDemo,
  Scene7DualPlatform,
  Scene8EndCard,
} from './scenes/ScenesPart2';
import { COLORS } from './tokens';

/**
 * HamPNS Introducing Motion Graphic (9:16 Portrait, 1080x1920, 30fps, 900 frames = 30.00s exact)
 * 100% Beat-Synced ke 120 BPM (1 beat = 0.50s = 15 frames tepat, 0 drift!)
 */
export const HamPNSIntro: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.lightWinCanvas }}>
      <Audio src={staticFile('assets/bgm.wav')} volume={0.86} />

      {/* 1. Hook (0.0s - 3.0s | 6 beats: 0..90) */}
      <Sequence from={0} durationInFrames={90}>
        <Scene1Hook />
      </Sequence>

      {/* 2. Brand Morph Reveal + by Herta Devlabs (3.0s - 5.0s | 4 beats: 90..150) */}
      <Sequence from={90} durationInFrames={60}>
        <Scene2BrandReveal />
      </Sequence>

      {/* 3. Windows .EXE 3-Pane Showcase (5.0s - 10.0s | 10 beats: 150..300) */}
      <Sequence from={150} durationInFrames={150}>
        <Scene3WindowsShowcase />
      </Sequence>

      {/* 4. Mobile .APK Tactile Showcase + Build-Up (10.0s - 15.0s | 10 beats: 300..450) */}
      <Sequence from={300} durationInFrames={150}>
        <Scene4MobileShowcase />
      </Sequence>

      {/* 5. THE DROP: Rapid-Fire 6-Beat Strobe (15.0s - 18.0s | 6 beats: 450..540) */}
      <Sequence from={450} durationInFrames={90}>
        <Scene5FeatureStrobe />
      </Sequence>

      {/* 6. Live Matrix Scan + Rolling Score + Chart (18.0s - 23.0s | 10 beats: 540..690) */}
      <Sequence from={540} durationInFrames={150}>
        <Scene6LiveDataDemo />
      </Sequence>

      {/* 7. Dual-Platform Advantage + Auto-Update Click (23.0s - 26.0s | 6 beats: 690..780) */}
      <Sequence from={690} durationInFrames={90}>
        <Scene7DualPlatform />
      </Sequence>

      {/* 8. Finale End Card: by Herta Devlabs + portoda.my.id (26.0s - 30.0s | 8 beats: 780..900) */}
      <Sequence from={780} durationInFrames={120}>
        <Scene8EndCard />
      </Sequence>
    </AbsoluteFill>
  );
};
