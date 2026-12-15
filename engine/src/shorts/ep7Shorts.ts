// Episode 7 Shorts: five vertical highlights cut from the master (no new Japanese, no new audio), in the flash format
// (owner, 2026-12-15): about 1 s of the clip's own payoff line with its caption, then the clip from its first spoken line.
import {CUES, STORY_END, camera, haru, yui, WIDTH} from '../episode/ep7.ts';
import type {Short} from './ep1Shorts.ts';
import {makeCrop, flashShort, shortSecondsOf, shortFramesOf, cuesInOf} from './kit.ts';

export const SERIES7 = {label: 'JAPANESE LISTENING PRACTICE', level: 'Beginner', story: 'One Ramen, Please!', outro: 'Full story on the channel'};
const s = (id: number, first: number, last: number, payoff: number, poster: number, hook: string, delay = 0): Short => {
  const next = CUES.find(c => c.id === last + 1);
  const end = CUES.find(c => c.id === last)!.end;
  return flashShort(CUES, id, first, next ? Math.min(Math.round((end + 0.4) * 10) / 10, Math.round((next.speech - 0.2) * 10) / 10) : STORY_END, payoff, poster, hook, 1.1, delay);
};
export const SHORTS7: Short[] = [
  s(1, 1, 4, 2, 20.6, 'Who works at the ramen shop?'),
  s(2, 5, 8, 6, 37.4, 'How many ramen does he want?'),
  s(3, 9, 12, 11, 58.6, 'Is the ramen good?'),
  s(4, 13, 15, 14, 73.6, "Who is in Haru's bag?"),
  s(5, 16, 18, 16, 95.0, 'What does Momo eat?', 2.5),  // the flash shows Momo eating (パクパク) under line 16's caption
];
/** YouTube titles: the Shorts table in episodes/007-ramen/PUBLISH.md (owner's format, 2026-12-15). */
export const shortTitle7 = (x: Short) => `${SERIES7.story} Pt.${x.id} | Easy Japanese Listening Practice`;
export const shortSeconds7 = shortSecondsOf, shortFrames7 = shortFramesOf;
export const cuesIn7 = (x: Short) => cuesInOf(CUES, x);
export const cropLeft7 = makeCrop({cues: CUES, width: WIDTH, camera, actors: (t, voice) => {
  const H = haru(t, voice), Y = yui(t, voice);
  return [{x: H.x, visible: H.visible, speaker: 'Haru'}, {x: Y.x, visible: Y.visible, speaker: 'Yui'}];
}});
