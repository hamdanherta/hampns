import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { loadFont } from '@remotion/google-fonts/PlusJakartaSans';
import { TIMELINE, THEME } from './theme';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2Hero } from './scenes/Scene2Hero';
import { Scene3CatSim } from './scenes/Scene3CatSim';
import { Scene4FeaturesWheel } from './scenes/Scene4FeaturesWheel';
import { Scene5Scale } from './scenes/Scene5Scale';
import { Scene6Platforms } from './scenes/Scene6Platforms';
import { Scene7UpdateHow } from './scenes/Scene7UpdateHow';
import { Scene8Outro } from './scenes/Scene8Outro';

loadFont('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
});

export const HamPNSVideo: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.bgCanvas,
        fontFamily: THEME.fontFamily,
        overflow: 'hidden',
      }}
    >
      {/* Mastered Audio: Expressive Cloned Voiceover + 120 BPM Upbeat BGM (Sidechain Ducked) + Frame-Accurate SFX */}
      <Audio src={staticFile('soundtrack.wav')} volume={1} />

      <Sequence from={TIMELINE.s1.from} durationInFrames={TIMELINE.s1.dur}>
        <Scene1Hook />
      </Sequence>

      <Sequence from={TIMELINE.s2.from} durationInFrames={TIMELINE.s2.dur}>
        <Scene2Hero />
      </Sequence>

      <Sequence from={TIMELINE.s3.from} durationInFrames={TIMELINE.s3.dur}>
        <Scene3CatSim />
      </Sequence>

      <Sequence from={TIMELINE.s4.from} durationInFrames={TIMELINE.s4.dur}>
        <Scene4FeaturesWheel />
      </Sequence>

      <Sequence from={TIMELINE.s5.from} durationInFrames={TIMELINE.s5.dur}>
        <Scene5Scale />
      </Sequence>

      <Sequence from={TIMELINE.s6.from} durationInFrames={TIMELINE.s6.dur}>
        <Scene6Platforms />
      </Sequence>

      <Sequence from={TIMELINE.s7.from} durationInFrames={TIMELINE.s7.dur}>
        <Scene7UpdateHow />
      </Sequence>

      <Sequence from={TIMELINE.s8.from} durationInFrames={TIMELINE.s8.dur}>
        <Scene8Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
