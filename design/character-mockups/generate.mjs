// Character mockup generator: five original style directions for Haru, Yui and Momo.
// Usage (from repo root): node design/character-mockups/generate.mjs
// Writes out/character-mockups/index.html and, if Playwright is available, PNGs.
// Output is not committed (out/ is gitignored).
import {mkdirSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../../out/character-mockups');

// ---------- small SVG helpers ----------
const n = v => +(+v).toFixed(1);
const pt = p => `${n(p[0])},${n(p[1])}`;
const attrs = o => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([k, v]) => `${k}="${v}"`).join(' ');
const el = (tag, o, inner) => inner === undefined ? `<${tag} ${attrs(o)}/>` : `<${tag} ${attrs(o)}>${inner}</${tag}>`;
const g = (inner, o = {}) => el('g', o, inner);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function towards(p, q, r) {
  const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, k = Math.min(r, L / 2) / L;
  return [p[0] + dx * k, p[1] + dy * k];
}
/** Closed polygon with rounded corners. */
function roundedPoly(pts, r) {
  let d = '';
  pts.forEach((p1, i) => {
    const p0 = pts[(i - 1 + pts.length) % pts.length], p2 = pts[(i + 1) % pts.length];
    d += `${i ? 'L' : 'M'}${pt(towards(p1, p0, r))} Q${pt(p1)} ${pt(towards(p1, p2, r))} `;
  });
  return d + 'Z';
}
/** Continue a path through points, either sharp or softly curved. */
function through(pts, soft) {
  if (!soft) return pts.map(p => `L${pt(p)}`).join(' ');
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `L${pt(pts[0])} `;
  for (let i = 1; i < pts.length - 1; i++) d += `Q${pt(pts[i])} ${pt(mid(pts[i], pts[i + 1]))} `;
  return d + `L${pt(pts[pts.length - 1])}`;
}
const paint = (st, fill, extra = {}) => ({fill, stroke: st.stroke?.c, 'stroke-width': st.stroke?.w, 'stroke-linejoin': 'round', ...extra});
function limb(st, d, color, w) {
  const base = {d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'};
  return (st.stroke ? el('path', {...base, stroke: st.stroke.c, 'stroke-width': w + 2 * st.stroke.w}) : '') +
    el('path', {...base, stroke: color, 'stroke-width': w});
}

// ---------- style directions ----------
const INK = '#2E2522';
const STYLES = [
  {
    id: 'a', name: 'Soft Bean', blurb: ['Chibi proportions (about 2 heads tall), no outlines, dot eyes with a shine.', 'Pastel palette, very soft shapes. Cutest and simplest to animate.'],
    bg: '#FFF6EC', panel: '#FBE7D3', stroke: null, soft: true,
    head: {rx: 105, ry: 96, shape: 'ellipse'}, body: {w: 132, h: 150, shape: 'bean'}, legH: 58, legW: 36, neck: 0,
    arm: {w: 30, upper: 62, fore: 56, hand: 17}, longSleeve: false,
    eye: {kind: 'dot', size: 12, gap: 36, y: 20}, brows: false, blush: true, nose: false, mouthW: 15, mouthY: 52, browW: 6,
    pal: {
      haru: {skin: '#FFD9BF', hair: '#3D3440', shirt: '#7FB3E6', dark: '#6A9DD0', pants: '#3F5D8C', shoe: '#E86F5C', eye: INK},
      yui: {skin: '#FBD3B8', hair: '#6B4434', shirt: '#F2C14E', dark: '#DDAA35', skirt: '#9A6248', pants: '#5A4A5E', shoe: '#6B4434', accent: '#E86F8A', eye: INK},
      momo: {fur: '#F5A04A', stripe: '#DB7A2E', belly: '#FFF1DF', nose: '#E98A8A', eye: INK},
    },
  },
  {
    id: 'b', name: 'Clean Line', blurb: ['About 3 heads tall, dark rounded outlines, oval eyes, small nose.', 'Muted palette. Classic educational-cartoon look; reads well at small sizes.'],
    bg: '#F4F1EA', panel: '#E8E1D3', stroke: {c: '#3B302B', w: 5}, soft: false,
    head: {rx: 84, ry: 90, shape: 'ellipse'}, body: {w: 122, h: 190, shape: 'trapezoid'}, legH: 150, legW: 38, neck: 18,
    arm: {w: 28, upper: 92, fore: 84, hand: 16}, longSleeve: false,
    eye: {kind: 'oval', size: 10, gap: 31, y: 14}, brows: true, blush: false, nose: true, mouthW: 14, mouthY: 50, browW: 6,
    pal: {
      haru: {skin: '#F7D2B6', hair: '#2B2623', shirt: '#4F86C6', dark: '#3F72AE', pants: '#2F3E57', shoe: '#8C4A3A', eye: INK},
      yui: {skin: '#F3CBAE', hair: '#4A3128', shirt: '#D9A63A', dark: '#C08F28', skirt: '#7A4E3A', pants: '#4B4150', shoe: '#3B302B', accent: '#C9516B', eye: INK},
      momo: {fur: '#E8923F', stripe: '#BF6A24', belly: '#FFF3E3', nose: '#D9787A', eye: INK},
    },
  },
  {
    id: 'c', name: 'Paper Cut', blurb: ['Rounded-square heads, angular hair, bean eyes, bold saturated colour.', 'No outlines; a flat offset shadow gives a cut-paper feel.'],
    bg: '#FDF3E1', panel: '#F7E2BF', stroke: null, soft: false, paper: true,
    head: {rx: 86, ry: 86, shape: 'squircle'}, body: {w: 126, h: 180, shape: 'rect'}, legH: 128, legW: 40, neck: 14,
    arm: {w: 30, upper: 86, fore: 78, hand: 17}, longSleeve: false,
    eye: {kind: 'bean', size: 9, gap: 32, y: 14}, brows: true, blush: true, nose: false, mouthW: 15, mouthY: 48, browW: 7,
    pal: {
      haru: {skin: '#F5C6A5', hair: '#1E1B2E', shirt: '#1F7AE0', dark: '#1765BD', pants: '#22335C', shoe: '#FF5A4E', eye: INK},
      yui: {skin: '#F2BE9C', hair: '#2E1F1A', shirt: '#FFB627', dark: '#E59E12', skirt: '#C2452D', pants: '#22335C', shoe: '#2E1F1A', accent: '#2EC4B6', eye: INK},
      momo: {fur: '#FF8C32', stripe: '#D9611A', belly: '#FFF4E6', nose: '#F07A7A', eye: INK},
    },
  },
  {
    id: 'd', name: 'Big Face', blurb: ['Large heads and big shiny eyes with lashes, thick brows, blush; thin warm outlines.', 'Most expressive faces; the acting reads even in wide shots.'],
    bg: '#FFF4F0', panel: '#FBE0D8', stroke: {c: '#5A4038', w: 3.5}, soft: true,
    head: {rx: 116, ry: 106, shape: 'ellipse'}, body: {w: 112, h: 135, shape: 'trapezoid'}, legH: 86, legW: 32, neck: 0,
    arm: {w: 26, upper: 64, fore: 58, hand: 15}, longSleeve: false,
    eye: {kind: 'shine', size: 21, gap: 44, y: 30}, brows: true, blush: true, nose: false, mouthW: 14, mouthY: 70, browW: 8,
    pal: {
      haru: {skin: '#FFDCC5', hair: '#2C2A4A', shirt: '#5DA9E9', dark: '#4B93D2', pants: '#34466E', shoe: '#F08A5D', eye: '#4A3A6B'},
      yui: {skin: '#FCD5BD', hair: '#7A3E2E', shirt: '#F4B942', dark: '#DDA02B', skirt: '#B4654A', pants: '#5B4B60', shoe: '#7A3E2E', accent: '#F27BA0', eye: '#6B3A2A'},
      momo: {fur: '#F7A24C', stripe: '#D8782C', belly: '#FFF1E4', nose: '#EE8D91', eye: '#3E5C3A'},
    },
  },
  {
    id: 'e', name: 'Mochi Minimal', blurb: ['Circle heads on soft blob bodies, mitten hands, short line eyes.', 'Very limited palette (one colour per character plus ink). Calm and graphic.'],
    bg: '#F7F3EE', panel: '#ECE5DC', stroke: null, soft: true,
    head: {rx: 96, ry: 96, shape: 'ellipse'}, body: {w: 150, h: 146, shape: 'bean'}, legH: 40, legW: 40, neck: 0,
    arm: {w: 36, upper: 56, fore: 50, hand: 20}, longSleeve: true,
    eye: {kind: 'line', size: 14, gap: 34, y: 16}, brows: false, blush: true, nose: false, mouthW: 13, mouthY: 46, browW: 6,
    pal: {
      haru: {skin: '#FFE3CF', hair: '#3A3532', shirt: '#6FA8DC', dark: '#6FA8DC', pants: '#3A3532', shoe: '#3A3532', eye: '#3A3532'},
      yui: {skin: '#FFE3CF', hair: '#3A3532', shirt: '#E9B949', dark: '#E9B949', skirt: '#3A3532', pants: '#3A3532', shoe: '#3A3532', accent: '#E9B949', eye: '#3A3532'},
      momo: {fur: '#F2A65A', stripe: '#3A3532', belly: '#FFF6EC', nose: '#3A3532', eye: '#3A3532'},
    },
  },
];

// Round 2: owner chose C bodies with D heads. Variants differ only in outlines.
const byId = id => STYLES.find(st => st.id === id);
function hybrid(id, name, blurb, headStroke, bodyStroke) {
  const C = byId('c'), D = byId('d');
  const mix = key => ({...C.pal[key], skin: D.pal[key].skin, hair: D.pal[key].hair, eye: D.pal[key].eye});
  return {
    ...C, id, name, blurb, stroke: bodyStroke,
    headStyle: {head: D.head, eye: D.eye, brows: true, blush: true, nose: false, mouthW: D.mouthW, mouthY: D.mouthY, browW: D.browW, soft: true, stroke: headStroke},
    pal: {haru: mix('haru'), yui: mix('yui'), momo: {...C.pal.momo, eye: D.pal.momo.eye}},
  };
}
const HYBRIDS = [
  hybrid('f1', 'C body + D head', ['Paper Cut bodies and colours, Big Face heads.', 'Variant 1: outlines on heads only, flat bodies.'], byId('d').stroke, null),
  hybrid('f2', 'C body + D head, no outlines', ['Paper Cut bodies and colours, Big Face heads.', 'Variant 2: no outlines anywhere; flattest and most consistent with C.'], null, null),
  hybrid('f3', 'C body + D head, all outlined', ['Paper Cut bodies and colours, Big Face heads.', 'Variant 3: thin warm outlines on everything; most consistent with D.'], byId('d').stroke, byId('d').stroke),
];
/** Style used for heads and faces (differs from the body style in hybrids). */
const hs = st => st.headStyle ? {...st, ...st.headStyle} : st;

const CHARS = {
  haru: {name: 'Haru', hair: 'spiky', skirt: false, detail: 'pocket', height: 1, wave: true},
  yui: {name: 'Yui', hair: 'bob', skirt: true, detail: 'collar', height: 0.93, wave: false},
};
const EXPRESSIONS = ['neutral', 'happy', 'surprised', 'worried'];

// ---------- faces ----------
function eye(st, pal, x, y, expr, side) {
  const {kind, size: s} = st.eye;
  if (expr === 'happy') {
    const w = s * 1.15;
    return el('path', {d: `M${n(x - w)},${n(y + s * 0.35)} Q${n(x)},${n(y - s * 1.2)} ${n(x + w)},${n(y + s * 0.35)}`, fill: 'none', stroke: pal.eye, 'stroke-width': Math.max(5, s * 0.45), 'stroke-linecap': 'round'});
  }
  const k = expr === 'surprised' ? 1.25 : 1;
  const shine = (r, dx, dy) => el('circle', {cx: n(x + dx), cy: n(y + dy), r: n(r), fill: '#fff'});
  switch (kind) {
    case 'dot': return el('circle', {cx: x, cy: y, r: n(s * k), fill: pal.eye}) + shine(s * 0.36, s * 0.3, -s * 0.35);
    case 'oval': return el('ellipse', {cx: x, cy: y, rx: n(s * 0.78 * k), ry: n(s * 1.15 * k), fill: pal.eye}) + shine(s * 0.32, s * 0.25, -s * 0.45);
    case 'bean': return el('rect', {x: n(x - s * 0.6 * k), y: n(y - s * 1.25 * k), width: n(s * 1.2 * k), height: n(s * 2.5 * k), rx: n(s * 0.6 * k), fill: pal.eye});
    case 'line': return expr === 'surprised'
      ? el('circle', {cx: x, cy: y, r: n(s * 0.5), fill: pal.eye})
      : el('rect', {x: n(x - s * 0.24), y: n(y - s * 0.8), width: n(s * 0.48), height: n(s * 1.6), rx: n(s * 0.24), fill: pal.eye});
    case 'shine': {
      const rx = s * 0.78 * k, ry = s * k;
      return el('ellipse', {cx: x, cy: y, rx: n(rx), ry: n(ry), fill: pal.eye}) +
        el('ellipse', {cx: x, cy: n(y + ry * 0.25), rx: n(rx * 0.55), ry: n(ry * 0.55), fill: INK}) +
        shine(s * 0.3, rx * 0.3, -ry * 0.42) + shine(s * 0.13, -rx * 0.35, ry * 0.4) +
        el('path', {d: `M${n(x - rx * 1.15)},${n(y - ry * 0.45)} Q${n(x)},${n(y - ry * 1.45)} ${n(x + rx * 1.15)},${n(y - ry * 0.45)} L${n(x + rx * 1.15 + side * 0)},${n(y - ry * 0.45)}`, fill: 'none', stroke: INK, 'stroke-width': n(s * 0.24), 'stroke-linecap': 'round'});
    }
  }
}
function face(st, pal, expr, edge = 1) {
  const {gap, y, size: s} = st.eye;
  let out = '';
  // Blush stays on the cheek: inside the head outline (and inside side hair, via edge).
  const brx = s * 0.95 + 3, bry = s * 0.55 + 2, bcy = y + s * 1.5;
  const {rx: hrx, ry: hry, shape} = st.head;
  const halfW = Math.min(edge * hrx, shape === 'squircle' ? hrx : hrx * Math.sqrt(Math.max(0, 1 - ((bcy + bry) / hry) ** 2)));
  const bcx = Math.min(gap + s * 1.5, halfW - brx - 6);
  if (st.blush) for (const sx of [-1, 1]) out += el('ellipse', {cx: n(sx * bcx), cy: n(bcy), rx: n(brx), ry: n(bry), fill: '#F29C8F', opacity: expr === 'happy' ? 0.75 : 0.5});
  for (const sx of [-1, 1]) out += eye(st, pal, sx * gap, y, expr, sx);
  if (st.brows || expr === 'worried' || expr === 'surprised') {
    const by = Math.max(y - s * 1.6 - 10, -0.04 * st.head.ry) - (expr === 'surprised' ? 8 : 0), len = s * 0.9 + 6;
    for (const sx of [-1, 1]) {
      const inner = sx * (gap - len * 0.9), outer = sx * (gap + len * 0.9);
      const tilt = expr === 'worried' ? -9 : 0;
      out += el('path', {d: `M${n(outer)},${n(by + (expr === 'worried' ? 4 : 0))} L${n(inner)},${n(by + tilt)}`, stroke: pal.hair, 'stroke-width': st.browW, 'stroke-linecap': 'round', fill: 'none'});
    }
  }
  if (st.nose) out += el('path', {d: `M-4,${n(y + 18)} Q0,${n(y + 23)} 4,${n(y + 18)}`, fill: 'none', stroke: st.stroke?.c ?? INK, 'stroke-width': 3, 'stroke-linecap': 'round'});
  const m = st.mouthW, my = st.mouthY, ink = st.stroke?.c ?? INK;
  if (expr === 'neutral') out += el('path', {d: `M${-m},${my} Q0,${n(my + m * 0.7)} ${m},${my}`, fill: 'none', stroke: ink, 'stroke-width': 4.5, 'stroke-linecap': 'round'});
  if (expr === 'happy') out += el('path', {d: `M${n(-m * 1.25)},${my} Q0,${n(my + m * 2.3)} ${n(m * 1.25)},${my} Z`, fill: '#8A3A3A', stroke: ink, 'stroke-width': 3, 'stroke-linejoin': 'round'}) +
    el('ellipse', {cx: 0, cy: n(my + m * 0.8), rx: n(m * 0.5), ry: n(m * 0.28), fill: '#E8857F'});
  if (expr === 'surprised') out += el('ellipse', {cx: 0, cy: n(my + m * 0.5), rx: n(m * 0.5), ry: n(m * 0.7), fill: '#8A3A3A', stroke: ink, 'stroke-width': 3});
  if (expr === 'worried') out += el('path', {d: `M${-m},${n(my + 5)} Q${n(-m / 2)},${n(my - 3)} 0,${n(my + 3)} Q${n(m / 2)},${n(my + 9)} ${m},${n(my + 1)}`, fill: 'none', stroke: ink, 'stroke-width': 4.5, 'stroke-linecap': 'round'});
  return out;
}

// ---------- heads ----------
function headShape(st, fill) {
  const {rx, ry, shape} = st.head;
  if (shape === 'squircle') return el('path', paint(st, fill, {d: roundedPoly([[-rx, -ry], [rx, -ry], [rx, ry], [-rx, ry]], rx * 0.62)}));
  return el('ellipse', paint(st, fill, {cx: 0, cy: 0, rx, ry}));
}
/** Returns {back, front} so full-body drawings can put back hair behind the torso. */
function cap(st, kx, ky) {
  const {rx, ry, shape} = st.head, X = x => n(x * rx), Y = y => n(y * ry);
  if (shape !== 'squircle') return `M${X(-kx)},${Y(0.05)} A${X(kx)} ${Y(ky)} 0 0 1 ${X(kx)},${Y(0.05)}`;
  const t = -ky + 0.05, c = 0.62;
  return `M${X(-kx)},${Y(0.05)} L${X(-kx)},${Y(t + c)} Q${X(-kx)},${Y(t)} ${X(-kx + c)},${Y(t)} L${X(kx - c)},${Y(t)} Q${X(kx)},${Y(t)} ${X(kx)},${Y(t + c)} L${X(kx)},${Y(0.05)}`;
}
function head(st, pal, ch, expr) {
  const {rx, ry} = st.head, X = x => n(x * rx), Y = y => n(y * ry);
  const P = list => list.map(([x, y]) => [x * rx, y * ry]);
  let back = '', front = '';
  // ears
  if (ch.hair === 'spiky') for (const s of [-1, 1]) back += el('circle', paint(st, pal.skin, {cx: X(s * 0.97), cy: Y(0.12), r: n(rx * 0.17)}));
  if (ch.hair === 'bob') back += el('path', paint(st, pal.hair, {d: roundedPoly(P([[-1.13, -0.4], [1.13, -0.4], [1.13, 0.88], [-1.13, 0.88]]), rx * 0.45)}));
  let hair = '';
  if (ch.hair === 'spiky') {
    const fringe = [[0.97, 0.02], [0.8, -0.32], [0.62, -0.08], [0.45, -0.42], [0.22, -0.14], [0.04, -0.44], [-0.2, -0.16], [-0.36, -0.44], [-0.62, -0.14], [-0.76, -0.36], [-0.97, 0.02]];
    hair = el('path', paint(st, pal.hair, {d: `${cap(st, 1.06, 1.14)} ${through(P(fringe), st.soft)} Z`}));
    const tuft = ch.tuft ?? 'spikes';
    if (tuft === 'spikes') hair += el('path', paint(st, pal.hair, {d: `M${X(-0.42)},${Y(-0.96)} ${through(P([[-0.34, -0.98], [-0.24, -1.34], [-0.08, -1.04], [0.08, -1.42], [0.2, -1.04], [0.38, -1.28], [0.4, -0.98]]), st.soft)} Z`}));
    if (tuft === 'cowlick') hair += el('path', paint(st, pal.hair, {d: `M${X(-0.14)},${Y(-1.0)} Q${X(-0.02)},${Y(-1.32)} ${X(0.3)},${Y(-1.38)} Q${X(0.16)},${Y(-1.22)} ${X(0.2)},${Y(-1.0)} Z`}));
    if (tuft === 'stick') hair += limb(st, `M${X(0.05)},${Y(-1.0)} Q${X(0.3)},${Y(-1.5)} ${X(0.52)},${Y(-1.28)}`, pal.hair, n(rx * 0.1));
  } else {
    const bangs = [[0.84, -0.2], [0.58, -0.14], [0.32, -0.26], [0.06, -0.15], [-0.2, -0.27], [-0.46, -0.15], [-0.84, -0.22]];
    hair = el('path', paint(st, pal.hair, {d: `M${X(-1.1)},${Y(0.62)} L${cap(st, 1.1, 1.12).slice(1)} L${X(1.1)},${Y(0.62)} Q${X(1.0)},${Y(0.74)} ${X(0.86)},${Y(0.62)} ${through(P(bangs), st.soft)} L${X(-0.86)},${Y(0.62)} Q${X(-1.0)},${Y(0.74)} ${X(-1.1)},${Y(0.62)} Z`}));
    hair += el('rect', paint(st, pal.accent, {x: X(0.42), y: Y(-0.62), width: n(rx * 0.34), height: n(rx * 0.13), rx: n(rx * 0.06), transform: `rotate(-24 ${X(0.59)} ${Y(-0.56)})`}));
  }
  front += headShape(st, pal.skin) + hair + face(st, pal, expr, ch.hair === 'bob' ? 0.84 : 1);
  if (expr === 'worried') front += el('path', paint(st, '#8ED8FF', {d: `M${X(0.86)},${Y(-0.42)} Q${X(0.98)},${Y(-0.18)} ${X(0.86)},${Y(-0.12)} Q${X(0.74)},${Y(-0.18)} ${X(0.86)},${Y(-0.42)} Z`, 'stroke-width': st.stroke ? 2.5 : undefined}));
  return {back, front};
}

// ---------- full body ----------
function bodyPath(st, top, bottom) {
  const {w, shape} = st.body;
  if (shape === 'bean') return roundedPoly([[-w / 2, top], [w / 2, top], [w / 2, bottom], [-w / 2, bottom]], w * 0.42);
  if (shape === 'trapezoid') return roundedPoly([[-w * 0.38, top], [w * 0.38, top], [w / 2, bottom], [-w / 2, bottom]], 22);
  return roundedPoly([[-w / 2, top], [w / 2, top], [w / 2, bottom], [-w / 2, bottom]], 18);
}
function characterHeight(st) { return st.legH - 10 + st.body.h + st.neck + hs(st).head.ry * 2.12; }
function character(st, key, expr = 'neutral') {
  const ch = CHARS[key], pal = st.pal[key], {w, h} = st.body, A = st.arm;
  const bottom = -st.legH + 10, top = bottom - h, headY = top - st.neck - hs(st).head.ry * 0.82;
  const H = head(hs(st), pal, ch, expr);
  let s = g(H.back, {transform: `translate(0 ${n(headY)})`});
  // legs and shoes
  const lx = w * 0.2;
  for (const sx of [-1, 1]) {
    s += el('rect', paint(st, ch.skirt ? pal.pants : pal.pants, {x: n(sx * lx - st.legW / 2), y: n(bottom - 14), width: st.legW, height: n(st.legH - 4), rx: n(st.legW * 0.4)}));
    s += el('ellipse', paint(st, pal.shoe, {cx: n(sx * (lx + 6)), cy: -9, rx: n(st.legW * 0.72), ry: 13}));
  }
  // torso
  s += el('path', paint(st, pal.shirt, {d: bodyPath(st, top, bottom)}));
  if (ch.skirt) s += el('path', paint(st, pal.skirt, {d: roundedPoly([[-w * 0.47, bottom - h * 0.42], [w * 0.47, bottom - h * 0.42], [w * 0.62, bottom + st.legH * 0.3], [-w * 0.62, bottom + st.legH * 0.3]], 14)}));
  if (ch.detail === 'pocket') s += el('rect', {x: n(w * 0.1), y: n(top + h * 0.22), width: n(w * 0.2), height: n(w * 0.18), rx: 5, fill: pal.dark});
  if (ch.detail === 'collar') for (const sx of [-1, 1]) s += el('path', paint(st, '#FFFDF7', {d: roundedPoly([[0, top + 2], [sx * w * 0.28, top + 2], [sx * w * 0.12, top + h * 0.2]], 6)}));
  if (st.neck) s += el('rect', {x: n(-hs(st).head.rx * 0.18), y: n(top - st.neck - 6), width: n(hs(st).head.rx * 0.36), height: st.neck + 12, rx: 6, fill: pal.skin});
  // arms: angle 0 = straight down, positive = outward
  const sxw = st.body.shape === 'trapezoid' ? w * 0.38 : w / 2;
  for (const sx of [-1, 1]) {
    const waving = ch.wave && sx === -1, hi = !ch.wave && sx === 1;
    const a = (waving ? 100 : hi ? 25 : 14) * Math.PI / 180, b = (waving ? 145 : hi ? 150 : 6) * Math.PI / 180;
    const sh = [sx * (sxw - A.w * 0.35), top + A.w * 0.6];
    const el1 = [sh[0] + sx * Math.sin(a) * A.upper, sh[1] + Math.cos(a) * A.upper];
    const hand = [el1[0] + sx * Math.sin(b) * A.fore, el1[1] + Math.cos(b) * A.fore];
    const d = `M${pt(sh)} L${pt(el1)} L${pt(hand)}`;
    if (st.stroke) s += el('path', {d, fill: 'none', stroke: st.stroke.c, 'stroke-width': A.w + 2 * st.stroke.w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'});
    s += el('path', {d: `M${pt(sh)} L${pt(el1)} L${pt(hand)}`, fill: 'none', stroke: st.longSleeve ? pal.shirt : pal.skin, 'stroke-width': A.w * (st.longSleeve ? 1 : 0.8), 'stroke-linecap': 'round', 'stroke-linejoin': 'round'});
    s += el('path', {d: `M${pt(sh)} L${pt(el1)}`, fill: 'none', stroke: pal.shirt, 'stroke-width': A.w, 'stroke-linecap': 'round'});
    s += el('circle', paint(st, pal.skin, {cx: n(hand[0]), cy: n(hand[1]), r: A.hand}));
  }
  s += g(H.front, {transform: `translate(0 ${n(headY)})`});
  return s;
}

// ---------- Momo ----------
function catHead(st, pal, expr, R = 78) {
  const ink = st.stroke?.c ?? INK;
  let s = '';
  for (const sx of [-1, 1]) {
    const ear = [[sx * 0.98 * R, -0.2 * R], [sx * 0.78 * R, -1.18 * R], [sx * 0.22 * R, -0.82 * R]];
    s += el('path', paint(st, pal.fur, {d: roundedPoly(ear, st.soft ? 16 : 8)}));
    s += el('path', {d: roundedPoly(ear.map(([x, y]) => [x * 0.75 + sx * 0.12 * R, y * 0.75 - 0.08 * R]), 8), fill: pal.nose, opacity: 0.55});
  }
  s += el('ellipse', paint(st, pal.fur, {cx: 0, cy: 0, rx: n(R * 1.12), ry: R}));
  for (const dx of [-0.3, 0, 0.3]) s += el('rect', {x: n(dx * R - R * 0.05), y: n(-R * 0.95), width: n(R * 0.1), height: n(R * 0.32), rx: n(R * 0.05), fill: pal.stripe});
  for (const sx of [-1, 1]) s += el('ellipse', {cx: n(sx * R * 0.2), cy: n(R * 0.38), rx: n(R * 0.26), ry: n(R * 0.2), fill: pal.belly});
  const catSt = {...st, eye: {...st.eye, gap: R * 0.42, size: st.eye.size * (st.eye.kind === 'shine' ? 0.8 : 1)}};
  for (const sx of [-1, 1]) s += eye(catSt, pal, sx * R * 0.42, -R * 0.05, expr, sx);
  s += el('path', {d: roundedPoly([[-R * 0.1, R * 0.2], [R * 0.1, R * 0.2], [0, R * 0.32]], 3), fill: pal.nose});
  const my = R * 0.36;
  if (expr === 'surprised') s += el('ellipse', {cx: 0, cy: n(my + R * 0.14), rx: n(R * 0.08), ry: n(R * 0.11), fill: '#8A3A3A'});
  else s += el('path', {d: `M${n(-R * 0.16)},${n(my + R * 0.06)} Q${n(-R * 0.08)},${n(my + R * 0.16)} 0,${n(my)} Q${n(R * 0.08)},${n(my + R * 0.16)} ${n(R * 0.16)},${n(my + R * 0.06)}`, fill: expr === 'happy' ? '#8A3A3A' : 'none', stroke: ink, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'});
  for (const sx of [-1, 1]) for (const dy of [-0.06, 0.08]) s += el('path', {d: `M${n(sx * R * 0.55)},${n(R * (0.3 + dy))} L${n(sx * R * 1.25)},${n(R * (0.24 + dy * 2.2))}`, stroke: ink, 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: 0.55});
  if (expr === 'worried') for (const sx of [-1, 1]) s += el('path', {d: `M${n(sx * R * 0.6)},${n(-R * 0.42)} L${n(sx * R * 0.25)},${n(-R * 0.5)}`, stroke: pal.stripe, 'stroke-width': 5, 'stroke-linecap': 'round'});
  return s;
}
function momo(st) {
  const pal = st.pal.momo, bx = 74, by = 84;
  let s = limb(st, `M${bx * 0.6},-14 Q${bx * 1.7},-10 ${bx * 1.45},${-by * 1.3}`, pal.fur, 24);
  s += el('ellipse', paint(st, pal.fur, {cx: 0, cy: -by, rx: bx, ry: by}));
  for (const sx of [-1, 1]) s += el('path', {d: `M${n(sx * bx * 0.95)},${n(-by * 1.25)} Q${n(sx * bx * 0.7)},${n(-by * 1.1)} ${n(sx * bx * 0.85)},${n(-by * 0.9)}`, fill: 'none', stroke: pal.stripe, 'stroke-width': 7, 'stroke-linecap': 'round'});
  s += el('ellipse', {cx: 0, cy: n(-by * 0.85), rx: n(bx * 0.52), ry: n(by * 0.66), fill: pal.belly});
  for (const sx of [-1, 1]) s += el('ellipse', paint(st, pal.belly, {cx: n(sx * bx * 0.34), cy: -10, rx: 22, ry: 13}));
  s += g(catHead(hs(st), pal, 'neutral'), {transform: `translate(0 ${n(-by * 2 - 40)})`});
  return s;
}

// ---------- sheets ----------
const FONT = `font-family="DejaVu Sans, Arial, sans-serif"`;
const text = (x, y, size, str, o = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="#3A3532" ${FONT} ${o}>${esc(str)}</text>`;
const defs = `<defs><filter id="paper" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="7" dy="7" stdDeviation="0" flood-color="#000" flood-opacity="0.16"/></filter></defs>`;

function lineup(st) {
  const scale = 590 / characterHeight(st), filter = st.paper ? 'url(#paper)' : undefined;
  let s = el('rect', {x: 40, y: 200, width: 1020, height: 840, rx: 36, fill: st.panel});
  s += el('ellipse', {cx: 550, cy: 935, rx: 470, ry: 26, fill: '#000', opacity: 0.06});
  s += g(character(st, 'haru'), {transform: `translate(260 935) scale(${n(scale * 100) / 100})`, filter});
  s += g(character(st, 'yui'), {transform: `translate(575 935) scale(${n(scale * CHARS.yui.height * 100) / 100})`, filter});
  s += g(momo(st), {transform: `translate(885 935) scale(${n(Math.min(1.25, scale * 1.15) * 100) / 100})`, filter});
  for (const [x, label] of [[260, 'Haru'], [575, 'Yui'], [885, 'Momo']]) s += text(x, 1000, 30, label, 'text-anchor="middle" font-weight="bold"');
  return s;
}
function sheet(st) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" id="option-${st.id}">${defs}`;
  s += el('rect', {width: 1920, height: 1080, fill: st.bg});
  s += text(60, 92, 56, `Option ${st.id.toUpperCase()} · ${st.name}`, 'font-weight="bold"');
  s += text(60, 140, 26, st.blurb[0]) + text(60, 176, 26, st.blurb[1]);
  s += lineup(st);
  s += el('rect', {x: 1100, y: 200, width: 780, height: 840, rx: 36, fill: st.panel});
  EXPRESSIONS.forEach((e, i) => { s += text(1200 + i * 186, 250, 24, e, 'text-anchor="middle"'); });
  const rows = [['haru', 400], ['yui', 640], ['momo', 885]];
  for (const [key, y] of rows) {
    EXPRESSIONS.forEach((e, i) => {
      const x = 1200 + i * 186, filter = st.paper ? 'url(#paper)' : undefined;
      if (key === 'momo') s += g(catHead(hs(st), st.pal.momo, e), {transform: `translate(${x} ${y + 10}) scale(0.82)`, filter});
      else { const H = head(hs(st), st.pal[key], CHARS[key], e), k = 74 / hs(st).head.rx; s += g(H.back + H.front, {transform: `translate(${x} ${y}) scale(${n(k * 100) / 100})`, filter}); }
    });
  }
  return s + '</svg>';
}
function tufts() {
  const st = HYBRIDS.find(h => h.id === 'f2');
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" id="haru-hair">${defs}`;
  s += el('rect', {width: 1920, height: 1080, fill: st.bg});
  s += text(60, 90, 52, "Haru's hair: top options", 'font-weight="bold"') + text(60, 138, 28, 'Option 2 (no outlines). Default is "small spikes"; the old single stick is shown for comparison.');
  [['spikes', 'small spikes (default)'], ['cowlick', 'soft cowlick'], ['none', 'none'], ['stick', 'old single stick']].forEach(([tuft, label], i) => {
    const cx = 250 + i * 470, ch = {...CHARS.haru, tuft};
    s += el('rect', {x: cx - 215, y: 200, width: 430, height: 840, rx: 30, fill: st.panel});
    s += text(cx, 260, 30, label, 'text-anchor="middle" font-weight="bold"');
    for (const [expr, y] of [['neutral', 470], ['happy', 830]]) { const H = head(hs(st), st.pal.haru, ch, expr); s += g(H.back + H.front, {transform: `translate(${cx} ${y}) scale(1.3)`, filter: 'url(#paper)'}); }
  });
  return s + '</svg>';
}
function overview2() {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" id="round2">${defs}`;
  s += el('rect', {width: 1920, height: 1080, fill: '#FAF6F0'});
  s += text(60, 90, 52, 'Round 2 · C body + D head', 'font-weight="bold"') + text(60, 138, 28, 'Same design; the three versions differ only in outlines.');
  HYBRIDS.forEach((st, i) => {
    const cx = 30 + i * 630, cy = 220;
    s += el('rect', {x: cx, y: cy, width: 610, height: 820, rx: 28, fill: st.bg, stroke: '#E3D9CC', 'stroke-width': 2});
    s += g(lineup(st), {transform: `translate(${cx - 10} ${cy - 85}) scale(0.58)`});
    const H = head(hs(st), st.pal.haru, CHARS.haru, 'happy'), Y = head(hs(st), st.pal.yui, CHARS.yui, 'surprised'), k = 1.05;
    s += g(H.back + H.front, {transform: `translate(${cx + 170} ${cy + 680}) scale(${k})`, filter: 'url(#paper)'});
    s += g(Y.back + Y.front, {transform: `translate(${cx + 440} ${cy + 680}) scale(${k})`, filter: 'url(#paper)'});
    s += text(cx + 30, cy + 56, 34, ['1 · heads outlined', '2 · no outlines', '3 · all outlined'][i], 'font-weight="bold"');
  });
  return s + '</svg>';
}
function overview() {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" id="overview">${defs}`;
  s += el('rect', {width: 1920, height: 1080, fill: '#FAF6F0'});
  STYLES.forEach((st, i) => {
    const cx = 30 + (i % 3) * 630, cy = 20 + Math.floor(i / 3) * 530;
    s += el('rect', {x: cx, y: cy, width: 610, height: 510, rx: 28, fill: st.bg, stroke: '#E3D9CC', 'stroke-width': 2});
    s += g(lineup(st), {transform: `translate(${cx - 10} ${cy - 85}) scale(0.58)`});
    s += text(cx + 30, cy + 56, 34, `${st.id.toUpperCase()} · ${st.name}`, 'font-weight="bold"');
  });
  const lx = 30 + 2 * 630, ly = 550;
  s += el('rect', {x: lx, y: ly, width: 610, height: 510, rx: 28, fill: '#FFFFFF', stroke: '#E3D9CC', 'stroke-width': 2});
  ['Character mockups, round 1', '', 'Pick a letter, or mix parts:', 'e.g. "B bodies with D faces".', '', 'Full sheets show each option', 'with expressions: neutral,', 'happy, surprised, worried.', '', 'Draft. Not approved (Gate C).'].forEach((t, i) => { s += text(lx + 36, ly + 70 + i * 42, i ? 28 : 34, t, i ? '' : 'font-weight="bold"'); });
  return s + '</svg>';
}

// ---------- output ----------
mkdirSync(OUT, {recursive: true});
const svgs = [['overview', overview()], ...STYLES.map(st => [`option-${st.id}`, sheet(st)]), ['round2', overview2()], ...HYBRIDS.map(st => [`option-${st.id}`, sheet(st)]), ['haru-hair', tufts()]];
writeFileSync(`${OUT}/index.html`, `<!doctype html><meta charset="utf-8"><title>Character mockups</title><body style="margin:0;background:#ddd">${svgs.map(([, svg]) => `<div style="margin:0 0 20px">${svg}</div>`).join('')}</body>`);
for (const [id, svg] of svgs) writeFileSync(`${OUT}/${id}.svg`, svg);

let chromium;
try { ({chromium} = createRequire(import.meta.url)('playwright')); } catch { console.log(`Wrote SVG/HTML to ${OUT} (Playwright not found; no PNGs).`); process.exit(0); }
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1920, height: 1080}, deviceScaleFactor: 1});
await page.goto('file://' + OUT + '/index.html');
for (const [id] of svgs) await page.locator(`#${id}`).screenshot({path: `${OUT}/${id}.png`});
await browser.close();
console.log(`Wrote ${svgs.length} PNGs to ${OUT}`);
