// Episode 1 audio mix: background music level and ducking (owner request: very light piano).
import {DURATION as STORY_END} from './ep1.ts';
import {RECAP_LEN} from './recap.ts';

export const TOTAL = STORY_END + RECAP_LEN;
// Background piano (engine/scripts/make-music.py, original): quiet, and lower still under every spoken line.
// The file measures about -21 LUFS; these gains put it roughly 12 dB (between lines) and 18 dB (under speech) below the voices.
export const MUSIC = {file: 'music/piano.wav', base: 0.2, duck: 0.1, ramp: 0.3, fadeIn: 1.5, fadeOut: 2.5};

/** Music gain at time t, given the spoken intervals (seconds on the episode timeline). */
export function musicGain(t: number, speech: [number, number][]): number {
  let near = 0;
  for (const [a, b] of speech) near = Math.max(near, Math.min(1, (t - (a - MUSIC.ramp)) / MUSIC.ramp, ((b + MUSIC.ramp) - t) / MUSIC.ramp));
  const g = MUSIC.base + (MUSIC.duck - MUSIC.base) * Math.max(0, near);
  return g * Math.max(0, Math.min(1, t / MUSIC.fadeIn, (TOTAL - t) / MUSIC.fadeOut));
}

/** 0..1 fade at the edges of a clip window (0.6 s in, 0.8 s out), used by Shorts; 1 when there is no window. */
export const edgeFade = (t: number, w?: [number, number]) => w ? Math.max(0, Math.min(1, (t - w[0]) / 0.6, (w[1] - t) / 0.8)) : 1;
