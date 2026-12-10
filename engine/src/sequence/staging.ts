// Shared staging helpers for episode timelines (Episode 3 on; Episodes 1-2 keep their own copies):
// arm tracks that blend between named poses, reaches to world points and raw poses; small oscillations;
// stepping through a doorway; mouth shapes from the voice timing.
import type {P} from '../rig/geometry.ts';
import {solveReach, type ArmPose, type HumanOptions} from '../rig/body.ts';
import type {HumanKey} from '../rig/style.ts';
import type {MouthShape} from '../rig/head.ts';
import {readingText} from '../kanjiPolicy.ts';
import {mouthAtLocal} from '../visemes.ts';
import {smoother, arm, POSES, mixArm, type Cue, type Voice} from './catClue.ts';

export type ArmSpec = keyof typeof POSES | 'pocket' | 'bow' | 'wave' | 'palm' | ArmPose | {reach: P; hand?: ArmPose['hand']; seed?: ArmPose};
export const EXTRA_POSES: Record<string, ArmPose> = {
  pocket: arm(10, 0, -15, -10, 'open'),
  bow: arm(-4, 30, 20, 40, 'open'),
  wave: arm(60, 160, 10, 10, 'open'),
  palm: arm(70, 40, 50, 80, 'open'), // "wait a moment": palm out toward the other person
};
export type Ctx = {key: HumanKey; side: 'left' | 'right'; x: number; o: HumanOptions};
export function resolveArm(spec: ArmSpec, ctx: Ctx): ArmPose {
  if (typeof spec === 'string') return (POSES as Record<string, ArmPose>)[spec] ?? EXTRA_POSES[spec];
  if ('reach' in spec) return {...solveReach(ctx.key, ctx.side, ctx.o, [spec.reach[0] - ctx.x, spec.reach[1]], spec.seed), hand: spec.hand ?? 'grip'};
  return spec;
}
/** The arm pose at time t: each key holds until the next, blending in over `blend` seconds. */
export function armTrack(t: number, keys: [number, ArmSpec][], ctx: Ctx, blend = 0.45): ArmPose {
  let i = -1;
  for (let j = 0; j < keys.length; j++) if (t >= keys[j][0]) i = j;
  if (i < 0) return resolveArm(keys[0][1], ctx);
  const cur = resolveArm(keys[i][1], ctx), since = t - keys[i][0];
  if (i === 0 || since >= blend) return cur;
  return mixArm(resolveArm(keys[i - 1][1], ctx), cur, smoother(since / blend));
}
/** A sine wiggle between a and b (eased at both ends). */
export const osc = (t: number, a: number, b: number, hz: number, amp: number) => t > a && t < b ? Math.sin((t - a) * hz * Math.PI * 2) * amp * Math.min(1, (t - a) / 0.2, (b - t) / 0.2) : 0;
/** Standing in a doorway in the back wall: d 0 (in the room) .. 1 (in the doorway, higher and smaller). */
export const doorDepth = (d: number) => ({y: -110 * d, scale: 1 - 0.12 * d});
/** Mouth shape for a speaker at time t, from the voice timing when present, else from the kana. */
export function mouthFor(cues: Cue[], speechEnd: (c: Cue, v?: Voice) => number, speaker: Cue['speaker'], t: number, voice?: Voice): MouthShape | undefined {
  const c = cues.find(c => c.speaker === speaker && t >= c.speech && t < speechEnd(c, voice) + 0.05);
  if (!c) return undefined;
  const v = voice?.[c.id], local = t - c.speech;
  if (!v) return mouthAtLocal(readingText(c.jaRuby), local);
  return v.mouth.find(m => local >= m.start && local < m.end)?.shape ?? 'closed';
}
/** Walk phase for a character moving along x, matching the facing direction. */
export const walkPhase = (x: number, turn: number) => -x * Math.sign(Math.sin(turn * Math.PI / 180) || -1) * Math.PI / 70;
