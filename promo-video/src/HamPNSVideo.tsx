import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { loadFont as loadJakarta } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';
import { COLORS, SCENES } from './theme';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2Hero } from './scenes/Scene2Hero';
import { Scene3CatSim } from './scenes/Scene3CatSim';
import { Scene4Categories } from './scenes/Scene4Categories';
import { Scene5Strobe } from './scenes/Scene5Strobe';
import { Scene6Analytics } from './scenes/Scene6Analytics';
import { Scene7Platforms } from './scenes/Scene7Platforms';
import { Scene8Outro } from './scenes/Scene8Outro';

loadJakarta('normal', {
  weights: ['300', '400', '500', '600', '700', '800'],
  subsets: ['latin'],
});

loadMono('normal', {
  weights: ['600', '700', '800'],
  subsets: ['latin'],
});

export const HamPNSVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.canvasLight }}>
      {/* Beat-synced 128 BPM Energetic Soundtrack + Frame-Accurate SFX */}
      <Audio src={staticFile('soundtrack.wav')} volume={1} />

      {/* Scene 1: Hook & Chaos to Solution (Bars 0 -> 2.5) */}
      <Sequence from={SCENES.s1Hook.start} durationInFrames={SCENES.s1Hook.end - SCENES.s1Hook.start}>
        <Scene1Hook />
      </Sequence>

      {/* Scene 2: Hero Brand Reveal (Bars 2.5 -> 4.5) */}
      <Sequence from={SCENES.s2Hero.start} durationInFrames={SCENES.s2Hero.end - SCENES.s2Hero.start}>
        <Scene2Hero />
      </Sequence>

      {/* Scene 3: Interactive CAT Simulation (Bars 4.5 -> 7.5) */}
      <Sequence from={SCENES.s3Cat.start} durationInFrames={SCENES.s3Cat.end - SCENES.s3Cat.start}>
        <Scene3CatSim />
      </Sequence>

      {/* Scene 4: 21 Categories & Unlimited Generator (Bars 7.5 -> 10.5) */}
      <Sequence
        from={SCENES.s4Categories.start}
        durationInFrames={SCENES.s4Categories.end - SCENES.s4Categories.start}
      >
        <Scene4Categories />
      </Sequence>

      {/* Scene 5: Rapid-Fire Beat Strobe (Bars 10.5 -> 12.5) */}
      <Sequence
        from={SCENES.s5Strobe.start}
        durationInFrames={SCENES.s5Strobe.end - SCENES.s5Strobe.start}
      >
        <Scene5Strobe />
      </Sequence>

      {/* Scene 6: Score Analytics & Passing Grade (Bars 12.5 -> 15.5) */}
      <Sequence
        from={SCENES.s6Analytics.start}
        durationInFrames={SCENES.s6Analytics.end - SCENES.s6Analytics.start}
      >
        <Scene6Analytics />
      </Sequence>

      {/* Scene 7: 2 Platform Versions (Windows & Android) (Bars 15.5 -> 18.5) */}
      <Sequence
        from={SCENES.s7Platforms.start}
        durationInFrames={SCENES.s7Platforms.end - SCENES.s7Platforms.start}
      >
        <Scene7Platforms />
      </Sequence>

      {/* Scene 8: Dedicated Logo Animation, Credit & CTA Outro (Bars 18.5 -> 22.0) */}
      <Sequence
        from={SCENES.s8Outro.start}
        durationInFrames={SCENES.s8Outro.end - SCENES.s8Outro.start}
      >
        <Scene8Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
