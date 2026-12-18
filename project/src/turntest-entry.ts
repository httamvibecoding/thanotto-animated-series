import {registerRoot} from 'remotion';
import {Composition} from 'remotion';
import React from 'react';
import {TurnTest} from './turntest/TurnTest';

const Root = () =>
  React.createElement(Composition, {
    id: 'TurnTest', component: TurnTest, durationInFrames: 1, fps: 30,
    width: 540, height: 960, defaultProps: {turn: 0},
  });
registerRoot(Root);
