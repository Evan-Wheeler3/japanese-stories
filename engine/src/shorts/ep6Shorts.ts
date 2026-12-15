// Episode 6 Shorts: five vertical highlights cut from the master (no new Japanese, no new audio), in the flash format
// (owner, 2026-12-15): about 1 s of the clip's own payoff line with its caption, then the clip from its first spoken line.
import {CUES, STORY_END, camera, haru, yui, momoFree, BOX_X, WIDTH} from '../episode/ep6.ts';
import type {Short} from './ep1Shorts.ts';
import {makeCrop, flashShort, shortSecondsOf, shortFramesOf, cuesInOf} from './kit.ts';

export const SERIES6 = {label: 'JAPANESE LISTENING PRACTICE', level: 'Beginner', story: 'What Do You Want?', outro: 'Full story on the channel'};
const s = (id: number, first: number, last: number, payoff: number, poster: number, hook: string): Short => {
  const next = CUES.find(c => c.id === last + 1);
  const end = CUES.find(c => c.id === last)!.end;
  return flashShort(CUES, id, first, next ? Math.min(Math.round((end + 0.4) * 10) / 10, Math.round((next.speech - 0.2) * 10) / 10) : STORY_END, payoff, poster, hook);
};
export const SHORTS6: Short[] = [
  s(1, 1, 3, 2, 14.0, 'Who is the present for?'),
  s(2, 4, 7, 7, 39.0, 'Does Momo like the ball?'),
  s(3, 8, 11, 11, 65.0, "What is Yui's present?"),
  s(4, 12, 14, 14, 79.2, 'What does Haru want?'),
  s(5, 15, 17, 17, 100.0, 'Who else wants cake?'),
];
/** YouTube titles: the Shorts table in episodes/006-present/PUBLISH.md (owner's format, 2026-12-15). */
export const shortTitle6 = (x: Short) => `${SERIES6.story} Pt.${x.id} | Easy Japanese Listening Practice`;
export const shortSeconds6 = shortSecondsOf, shortFrames6 = shortFramesOf;
export const cuesIn6 = (x: Short) => cuesInOf(CUES, x);
export const cropLeft6 = makeCrop({cues: CUES, width: WIDTH, camera, actors: (t, voice) => {
  const H = haru(t, voice), Y = yui(t, voice), M = momoFree(t);
  return [{x: H.x, visible: H.visible, speaker: 'Haru'}, {x: Y.x, visible: Y.visible, speaker: 'Yui'}, {x: M ? M.x : BOX_X, visible: true, weight: 1.2}];
}});
