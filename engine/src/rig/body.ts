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
  /** 0 standing .. 1 seated on a chair whose seat is at SEAT_Y */
  sit?: number;
  /** trouser pockets pulled inside out, 0..1 */
  pocketOut?: number;
  /** 0 standing .. 1 deep crouch */
  crouch?: number;
  /** walk cycle phase in radians and blend amount 0..1 */
  walkPhase?: number;
  walk?: number;
  /** forward lean of the upper body about the hips, degrees */
  lean?: number;
  /** extra vertical offset of the upper body (breathing), in pixels */
  bob?: number;
  /** shop apron colour (Yui at the convenience store); drawn over the shirt and skirt */
  apron?: string;
  /** shoes follow the ankle (under the shins when seated). Off by default so published episodes re-render unchanged; Episode 5 on. */
  plantFeet?: boolean;
  /** scarf colour (Episode 6 on): a wrapped band at the neck with one end hanging on the near side; undefined = none */
  scarf?: string;
  /** props drawn at the hands, centred on the hand */
  held?: {left?: SvgNode[]; right?: SvgNode[]};
};

const {w, h: bodyH, depth, legH, legW, neck, arm: A} = BODY;
const bottom = -legH + 10, top = bottom - bodyH;
const HIP_Y = bottom + 6, ANKLE_Y = -28, THIGH = (ANKLE_Y - HIP_Y) / 2;
/** Seat height for `sit` (chair seats in the set use this). */
export const SEAT_Y = -100;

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
  const U = drop + (o.sit ?? 0) * (SEAT_Y - bottom) + (o.bob ?? 0) - Math.abs(Math.sin(phase)) * 5 * walk;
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
  const head = drawHead({pal, hair: look.hair, turn: o.headTurn ?? o.turn ?? 0, expr: o.expr, mouth: o.mouth, blink: o.blink, glasses: look.glasses});
  const behind: SvgNode[] = [], front: SvgNode[] = [];

  // legs: hip -> knee -> ankle in 3D; knees bend forward when crouching
  const legs = [-1, 1].map(sx => {
    const x = sx * w * 0.2, stride = sx * Math.sin(phase) * 30 * walk;
    const lift = Math.max(0, -sx * Math.cos(phase)) * 12 * walk;
    const hip = [x, HIP_Y + U, -crouch * 16], ankle = [x, ANKLE_Y - lift, stride];
    const dy = ankle[1] - hip[1], dz = ankle[2] - hip[2], half = Math.hypot(dy, dz) / 2;
    const bend = Math.sqrt(Math.max(0, THIGH * THIGH - half * half)) + crouch * 40;
    let knee = [x + sx * crouch * 14, (hip[1] + ankle[1]) / 2 - crouch * 18, (hip[2] + ankle[2]) / 2 + bend];
    const sit = o.sit ?? 0;
    if (sit > 0) {
      // seated: thigh forward along the seat, shin down to the floor
      const seated = [x, hip[1], 56], seatedAnkle = [x, ANKLE_Y, 60];
      knee = knee.map((v, i) => v + (seated[i] - v) * sit);
      ankle.splice(0, 3, ...ankle.map((v, i) => v + (seatedAnkle[i] - v) * sit));
    }
    return {sx, z: depthOf(f, x, stride), hip, knee, ankle, lift, stride};
  }).sort((a, b) => a.z - b.z);
  const legNodes: SvgNode[] = [], kneesUp: SvgNode[] = [];
  for (const leg of legs) {
    const out = (crouch > 0.3 && leg.z >= -5 && Math.abs(s) > 0.3) || (o.sit ?? 0) > 0.5 ? kneesUp : legNodes;
    const far = leg.z < -5 ? 0.14 : 0;
    const pts = [leg.hip, leg.knee, leg.ankle].map(([x, y, z]) => project(f, x, y, z));
    out.push(h('path', {d: 'M' + pts.map(pt).join(' L'), fill: 'none', stroke: darken(pal.pants, far), 'stroke-width': legW, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}));
    const toe = project(f, leg.ankle[0], 0, (o.plantFeet ? leg.ankle[2] : leg.stride) + 10)[0];
    out.push(h('ellipse', {cx: toe, cy: -9 - leg.lift, rx: legW * 0.72 * Math.abs(c) + legW * 1.0 * Math.abs(s), ry: 13, fill: darken(pal.shoe, far)}));
  }

  // torso, skirt, front details (moved by U)
  const W = w * Math.abs(c) + depth * Math.abs(s), T = top + U, B = bottom + U;
  const torso: SvgNode[] = [h('path', {d: roundedPoly([[-W / 2, T], [W / 2, T], [W / 2, B], [-W / 2, B]], 18), fill: pal.shirt})];
  if (look.skirt && pal.skirt) {
    const t = w * 0.94 * Math.abs(c) + depth * Math.abs(s), b = w * 1.24 * Math.abs(c) + depth * 1.3 * Math.abs(s), y0 = B - bodyH * 0.42, y1 = B + legH * 0.3 * (1 - crouch * 0.5);
    torso.push(h('path', {d: roundedPoly([[-t / 2, y0], [t / 2, y0], [b / 2, y1], [-b / 2, y1]], 14), fill: pal.skirt}));
  }
  if (look.detail === 'coat') {
    // white coat skirt hanging over the legs, open down the front
    const t = W, b = w * 1.12 * Math.abs(c) + depth * 1.15 * Math.abs(s), y0 = B - bodyH * 0.2, y1 = B + legH * 0.48 * (1 - crouch * 0.5) - (o.sit ?? 0) * legH * 0.18;
    torso.push(h('path', {d: roundedPoly([[-t / 2, y0], [t / 2, y0], [b / 2, y1], [-b / 2, y1]], 14), fill: pal.shirt}));
    if (c > 0.25) {
      const cx = project(f, 0, 0, depth / 2)[0];
      torso.push(h('path', {d: `M${cx},${T + bodyH * 0.42} L${cx},${y1 - 4}`, stroke: pal.dark, 'stroke-width': 4, fill: 'none'}));
      // teal top showing in the V of the lapels
      torso.push(h('path', {d: roundedPoly([[cx - w * 0.2 * c, T + 2], [cx + w * 0.2 * c, T + 2], [cx, T + bodyH * 0.42]], 6), fill: pal.accent ?? pal.dark}));
      for (const sx of [-1, 1]) torso.push(h('path', {d: roundedPoly([[cx + sx * w * 0.2 * c, T + 2], [cx + sx * w * 0.34 * c, T + 4], [cx + sx * w * 0.1 * c, T + bodyH * 0.5], [cx, T + bodyH * 0.42]], 5), fill: pal.dark}));
      // breast pocket with a pen, two hip pockets
      const px = project(f, -w * 0.24, 0, depth / 2)[0];
      torso.push(h('rect', {x: px - w * 0.03 * c, y: T + bodyH * 0.18, width: 6, height: 26, rx: 3, fill: '#2F6FD6'}));
      torso.push(h('rect', {x: px - w * 0.1 * c, y: T + bodyH * 0.28, width: w * 0.2 * c, height: w * 0.14, rx: 4, fill: pal.dark}));
      for (const sx of [-1, 1]) torso.push(h('rect', {x: cx + sx * w * 0.3 * c - w * 0.11 * c, y: B + 4, width: w * 0.22 * c, height: w * 0.16, rx: 4, fill: pal.dark}));
      // stethoscope round the neck: tubing loop, chest piece hanging on the near side
      const r = w * 0.27 * c;
      torso.push(h('path', {d: `M${cx - r},${T + 4} Q${cx - r * 1.05},${T + bodyH * 0.34} ${cx - r * 0.35},${T + bodyH * 0.44} M${cx + r},${T + 4} Q${cx + r * 1.08},${T + bodyH * 0.26} ${cx + r * 0.75},${T + bodyH * 0.4}`, stroke: '#3A3340', 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none'}));
      torso.push(h('circle', {cx: cx - r * 0.3, cy: T + bodyH * 0.47, r: 10, fill: '#B8C2CC', stroke: '#3A3340', 'stroke-width': 4}));
    }
  }
  if (c > 0.25) {
    if (look.detail === 'pocket') torso.push(h('rect', {x: project(f, w * 0.2, 0, depth / 2)[0] - w * 0.1 * c, y: T + bodyH * 0.22, width: w * 0.2 * c, height: w * 0.18, rx: 5, fill: pal.dark}));
    if (look.detail === 'collar') {
      const cx = project(f, 0, 0, depth / 2)[0];
      for (const sx of [-1, 1]) torso.push(h('path', {d: roundedPoly([[cx, T + 2], [cx + sx * w * 0.28 * c, T + 2], [cx + sx * w * 0.12 * c, T + bodyH * 0.2]], 6), fill: '#FFFDF7'}));
    }
  }
  if ((o.pocketOut ?? 0) > 0.01) for (const sx of [-1, 1]) {
    const px = project(f, sx * w / 2, 0, depth * 0.1)[0], k = o.pocketOut!;
    if (Math.abs(px) < 5) continue;
    torso.push(h('path', {d: roundedPoly([[px - sx * 10, B - 4], [px + sx * 34 * k, B + 2], [px + sx * 30 * k, B + 44 * k], [px - sx * 4, B + 40 * k]], 10), fill: '#FFFDF7'}));
  }
  if (o.apron) {
    // bib apron: front panel over shirt and skirt, neck strap, a name badge; narrower when turned
    const aw = (w * 0.78 * Math.abs(c) + depth * 0.25 * Math.abs(s)), cx = project(f, 0, 0, depth / 2)[0] * Math.min(1, Math.abs(c) * 1.5);
    const y0 = T + bodyH * 0.16, y1 = B + legH * 0.32 * (1 - crouch * 0.5);
    torso.push(h('path', {d: `M${cx - aw * 0.22},${T + 4} L${cx - aw * 0.3},${y0} M${cx + aw * 0.22},${T + 4} L${cx + aw * 0.3},${y0}`, stroke: darken(o.apron, 0.15), 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none'}));
    torso.push(h('path', {d: roundedPoly([[cx - aw * 0.36, y0], [cx + aw * 0.36, y0], [cx + aw * 0.5, y1], [cx - aw * 0.5, y1]], 12), fill: o.apron}));
    torso.push(h('rect', {x: cx - aw * 0.5, y: B - bodyH * 0.1, width: aw, height: 9, rx: 4, fill: darken(o.apron, 0.15)}));
    if (Math.abs(c) > 0.4) torso.push(h('rect', {x: cx + aw * 0.06, y: y0 + 14, width: aw * 0.24, height: 15, rx: 4, fill: '#FFFDF7'}));
  }
  torso.push(h('rect', {x: -HEAD.rx * 0.18, y: T - neck - 6, width: HEAD.rx * 0.36, height: neck + 12, rx: 6, fill: pal.skin}));
  if (o.scarf) {
    const sw = HEAD.rx * 0.95, stripe = '#FFF3E0', end = project(f, w * 0.18, 0, depth / 2)[0] * Math.min(1, Math.abs(c) * 2 + 0.3);
    torso.push(h('path', {d: roundedPoly([[-sw / 2, T - 26], [sw / 2, T - 26], [sw / 2 + 6, T + 16], [-sw / 2 - 6, T + 16]], 16), fill: o.scarf}));
    torso.push(h('rect', {x: -sw / 2, y: T - 8, width: sw, height: 8, fill: stripe, opacity: 0.9}));
    torso.push(h('path', {d: roundedPoly([[end - 20, T + 4], [end + 20, T + 4], [end + 24, T + bodyH * 0.52], [end - 16, T + bodyH * 0.52]], 6), fill: darken(o.scarf, 0.06)}));
    for (const k of [0.22, 0.38]) torso.push(h('rect', {x: end - 19, y: T + bodyH * k, width: 41, height: 8, fill: stripe}));
  }

  // arms; far arm behind the torso and slightly darker
  const shown: SvgNode[] = [];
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
    // A raised hand, or an item held at chest height or above, is shown in front of the face
    // (the near arm when raised, any arm when showing an item) so it never hides behind the head.
    const raised = P2[1] < T + bodyH * 0.25;
    (raised && (held || !far) ? shown : far ? behind : front).push(...arm);
  }

  const headT = `translate(0 ${headY.toFixed(1)})${o.headTilt ? ` rotate(${o.headTilt.toFixed(1)})` : ''}`;
  const L = leanOf(o, f), leanT = L.angle ? `rotate(${L.angle.toFixed(1)} ${pt(L.pivot)})` : undefined;
  return g([g([g(head.back, {transform: headT}), ...behind], {transform: leanT}), ...legNodes, g([...torso], {transform: leanT}), ...kneesUp, g([...front, g(head.front, {transform: headT}), ...shown], {transform: leanT})],
    {transform: look.height !== 1 ? `scale(${look.height})` : undefined});
}

/** Total height of the default human figure (for framing). */
export const HUMAN_HEIGHT = BODY.legH - 10 + BODY.h + BODY.neck + HEAD.ry * 2.12;

/**
 * Arm pose that puts the hand on `target` (same coordinates as handPosition: feet at origin).
 * Coordinate descent over the arm angles, kept close to `seed` so the pose stays natural.
 */
export function solveReach(key: HumanKey, side: 'left' | 'right', o: HumanOptions, target: P, seed: ArmPose = {upper: 20, fore: 20, swing: 40, foreSwing: 50}): ArmPose {
  const fields = ['upper', 'fore', 'swing', 'foreSwing'] as const;
  const limits: Record<typeof fields[number], [number, number]> = {upper: [-35, 175], fore: [-170, 178], swing: [-40, 175], foreSwing: [-40, 178]};
  const pose: ArmPose = {upper: seed.upper, fore: seed.fore, swing: seed.swing ?? 0, foreSwing: seed.foreSwing ?? seed.swing ?? 0, hand: seed.hand};
  const cost = (a: ArmPose) => {
    const opts = {...o, pose: {...(o.pose ?? RELAXED), [side]: a}};
    const [x, y] = handPosition(key, side, opts);
    let reg = 0;
    for (const f of fields) reg += ((a[f] ?? 0) - (seed[f] ?? (f === 'foreSwing' ? seed.swing ?? 0 : 0))) ** 2;
    return Math.hypot(x - target[0], y - target[1]) + reg * 0.0004;
  };
  let best = cost(pose);
  for (const stepSize of [24, 12, 6, 3, 1.5]) {
    for (let pass = 0; pass < 3; pass++) {
      let improved = false;
      for (const f of fields) for (const d of [-stepSize, stepSize]) {
        const v = Math.min(limits[f][1], Math.max(limits[f][0], (pose[f] ?? 0) + d));
        const trial = {...pose, [f]: v};
        const c = cost(trial);
        if (c < best) { best = c; Object.assign(pose, trial); improved = true; }
      }
      if (!improved) break;
    }
  }
  return pose;
}
