// Episode 2 Shorts: five vertical highlights cut from the final master (no new Japanese, no new audio).
// Times are seconds on the Episode 2 timeline. Each clip holds whole caption cues (never cuts a line mid-way).
import {CUES, STORY_END, camera, haru, yui, isOutside, WIDTH} from '../episode/ep2.ts';
import type {Voice} from '../sequence/catClue.ts';
import {SCALE, SHORT_W, SHORT_FPS, OUTRO, type Short} from './ep1Shorts.ts';

export const SERIES2 = {label: 'JAPANESE LISTENING PRACTICE', level: 'Beginner', story: 'How Much Is It?', outro: 'Full story on the channel'};
export const SHORTS2: Short[] = [
  {id: 1, from: 4.2, to: 34.8, poster: 22.5, hook: 'Guess who works here!'},
  {id: 2, from: 34.8, to: 58.4, poster: 48.5, hook: "What's this? How much?"},
  {id: 3, from: 58.4, to: 85.8, poster: 79.2, hook: 'Time to pay!'},
  {id: 4, from: 85.8, to: 112.2, poster: 110.4, hook: "Something's in his bag..."},
  {id: 5, from: 112.2, to: STORY_END, poster: 124.5, hook: 'Momo wants tuna!'},
];
export const shortTitle2 = (s: Short) => `Japanese Listening Practice | ${SERIES2.story} Pt.${s.id}`;
export const shortSeconds2 = (s: Short) => s.to - s.from + OUTRO;
export const shortFrames2 = (s: Short) => Math.round(shortSeconds2(s) * SHORT_FPS);
export const cuesIn2 = (s: Short) => CUES.filter(c => c.end > s.from && c.start < s.to);

/** Screen x (episode pixels) to centre on: Haru and Yui, the speaker counting double (Momo rides in Haru's bag). */
function actionX(t: number, voice?: Voice): number {
  const cam = camera(t), speaker = CUES.find(c => t >= c.start && t < c.end)?.speaker;
  const pts: [number, number][] = [[haru(t, voice).x, speaker === 'Haru' ? 2 : 1]];
  if (!isOutside(t)) pts.push([yui(t, voice).x, speaker === 'Yui' ? 2 : 1]);
  const on = pts.map(([x, w]) => [WIDTH / 2 + cam.zoom * (x - cam.x), w] as [number, number]).filter(([x]) => x > -200 && x < WIDTH + 200);
  const wsum = on.reduce((a, [, w]) => a + w, 0);
  return wsum ? on.reduce((a, [x, w]) => a + x * w, 0) / wsum : WIDTH / 2;
}
export function cropLeft2(t: number, voice?: Voice): number {
  let sum = 0, n = 0;
  for (let d = -1; d <= 1.0001; d += 0.125) { sum += actionX(t + d, voice); n++; }
  const focus = (sum / n) * SCALE, frameW = WIDTH * SCALE;
  return -Math.min(Math.max(focus - SHORT_W / 2, 0), frameW - SHORT_W);
}
