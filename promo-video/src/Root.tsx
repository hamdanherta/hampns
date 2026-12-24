import React from 'react';
import { Composition } from 'remotion';
import { HamPNSVideo } from './HamPNSVideo';
import { FPS, TOTAL_FRAMES } from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="HamPNSIntro"
      component={HamPNSVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
