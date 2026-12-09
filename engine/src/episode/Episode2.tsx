import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as E2 from './ep2.ts';
import {CUES, STORY_END, SFX, frameSvg, speechEnd} from './ep2.ts';
import * as R2 from './recap2.ts';
import {MUSIC} from './mix.ts';
import {RecapAudio, RecapLayer, type RecapKit} from './Recap.tsx';
import {voiceFromTiming, type VoiceLine} from '../sequence/catClue.ts';
import {Caption, JA_FONT} from '../sequence/Captions.tsx';

/**
 * Episode 2, いくらですか？: the story (0 to STORY_END), then the recap (recap2.ts).
 * Voice timing null = silent draft. final drops the DRAFT label and requires voices (story and recap), SFX and music;
 * it is a technical flag only: publication still needs the owner's approval and fluent review of the final audio.
 */
export type Episode2Props = {timing: {lines: VoiceLine[]} | null; recapTiming?: {lines: VoiceLine[]} | null; audioDir?: string; recapAudioDir?: string; sfx?: boolean; music?: boolean; final?: boolean;
  /** For Shorts: hide the built-in captions, drop all audio (frozen outro), fade music at a clip's edges. */
  captions?: boolean; silent?: boolean; musicWindow?: [number, number]};
export const EPISODE2_END = STORY_END + R2.RECAP_LEN;
/** Original yo-pentatonic plucked-string tune (engine/scripts/make-music-ep2.py), same level and ducking as Episode 1's piano. */
export const EP2_MUSIC = 'music/konbini.wav';
const KIT: RecapKit = {story: {CUES: E2.CUES, STORY_END, frameSvg: E2.frameSvg, speechEnd: E2.speechEnd}, recap: R2 as unknown as RecapKit['recap']};

export const Episode2: React.FC<Episode2Props> = ({timing, recapTiming = null, audioDir = 'audio/ep2', recapAudioDir = 'audio/ep2-recap', sfx = false, music = false, final = false, captions = true, silent = false, musicWindow}) => {
  if (final && (!timing || !recapTiming || !sfx || !music)) throw new Error('The final render needs voice timing (story and recap), SFX and music');
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const voice = useMemo(() => timing ? voiceFromTiming(timing) : undefined, [timing]);
  const recapVoice = useMemo(() => recapTiming ? voiceFromTiming(recapTiming) : undefined, [recapTiming]);
  const speech = useMemo<[number, number][]>(() => {
    const storyDur = (id: number) => { const c = CUES.find(x => x.id === id)!; return speechEnd(c, voice) - c.speech; };
    return [...CUES.map(c => [c.speech, speechEnd(c, voice)] as [number, number]), ...R2.recapSpeech(storyDur, recapVoice).map(([a, b]) => [a + STORY_END, b + STORY_END] as [number, number])];
  }, [voice, recapVoice]);
  const inStory = t < STORY_END, startRecap = Math.round(STORY_END * fps);
  const svg = useMemo(() => inStory ? frameSvg(t, voice) : '', [t, voice, inStory]);
  const cue = inStory ? CUES.find(c => t >= c.start && t < c.end) : undefined;
  return (
    <AbsoluteFill style={{background: '#F3F6EF'}}>
      {inStory ? <div style={{position: 'absolute', inset: 0}} dangerouslySetInnerHTML={{__html: svg}} />
        : <RecapLayer r={t - STORY_END} voice={voice} recapVoice={recapVoice} audioDir={audioDir} recapAudioDir={recapAudioDir} startFrame={startRecap} kit={KIT} />}
      {cue && captions ? <Caption cue={cue} t={t} /> : null}
      {voice && !silent ? CUES.filter(c => voice[c.id]).map(c => (
        <Sequence key={c.id} from={Math.round(c.speech * fps)} durationInFrames={Math.ceil(voice[c.id].duration * fps) + 2}>
          <Audio src={staticFile(`${audioDir}/${voice[c.id].audio}`)} />
        </Sequence>
      )) : null}
      {silent ? null : <RecapAudio startFrame={startRecap} voice={voice} recapVoice={recapVoice} audioDir={audioDir} recapAudioDir={recapAudioDir} kit={KIT} />}
      {sfx && !silent ? SFX.map((s, i) => (
        <Sequence key={`${s.file}${i}`} from={Math.round(s.at * fps)} durationInFrames={Math.round(2.5 * fps)}>
          <Audio src={staticFile(s.file)} volume={s.volume} />
        </Sequence>
      )) : null}
      {music && !silent ? <Audio src={staticFile(EP2_MUSIC)} volume={(f: number) => gain(f / fps, speech) * edgeFade(f / fps, musicWindow)} /> : null}
      {final ? null : <div style={{position: 'absolute', top: 24, right: 32, fontFamily: JA_FONT, fontSize: 22, color: 'rgba(58,53,50,0.55)'}}>DRAFT · pending owner and fluent review</div>}
    </AbsoluteFill>
  );
};
/** Episode 1's ducking rule (mix.ts), with fades at this episode's own ends. */
function gain(t: number, speech: [number, number][]): number {
  let near = 0;
  for (const [a, b] of speech) near = Math.max(near, Math.min(1, (t - (a - MUSIC.ramp)) / MUSIC.ramp, ((b + MUSIC.ramp) - t) / MUSIC.ramp));
  return (MUSIC.base + (MUSIC.duck - MUSIC.base) * Math.max(0, near)) * Math.max(0, Math.min(1, t / MUSIC.fadeIn, (EPISODE2_END - t) / MUSIC.fadeOut));
}
/** 0..1 fade at the edges of a clip window (0.6 s in, 0.8 s out); 1 when there is no window. */
const edgeFade = (t: number, w?: [number, number]) => w ? Math.max(0, Math.min(1, (t - w[0]) / 0.6, (w[1] - t) / 0.8)) : 1;
export const EPISODE2_FRAMES = Math.round(EPISODE2_END * 30);
