// Momo the cat, sitting. Feet at the origin; turn as for humans.
// Body and head are ellipsoids; face parts are placed on the head sphere.
import {h, g, type SvgNode} from './svg.ts';
import {DEG, clamp, darken, roundedPoly, pt, type P} from './geometry.ts';
import {CAT_SCALE, INK, MOUTH_DARK, PALETTE} from './style.ts';
import type {Expression} from './head.ts';

const R = 78, HRX = R * 1.12, HRY = R;          // head radii
const BX = 74, BZ = 92, BY = 84;                // body half-width, half-depth, half-height
const HEAD_Y = -(BY * 2 + 40), HEAD_Z = 18;

function headPoint(x: number, y: number, turn: number) {
  // front-view head coordinates -> sphere -> turned projection
  const lat = Math.asin(clamp(-y / HRY, -1, 1)), lon = Math.asin(clamp(x / (HRX * Math.cos(lat)), -1, 1)), psi = lon + turn * DEG;
  return {x: HRX * Math.cos(lat) * Math.sin(psi), y, facing: Math.cos(psi)};
}
function placeOnHead(x: number, y: number, turn: number, nodes: SvgNode[], minFacing = 0.2): SvgNode[] {
  const p = headPoint(x, y, turn);
  return p.facing < minFacing ? [] : [g(nodes, {transform: `translate(${pt([p.x, p.y])}) scale(${Math.max(0.3, p.facing).toFixed(3)} 1)`})];
}

function catEye(eyeColor: string, expr: Expression, blink = 0): SvgNode[] {
  const s = 16.8;
  if (blink > 0.8 && expr !== 'happy') return [h('path', {d: `M${-s},0 Q0,${s * 0.45} ${s},0`, fill: 'none', stroke: eyeColor, 'stroke-width': s * 0.36, 'stroke-linecap': 'round'})];
  if (blink > 0 && expr !== 'happy') return [g(catEye(eyeColor, expr), {transform: `scale(1 ${(1 - blink).toFixed(3)})`})];
  if (expr === 'happy') return [h('path', {d: `M${-s * 1.15},${s * 0.35} Q0,${-s * 1.2} ${s * 1.15},${s * 0.35}`, fill: 'none', stroke: eyeColor, 'stroke-width': s * 0.45, 'stroke-linecap': 'round'})];
  const k = expr === 'surprised' ? 1.25 : 1, ex = s * 0.78 * k, ey = s * k;
  return [
    h('ellipse', {cx: 0, cy: 0, rx: ex, ry: ey, fill: eyeColor}),
    h('ellipse', {cx: 0, cy: ey * 0.25, rx: ex * 0.55, ry: ey * 0.55, fill: INK}),
    h('circle', {cx: ex * 0.3, cy: -ey * 0.42, r: s * 0.3, fill: '#fff'}),
    h('circle', {cx: -ex * 0.35, cy: ey * 0.4, r: s * 0.13, fill: '#fff'}),
  ];
}

export type CatOptions = {carry?: SvgNode[]; turn?: number; headTurn?: number; headTilt?: number; expr?: Expression; blink?: number; pose?: 'sit' | 'stand'; walkPhase?: number; walk?: number};

export function drawCat(o: CatOptions = {}): SvgNode {
  if (o.pose === 'stand') return drawStandingCat(o);
  const {turn = 0, expr = 'neutral', blink = 0, headTurn, headTilt} = o;
  const pal = PALETTE.momo, c = Math.cos(turn * DEG), s = Math.sin(turn * DEG);
  const rot = (x: number, z: number) => ({x: x * c + z * s, z: -x * s + z * c});
  const nodes: SvgNode[] = [];

  // tail (3D path), behind or in front of the body depending on the turn
  const tail3: [number, number, number][] = [[-20, -12, -75], [-55, -14, -108], [-78, -55, -100], [-72, -112, -82]];
  const tp = tail3.map(([x, y, z]) => ({...rot(x, z), y}));
  const tailNode = h('path', {d: `M${pt([tp[0].x, tp[0].y])} C${pt([tp[1].x, tp[1].y])} ${pt([tp[2].x, tp[2].y])} ${pt([tp[3].x, tp[3].y])}`, fill: 'none', stroke: pal.fur, 'stroke-width': 24, 'stroke-linecap': 'round'});
  const tailInFront = tp.reduce((a, p) => a + p.z, 0) / tp.length > 0;
  if (!tailInFront) nodes.push(tailNode);

  // body
  const bcx = rot(0, -14).x, brx = Math.hypot(BX * c, BZ * s);
  nodes.push(h('ellipse', {cx: bcx, cy: -BY, rx: brx, ry: BY, fill: pal.fur}));
  if (c > 0.4) for (const sx of [-1, 1]) nodes.push(h('path', {d: `M${sx * BX * 0.95 * c + bcx},${-BY * 1.25} Q${sx * BX * 0.7 * c + bcx},${-BY * 1.1} ${sx * BX * 0.85 * c + bcx},${-BY * 0.9}`, fill: 'none', stroke: pal.stripe, 'stroke-width': 7, 'stroke-linecap': 'round'}));
  if (Math.abs(s) > 0.5) for (const k of [-0.45, -0.15, 0.15]) {
    const x = bcx + Math.sign(s) * k * brx;
    nodes.push(h('path', {d: `M${x - 8},${-BY * 1.72} Q${x + 4},${-BY * 1.4} ${x - 4},${-BY * 1.15}`, fill: 'none', stroke: pal.stripe, 'stroke-width': 7, 'stroke-linecap': 'round'}));
  }
  // chest patch and front paws
  if (c > -0.2) {
    const chestRx = BX * 0.52 * Math.max(0.35, Math.abs(c)) + 0.22 * BZ * Math.abs(s);
    const chestX = Math.abs(s) > 0.5 ? bcx + Math.sign(s) * (brx - chestRx - 4) : rot(0, BZ * 0.55).x;
    nodes.push(h('ellipse', {cx: chestX, cy: -BY * 0.85, rx: chestRx, ry: BY * 0.66, fill: pal.belly}));
  }
  if (c < -0.3) for (const k of [1.75, 1.5, 1.25]) nodes.push(h('path', {d: `M${bcx - brx * 0.45},${-BY * k} Q${bcx},${-BY * k + 16} ${bcx + brx * 0.45},${-BY * k}`, fill: 'none', stroke: pal.stripe, 'stroke-width': 8, 'stroke-linecap': 'round'}));
  const paws = [-1, 1].map(sx => ({sx, ...rot(sx * BX * 0.34, BZ * 0.55)})).sort((a, b) => a.z - b.z);
  for (const p of paws) if (c > -0.5) nodes.push(h('ellipse', {cx: p.x, cy: -10, rx: 22 * Math.max(0.6, Math.abs(c)) + 8 * Math.abs(s), ry: 13, fill: pal.belly}));
  if (tailInFront) nodes.push(tailNode);

  const head = [...catHead(headTurn ?? turn, expr, blink), ...carried(o.carry, headTurn ?? turn)];
  nodes.push(g(head, {transform: `translate(${rot(0, HEAD_Z).x.toFixed(1)} ${HEAD_Y})${headTilt ? ` rotate(${headTilt.toFixed(1)})` : ''}`}));
  return g(nodes, {transform: `scale(${CAT_SCALE})`});
}

/** Cat head centred at the origin. */
function catHead(turn: number, expr: Expression, blink: number): SvgNode[] {
  const pal = PALETTE.momo, c = Math.cos(turn * DEG), s = Math.sin(turn * DEG);
  const head: SvgNode[] = [];
  for (const sx of [-1, 1]) {
    // ears as 3D triangles: corners spread front-to-back so they keep their shape in profile
    const local: [number, number, number][] = [[sx * 0.98 * R, -0.2 * R, -0.3 * R], [sx * 0.78 * R, -(1.18 + 0.3 * Math.abs(s)) * R, 0], [sx * 0.22 * R, -(0.82 + 0.12 * Math.abs(s)) * R, 0.3 * R]];
    const ear = local.map(([x, y, z]): P => [x * c + z * s, y]);
    head.push(h('path', {d: roundedPoly(ear, 12), fill: pal.fur}));
    const facing = Math.cos((sx * 40 + turn) * DEG);
    if (facing > 0.3) {
      const cx0 = (ear[0][0] + ear[2][0]) / 2 * 0.6 + ear[1][0] * 0.4, cy0 = (ear[0][1] + ear[2][1]) / 2 * 0.6 + ear[1][1] * 0.4;
      head.push(h('path', {d: roundedPoly(ear.map(([x, y]): P => [cx0 + (x - cx0) * 0.5, cy0 + (y - cy0) * 0.5]), 6), fill: pal.nose, opacity: 0.55}));
    }
  }
  head.push(h('ellipse', {cx: 0, cy: 0, rx: HRX, ry: HRY, fill: pal.fur}));
  if (c < -0.3) for (const dx of [-0.3, 0, 0.3]) head.push(h('rect', {x: dx * R * Math.abs(c) - R * 0.05, y: -0.95 * R, width: R * 0.1, height: R * 0.32, rx: R * 0.05, fill: pal.stripe}));
  if (Math.abs(s) > 0.9) head.push(h('ellipse', {cx: Math.sign(s) * HRX * 0.88, cy: R * 0.34, rx: R * 0.26, ry: R * 0.22, fill: pal.belly}));
  for (const dx of [-0.3, 0, 0.3]) head.push(...placeOnHead(dx * R, -0.79 * R, turn, [h('rect', {x: -R * 0.05, y: -R * 0.16, width: R * 0.1, height: R * 0.32, rx: R * 0.05, fill: pal.stripe})], 0.5));
  for (const sx of [-1, 1]) head.push(...placeOnHead(sx * R * 0.2, R * 0.38, turn, [h('ellipse', {cx: 0, cy: 0, rx: R * 0.26, ry: R * 0.2, fill: pal.belly})], 0.1));
  for (const sx of [-1, 1]) head.push(...placeOnHead(sx * R * 0.42, -R * 0.05, turn, catEye(pal.eye, expr, blink)));
  const noseX = Math.abs(s) > 0.9 ? Math.sign(s) * HRX * 1.02 : headPoint(0, R * 0.26, turn).x;
  if (c > -0.3) head.push(h('path', {d: roundedPoly([[noseX - R * 0.1, R * 0.2], [noseX + R * 0.1, R * 0.2], [noseX, R * 0.32]], 3), fill: pal.nose}));
  const my = R * 0.36;
  head.push(...placeOnHead(0, my, turn, expr === 'surprised'
    ? [h('ellipse', {cx: 0, cy: R * 0.14, rx: R * 0.08, ry: R * 0.11, fill: MOUTH_DARK})]
    : [h('path', {d: `M${-R * 0.16},${R * 0.06} Q${-R * 0.08},${R * 0.16} 0,0 Q${R * 0.08},${R * 0.16} ${R * 0.16},${R * 0.06}`, fill: expr === 'happy' ? MOUTH_DARK : 'none', stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'})], -0.2));
  // whiskers point outward and forward
  for (const sx of [-1, 1]) {
    const base = headPoint(sx * R * 0.55, R * 0.3, turn);
    if (base.facing < 0) continue;
    const dir = sx * c + 0.8 * s;
    for (const dy of [-0.06, 0.08]) head.push(h('path', {d: `M${pt([base.x, R * (0.3 + dy)])} L${pt([base.x + dir * R * 0.7, R * (0.24 + dy * 2.2)])}`, stroke: INK, 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: 0.55}));
  }
  return head;
}

const SB = {x: 52, z: 112, y: 56, cy: -118}, LEG_W = 24;
/** Standing or trotting cat: body ellipsoid on four legs, diagonal gait. */
function drawStandingCat(o: CatOptions): SvgNode {
  const {turn = 0, expr = 'neutral', blink = 0, headTurn, headTilt, walkPhase = 0, walk = 0} = o;
  const pal = PALETTE.momo, c = Math.cos(turn * DEG), s = Math.sin(turn * DEG);
  const rot = (x: number, z: number) => ({x: x * c + z * s, z: -x * s + z * c});
  const bob = Math.abs(Math.sin(walkPhase)) * 6 * walk;
  const items: {z: number; node: SvgNode}[] = [];
  for (const [sx, lz, ph] of [[-1, 74, 0], [1, 74, Math.PI], [-1, -78, Math.PI], [1, -78, 0]] as const) {
    const swing = Math.sin(walkPhase + ph) * 26 * walk, lift = Math.max(0, Math.cos(walkPhase + ph)) * 14 * walk;
    const top = rot(sx * SB.x * 0.55, lz), foot = rot(sx * SB.x * 0.55, lz + swing);
    const far = top.z < 0 ? 0.14 : 0;
    items.push({z: top.z * 0.3 - 40, node: g([
      h('path', {d: `M${pt([top.x, SB.cy + 10 - bob])} L${pt([foot.x, -12 - lift])}`, stroke: darken(pal.fur, far), 'stroke-width': LEG_W, 'stroke-linecap': 'round', fill: 'none'}),
      h('ellipse', {cx: foot.x + (Math.abs(s) > 0.3 ? Math.sign(s) * 4 : 0), cy: -10 - lift, rx: 15, ry: 10, fill: darken(pal.belly, far)}),
    ])});
  }
  // tail raised from the rump
  const tail3: [number, number, number][] = [[0, SB.cy - 20, -SB.z * 0.9], [0, SB.cy - 70, -SB.z * 1.25], [10, SB.cy - 150, -SB.z * 1.2], [26, SB.cy - 170 + Math.sin(walkPhase) * 8 * walk, -SB.z * 1.0]];
  const tp = tail3.map(([x, y, z]) => ({...rot(x, z), y: y - bob}));
  items.push({z: tp[0].z, node: h('path', {d: `M${pt([tp[0].x, tp[0].y])} C${pt([tp[1].x, tp[1].y])} ${pt([tp[2].x, tp[2].y])} ${pt([tp[3].x, tp[3].y])}`, fill: 'none', stroke: pal.fur, 'stroke-width': 22, 'stroke-linecap': 'round'})});
  // body with stripes on the back
  const brx = Math.hypot(SB.x * c, SB.z * s), body: SvgNode[] = [h('ellipse', {cx: 0, cy: SB.cy - bob, rx: brx, ry: SB.y, fill: pal.fur})];
  body.push(h('ellipse', {cx: 0, cy: SB.cy + SB.y * 0.45 - bob, rx: brx * 0.7, ry: SB.y * 0.4, fill: pal.belly}));
  for (const k of [-0.4, -0.05, 0.3]) {
    const x = rot(0, SB.z * k).x;
    if (Math.abs(s) > 0.3) body.push(h('path', {d: `M${x - 6},${SB.cy - SB.y * 0.98 - bob} Q${x + 6},${SB.cy - SB.y * 0.5 - bob} ${x - 2},${SB.cy - SB.y * 0.15 - bob}`, fill: 'none', stroke: pal.stripe, 'stroke-width': 8, 'stroke-linecap': 'round'}));
  }
  items.push({z: 0, node: g(body)});
  const hp = rot(0, SB.z * 1.0);
  items.push({z: hp.z, node: g([...catHead(headTurn ?? turn, expr, blink), ...carried(o.carry, headTurn ?? turn)], {transform: `translate(${hp.x.toFixed(1)} ${(SB.cy - 70 - bob).toFixed(1)})${headTilt ? ` rotate(${headTilt.toFixed(1)})` : ''}`})});
  items.sort((a, b) => a.z - b.z);
  return g(items.map(i => i.node), {transform: `scale(${CAT_SCALE})`});
}

/** An item held in the mouth, placed under the nose in head coordinates (scaled back up from CAT_SCALE). */
function carried(item: SvgNode[] | undefined, turn: number): SvgNode[] {
  if (!item) return [];
  const p = headPoint(0, R * 0.55, turn);
  return [g(item, {transform: `translate(${pt([p.x, R * 0.62])}) scale(${(0.62 / CAT_SCALE).toFixed(3)})`})];
}
