// Human body rig. Feet at the origin; turn in degrees (0 front, 90 facing
// screen right, 180 back). The torso is a box with depth so widths, details
// and draw order follow the turn.
import {h, g, type SvgNode} from './svg.ts';
import {DEG, darken, roundedPoly, pt, type P} from './geometry.ts';
import {BODY, HEAD, LOOK, PALETTE, type HumanKey} from './style.ts';
import {drawHead, type Expression, type MouthShape} from './head.ts';
import {drawHand, type HandKind} from './hands.ts';

/** Arm angles in degrees: [upper arm, forearm], measured from hanging straight down; positive = outward. */
export type ArmPose = {upper: number; fore: number; hand?: HandKind};
export type Pose = {left: ArmPose; right: ArmPose};
export const RELAXED: Pose = {left: {upper: 12, fore: 6}, right: {upper: 12, fore: 6}};

export type HumanOptions = {turn?: number; expr?: Expression; mouth?: MouthShape; pose?: Pose; headTurn?: number};

export function drawHuman(key: HumanKey, {turn = 0, expr = 'neutral', mouth, pose = RELAXED, headTurn}: HumanOptions = {}): SvgNode {
  const pal = PALETTE[key], look = LOOK[key], {w, h: bodyH, depth, legH, legW, neck, arm: A} = BODY;
  const c = Math.cos(turn * DEG), s = Math.sin(turn * DEG);
  const rot = (x: number, z: number) => ({x: x * c + z * s, z: -x * s + z * c});
  const bottom = -legH + 10, top = bottom - bodyH, headY = top - neck - HEAD.ry * 0.82;
  const head = drawHead({pal, hair: look.hair, turn: headTurn ?? turn, expr, mouth});
  const behind: SvgNode[] = [], front: SvgNode[] = [];

  // legs and shoes, far leg first
  const legs = [-1, 1].map(sx => ({sx, z: rot(sx * w * 0.2, 0).z})).sort((a, b) => a.z - b.z);
  const legNodes: SvgNode[] = [];
  for (const {sx, z} of legs) {
    const x = rot(sx * w * 0.2, 0).x, toe = rot(sx * w * 0.2, 10).x, far = z < -5 ? 0.14 : 0;
    legNodes.push(h('rect', {x: x - legW / 2, y: bottom - 14, width: legW, height: legH - 4, rx: legW * 0.4, fill: darken(pal.pants, far)}));
    legNodes.push(h('ellipse', {cx: toe, cy: -9, rx: legW * 0.72 * Math.abs(c) + legW * 1.0 * Math.abs(s), ry: 13, fill: darken(pal.shoe, far)}));
  }

  // torso, skirt, front details
  const W = w * Math.abs(c) + depth * Math.abs(s);
  const torso: SvgNode[] = [h('path', {d: roundedPoly([[-W / 2, top], [W / 2, top], [W / 2, bottom], [-W / 2, bottom]], 18), fill: pal.shirt})];
  if (look.skirt && pal.skirt) {
    const t = w * 0.94 * Math.abs(c) + depth * Math.abs(s), b = w * 1.24 * Math.abs(c) + depth * 1.3 * Math.abs(s), y0 = bottom - bodyH * 0.42, y1 = bottom + legH * 0.3;
    torso.push(h('path', {d: roundedPoly([[-t / 2, y0], [t / 2, y0], [b / 2, y1], [-b / 2, y1]], 14), fill: pal.skirt}));
  }
  if (c > 0.25) {
    if (look.detail === 'pocket') torso.push(h('rect', {x: rot(w * 0.2, depth / 2).x - w * 0.1 * c, y: top + bodyH * 0.22, width: w * 0.2 * c, height: w * 0.18, rx: 5, fill: pal.dark}));
    if (look.detail === 'collar') {
      const cx = rot(0, depth / 2).x;
      for (const sx of [-1, 1]) torso.push(h('path', {d: roundedPoly([[cx, top + 2], [cx + sx * w * 0.28 * c, top + 2], [cx + sx * w * 0.12 * c, top + bodyH * 0.2]], 6), fill: '#FFFDF7'}));
    }
  }
  torso.push(h('rect', {x: -HEAD.rx * 0.18, y: top - neck - 6, width: HEAD.rx * 0.36, height: neck + 12, rx: 6, fill: pal.skin}));

  // arms: in the body's side plane, projected; far arm goes behind the torso
  for (const sx of [-1, 1]) {
    const p = sx < 0 ? pose.left : pose.right, a = p.upper * DEG, b = p.fore * DEG;
    const shX = sx * (w / 2 - A.w * 0.35), shY = top + A.w * 0.6;
    const elX = shX + sx * Math.sin(a) * A.upper, elY = shY + Math.cos(a) * A.upper;
    const haX = elX + sx * Math.sin(b) * A.fore, haY = elY + Math.cos(b) * A.fore;
    const P0: P = [rot(shX, 0).x, shY], P1: P = [rot(elX, 0).x, elY], P2: P = [rot(haX, 0).x, haY];
    const line = (pts: P[], color: string, width: number) => h('path', {d: 'M' + pts.map(pt).join(' L'), fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'});
    const angle = Math.atan2(P2[0] - P1[0], P2[1] - P1[1]) / DEG;
    const screenSide = Math.sign(rot(sx, 0).x) || sx;
    const far = rot(shX, 0).z < -5 ? 0.14 : 0, skin = darken(pal.skin, far);
    const arm = [
      line([P0, P1, P2], skin, A.w * 0.8),
      line([P0, P1], darken(pal.shirt, far), A.w),
      g(drawHand(p.hand ?? 'rest', skin, pal.shade, screenSide, A.hand), {transform: `translate(${pt(P2)}) rotate(${(-angle).toFixed(1)})`}),
    ];
    (far ? behind : front).push(...arm);
  }

  const atHead = {transform: `translate(0 ${headY.toFixed(1)})`};
  return g([g(head.back, atHead), ...behind, ...legNodes, ...torso, ...front, g(head.front, atHead)],
    {transform: look.height !== 1 ? `scale(${look.height})` : undefined});
}

/** Total height of the default human figure (for framing). */
export const HUMAN_HEIGHT = BODY.legH - 10 + BODY.h + BODY.neck + HEAD.ry * 2.12;
