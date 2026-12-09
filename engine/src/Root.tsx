import React from 'react';
import {Composition} from 'remotion';
import {PilotProof} from './PilotProof';
import {PropProof} from './PropProof';
import {FullPilot} from './FullPilot';
import {LearningEdition,defaultSegments,editionFrames} from './LearningEdition';
import {CatClueSequence,CAT_CLUE_FRAMES} from './sequence/CatClue';
import {Episode1,EPISODE1_FRAMES} from './episode/Episode1';
export const Root: React.FC = () => <><Composition id="PilotProof" component={PilotProof} durationInFrames={450} fps={30} width={1920} height={1080}/><Composition id="PropProof" component={PropProof} durationInFrames={300} fps={30} width={1920} height={1080}/><Composition id="FullPilot" component={FullPilot} durationInFrames={9000} fps={30} width={1920} height={1080} defaultProps={{mode:'bilingual'}}/><Composition id="LearningEdition" component={LearningEdition} durationInFrames={9000} fps={30} width={1920} height={1080} defaultProps={{segments:defaultSegments}} calculateMetadata={({props})=>({durationInFrames:editionFrames(props.segments,30)})}/><Composition id="CatClueSequence" component={CatClueSequence} durationInFrames={CAT_CLUE_FRAMES} fps={30} width={1920} height={1080} defaultProps={{timing:null}}/><Composition id="Episode1" component={Episode1} durationInFrames={EPISODE1_FRAMES} fps={30} width={1920} height={1080} defaultProps={{timing:null,recapTiming:null,sfx:false,music:false}}/></>;