import React from 'react';
import { Composition } from 'remotion';
import { HamPNSVideo } from './HamPNSVideo';
import { FPS, HEIGHT, TIMELINE, WIDTH } from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="HamPNSIntro"
      component={HamPNSVideo}
      durationInFrames={TIMELINE.totalFrames}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
