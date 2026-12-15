// Episode 8 Shorts: five vertical highlights cut from the master (no new Japanese, no new audio), in the flash format
// (owner, 2026-12-15): about 1 s of the clip's own payoff line with its caption, then the clip from its first spoken line.
import {CUES, STORY_END, MIDNIGHT, camera, haru, yui, momo, WIDTH} from '../episode/ep8.ts';
import {ROOM_CLOCK} from '../rig/set.ts';
import type {Short} from './ep1Shorts.ts';
import {makeCrop, flashShort, shortSecondsOf, shortFramesOf, cuesInOf} from './kit.ts';

export const SERIES8 = {label: 'JAPANESE LISTENING PRACTICE', level: 'Beginner', story: 'Happy New Year!', outro: 'Full story on the channel'};
const s = (id: number, first: number, last: number, payoff: number, poster: number, hook: string, delay = 0): Short => {
  const next = CUES.find(c => c.id === last + 1);
  const end = CUES.find(c => c.id === last)!.end;
  return flashShort(CUES, id, first, next ? Math.min(Math.round((end + 0.4) * 10) / 10, Math.round((next.speech - 0.2) * 10) / 10) : STORY_END, payoff, poster, hook, 1.1, delay);
};
export const SHORTS8: Short[] = [
  s(1, 1, 4, 3, 15.6, 'What time is it almost?'),
  s(2, 5, 8, 8, 39.2, 'Where is Momo?'),
  s(3, 9, 11, 11, 61.2, 'What do you say at midnight?'),
  s(4, 12, 14, 13, 71.0, 'What do they see in the sky?'),
  s(5, 15, 17, 17, 98.0, 'What does Momo do next?'),
];
/** YouTube titles: the Shorts table in episodes/008-new-year/PUBLISH.md (owner's format, 2026-12-15). */
export const shortTitle8 = (x: Short) => `${SERIES8.story} Pt.${x.id} | Easy Japanese Listening Practice`;
export const shortSeconds8 = shortSecondsOf, shortFrames8 = shortFramesOf;
export const cuesIn8 = (x: Short) => cuesInOf(CUES, x);
/** Shots: the clock close-ups and Momo's close-up are their own scenes (the crop never averages across those cuts). */
const sceneOf = (t: number) => { const c = camera(t); return c.zoom > 1.55 && Math.abs(c.x - ROOM_CLOCK.x) < 50 ? 'clock' : c.zoom > 1.55 && c.x < -300 ? 'cushion' : t < MIDNIGHT ? 'room' : 'room2'; };
export const cropLeft8 = makeCrop({cues: CUES, width: WIDTH, camera, sceneOf, actors: (t, voice) => {
  const H = haru(t, voice), Y = yui(t, voice), M = momo(t);
  const momoWeight = t > 86.6 || (t > MIDNIGHT && t < MIDNIGHT + 2) ? 2.5 : sceneOf(t) === 'cushion' ? 3 : 0.3;
  return [{x: H.x, visible: H.visible, speaker: 'Haru'}, {x: Y.x, visible: Y.visible, speaker: 'Yui'}, {x: M.x, visible: true, weight: momoWeight}];
}});
