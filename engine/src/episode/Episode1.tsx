import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CUES, DURATION, FPS, SFX, frameSvg} from './ep1.ts';
import {voiceFromTiming, type VoiceLine} from '../sequence/catClue.ts';
import {Caption, JA_FONT} from '../sequence/Captions.tsx';

/** Episode 1, さいふがない！ Voice audio is optional (timing null = silent draft); SFX are optional too. */
/** final: the reviewed, approved master. It drops the DRAFT label and requires voices. */
export type Episode1Props = {timing: {lines: VoiceLine[]} | null; audioDir?: string; sfx?: boolean; final?: boolean};
export const Episode1: React.FC<Episode1Props> = ({timing, audioDir = 'audio/ep1', sfx = false, final = false}) => {
  if (final && (!timing || !sfx)) throw new Error('The final master needs voice timing and SFX');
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
      {sfx ? SFX.map(s => (
        <Sequence key={s.file} from={Math.round(s.at * fps)} durationInFrames={Math.round(2.5 * fps)}>
          <Audio src={staticFile(s.file)} volume={s.volume} />
        </Sequence>
      )) : null}
      {final ? null : <div style={{position: 'absolute', top: 24, right: 32, fontFamily: JA_FONT, fontSize: 22, color: 'rgba(58,53,50,0.55)'}}>{voice ? 'DRAFT · kana script and synthetic voices pending fluent review' : 'DRAFT · kana script pending fluent review · no audio'}</div>}
    </AbsoluteFill>
  );
};
export const EPISODE1_FRAMES = Math.round(DURATION * FPS);
