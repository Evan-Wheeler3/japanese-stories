// Episode 3 Shorts: five vertical highlights cut from the master (no new Japanese, no new audio).
// Times are seconds on the Episode 3 timeline. Each clip holds whole caption cues.
import {CUES, STORY_END, camera, haru, yui, WIDTH} from '../episode/ep3.ts';
import type {Voice} from '../sequence/catClue.ts';
import {SCALE, SHORT_W, SHORT_FPS, OUTRO, type Short} from './ep1Shorts.ts';

export const SERIES3 = {label: 'JAPANESE LISTENING PRACTICE', level: 'Beginner', story: 'What Time Is It?', outro: 'Full story on the channel'};
export const SHORTS3: Short[] = [
  {id: 1, from: 4.0, to: 25.6, poster: 17.5, hook: 'The movie starts at four!'},
  {id: 2, from: 25.6, to: 45.6, poster: 43.5, hook: 'His clock says 1:00...'},
  {id: 3, from: 45.6, to: 65.8, poster: 58.4, hook: 'Hurry, Haru!'},
  {id: 4, from: 65.8, to: 81.2, poster: 76.4, hook: "Who's in the bag?"},
  {id: 5, from: 81.2, to: STORY_END, poster: 100.5, hook: 'Bye, Momo!'},
];
export const shortTitle3 = (s: Short) => `Japanese Listening Practice | ${SERIES3.story} Pt.${s.id}`;
export const shortSeconds3 = (s: Short) => s.to - s.from + OUTRO;
export const shortFrames3 = (s: Short) => Math.round(shortSeconds3(s) * SHORT_FPS);
export const cuesIn3 = (s: Short) => CUES.filter(c => c.end > s.from && c.start < s.to);

/** Screen x (episode pixels) to centre on: Haru and Yui when visible, the speaker counting double. */
function actionX(t: number, voice?: Voice): number {
  const cam = camera(t), speaker = CUES.find(c => t >= c.start && t < c.end)?.speaker, H = haru(t, voice), Y = yui(t, voice);
  const pts: [number, number][] = [];
  if (H.visible) pts.push([H.x, speaker === 'Haru' ? 2 : 1]);
  if (Y.visible) pts.push([Y.x, speaker === 'Yui' ? 2 : 1]);
  const on = pts.map(([x, w]) => [WIDTH / 2 + cam.zoom * (x - cam.x), w] as [number, number]).filter(([x]) => x > -200 && x < WIDTH + 200);
  const wsum = on.reduce((a, [, w]) => a + w, 0);
  return wsum ? on.reduce((a, [x, w]) => a + x * w, 0) / wsum : WIDTH / 2;
}
export function cropLeft3(t: number, voice?: Voice): number {
  let sum = 0, n = 0;
  for (let d = -1; d <= 1.0001; d += 0.125) { sum += actionX(t + d, voice); n++; }
  const focus = (sum / n) * SCALE, frameW = WIDTH * SCALE;
  return -Math.min(Math.max(focus - SHORT_W / 2, 0), frameW - SHORT_W);
}
