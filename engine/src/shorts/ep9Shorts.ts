// Episode 9 Shorts: five vertical highlights cut from the master (no new Japanese, no new audio), in the flash format
// (owner, 2026-12-15): about 1 s of the clip's own payoff line with its caption, then the clip from its first spoken line.
import {CUES, STORY_END, camera, haru, yui, momo, WIDTH} from '../episode/ep9.ts';
import type {Short} from './ep1Shorts.ts';
import {makeCrop, flashShort, shortSecondsOf, shortFramesOf, cuesInOf} from './kit.ts';

export const SERIES9 = {label: 'JAPANESE LISTENING PRACTICE', level: 'Beginner', story: "It's Cold!", outro: 'Full story on the channel'};
const s = (id: number, first: number, last: number, payoff: number, poster: number, hook: string, delay = 0): Short => {
  const next = CUES.find(c => c.id === last + 1);
  const end = CUES.find(c => c.id === last)!.end;
  return flashShort(CUES, id, first, next ? Math.min(Math.round((end + 0.4) * 10) / 10, Math.round((next.speech - 0.2) * 10) / 10) : STORY_END, payoff, poster, hook, 1.1, delay);
};
export const SHORTS9: Short[] = [
  s(1, 1, 4, 3, 16.0, 'What is falling from the sky?'),
  s(2, 5, 7, 5, 24.0, 'How do you say "cold"?', 1.2),  // the flash: Haru's big shiver (ブルブル), not the clip's first second
  s(3, 8, 10, 9, 51.0, 'What did Yui buy?'),
  s(4, 11, 13, 13, 71.4, "Who followed them?", 0.5),
  s(5, 14, 16, 15, 81.0, 'Who is cold now?'),
];
/** YouTube titles: the Shorts table in episodes/009-cold/PUBLISH.md (owner's format, 2026-12-15). */
export const shortTitle9 = (x: Short) => `${SERIES9.story} Pt.${x.id} | Easy Japanese Listening Practice`;
export const shortSeconds9 = shortSecondsOf, shortFrames9 = shortFramesOf;
export const cuesIn9 = (x: Short) => cuesInOf(CUES, x);
export const cropLeft9 = makeCrop({cues: CUES, width: WIDTH, camera, actors: (t, voice) => {
  const H = haru(t, voice), Y = yui(t, voice);
  const M = momo(t);
  return [{x: H.x, visible: H.visible, speaker: 'Haru'}, {x: Y.x, visible: Y.visible, speaker: 'Yui'}, {x: M.x, visible: M.visible, weight: t > 54.6 && t < 79 ? 2 : 0.5}];
}});
