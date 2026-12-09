import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CUES, SEQUENCE_END, SFX, frameSvg, speechEnd} from './ep2.ts';
import {MUSIC} from './mix.ts';
import {voiceFromTiming, type VoiceLine} from '../sequence/catClue.ts';
import {Caption, JA_FONT} from '../sequence/Captions.tsx';

/**
 * Episode 2, いくらですか？ Currently the Gate D sequence (0 to SEQUENCE_END): outside the shop, walking in, lines 1-6.
 * Voice timing null = silent draft. Always labelled DRAFT until the owner approves the episode.
 */
export type Episode2Props = {timing: {lines: VoiceLine[]} | null; audioDir?: string; sfx?: boolean; music?: boolean};
export const EPISODE2_END = SEQUENCE_END;
/** Original yo-pentatonic plucked-string tune (engine/scripts/make-music-ep2.py), same level and ducking as Episode 1's piano. */
export const EP2_MUSIC = 'music/konbini.wav';
export const Episode2: React.FC<Episode2Props> = ({timing, audioDir = 'audio/ep2', sfx = false, music = false}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const voice = useMemo(() => timing ? voiceFromTiming(timing) : undefined, [timing]);
  const speech = useMemo<[number, number][]>(() => CUES.map(c => [c.speech, speechEnd(c, voice)]), [voice]);
  const svg = useMemo(() => frameSvg(t, voice), [t, voice]);
  const cue = CUES.find(c => t >= c.start && t < c.end);
  return (
    <AbsoluteFill style={{background: '#F3F6EF'}}>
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
      {music ? <Audio src={staticFile(EP2_MUSIC)} volume={(f: number) => gain(f / fps, speech)} /> : null}
      <div style={{position: 'absolute', top: 24, right: 32, fontFamily: JA_FONT, fontSize: 22, color: 'rgba(58,53,50,0.55)'}}>DRAFT · Gate D sequence · pending owner review</div>
    </AbsoluteFill>
  );
};
/** Episode 1's ducking rule (mix.ts), with fades at this timeline's own ends. */
function gain(t: number, speech: [number, number][]): number {
  let near = 0;
  for (const [a, b] of speech) near = Math.max(near, Math.min(1, (t - (a - MUSIC.ramp)) / MUSIC.ramp, ((b + MUSIC.ramp) - t) / MUSIC.ramp));
  return (MUSIC.base + (MUSIC.duck - MUSIC.base) * Math.max(0, near)) * Math.max(0, Math.min(1, t / MUSIC.fadeIn, (EPISODE2_END - t) / MUSIC.fadeOut));
}
export const EPISODE2_FRAMES = Math.round(EPISODE2_END * 30);
