import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as E6 from './ep6.ts';
import {CUES, STORY_END, SFX, frameSvg, speechEnd} from './ep6.ts';
import * as R6 from './recap6.ts';
import {MUSIC, edgeFade} from './mix.ts';
import {RecapAudio, RecapLayer, type RecapKit} from './Recap.tsx';
import {voiceFromTiming, type VoiceLine} from '../sequence/catClue.ts';
import {Caption, JA_FONT} from '../sequence/Captions.tsx';

/**
 * Episode 6, なにが ほしいですか？: the story (0 to STORY_END), then the recap (recap6.ts). Same structure as Episode 4.
 * Voice timing null = silent draft. final drops the DRAFT label and requires voices (story and recap), SFX and music;
 * it is a technical flag only: publication still needs the owner's approval and fluent review of the final audio.
 */
export type Episode6Props = {timing: {lines: VoiceLine[]} | null; recapTiming?: {lines: VoiceLine[]} | null; audioDir?: string; recapAudioDir?: string; sfx?: boolean; music?: boolean; final?: boolean;
  /** For Shorts: hide the built-in captions, drop all audio (frozen outro), fade music at a clip's edges. */
  captions?: boolean; silent?: boolean; musicWindow?: [number, number]};
export const EPISODE6_END = STORY_END + R6.RECAP_LEN;
/** Episode 1's original piano (engine/scripts/make-music.py), reused. */
export const EP6_MUSIC = MUSIC.file;
const KIT: RecapKit = {story: {CUES: E6.CUES, STORY_END, frameSvg: E6.frameSvg, speechEnd: E6.speechEnd}, recap: R6 as unknown as RecapKit['recap']};

export const Episode6: React.FC<Episode6Props> = ({timing, recapTiming = null, audioDir = 'audio/ep6', recapAudioDir = 'audio/ep6-recap', sfx = false, music = false, final = false, captions = true, silent = false, musicWindow}) => {
  if (final && (!timing || !recapTiming || !sfx || !music)) throw new Error('The final render needs voice timing (story and recap), SFX and music');
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const voice = useMemo(() => timing ? voiceFromTiming(timing) : undefined, [timing]);
  const recapVoice = useMemo(() => recapTiming ? voiceFromTiming(recapTiming) : undefined, [recapTiming]);
  const speech = useMemo<[number, number][]>(() => {
    const storyDur = (id: number) => { const c = CUES.find(x => x.id === id)!; return speechEnd(c, voice) - c.speech; };
    return [...CUES.map(c => [c.speech, speechEnd(c, voice)] as [number, number]), ...R6.recapSpeech(storyDur, recapVoice).map(([a, b]) => [a + STORY_END, b + STORY_END] as [number, number])];
  }, [voice, recapVoice]);
  const inStory = t < STORY_END, startRecap = Math.round(STORY_END * fps);
  const svg = useMemo(() => inStory ? frameSvg(t, voice) : '', [t, voice, inStory]);
  const cue = inStory ? CUES.find(c => t >= c.start && t < c.end) : undefined;
  return (
    <AbsoluteFill style={{background: '#FBF3EA'}}>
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
      {music && !silent ? <Audio src={staticFile(EP6_MUSIC)} volume={(f: number) => gain(f / fps, speech) * edgeFade(f / fps, musicWindow)} /> : null}
      {final ? null : <div style={{position: 'absolute', top: 24, right: 32, fontFamily: JA_FONT, fontSize: 22, color: 'rgba(58,53,50,0.55)'}}>DRAFT · pending owner and fluent review</div>}
    </AbsoluteFill>
  );
};
/** Episode 1's ducking rule (mix.ts), with fades at this episode's own ends. */
function gain(t: number, speech: [number, number][]): number {
  let near = 0;
  for (const [a, b] of speech) near = Math.max(near, Math.min(1, (t - (a - MUSIC.ramp)) / MUSIC.ramp, ((b + MUSIC.ramp) - t) / MUSIC.ramp));
  return (MUSIC.base + (MUSIC.duck - MUSIC.base) * Math.max(0, near)) * Math.max(0, Math.min(1, t / MUSIC.fadeIn, (EPISODE6_END - t) / MUSIC.fadeOut));
}
export const EPISODE6_FRAMES = Math.round(EPISODE6_END * 30);
