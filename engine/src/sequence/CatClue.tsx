import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CUES, FPS, frameSvg, voiceFromTiming, type VoiceLine} from './catClue.ts';
import {Caption, JA_FONT} from './Captions.tsx';

export type CatClueProps = {timing: {lines: VoiceLine[]} | null; audioDir?: string};
export const CatClueSequence: React.FC<CatClueProps> = ({timing, audioDir = 'audio/cat-clue'}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const voice = useMemo(() => timing ? voiceFromTiming(timing) : undefined, [timing]);
  const svg = useMemo(() => frameSvg(t, voice), [t, voice]);
  const cue = CUES.find(c => t >= c.start && t < c.end);
  return (
    <AbsoluteFill style={{background: '#FCEBD2'}}>
      <div style={{position: 'absolute', inset: 0}} dangerouslySetInnerHTML={{__html: svg}} />
      {cue ? <Caption cue={cue} t={t} /> : null}
      {voice ? CUES.filter(c => voice[c.id]).map(c => (
        <Sequence key={c.id} from={Math.round(c.speech * fps)} durationInFrames={Math.ceil(voice[c.id].duration * fps) + 2}>
          <Audio src={staticFile(`${audioDir}/${voice[c.id].audio}`)} />
        </Sequence>
      )) : null}
      <div style={{position: 'absolute', top: 24, right: 32, fontFamily: JA_FONT, fontSize: 22, color: 'rgba(58,53,50,0.55)'}}>{voice ? 'DRAFT · kana script and synthetic voices pending fluent review' : 'DRAFT · kana script pending fluent review · no audio'}</div>
    </AbsoluteFill>
  );
};
export const CAT_CLUE_FRAMES = Math.round(33.5 * FPS);
