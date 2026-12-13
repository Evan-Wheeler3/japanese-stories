// Episode 5 Shorts: five vertical highlights cut from the master (no new Japanese, no new audio).
// Times are seconds on the Episode 5 timeline. Each clip holds whole caption cues; none crosses the cut to the clinic.
import {CUES, STORY_END, CUT, camera, haru, yui, doctor, sceneOf, WIDTH} from '../episode/ep5.ts';
import type {Voice} from '../sequence/catClue.ts';
import {SCALE, SHORT_W, SHORT_FPS, OUTRO, coldSeconds, type Short} from './ep1Shorts.ts';

export const SERIES5 = {label: 'JAPANESE LISTENING PRACTICE', level: 'Beginner', story: 'Where Does It Hurt?', outro: 'Full story on the channel'};
export const SHORTS5: Short[] = [
  // Repeat of Shorts test 1 (docs/RESULTS-LOG.md): the same single change, a cold open, on a second episode, so one
  // result is not read from one video. 1.4 s of Haru's bag wiggling (ゴソゴソ, rustle sound; no line is spoken), then the clip.
  {id: 1, from: 4.0, to: 27.2, poster: 16.0, hook: "Haru doesn't feel well...", coldOpen: [105.6, 107.0]},
  {id: 2, from: 29.0, to: 51.5, poster: 49.4, hook: 'Where does it hurt?'},
  {id: 3, from: 51.5, to: 72.8, poster: 70.6, hook: 'Does he have a fever?'},
  {id: 4, from: 72.8, to: 91.0, poster: 84.6, hook: 'What did he eat?'},
  {id: 5, from: 91.0, to: STORY_END, poster: 115.4, hook: 'Who else ate too much?'},
];
export const shortTitle5 = (s: Short) => `Japanese Listening Practice | ${SERIES5.story} Pt.${s.id}`;
export const shortSeconds5 = (s: Short) => coldSeconds(s) + s.to - s.from + OUTRO;
export const shortFrames5 = (s: Short) => Math.round(shortSeconds5(s) * SHORT_FPS);
export const cuesIn5 = (s: Short) => CUES.filter(c => c.end > s.from && c.start < s.to);
export {CUT};

/** Screen x (episode pixels) to centre on: the visible characters, the speaker counting double. */
function actionX(t: number, voice?: Voice): number {
  const cam = camera(t), speaker = CUES.find(c => t >= c.start && t < c.end)?.speaker, H = haru(t, voice), Y = yui(t, voice), D = doctor(t, voice);
  const pts: [number, number][] = [];
  if (H.visible) pts.push([H.x, speaker === 'Haru' ? 2 : t > 105.6 ? 2.5 : 1]);                 // Momo is in Haru's bag at the end
  if (Y.visible) pts.push([Y.x, speaker === 'Yui' ? 2 : 1]);
  if (D.visible) pts.push([D.x, speaker === 'Doctor' ? 2 : 1]);
  const on = pts.map(([x, w]) => [WIDTH / 2 + cam.zoom * (x - cam.x), w] as [number, number]).filter(([x]) => x > -200 && x < WIDTH + 200);
  const wsum = on.reduce((a, [, w]) => a + w, 0);
  return wsum ? on.reduce((a, [x, w]) => a + x * w, 0) / wsum : WIDTH / 2;
}
export function cropLeft5(t: number, voice?: Voice): number {
  // average over the next and last second, but never across the cut (the two sets frame differently)
  let sum = 0, n = 0;
  for (let d = -1; d <= 1.0001; d += 0.125) { if (sceneOf(t + d) !== sceneOf(t)) continue; sum += actionX(t + d, voice); n++; }
  const focus = (sum / n) * SCALE, frameW = WIDTH * SCALE;
  return -Math.min(Math.max(focus - SHORT_W / 2, 0), frameW - SHORT_W);
}
