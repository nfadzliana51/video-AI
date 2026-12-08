import React from 'react';
import {Composition} from 'remotion';
import {BigHomeExpo} from './BigHomeExpo';
import tl from './timeline.json';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="BigHomeExpo"
    component={BigHomeExpo}
    durationInFrames={tl.durationInFrames}
    fps={tl.fps}
    width={tl.width}
    height={tl.height}
  />
);
