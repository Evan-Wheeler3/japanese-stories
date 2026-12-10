// Episode 4 Shorts: five vertical highlights cut from the master (no new Japanese, no new audio).
// Times are seconds on the Episode 4 timeline. Each clip holds whole caption cues.
import {CUES, STORY_END, UMBRELLA_AT, camera, haru, yui, WIDTH} from '../episode/ep4.ts';
import type {Voice} from '../sequence/catClue.ts';
import {SCALE, SHORT_W, SHORT_FPS, OUTRO, coldSeconds, type Short} from './ep1Shorts.ts';

export const SERIES4 = {label: 'JAPANESE LISTENING PRACTICE', level: 'Beginner', story: 'Do You Have an Umbrella?', outro: 'Full story on the channel'};
export const SHORTS4: Short[] = [
  // Test 1 (owner plan 2026-12-10: one change per new Short, starting with the first 1-2 s): a 1.1 s cold open on the
  // rain arriving (rain sound, Haru's "!", ザーザー) before the calm start. Compare its viewed-vs-swiped with Shorts 2-5.
  {id: 1, from: 4.0, to: 24.8, poster: 18.0, hook: 'Oh no, it\'s raining!', coldOpen: [15.4, 16.5]},
  {id: 2, from: 24.8, to: 48.2, poster: 46.0, hook: "Where's his umbrella?"},
  {id: 3, from: 48.2, to: 65.8, poster: 54.0, hook: 'Under the desk? On the chair?'},
  {id: 4, from: 65.8, to: 83.2, poster: 76.0, hook: 'Who took his umbrella?'},
  {id: 5, from: 83.2, to: STORY_END, poster: 92.0, hook: "Let's go together!"},
]
export const shortTitle4 = (s: Short) => `Japanese Listening Practice | ${SERIES4.story} Pt.${s.id}`;
export const shortSeconds4 = (s: Short) => coldSeconds(s) + s.to - s.from + OUTRO;
export const shortFrames4 = (s: Short) => Math.round(shortSeconds4(s) * SHORT_FPS);
export const cuesIn4 = (s: Short) => CUES.filter(c => c.end > s.from && c.start < s.to);

/** Screen x (episode pixels) to centre on: Haru and Yui when visible, the speaker counting double, and Momo's umbrella once revealed. */
function actionX(t: number, voice?: Voice): number {
  const cam = camera(t), speaker = CUES.find(c => t >= c.start && t < c.end)?.speaker, H = haru(t, voice), Y = yui(t, voice);
  const pts: [number, number][] = [];
  if (H.visible) pts.push([H.x, speaker === 'Haru' ? 2 : 1]);
  if (Y.visible) pts.push([Y.x, speaker === 'Yui' ? 2 : 1]);
  if (t >= 69.6) pts.push([UMBRELLA_AT[0], t < 83.2 ? 2 : 0.4]);
  const on = pts.map(([x, w]) => [WIDTH / 2 + cam.zoom * (x - cam.x), w] as [number, number]).filter(([x]) => x > -200 && x < WIDTH + 200);
  const wsum = on.reduce((a, [, w]) => a + w, 0);
  return wsum ? on.reduce((a, [x, w]) => a + x * w, 0) / wsum : WIDTH / 2;
}
export function cropLeft4(t: number, voice?: Voice): number {
  let sum = 0, n = 0;
  for (let d = -1; d <= 1.0001; d += 0.125) { sum += actionX(t + d, voice); n++; }
  const focus = (sum / n) * SCALE, frameW = WIDTH * SCALE;
  return -Math.min(Math.max(focus - SHORT_W / 2, 0), frameW - SHORT_W);
}
