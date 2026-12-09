import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CUES, DURATION as STORY_END, FPS, SFX, frameSvg, speechEnd} from './ep1.ts';
import {recapSpeech} from './recap.ts';
import {MUSIC, TOTAL, musicGain} from './mix.ts';
export {TOTAL};
import {RecapAudio, RecapLayer} from './Recap.tsx';
import {voiceFromTiming, type VoiceLine} from '../sequence/catClue.ts';
import {Caption, JA_FONT} from '../sequence/Captions.tsx';

/**
 * Episode 1, さいふがない！: the story (0 to STORY_END), then the recap.
 * Voice audio is optional (timing null = silent draft); SFX and music are optional too.
 * final: the reviewed, approved master. It drops the DRAFT label and requires voices, SFX and music.
 */
export type Episode1Props = {timing: {lines: VoiceLine[]} | null; recapTiming?: {lines: VoiceLine[]} | null; audioDir?: string; recapAudioDir?: string; sfx?: boolean; music?: boolean; final?: boolean;
  /** For Shorts: hide the built-in captions (the Short draws its own), drop all audio (frozen outro), fade music in and out at a clip's edges. */
  captions?: boolean; silent?: boolean; musicWindow?: [number, number]};
export const Episode1: React.FC<Episode1Props> = ({timing, recapTiming = null, audioDir = 'audio/ep1', recapAudioDir = 'audio/ep1-recap', sfx = false, music = false, final = false, captions = true, silent = false, musicWindow}) => {
  if (final && (!timing || !recapTiming || !sfx || !music)) throw new Error('The final master needs voice timing (story and recap), SFX and music');
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const voice = useMemo(() => timing ? voiceFromTiming(timing) : undefined, [timing]);
  const recapVoice = useMemo(() => recapTiming ? voiceFromTiming(recapTiming) : undefined, [recapTiming]);
  const speech = useMemo<[number, number][]>(() => {
    const story = CUES.map(c => [c.speech, speechEnd(c, voice)] as [number, number]);
    const storyDur = (id: number) => { const c = CUES.find(x => x.id === id)!; return speechEnd(c, voice) - c.speech; };
    return [...story, ...recapSpeech(storyDur, recapVoice).map(([a, b]) => [a + STORY_END, b + STORY_END] as [number, number])];
  }, [voice, recapVoice]);
  const inStory = t < STORY_END;
  const svg = useMemo(() => inStory ? frameSvg(t, voice) : '', [t, voice, inStory]);
  const cue = inStory ? CUES.find(c => t >= c.start && t < c.end) : undefined;
  const startRecap = Math.round(STORY_END * fps);
  return (
    <AbsoluteFill style={{background: '#FCEBD2'}}>
      {inStory ? <div style={{position: 'absolute', inset: 0}} dangerouslySetInnerHTML={{__html: svg}} /> : <RecapLayer r={t - STORY_END} voice={voice} recapVoice={recapVoice} audioDir={audioDir} recapAudioDir={recapAudioDir} startFrame={startRecap} />}
      {cue && captions ? <Caption cue={cue} t={t} /> : null}
      {voice && !silent ? CUES.filter(c => voice[c.id]).map(c => (
        <Sequence key={c.id} from={Math.round(c.speech * fps)} durationInFrames={Math.ceil(voice[c.id].duration * fps) + 2}>
          <Audio src={staticFile(`${audioDir}/${voice[c.id].audio}`)} />
        </Sequence>
      )) : null}
      {silent ? null : <RecapAudio startFrame={startRecap} voice={voice} recapVoice={recapVoice} audioDir={audioDir} recapAudioDir={recapAudioDir} />}
      {sfx && !silent ? SFX.map(s => (
        <Sequence key={s.file} from={Math.round(s.at * fps)} durationInFrames={Math.round(2.5 * fps)}>
          <Audio src={staticFile(s.file)} volume={s.volume} />
        </Sequence>
      )) : null}
      {music && !silent ? <Audio src={staticFile(MUSIC.file)} volume={(f: number) => musicGain(f / fps, speech) * edgeFade(f / fps, musicWindow)} /> : null}
      {final ? null : <div style={{position: 'absolute', top: 24, right: 32, fontFamily: JA_FONT, fontSize: 22, color: 'rgba(58,53,50,0.55)'}}>{voice ? 'DRAFT · pending fluent review of changed audio and recap' : 'DRAFT · kana script pending fluent review · no audio'}</div>}
    </AbsoluteFill>
  );
};
/** 0..1 fade at the edges of a clip window (0.6 s in, 0.8 s out); 1 when there is no window. */
const edgeFade = (t: number, w?: [number, number]) => w ? Math.max(0, Math.min(1, (t - w[0]) / 0.6, (w[1] - t) / 0.8)) : 1;
export const EPISODE1_FRAMES = Math.round(TOTAL * FPS);
