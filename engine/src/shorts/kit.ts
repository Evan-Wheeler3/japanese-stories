// Shared Shorts helpers for Episodes 6 on: the vertical crop (follow the visible characters, the speaker counting double,
// never averaging across a cut) and the flash-opening format (owner, 2026-12-15).
import type {Cue, Voice} from '../sequence/catClue.ts';
import {SCALE, SHORT_W, SHORT_FPS, OUTRO, coldSeconds, type Short} from './ep1Shorts.ts';

export type CropActor = {x: number; visible: boolean; speaker?: Cue['speaker']; weight?: number};
export type CropKit = {cues: Cue[]; width: number; camera: (t: number) => {x: number; zoom: number}; actors: (t: number, voice?: Voice) => CropActor[]; sceneOf?: (t: number) => string};
export function makeCrop(kit: CropKit) {
  const actionX = (t: number, voice?: Voice): number => {
    const cam = kit.camera(t), speaker = kit.cues.find(c => t >= c.start && t < c.end)?.speaker;
    const on = kit.actors(t, voice).filter(a => a.visible)
      .map(a => [kit.width / 2 + cam.zoom * (a.x - cam.x), (a.weight ?? 1) * (a.speaker && a.speaker === speaker ? 2 : 1)] as [number, number])
      .filter(([x]) => x > -200 && x < kit.width + 200);
    const wsum = on.reduce((a, [, w]) => a + w, 0);
    return wsum ? on.reduce((a, [x, w]) => a + x * w, 0) / wsum : kit.width / 2;
  };
  return (t: number, voice?: Voice): number => {
    let sum = 0, n = 0;
    for (let d = -1; d <= 1.0001; d += 0.125) { if (kit.sceneOf && kit.sceneOf(t + d) !== kit.sceneOf(t)) continue; sum += actionX(t + d, voice); n++; }
    const focus = (sum / n) * SCALE, frameW = kit.width * SCALE;
    return -Math.min(Math.max(focus - SHORT_W / 2, 0), frameW - SHORT_W);
  };
}
/**
 * A flash-format Short: the clip starts on its first spoken line (0.1 s before the voice), and the flash is about 1 s of the
 * payoff line inside the clip, starting 0.1 s before that line's voice so its caption is fully on screen.
 */
export function flashShort(cues: Cue[], id: number, firstLine: number, lastTo: number, payoffLine: number, poster: number, hook: string, flashLen = 1.1, flashDelay = 0): Short {
  const first = cues.find(c => c.id === firstLine)!, pay = cues.find(c => c.id === payoffLine)!;
  const r = (v: number) => Math.round(v * 10) / 10;
  const a = r(pay.speech - 0.1 + flashDelay);
  return {id, from: r(first.speech - 0.1), to: lastTo, poster, hook, flash: [a, r(a + flashLen)]};
}
export const shortSecondsOf = (s: Short) => coldSeconds(s) + s.to - s.from + OUTRO;
export const shortFramesOf = (s: Short) => Math.round(shortSecondsOf(s) * SHORT_FPS);
export const cuesInOf = (cues: Cue[], s: Short) => cues.filter(c => c.end > s.from && c.start < s.to);
