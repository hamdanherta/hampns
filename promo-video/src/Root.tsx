import React from 'react';
import { Composition } from 'remotion';
import { HamPNSIntro } from './HamPNSIntro';
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from './tokens';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="HamPNSIntro"
      component={HamPNSIntro}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
