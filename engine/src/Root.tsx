import React from 'react';
import {Composition} from 'remotion';
import {PilotProof} from './PilotProof';
import {PropProof} from './PropProof';
import {FullPilot} from './FullPilot';
import {LearningEdition,defaultSegments,editionFrames} from './LearningEdition';
export const Root: React.FC = () => <><Composition id="PilotProof" component={PilotProof} durationInFrames={450} fps={30} width={1920} height={1080}/><Composition id="PropProof" component={PropProof} durationInFrames={300} fps={30} width={1920} height={1080}/><Composition id="FullPilot" component={FullPilot} durationInFrames={9000} fps={30} width={1920} height={1080} defaultProps={{mode:'bilingual'}}/><Composition id="LearningEdition" component={LearningEdition} durationInFrames={9000} fps={30} width={1920} height={1080} defaultProps={{segments:defaultSegments}} calculateMetadata={({props})=>({durationInFrames:editionFrames(props.segments,30)})}/></>;