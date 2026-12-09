// Episode 2 set: a small, original convenience store in the approved flat style (no outlines, soft shapes).
// World coordinates as in set.ts: floor line at y = 0, back-wall base at y = -120, x left to right.
import {h, g, label, type SvgNode} from './svg.ts';
import {darken} from './geometry.ts';

const WALL = '#F3F6EF', WALL_LOW = '#E4ECE2', FLOOR = '#EDE7DD', TILE = '#DDD5C8', BRAND = '#2EB5A5', BRAND2 = '#FF8C32';
export const STORE_BOUNDS = {x0: -1900, x1: 2300, top: -1300, bottom: 1000};
/** Layout: entrance on the left, rice-ball shelf, drinks fridge, counter on the right. */
export const STORE = {
  door: {x: -1300, w: 420, h: 640},
  shelf: {x: -150, w: 620, top: -520, tiers: [-470, -350, -230]},
  fridge: {x: 620, w: 460, top: -700},
  counter: {x0: 1180, x1: 1900, top: -205},
  register: {x: 1760},
};
const BASE = -120;

/** Back wall, floor and fixed fittings. Shelf and fridge contents are drawn separately (drawShelf, drawFridge). */
export function drawStore(chime = 0): SvgNode {
  const {x0, x1, top, bottom} = STORE_BOUNDS, W = x1 - x0;
  const n: SvgNode[] = [
    h('rect', {x: x0, y: top, width: W, height: BASE - top, fill: WALL}),
    h('rect', {x: x0, y: -300, width: W, height: BASE + 300, fill: WALL_LOW}),
    h('rect', {x: x0, y: -1010, width: W, height: 46, fill: BRAND}),
    h('rect', {x: x0, y: -964, width: W, height: 14, fill: BRAND2}),
    h('rect', {x: x0, y: BASE - 18, width: W, height: 18, fill: '#CFC6B8'}),
    h('rect', {x: x0, y: BASE, width: W, height: bottom - BASE, fill: FLOOR}),
  ];
  // floor tiles in perspective-free rows
  for (let y = BASE + 60, k = 0; y < bottom; y += 70 + k * 12, k++) n.push(h('rect', {x: x0, y, width: W, height: 4, fill: TILE}));
  for (let x = x0; x < x1; x += 240) n.push(h('rect', {x, y: BASE, width: 4, height: bottom - BASE, fill: TILE, opacity: 0.6}));
  // ceiling lights
  for (let x = -1500; x < 2200; x += 700) n.push(h('rect', {x, y: -1220, width: 360, height: 22, rx: 11, fill: '#FFFFFF'}), h('rect', {x: x + 20, y: -1198, width: 320, height: 10, rx: 5, fill: '#FFF7D6', opacity: 0.7}));
  // entrance: glass sliding doors with a view of the street, a mat, and a chime over the door
  const d = STORE.door, dx0 = d.x - d.w / 2, dtop = BASE - d.h;
  n.push(
    h('rect', {x: dx0 - 20, y: dtop - 20, width: d.w + 40, height: d.h + 20, rx: 8, fill: '#B9C2CC'}),
    h('rect', {x: dx0, y: dtop, width: d.w, height: d.h, fill: '#CDEBF7'}),
    h('rect', {x: dx0, y: dtop + d.h * 0.62, width: d.w, height: d.h * 0.38, fill: '#BFDCE6'}),
    h('rect', {x: dx0 + 40, y: dtop + 120, width: 120, height: 260, rx: 8, fill: '#E8F4FA', opacity: 0.7}),
    h('rect', {x: d.x - 6, y: dtop, width: 12, height: d.h, fill: '#B9C2CC'}),
    h('rect', {x: dx0 + 30, y: dtop + d.h * 0.45, width: 60, height: 10, rx: 5, fill: '#9AA6B2'}),
    h('rect', {x: d.x + 120, y: dtop + d.h * 0.45, width: 60, height: 10, rx: 5, fill: '#9AA6B2'}),
    h('rect', {x: d.x - 230, y: 10, width: 460, height: 60, rx: 14, fill: '#8C9AA6', opacity: 0.45}),
    h('circle', {cx: d.x, cy: dtop - 58, r: 22, fill: chime > 0 ? '#FFD23F' : '#E2B13C'}),
  );
  if (chime > 0) for (const i of [0, 1]) n.push(h('path', {d: `M${d.x - 40 - i * 18},${dtop - 70 - i * 6} q-12,14 0,28 M${d.x + 40 + i * 18},${dtop - 70 - i * 6} q12,14 0,28`, fill: 'none', stroke: '#FFB627', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: chime}));
  // a wall poster (shapes only, no text)
  n.push(h('rect', {x: 1300, y: -880, width: 360, height: 220, rx: 16, fill: '#FFFFFF'}), h('rect', {x: 1316, y: -864, width: 328, height: 188, rx: 10, fill: '#FFE6C7'}),
    h('path', {d: 'M1400,-720 L1480,-830 L1560,-720 Z', fill: '#FFFFFF'}), h('rect', {x: 1440, y: -760, width: 80, height: 40, rx: 6, fill: '#2C2A4A'}), h('circle', {cx: 1600, cy: -820, r: 26, fill: BRAND2}));
  return g(n);
}

/** One rice ball: white triangle, nori band, a coloured label (filling). Centred at the origin, about 70 px wide. */
export function drawOnigiri(label = '#5B8DEF'): SvgNode {
  return g([
    h('path', {d: 'M0,-34 Q6,-34 34,18 Q38,28 26,28 L-26,28 Q-38,28 -34,18 Q-6,-34 0,-34 Z', fill: '#FFFFFF'}),
    h('path', {d: 'M-24,6 L24,6 L28,28 L-28,28 Z', fill: '#2C3A33'}),
    h('rect', {x: -14, y: -12, width: 28, height: 12, rx: 4, fill: label}),
  ]);
}
/** Price tag (no Japanese text): a small card reading ¥100. */
export function drawPriceTag(price = 100): SvgNode {
  return g([h('rect', {x: -40, y: -16, width: 80, height: 32, rx: 6, fill: '#FFD23F'}),
    label(`¥${price}`, {x: 0, y: 9, 'text-anchor': 'middle', 'font-family': '"Noto Sans", sans-serif', 'font-weight': 800, 'font-size': 22, fill: '#2B2440'})]);
}
export const ONIGIRI_LABELS = ['#5B8DEF', '#E26D5C', '#F2C14E', '#6CC3A0'];
/** Tuna rice ball label colour (the one Haru picks). */
export const TUNA = '#5B8DEF';

/** Rice-ball shelf (gondola) against the back wall. taken: how many from the front-left slot are gone. */
export function drawShelf(taken = 0): SvgNode {
  const s = STORE.shelf, x0 = s.x - s.w / 2, n: SvgNode[] = [];
  n.push(h('rect', {x: x0, y: s.top, width: s.w, height: -s.top - 20, rx: 10, fill: '#D9DEE3'}), h('rect', {x: x0 + 14, y: s.top + 14, width: s.w - 28, height: -s.top - 48, rx: 6, fill: '#F7F9FA'}));
  s.tiers.forEach((ty, ti) => {
    n.push(h('rect', {x: x0 + 6, y: ty, width: s.w - 12, height: 14, rx: 4, fill: '#B9C2CC'}));
    for (let i = 0; i < 7; i++) {
      if (ti === 1 && i < taken) continue;
      n.push(g([drawOnigiri(ONIGIRI_LABELS[(i + ti) % 4])], {transform: `translate(${x0 + 60 + i * 84} ${ty - 30}) scale(0.92)`}));
    }
    n.push(g([drawPriceTag(100)], {transform: `translate(${x0 + 120 + (ti % 2) * 260} ${ty + 24}) scale(0.8)`}));
  });
  n.push(h('rect', {x: x0 - 10, y: -40, width: s.w + 20, height: 40, rx: 8, fill: '#9AA6B2'}));
  return g(n);
}

/** Tea bottle, centred at its middle (about 110 px tall). */
export function drawTea(): SvgNode {
  return g([
    h('rect', {x: -9, y: -56, width: 18, height: 12, rx: 3, fill: '#2E7D4F'}),
    h('path', {d: 'M-10,-44 L10,-44 Q24,-34 24,-14 L24,46 Q24,54 16,54 L-16,54 Q-24,54 -24,46 L-24,-14 Q-24,-34 -10,-44 Z', fill: '#BDE3B0', opacity: 0.95}),
    h('rect', {x: -24, y: -6, width: 48, height: 34, fill: '#3FA66B'}),
    h('circle', {cx: 0, cy: 11, r: 9, fill: '#FFFDF7'}),
  ]);
}
const otherBottle = (body: string, cap: string): SvgNode => g([
  h('rect', {x: -9, y: -56, width: 18, height: 12, rx: 3, fill: cap}),
  h('path', {d: 'M-10,-44 L10,-44 Q24,-34 24,-14 L24,46 Q24,54 16,54 L-16,54 Q-24,54 -24,46 L-24,-14 Q-24,-34 -10,-44 Z', fill: body}),
  h('rect', {x: -24, y: -6, width: 48, height: 30, fill: darken(body, 0.2)}),
]);

/** Drinks fridge with glass doors. open 0..1 swings the right door; teaTaken removes the front tea. */
export function drawFridge(open = 0, teaTaken = false): SvgNode {
  const f = STORE.fridge, x0 = f.x - f.w / 2, n: SvgNode[] = [];
  n.push(h('rect', {x: x0, y: f.top, width: f.w, height: -f.top, rx: 14, fill: '#D9DEE3'}), h('rect', {x: x0 + 18, y: f.top + 18, width: f.w - 36, height: -f.top - 90, rx: 8, fill: '#EAF6FB'}));
  const rows = [f.top + 150, f.top + 330, f.top + 510];
  rows.forEach((ry, ri) => {
    n.push(h('rect', {x: x0 + 24, y: ry + 58, width: f.w - 48, height: 8, fill: '#B9C2CC'}));
    for (let i = 0; i < 5; i++) {
      if (ri === 1 && i === 1 && teaTaken) continue;
      const kind = ri === 1 ? (i % 2 === 0 ? 'water' : 'tea') : ri === 0 ? (i % 2 ? 'juice' : 'tea') : (i % 2 ? 'water' : 'juice');
      const b = kind === 'tea' ? drawTea() : kind === 'water' ? otherBottle('#CDEBF7', '#5B8DEF') : otherBottle('#FFC27A', '#E26D5C');
      n.push(g([b], {transform: `translate(${x0 + 70 + i * 80} ${ry}) scale(0.9)`}));
    }
    n.push(g([drawPriceTag(100)], {transform: `translate(${x0 + 150} ${ry + 84}) scale(0.7)`}));
  });
  // door frames (glass), the right one swings toward the viewer
  const mid = f.x, dw = (f.w - 36) / 2;
  n.push(h('rect', {x: mid - 4, y: f.top + 18, width: 8, height: -f.top - 90, fill: '#B9C2CC'}));
  n.push(h('rect', {x: x0 + 18, y: f.top + 18, width: dw, height: -f.top - 90, fill: '#FFFFFF', opacity: 0.18}));
  const rw = dw * (1 - open * 0.75);
  n.push(h('rect', {x: mid + dw - rw, y: f.top + 18, width: rw, height: -f.top - 90, fill: '#FFFFFF', opacity: 0.18 + open * 0.25}));
  n.push(h('rect', {x: mid + 16, y: f.top + 260, width: 10, height: 120, rx: 5, fill: '#9AA6B2'}), h('rect', {x: mid - 26, y: f.top + 260, width: 10, height: 120, rx: 5, fill: '#9AA6B2'}));
  n.push(h('rect', {x: x0, y: -70, width: f.w, height: 70, rx: 8, fill: '#9AA6B2'}));
  return g(n);
}

/** Counter top and back (drawn BEHIND the clerk). */
export function drawCounterBack(): SvgNode {
  const c = STORE.counter;
  return g([h('rect', {x: c.x0 + 40, y: c.top - 10, width: c.x1 - c.x0 - 80, height: 14, rx: 6, fill: '#CFC6B8'})]);
}
/** Counter front panel and top surface (drawn IN FRONT of the clerk, hiding her legs). */
export function drawCounterFront(): SvgNode {
  const c = STORE.counter;
  return g([
    h('rect', {x: c.x0, y: c.top, width: c.x1 - c.x0, height: -c.top + 20, rx: 12, fill: '#2EB5A5'}),
    h('rect', {x: c.x0, y: c.top, width: c.x1 - c.x0, height: 30, rx: 10, fill: '#F7F9FA'}),
    h('rect', {x: c.x0 + 40, y: c.top + 90, width: c.x1 - c.x0 - 80, height: 16, rx: 8, fill: darken('#2EB5A5', 0.12)}),
  ]);
}
/** Register on the counter; total shows a price (¥) or nothing. Bottom centre at the origin. */
export function drawRegister(total: number | null = null, beep = 0): SvgNode {
  return g([
    h('rect', {x: -90, y: -70, width: 180, height: 70, rx: 12, fill: '#3A3550'}),
    h('rect', {x: -70, y: -150, width: 140, height: 84, rx: 10, fill: '#4A4566'}),
    h('rect', {x: -58, y: -138, width: 116, height: 52, rx: 6, fill: beep > 0 ? '#E6FFF0' : '#BFF0D6'}),
    ...(total !== null ? [label(`¥${total}`, {x: 0, y: -100, 'text-anchor': 'middle', 'font-family': '"Noto Sans", sans-serif', 'font-weight': 800, 'font-size': 30, fill: '#2B2440'})] : []),
    h('rect', {x: -70, y: -56, width: 140, height: 12, rx: 6, fill: '#6E6890'}),
    h('rect', {x: -70, y: -34, width: 140, height: 12, rx: 6, fill: '#6E6890'}),
  ]);
}
/** Plastic shop bag (white with a teal stripe), bottom centre at the origin. */
export function drawShopBag(): SvgNode {
  return g([
    h('path', {d: 'M-30,-110 Q-30,-150 0,-150 Q30,-150 30,-110', fill: 'none', stroke: '#E8EEF2', 'stroke-width': 10}),
    h('path', {d: 'M-60,-110 L60,-110 L52,0 L-52,0 Z', fill: '#FFFFFF'}),
    h('rect', {x: -58, y: -84, width: 114, height: 14, fill: '#2EB5A5'}),
  ]);
}
/** A coin (100-yen style, no text). */
export const drawCoin = (): SvgNode => g([h('circle', {r: 13, fill: '#D3D8DD'}), h('circle', {r: 9, fill: '#E6EAEE'})]);
