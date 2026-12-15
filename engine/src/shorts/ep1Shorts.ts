// Episode 1 Shorts: five vertical highlights cut from the approved master (no new Japanese, no new audio).
// Times are seconds on the Episode 1 timeline. Each clip holds whole caption cues (never cuts a line mid-way).
import {CUES, DURATION as STORY_END, camera, haru, yui, momo, WIDTH} from '../episode/ep1.ts';
import type {Voice} from '../sequence/catClue.ts';

export const SHORT_W = 1080, SHORT_H = 1920, SHORT_FPS = 30;
/** Seconds of the closing card (the last frame freezes under it). */
export const OUTRO = 2.2;
/** Persistent header text: the same on every Short, so the series is recognisable. */
export const SERIES = {label: 'JAPANESE LISTENING PRACTICE', level: 'Beginner', story: "Where's My Wallet?", outro: 'Full story on the channel'};

/** poster: the episode moment frozen behind the closing card (a calm, well-framed frame). */
/** coldOpen: optional teaser played before the clip (episode seconds [from, to]), e.g. the most striking moment as the first second. */
/** flash (Episodes 6 on, owner 2026-12-15): about 1 s of the clip's own payoff moment, caption on screen, played before the clip,
 *  which then starts on its first spoken line. Rendered like coldOpen, plus the caption and a short white flash at the join. */
export type Short = {id: number; from: number; to: number; poster: number; hook: string; coldOpen?: [number, number]; flash?: [number, number]};
export const openOf = (s: Short): [number, number] | undefined => s.flash ?? s.coldOpen;
export const coldSeconds = (s: Short) => { const o = openOf(s); return o ? o[1] - o[0] : 0; };
export const SHORTS: Short[] = [
  {id: 1, from: 1.6, to: 27.0, poster: 21.0, hook: "Haru can't find his wallet!"},
  {id: 2, from: 28.5, to: 51.4, poster: 45.0, hook: 'On the desk? In the bag?'},
  {id: 3, from: 82.5, to: 115.0, poster: 104.5, hook: 'Yui helps him look'},
  {id: 4, from: 132.8, to: 165.3, poster: 158.0, hook: 'The cat knows where it is...'},
  {id: 5, from: 165.8, to: STORY_END, poster: 189.5, hook: 'Wallet found... but wait!'},
];
/** YouTube title (owner's format, 2026-12-09): series label | story | part number. */
export const shortTitle = (s: Short) => `Japanese Listening Practice | ${SERIES.story} Pt.${s.id}`;
export const shortSeconds = (s: Short) => s.to - s.from + OUTRO;
export const shortFrames = (s: Short) => Math.round(shortSeconds(s) * SHORT_FPS);
/** Cues inside a clip (all of them must fit whole). */
export const cuesIn = (s: Short) => CUES.filter(c => c.end > s.from && c.start < s.to);

// ---------- vertical crop ----------
/** The episode frame is scaled to this height inside the Short; the crop window is SHORT_W wide. */
export const VIDEO_H = 1010, VIDEO_TOP = 330;
export const SCALE = VIDEO_H / 1080;
/** Screen x (episode pixels) the frame should centre on at time t: the characters' mean, with the speaker counting double. */
function actionX(t: number, voice?: Voice): number {
  const cam = camera(t), H = haru(t, voice), Y = yui(t, voice), M = momo(t);
  const speaker = CUES.find(c => t >= c.start && t < c.end)?.speaker;
  const pts: [number, number][] = [];
  if (H.visible) pts.push([H.x, speaker === 'Haru' ? 2 : 1]);
  if (Y.visible) pts.push([Y.x, speaker === 'Yui' ? 2 : 1]);
  pts.push([M.x, 0.7]);
  const on = pts.map(([x, w]) => [WIDTH / 2 + cam.zoom * (x - cam.x), w] as [number, number]).filter(([x]) => x > -200 && x < WIDTH + 200);
  const wsum = on.reduce((a, [, w]) => a + w, 0);
  return wsum ? on.reduce((a, [x, w]) => a + x * w, 0) / wsum : WIDTH / 2;
}
/** Left offset (Short pixels) of the scaled episode frame: follows the action, smoothed over about 2 s, kept inside the frame. */
export function cropLeft(t: number, voice?: Voice): number {
  let sum = 0, n = 0;
  for (let d = -1; d <= 1.0001; d += 0.125) { sum += actionX(t + d, voice); n++; }
  const focus = (sum / n) * SCALE, frameW = WIDTH * SCALE;
  return -Math.min(Math.max(focus - SHORT_W / 2, 0), frameW - SHORT_W);
}
