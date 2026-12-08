import React from 'react';
import {Composition} from 'remotion';
import {PilotProof} from './PilotProof';
export const Root: React.FC = () => <Composition id="PilotProof" component={PilotProof} durationInFrames={450} fps={30} width={1920} height={1080}/>;