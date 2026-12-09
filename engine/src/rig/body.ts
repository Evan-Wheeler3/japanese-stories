// Human body rig. Feet at the origin; turn in degrees (0 front, 90 facing
// screen right, 180 back, -90 facing screen left). The torso is a box with
// depth, limbs are 3D chains projected to the screen, so widths, details and
// draw order follow the turn.
import {h, g, type SvgNode} from './svg.ts';
import {DEG, darken, roundedPoly, pt, type P} from './geometry.ts';
import {BODY, HEAD, LOOK, PALETTE, type HumanKey} from './style.ts';
import {drawHead, type Expression, type MouthShape} from './head.ts';
import {drawHand, type HandKind} from './hands.ts';

/**
 * Arm angles in degrees, measured from hanging straight down.
 * upper/fore: outward (sideways) angle. swing/foreSwing: forward angle
 * (90 = pointing straight ahead, 180 = straight up).
 */
export type ArmPose = {upper: number; fore: number; swing?: number; foreSwing?: number; hand?: HandKind};
export type Pose = {left: ArmPose; right: ArmPose};
export const RELAXED: Pose = {left: {upper: 12, fore: 6}, right: {upper: 12, fore: 6}};

export type HumanOptions = {
  turn?: number;
  headTurn?: number;
  headTilt?: number;
  expr?: Expression;
  mouth?: MouthShape;
  blink?: number;
  pose?: Pose;
  /** 0 standing .. 1 deep crouch */
  crouch?: number;
  /** walk cycle phase in radians and blend amount 0..1 */
  walkPhase?: number;
  walk?: number;
  /** forward lean of the upper body about the hips, degrees */
  lean?: number;
  /** extra vertical offset of the upper body (breathing), in pixels */
  bob?: number;
  /** props drawn at the hands, centred on the hand */
  held?: {left?: SvgNode[]; right?: SvgNode[]};
};

const {w, h: bodyH, depth, legH, legW, neck, arm: A} = BODY;
const bottom = -legH + 10, top = bottom - bodyH;
const HIP_Y = bottom + 6, ANKLE_Y = -28, THIGH = (ANKLE_Y - HIP_Y) / 2;

type Frame = {c: number; s: number; U: number};
/** Upper-body lean: rotation angle (SVG degrees) and pivot at the hips. */
function leanOf(o: HumanOptions, f: Frame): {angle: number; pivot: P} {
  return {angle: (o.lean ?? 0) * (Math.sign(f.s) || 0), pivot: [0, HIP_Y + f.U]};
}
function rotateAbout([x, y]: P, {angle, pivot}: {angle: number; pivot: P}): P {
  const a = angle * DEG, dx = x - pivot[0], dy = y - pivot[1];
  return [pivot[0] + dx * Math.cos(a) - dy * Math.sin(a), pivot[1] + dx * Math.sin(a) + dy * Math.cos(a)];
}
function frame(o: HumanOptions): Frame {
  const c = Math.cos((o.turn ?? 0) * DEG), s = Math.sin((o.turn ?? 0) * DEG);
  const walk = o.walk ?? 0, phase = o.walkPhase ?? 0;
  const drop = (o.crouch ?? 0) * THIGH * 2 * 0.8;
  const U = drop + (o.bob ?? 0) - Math.abs(Math.sin(phase)) * 5 * walk;
  return {c, s, U};
}
const project = (f: Frame, x: number, y: number, z: number): P => [x * f.c + z * f.s, y];
const depthOf = (f: Frame, x: number, z: number) => -x * f.s + z * f.c;

/** Shoulder, elbow and hand (screen space, feet origin, before the character's height scale). */
function armChain(o: HumanOptions, f: Frame, sx: number): {pts: [P, P, P]; z: number} {
  const p = sx < 0 ? (o.pose ?? RELAXED).left : (o.pose ?? RELAXED).right;
  const walkSwing = -sx * Math.sin(o.walkPhase ?? 0) * 22 * (o.walk ?? 0);
  const dir = (out: number, fwd: number) => {
    const a = out * DEG, b = fwd * DEG;
    return [sx * Math.sin(a), Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b)];
  };
  const shX = sx * (w / 2 - A.w * 0.35), shY = top + A.w * 0.6 + f.U;
  const d1 = dir(p.upper, (p.swing ?? 0) + walkSwing), d2 = dir(p.fore, (p.foreSwing ?? p.swing ?? 0) + walkSwing * 1.3);
  const el = [shX + d1[0] * A.upper, shY + d1[1] * A.upper, d1[2] * A.upper];
  const ha = [el[0] + d2[0] * A.fore, el[1] + d2[1] * A.fore, el[2] + d2[2] * A.fore];
  return {pts: [project(f, shX, shY, 0), project(f, el[0], el[1], el[2]), project(f, ha[0], ha[1], ha[2])], z: depthOf(f, shX, 0)};
}

/** Where a hand is, in the same coordinates drawHuman uses (feet at origin, character scale applied). */
export function handPosition(key: HumanKey, side: 'left' | 'right', o: HumanOptions = {}): P {
  const f = frame(o), k = LOOK[key].height, [, , hand] = armChain(o, f, side === 'left' ? -1 : 1).pts;
  const [x, y] = rotateAbout(hand, leanOf(o, f));
  return [x * k, y * k];
}

export function drawHuman(key: HumanKey, o: HumanOptions = {}): SvgNode {
  const pal = PALETTE[key], look = LOOK[key], f = frame(o), {c, s, U} = f;
  const crouch = o.crouch ?? 0, walk = o.walk ?? 0, phase = o.walkPhase ?? 0;
  const headY = top - neck - HEAD.ry * 0.82 + U;
  const head = drawHead({pal, hair: look.hair, turn: o.headTurn ?? o.turn ?? 0, expr: o.expr, mouth: o.mouth, blink: o.blink});
  const behind: SvgNode[] = [], front: SvgNode[] = [];

  // legs: hip -> knee -> ankle in 3D; knees bend forward when crouching
  const legs = [-1, 1].map(sx => {
    const x = sx * w * 0.2, stride = sx * Math.sin(phase) * 30 * walk;
    const lift = Math.max(0, -sx * Math.cos(phase)) * 12 * walk;
    const hip = [x, HIP_Y + U, -crouch * 16], ankle = [x, ANKLE_Y - lift, stride];
    const dy = ankle[1] - hip[1], dz = ankle[2] - hip[2], half = Math.hypot(dy, dz) / 2;
    const bend = Math.sqrt(Math.max(0, THIGH * THIGH - half * half)) + crouch * 40;
    const knee = [x + sx * crouch * 14, (hip[1] + ankle[1]) / 2 - crouch * 18, (hip[2] + ankle[2]) / 2 + bend];
    return {sx, z: depthOf(f, x, stride), hip, knee, ankle, lift, stride};
  }).sort((a, b) => a.z - b.z);
  const legNodes: SvgNode[] = [], kneesUp: SvgNode[] = [];
  for (const leg of legs) {
    const out = crouch > 0.3 && leg.z >= -5 && Math.abs(s) > 0.3 ? kneesUp : legNodes;
    const far = leg.z < -5 ? 0.14 : 0;
    const pts = [leg.hip, leg.knee, leg.ankle].map(([x, y, z]) => project(f, x, y, z));
    out.push(h('path', {d: 'M' + pts.map(pt).join(' L'), fill: 'none', stroke: darken(pal.pants, far), 'stroke-width': legW, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}));
    const toe = project(f, leg.ankle[0], 0, leg.stride + 10)[0];
    out.push(h('ellipse', {cx: toe, cy: -9 - leg.lift, rx: legW * 0.72 * Math.abs(c) + legW * 1.0 * Math.abs(s), ry: 13, fill: darken(pal.shoe, far)}));
  }

  // torso, skirt, front details (moved by U)
  const W = w * Math.abs(c) + depth * Math.abs(s), T = top + U, B = bottom + U;
  const torso: SvgNode[] = [h('path', {d: roundedPoly([[-W / 2, T], [W / 2, T], [W / 2, B], [-W / 2, B]], 18), fill: pal.shirt})];
  if (look.skirt && pal.skirt) {
    const t = w * 0.94 * Math.abs(c) + depth * Math.abs(s), b = w * 1.24 * Math.abs(c) + depth * 1.3 * Math.abs(s), y0 = B - bodyH * 0.42, y1 = B + legH * 0.3 * (1 - crouch * 0.5);
    torso.push(h('path', {d: roundedPoly([[-t / 2, y0], [t / 2, y0], [b / 2, y1], [-b / 2, y1]], 14), fill: pal.skirt}));
  }
  if (c > 0.25) {
    if (look.detail === 'pocket') torso.push(h('rect', {x: project(f, w * 0.2, 0, depth / 2)[0] - w * 0.1 * c, y: T + bodyH * 0.22, width: w * 0.2 * c, height: w * 0.18, rx: 5, fill: pal.dark}));
    if (look.detail === 'collar') {
      const cx = project(f, 0, 0, depth / 2)[0];
      for (const sx of [-1, 1]) torso.push(h('path', {d: roundedPoly([[cx, T + 2], [cx + sx * w * 0.28 * c, T + 2], [cx + sx * w * 0.12 * c, T + bodyH * 0.2]], 6), fill: '#FFFDF7'}));
    }
  }
  torso.push(h('rect', {x: -HEAD.rx * 0.18, y: T - neck - 6, width: HEAD.rx * 0.36, height: neck + 12, rx: 6, fill: pal.skin}));

  // arms; far arm behind the torso and slightly darker
  for (const sx of [-1, 1]) {
    const p = sx < 0 ? (o.pose ?? RELAXED).left : (o.pose ?? RELAXED).right;
    const {pts: [P0, P1, P2], z} = armChain(o, f, sx);
    const far = z < -5 ? 0.14 : 0, skin = darken(pal.skin, far);
    const line = (ps: P[], color: string, width: number) => h('path', {d: 'M' + ps.map(pt).join(' L'), fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'});
    const angle = Math.atan2(P2[0] - P1[0], P2[1] - P1[1]) / DEG;
    const screenSide = Math.sign(project(f, sx, 0, 0)[0]) || sx;
    const held = sx < 0 ? o.held?.left : o.held?.right;
    const arm = [
      line([P0, P1, P2], skin, A.w * 0.8),
      line([P0, P1], darken(pal.shirt, far), A.w),
      ...(held ? [g(held, {transform: `translate(${pt(P2)})`})] : []),
      g(drawHand(p.hand ?? 'rest', skin, pal.shade, screenSide, A.hand), {transform: `translate(${pt(P2)}) rotate(${(-angle).toFixed(1)})`}),
    ];
    (far ? behind : front).push(...arm);
  }

  const headT = `translate(0 ${headY.toFixed(1)})${o.headTilt ? ` rotate(${o.headTilt.toFixed(1)})` : ''}`;
  const L = leanOf(o, f), leanT = L.angle ? `rotate(${L.angle.toFixed(1)} ${pt(L.pivot)})` : undefined;
  return g([g([g(head.back, {transform: headT}), ...behind], {transform: leanT}), ...legNodes, g([...torso], {transform: leanT}), ...kneesUp, g([...front, g(head.front, {transform: headT})], {transform: leanT})],
    {transform: look.height !== 1 ? `scale(${look.height})` : undefined});
}

/** Total height of the default human figure (for framing). */
export const HUMAN_HEIGHT = BODY.legH - 10 + BODY.h + BODY.neck + HEAD.ry * 2.12;
