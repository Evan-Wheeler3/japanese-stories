// Human head rig. The head is treated as a sphere so the face, hair and ears
// stay consistent at any turn angle (0 = front, 90 = facing screen right,
// 180 = back, -90 = facing screen left).
import {h, g, type SvgNode} from './svg.ts';
import {DEG, clamp, darken, lerp, smoothstep, wrap, roundedPoly, polyPath, smoothClosed, pt, type P} from './geometry.ts';
import {HEAD, FACE, INK, BLUSH, MOUTH_DARK, TONGUE, HIGHLIGHT, type HairStyle, type HumanPalette} from './style.ts';

export type Expression = 'neutral' | 'happy' | 'surprised' | 'worried';
export type MouthShape = 'closed' | 'a' | 'i' | 'u' | 'e' | 'o';
export const MOUTH_SHAPES: MouthShape[] = ['closed', 'a', 'i', 'u', 'e', 'o'];
export const EXPRESSIONS: Expression[] = ['neutral', 'happy', 'surprised', 'worried'];

const {rx, ry} = HEAD;

/** Project a point on the head sphere (lon: degrees from face centre, + toward screen right in front view; lat: degrees up). */
export function project(lon: number, lat: number, turn: number, r = 1) {
  const psi = (lon + turn) * DEG, l = lat * DEG;
  return {x: r * rx * Math.cos(l) * Math.sin(psi), y: -r * ry * Math.sin(l), facing: Math.cos(psi)};
}
/** Spherical position of a point given in front-view head coordinates. */
export function anchor(x: number, y: number) {
  const lat = Math.asin(clamp(-y / ry, -1, 1)) / DEG;
  const lon = Math.asin(clamp(x / (rx * Math.cos(lat * DEG)), -1, 1)) / DEG;
  return {lon, lat};
}

// ---------- hair ----------
/** Latitude (degrees) of the hair edge at a given longitude. */
function hairline(style: HairStyle, lon: number): number {
  const a = Math.abs(wrap(lon)), scallop = (period: number) => 0.5 + 0.5 * Math.cos(2 * Math.PI * wrap(lon) / period);
  if (style === 'spiky') {
    const base = a < 50 ? 14 : a < 95 ? lerp(14, 6, smoothstep(50, 95, a)) : lerp(6, -32, smoothstep(95, 170, a));
    return base - 5 * scallop(24) * (1 - smoothstep(45, 62, a));
  }
  if (style === 'neat') {
    // short, tidy hair with a side part: higher forehead, short at the back
    const base = a < 48 ? 22 - 6 * smoothstep(-40, 10, wrap(lon)) : a < 95 ? lerp(18, 2, smoothstep(48, 95, a)) : lerp(2, -26, smoothstep(95, 170, a));
    return base;
  }
  const base = a < 52 ? 16 : a < 80 ? lerp(16, -38, smoothstep(52, 80, a)) : lerp(-38, -72, smoothstep(80, 125, a));
  return base - 3 * scallop(26) * (1 - smoothstep(42, 55, a));
}
/** Visible hair shell: hair edge across the visible hemisphere, then over the top along the silhouette. */
function hairCap(style: HairStyle, turn: number): P[] {
  const R = 1.07, pts: P[] = [];
  for (let psi = -90; psi <= 90; psi += 2) {
    const lon = psi - turn, p = project(lon, hairline(style, lon), turn, R);
    pts.push([p.x, p.y]);
  }
  const latR = hairline(style, 90 - turn), latL = hairline(style, -90 - turn);
  for (let l = latR; l <= 90; l += 3) pts.push([R * rx * Math.cos(l * DEG), -R * ry * Math.sin(l * DEG)]);
  for (let l = 90; l >= latL; l -= 3) pts.push([-R * rx * Math.cos(l * DEG), -R * ry * Math.sin(l * DEG)]);
  return pts;
}
/** Haru's crown tuft: small soft spikes (owner choice 2026-12-09). */
function tuft(turn: number): string {
  const shift = -0.1 * Math.sin(turn * DEG);
  const pts: P[] = [[-0.42, -0.96], [-0.34, -0.98], [-0.24, -1.34], [-0.08, -1.04], [0.08, -1.42], [0.2, -1.04], [0.38, -1.28], [0.4, -0.98], [0, -0.9]];
  return smoothClosed(pts.map(([x, y]) => [(x + shift) * rx, y * ry]));
}
/** Yui's bob: the part of the hair that hangs below the skull, drawn behind the head and body. */
function bobCurtain(turn: number): string {
  let lo = Infinity, hi = -Infinity;
  for (let lon = 75; lon <= 285; lon += 5) {
    const s = 1.12 * Math.sin((lon + turn) * DEG);
    lo = Math.min(lo, s); hi = Math.max(hi, s);
  }
  return roundedPoly([[lo * rx, -0.4 * ry], [hi * rx, -0.4 * ry], [hi * rx, 0.88 * ry], [lo * rx, 0.88 * ry]], rx * 0.45);
}

// ---------- face parts (drawn at the origin, then placed on the sphere) ----------
function eye(pal: HumanPalette, expr: Expression, blink = 0): SvgNode[] {
  const s = FACE.eyeSize;
  if (blink > 0.8 && expr !== 'happy') {
    const w = s * 0.95;
    return [h('path', {d: `M${-w},0 Q0,${s * 0.45} ${w},0`, fill: 'none', stroke: pal.eye, 'stroke-width': s * 0.36, 'stroke-linecap': 'round'})];
  }
  if (blink > 0 && expr !== 'happy') return [g(eye(pal, expr), {transform: `scale(1 ${(1 - blink).toFixed(3)})`})];
  if (expr === 'happy') {
    const w = s * 1.15;
    return [h('path', {d: `M${-w},${s * 0.35} Q0,${-s * 1.2} ${w},${s * 0.35}`, fill: 'none', stroke: pal.eye, 'stroke-width': s * 0.45, 'stroke-linecap': 'round'})];
  }
  const k = expr === 'surprised' ? 1.25 : 1, ex = s * 0.78 * k, ey = s * k;
  return [
    h('ellipse', {cx: 0, cy: 0, rx: ex, ry: ey, fill: pal.eye}),
    h('ellipse', {cx: 0, cy: ey * 0.25, rx: ex * 0.55, ry: ey * 0.55, fill: INK}),
    h('circle', {cx: ex * 0.3, cy: -ey * 0.42, r: s * 0.3, fill: '#fff'}),
    h('circle', {cx: -ex * 0.35, cy: ey * 0.4, r: s * 0.13, fill: '#fff'}),
    h('path', {d: `M${-ex * 1.15},${-ey * 0.45} Q0,${-ey * 1.45} ${ex * 1.15},${-ey * 0.45}`, fill: 'none', stroke: INK, 'stroke-width': s * 0.24, 'stroke-linecap': 'round'}),
  ];
}
function brow(pal: HumanPalette, expr: Expression, side: number): SvgNode[] {
  const len = (FACE.eyeSize * 0.9 + 6) * 0.9, worried = expr === 'worried';
  return [h('path', {d: `M${side * len},${worried ? 4 : 0} L${-side * len},${worried ? -9 : 0}`, stroke: pal.hair, 'stroke-width': FACE.browW, 'stroke-linecap': 'round', fill: 'none'})];
}
/** Mouth at the origin. Visemes A/I/U/E/O/closed for lip sync; expression mouths otherwise. */
export function mouth(shape: MouthShape | undefined, expr: Expression): SvgNode[] {
  // visemes are drawn larger than resting mouths so lip sync reads at small sizes
  const m = FACE.mouthW * (shape && shape !== 'closed' ? 1.45 : 1), open = (d: string, teeth = false, tongue = false): SvgNode[] => {
    const out = [h('path', {d, fill: MOUTH_DARK})];
    if (tongue) out.push(h('ellipse', {cx: 0, cy: m * 0.85, rx: m * 0.5, ry: m * 0.28, fill: TONGUE}));
    if (teeth) out.push(h('path', {d: `M${-m * 0.9},${m * 0.12} L${m * 0.9},${m * 0.12} L${m * 0.8},${m * 0.42} L${-m * 0.8},${m * 0.42} Z`, fill: '#FFFFFF'}));
    return out;
  };
  const line = (d: string) => [h('path', {d, fill: 'none', stroke: INK, 'stroke-width': 4.5, 'stroke-linecap': 'round'})];
  switch (shape ?? (expr === 'happy' ? 'happy' : expr === 'surprised' ? 'o' : expr === 'worried' ? 'worried' : 'closed')) {
    case 'a': return open(`M${-m * 1.1},0 Q0,${m * 2.6} ${m * 1.1},0 Q0,${-m * 0.25} ${-m * 1.1},0 Z`, false, true);
    case 'i': return open(`M${-m * 1.35},${m * 0.15} Q0,${m * 0.6} ${m * 1.35},${m * 0.15} Q0,${m * 0.05} ${-m * 1.35},${m * 0.15} Z`);
    case 'u': return [h('ellipse', {cx: 0, cy: m * 0.35, rx: m * 0.42, ry: m * 0.48, fill: MOUTH_DARK})];
    case 'e': return open(`M${-m * 1.25},${m * 0.05} Q0,${m * 1.45} ${m * 1.25},${m * 0.05} Q0,${-m * 0.1} ${-m * 1.25},${m * 0.05} Z`);
    case 'o': return [h('ellipse', {cx: 0, cy: m * 0.55, rx: m * 0.62, ry: m * 0.85, fill: MOUTH_DARK})];
    case 'happy': return open(`M${-m * 1.25},0 Q0,${m * 2.3} ${m * 1.25},0 Z`, false, true);
    case 'worried': return line(`M${-m},5 Q${-m / 2},-3 0,3 Q${m / 2},9 ${m},1`);
    default: return line(`M${-m},0 Q0,${m * 0.7} ${m},0`);
  }
}

/** Place a front-view feature on the sphere: shifts and foreshortens it as the head turns. */
function place(x: number, y: number, turn: number, nodes: SvgNode[], minFacing = 0.2, maxPsi = 90): SvgNode[] {
  const {lon, lat} = anchor(x, y), psi = clamp(lon + turn, -maxPsi, maxPsi);
  const p = project(psi - turn, lat, turn);
  if (Math.cos((lon + turn) * DEG) < minFacing) return [];
  return [g(nodes, {transform: `translate(${pt([p.x, p.y])}) scale(${Math.max(0.3, p.facing).toFixed(3)} 1)`})];
}

export type HeadOptions = {pal: HumanPalette; hair: HairStyle; turn?: number; expr?: Expression; mouth?: MouthShape; blink?: number; glasses?: boolean};
/** Head centred at the origin. `back` goes behind the body (ears at the silhouette, hanging hair). */
export function drawHead({pal, hair, turn = 0, expr = 'neutral', mouth: mouthShape, blink = 0, glasses = false}: HeadOptions): {back: SvgNode[]; front: SvgNode[]} {
  const back: SvgNode[] = [], front: SvgNode[] = [];
  const {eyeSize: s, eyeGap: gap, eyeY} = FACE;
  if (hair === 'bob') back.push(h('path', {d: bobCurtain(turn), fill: pal.hair}));
  if (hair === 'neat') back.push(h('circle', {cx: -Math.sin(turn * DEG) * 0.78 * rx, cy: -0.86 * ry, r: 0.36 * rx, fill: pal.hair})); // bun at the back of the head

  // ears: sticking out at the silhouette, or on the visible side of the head
  const surfaceEars: SvgNode[] = [];
  for (const side of [-1, 1]) {
    const p = project(side * 90, -6, turn), sinPsi = Math.sin((side * 90 + turn) * DEG);
    if (hair === 'bob' && Math.abs(sinPsi) > 0.85) continue; // hidden under the bob
    if (Math.abs(sinPsi) > 0.85) back.push(h('circle', {cx: p.x + Math.sign(sinPsi) * 0.03 * rx, cy: p.y, r: 0.17 * rx, fill: pal.skin}));
    else if (p.facing > 0) surfaceEars.push(
      h('ellipse', {cx: p.x, cy: p.y + 0.02 * ry, rx: 0.15 * rx, ry: 0.21 * ry, fill: darken(pal.skin, 0.05)}),
      h('path', {d: `M${p.x + 0.03 * rx},${p.y - 0.1 * ry} Q${p.x - 0.08 * rx},${p.y + 0.02 * ry} ${p.x + 0.03 * rx},${p.y + 0.13 * ry}`, fill: 'none', stroke: pal.shade, 'stroke-width': 5, 'stroke-linecap': 'round'}),
    );
  }
  front.push(h('ellipse', {cx: 0, cy: 0, rx, ry, fill: pal.skin}));
  // small nose bump on the profile silhouette
  const sinT = Math.sin(turn * DEG);
  if (Math.abs(sinT) > 0.9) front.push(h('circle', {cx: Math.sign(sinT) * rx * Math.cos(28 * DEG), cy: ry * Math.sin(28 * DEG), r: 0.07 * rx, fill: pal.skin}));
  front.push(...surfaceEars);

  // face (drawn before the hair so the hair edge sits cleanly over it; brows go on top later)
  const brx = s * 0.95 + 3, bry = s * 0.55 + 2, bcy = eyeY + s * 1.5;
  const edge = hair === 'bob' ? 0.84 : 1;
  const halfW = Math.min(edge * rx, rx * Math.sqrt(Math.max(0, 1 - ((bcy + bry) / ry) ** 2)));
  const bcx = Math.min(gap + s * 1.5, halfW - brx - 6);
  for (const side of [-1, 1]) front.push(...place(side * bcx, bcy, turn, [h('ellipse', {cx: 0, cy: 0, rx: brx, ry: bry, fill: BLUSH, opacity: expr === 'happy' ? 0.75 : 0.5})], 0.7));
  front.push(...place(0, FACE.mouthY, turn, mouth(mouthShape, expr), -0.1, 62));

  // hair
  front.push(h('path', {d: polyPath(hairCap(hair, turn)), fill: pal.hair}));
  if (hair === 'spiky') front.push(h('path', {d: tuft(turn), fill: pal.hair}));
  if (hair === 'bob' && pal.accent) {
    const {lon, lat} = {lon: 45, lat: 34}, p = project(lon, lat, turn, 1.07);
    if (p.facing > 0.15) front.push(g([h('rect', {x: -0.17 * rx, y: -0.065 * rx, width: 0.34 * rx, height: 0.13 * rx, rx: 0.06 * rx, fill: pal.accent})], {transform: `translate(${pt([p.x, p.y])}) scale(${p.facing.toFixed(3)} 1) rotate(-24)`}));
  }

  // eyes and brows over the hair edge
  const browY = Math.max(eyeY - s * 1.6 - 10, -0.04 * ry) - (expr === 'surprised' ? 8 : 0);
  for (const side of [-1, 1]) {
    front.push(...place(side * gap, eyeY, turn, eye(pal, expr, blink)));
    front.push(...place(side * gap, browY, turn, brow(pal, expr, side)));
  }
  if (glasses) {
    // round frames over each eye, joined by a bridge; foreshortened with the turn like the eyes
    const r = FACE.eyeSize * 1.55, frame = {fill: 'none', stroke: '#3A3340', 'stroke-width': 5};
    for (const side of [-1, 1]) front.push(...place(side * gap, eyeY + 2, turn, [h('circle', {cx: 0, cy: 0, r, ...frame}), h('circle', {cx: 0, cy: 0, r: r - 2.5, fill: '#FFFFFF', opacity: 0.12})]));
    front.push(...place(0, eyeY - 2, turn, [h('path', {d: `M${-(gap - r)},2 Q0,-6 ${gap - r},2`, ...frame})], 0.4));
  }
  if (expr === 'worried') front.push(...place(0.86 * rx * 0.9, -0.3 * ry, turn, [h('path', {d: `M0,-14 Q8,6 0,10 Q-8,6 0,-14 Z`, fill: HIGHLIGHT})], 0.1));
  return {back, front};
}
