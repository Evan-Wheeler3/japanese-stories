// Episode 2 set: a small, original convenience store in the approved flat style (no outlines, soft shapes).
// World coordinates as in set.ts: floor line at y = 0, back-wall base at y = -120, x left to right.
import {h, g, label, type SvgNode} from './svg.ts';
import {darken} from './geometry.ts';

const WALL = '#F3F6EF', WALL_LOW = '#E4ECE2', FLOOR = '#EDE7DD', TILE = '#DDD5C8', BRAND = '#2EB5A5', BRAND2 = '#FF8C32';
export const STORE_BOUNDS = {x0: -1900, x1: 2300, top: -1300, bottom: 1000};
/** Layout: entrance on the left, onigiri shelf, drinks fridge, counter on the right. */
export const STORE = {
  door: {x: -1300, w: 420, h: 640},
  shelf: {x: -150, w: 620, top: -560, tiers: [-470, -350, -230]},
  fridge: {x: 760, w: 760, top: -760},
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
  // magazine rack under the front window (left of the door) and an ATM / copier by the entrance
  n.push(h('rect', {x: -1880, y: -860, width: 320, height: 520, rx: 8, fill: '#CDEBF7'}), h('rect', {x: -1880, y: -380, width: 320, height: 260, rx: 6, fill: '#D9DEE3'}));
  for (let i = 0; i < 5; i++) n.push(h('rect', {x: -1868 + i * 62, y: -360 + (i % 2) * 10, width: 52, height: 72, rx: 4, fill: ['#E26D5C', '#5B8DEF', '#F2C14E', '#6CC3A0', '#B48EDB'][i]}));
  n.push(h('rect', {x: -980, y: -560, width: 170, height: 440, rx: 14, fill: '#9AA6B2'}), h('rect', {x: -960, y: -520, width: 130, height: 90, rx: 8, fill: '#BFE6FA'}), h('rect', {x: -950, y: -400, width: 110, height: 60, rx: 6, fill: '#7E8B97'}),
    h('rect', {x: -780, y: -360, width: 220, height: 240, rx: 12, fill: '#E4E8EC'}), h('rect', {x: -770, y: -390, width: 200, height: 40, rx: 8, fill: '#CDD3D8'}));
  // hanging aisle signs (icons only, no text)
  const signIcon = (x: number, icon: SvgNode[]) => n.push(h('path', {d: `M${x - 60},-1000 L${x - 60},-940 M${x + 60},-1000 L${x + 60},-940`, stroke: '#B9C2CC', 'stroke-width': 4}), h('rect', {x: x - 110, y: -940, width: 220, height: 80, rx: 12, fill: BRAND}), g(icon, {transform: `translate(${x} -900)`}));
  signIcon(-150, [g([drawOnigiri('#FFFFFF')], {transform: 'scale(0.75)'})]);
  signIcon(760, [h('rect', {x: -12, y: -30, width: 24, height: 60, rx: 9, fill: '#FFFFFF'}), h('rect', {x: -6, y: -38, width: 12, height: 10, rx: 3, fill: '#FFFFFF'})]);
  // back counter behind the register: coffee machine, shelves of small boxes
  n.push(h('rect', {x: 1260, y: -700, width: 560, height: 380, rx: 10, fill: '#E4E8EC'}));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) n.push(h('rect', {x: 1280 + i * 58, y: -680 + r * 110, width: 44, height: 80, rx: 5, fill: ['#5B8DEF', '#E26D5C', '#F2C14E', '#6CC3A0', '#FFFFFF'][(i + r * 2) % 5]}));
  // a wall poster (shapes only, no text)
  const px = 160, py = -900;
  n.push(h('rect', {x: px, y: py, width: 300, height: 190, rx: 16, fill: '#FFFFFF'}), h('rect', {x: px + 14, y: py + 14, width: 272, height: 162, rx: 10, fill: '#FFE6C7'}),
    h('path', {d: `M${px + 80},${py + 150} L${px + 150},${py + 50} L${px + 220},${py + 150} Z`, fill: '#FFFFFF'}), h('rect', {x: px + 115, y: py + 115, width: 70, height: 35, rx: 6, fill: '#2C2A4A'}), h('circle', {cx: px + 245, cy: py + 50, r: 22, fill: BRAND2}));
  return g(n);
}

/** One onigiri: white triangle, nori band, a coloured label (filling). Centred at the origin, about 70 px wide. */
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
/** Tuna onigiri label colour (the one Haru picks). */
export const TUNA = '#5B8DEF';

/** Open refrigerated case (multi-deck chiller) for onigiri, konbini style: sloped shelves, light strip on top,
 * dark base and a coloured price rail. taken: how many from the middle tier are gone, starting at index `from` (default the front-left). */
export function drawShelf(taken = 0, from = 0): SvgNode {
  const s = STORE.shelf, x0 = s.x - s.w / 2, n: SvgNode[] = [];
  n.push(h('rect', {x: x0 - 16, y: s.top - 40, width: s.w + 32, height: -s.top + 20, rx: 14, fill: '#D9DEE3'}));
  n.push(h('rect', {x: x0 - 16, y: s.top - 40, width: s.w + 32, height: 46, rx: 12, fill: BRAND}), h('rect', {x: x0 + 20, y: s.top + 14, width: s.w - 40, height: 10, rx: 5, fill: '#FFFDE8'}));
  n.push(h('rect', {x: x0, y: s.top + 30, width: s.w, height: -s.top - 120, rx: 6, fill: '#2F3A44'}));
  s.tiers.forEach((ty, ti) => {
    n.push(h('path', {d: `M${x0 + 4},${ty + 4} L${x0 + s.w - 4},${ty + 4} L${x0 + s.w - 4},${ty - 6} L${x0 + 4},${ty - 6} Z`, fill: '#8C99A6'}));
    for (let i = 0; i < 7; i++) {
      if (ti === 1 && i >= from && i < from + taken) continue;
      n.push(g([drawOnigiri(ONIGIRI_LABELS[(i + ti) % 4])], {transform: `translate(${x0 + 60 + i * 84} ${ty - 34}) scale(0.92)`}));
    }
    n.push(h('rect', {x: x0 + 4, y: ty + 4, width: s.w - 8, height: 22, fill: BRAND2}));
    n.push(g([drawPriceTag(100)], {transform: `translate(${x0 + 120 + (ti % 2) * 260} ${ty + 15}) scale(0.7)`}));
  });
  n.push(h('rect', {x: x0 - 16, y: -110, width: s.w + 32, height: 110, rx: 8, fill: '#3A4550'}), h('rect', {x: x0, y: -90, width: s.w, height: 12, rx: 6, fill: '#58646F'}));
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

/** Walk-in drinks fridge along the back wall: four glass doors. open 0..1 swings the second door; teaTaken removes a tea. */
export function drawFridge(open = 0, teaTaken = false): SvgNode {
  const f = STORE.fridge, x0 = f.x - f.w / 2, n: SvgNode[] = [], doors = 4, dw = f.w / doors;
  n.push(h('rect', {x: x0 - 12, y: f.top - 12, width: f.w + 24, height: -f.top + 12, rx: 10, fill: '#C3CBD3'}), h('rect', {x: x0, y: f.top, width: f.w, height: -f.top - 70, fill: '#EAF6FB'}));
  const rows = [f.top + 140, f.top + 320, f.top + 500];
  rows.forEach((ry, ri) => {
    n.push(h('rect', {x: x0, y: ry + 58, width: f.w, height: 8, fill: '#B9C2CC'}));
    for (let i = 0; i < 9; i++) {
      if (ri === 1 && i === 3 && teaTaken) continue; // the tea Haru takes, behind the second door
      const kind = ri === 1 ? (i % 3 === 1 ? 'tea' : i % 3 ? 'water' : 'tea') : ri === 0 ? (['tea', 'juice', 'water'][i % 3]) : (['juice', 'water', 'tea'][i % 3]);
      const b = kind === 'tea' ? drawTea() : kind === 'water' ? otherBottle('#CDEBF7', '#5B8DEF') : otherBottle('#FFC27A', '#E26D5C');
      n.push(g([b], {transform: `translate(${x0 + 44 + i * 84} ${ry}) scale(0.88)`}));
    }
    n.push(g([drawPriceTag(100)], {transform: `translate(${x0 + 130} ${ry + 84}) scale(0.65)`}));
  });
  for (let d = 0; d < doors; d++) {
    const dx = x0 + d * dw, w = d === 1 ? dw * (1 - open * 0.75) : dw;
    n.push(h('rect', {x: dx + 3, y: f.top, width: w - 6, height: -f.top - 70, fill: '#FFFFFF', opacity: 0.16 + (d === 1 ? open * 0.25 : 0)}),
      h('rect', {x: dx - 3, y: f.top, width: 6, height: -f.top - 70, fill: '#B9C2CC'}),
      h('rect', {x: dx + (d === 1 ? w : dw) - 26, y: f.top + 250, width: 10, height: 120, rx: 5, fill: '#9AA6B2'}));
  }
  n.push(h('rect', {x: x0 - 12, y: -70, width: f.w + 24, height: 70, rx: 6, fill: '#9AA6B2'}));
  return g(n);
}

/** Counter top and back (drawn BEHIND the clerk), with the coffee machine on the back counter. */
export function drawCounterBack(): SvgNode {
  const c = STORE.counter;
  return g([h('rect', {x: c.x0 + 40, y: c.top - 10, width: c.x1 - c.x0 - 80, height: 14, rx: 6, fill: '#CFC6B8'}),
    h('rect', {x: 1830, y: -560, width: 130, height: 240, rx: 14, fill: '#3A3550'}), h('rect', {x: 1848, y: -540, width: 94, height: 50, rx: 8, fill: '#BFF0D6'}),
    h('rect', {x: 1860, y: -440, width: 70, height: 80, rx: 6, fill: '#2B2440'}), h('rect', {x: 1878, y: -400, width: 34, height: 40, rx: 4, fill: '#FFFFFF'})]);
}
/** Counter front panel and top surface (drawn IN FRONT of the clerk, hiding her legs),
 * with a lit hot-snack case on the left end and a small display of sweets. */
export function drawCounterFront(): SvgNode {
  const c = STORE.counter, hx = c.x0 + 30;
  return g([
    h('rect', {x: c.x0, y: c.top, width: c.x1 - c.x0, height: -c.top + 20, rx: 12, fill: '#F7F9FA'}),
    h('rect', {x: c.x0, y: c.top + 60, width: c.x1 - c.x0, height: 16, fill: BRAND}),
    h('rect', {x: c.x0, y: c.top + 76, width: c.x1 - c.x0, height: 8, fill: BRAND2}),
    h('rect', {x: c.x0, y: c.top, width: c.x1 - c.x0, height: 26, rx: 10, fill: '#E4E8EC'}),
    // hot-snack case
    h('rect', {x: hx, y: c.top - 150, width: 200, height: 150, rx: 12, fill: '#E9EEF2'}),
    h('rect', {x: hx + 12, y: c.top - 138, width: 176, height: 118, rx: 8, fill: '#FFE7B0'}),
    ...[0, 1, 2].map(i => h('ellipse', {cx: hx + 50 + i * 50, cy: c.top - 50, rx: 22, ry: 16, fill: '#D98A3A'})),
    ...[0, 1].map(i => h('ellipse', {cx: hx + 75 + i * 50, cy: c.top - 95, rx: 22, ry: 16, fill: '#E0A24A'})),
    h('rect', {x: hx + 12, y: c.top - 138, width: 176, height: 12, rx: 6, fill: '#FFFDE8'}),
    // sweets display at the front edge
    h('rect', {x: c.x0 + 520, y: c.top - 46, width: 120, height: 46, rx: 6, fill: '#D9DEE3'}),
    ...[0, 1, 2, 3].map(i => h('rect', {x: c.x0 + 528 + i * 28, y: c.top - 40, width: 22, height: 34, rx: 4, fill: ['#E26D5C', '#F2C14E', '#6CC3A0', '#5B8DEF'][i]})),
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

// ---------- outside: the shopfront on a quiet Japanese street ----------
export const STREET = {x0: -2200, x1: 2200, top: -1400, bottom: 900, door: {x: 300, w: 420, h: 620}, front: {x0: -1100, x1: 1500, top: -900}};
/** Shopfront from the pavement. doorOpen 0..1 slides the automatic doors apart. */
export function drawStoreExterior(doorOpen = 0): SvgNode {
  const {x0, x1, top, bottom, door: d, front: fr} = STREET, W = x1 - x0, n: SvgNode[] = [];
  // sky, a neighbouring building, utility pole and wires
  n.push(h('rect', {x: x0, y: top, width: W, height: -top, fill: '#BFE6FA'}),
    h('ellipse', {cx: -1500, cy: -1150, rx: 160, ry: 40, fill: '#FFFFFF', opacity: 0.9}), h('ellipse', {cx: 1200, cy: -1250, rx: 120, ry: 30, fill: '#FFFFFF', opacity: 0.8}),
    h('rect', {x: x0, y: -1000, width: fr.x0 - x0 - 120, height: 1000, fill: '#E9D8C4'}), h('rect', {x: fr.x1 + 120, y: -1100, width: x1 - fr.x1 - 120, height: 1100, fill: '#D8C8B8'}));
  for (const wx of [-2050, -1750]) n.push(h('rect', {x: wx, y: -850, width: 200, height: 160, rx: 8, fill: '#BFE6FA'}), h('rect', {x: wx, y: -560, width: 200, height: 160, rx: 8, fill: '#BFE6FA'}));
  n.push(h('rect', {x: -1290, y: -1400, width: 34, height: 1400, fill: '#9C9488'}), h('rect', {x: -1350, y: -1240, width: 154, height: 16, rx: 6, fill: '#8C8478'}),
    h('path', {d: `M${x0},-1210 Q-1700,-1150 -1273,-1228 Q0,-1120 ${x1},-1190 M${x0},-1170 Q-1700,-1100 -1273,-1190 Q200,-1080 ${x1},-1150`, stroke: '#3A3532', 'stroke-width': 4, fill: 'none'}));
  // building and sign band (original brand: teal and orange stripes, an onigiri badge and 24H)
  n.push(h('rect', {x: fr.x0 - 60, y: fr.top - 80, width: fr.x1 - fr.x0 + 120, height: -fr.top + 80, fill: '#F7F9FA'}),
    h('rect', {x: fr.x0 - 60, y: fr.top - 80, width: fr.x1 - fr.x0 + 120, height: 150, fill: '#FFFFFF'}),
    h('rect', {x: fr.x0 - 60, y: fr.top + 40, width: fr.x1 - fr.x0 + 120, height: 30, fill: BRAND}),
    h('rect', {x: fr.x0 - 60, y: fr.top + 70, width: fr.x1 - fr.x0 + 120, height: 14, fill: BRAND2}),
    h('circle', {cx: fr.x0 + 140, cy: fr.top - 10, r: 62, fill: BRAND}), g([drawOnigiri('#FF8C32')], {transform: `translate(${fr.x0 + 140} ${fr.top - 8}) scale(1.1)`}),
    label('24H', {x: fr.x1 - 120, y: fr.top + 14, 'text-anchor': 'middle', 'font-family': '"Noto Sans", sans-serif', 'font-weight': 900, 'font-size': 64, fill: BRAND2}));
  // glass frontage with the magazine rack and shelves visible inside
  const gy = fr.top + 110, gh = -gy - 40;
  n.push(h('rect', {x: fr.x0, y: gy, width: fr.x1 - fr.x0, height: gh, fill: '#D6EEF8'}));
  for (let i = 0; i < 9; i++) n.push(h('rect', {x: fr.x0 + 40 + i * 70, y: -260, width: 56, height: 80, rx: 4, fill: ['#E26D5C', '#5B8DEF', '#F2C14E', '#6CC3A0', '#B48EDB'][i % 5]}));
  n.push(h('rect', {x: fr.x0 + 20, y: -180, width: 680, height: 140, fill: '#C9D2DA'}), h('rect', {x: fr.x0 + 760, y: -560, width: 300, height: 380, rx: 8, fill: '#E2EAF0'}), h('rect', {x: d.x + 300, y: -620, width: 520, height: 440, rx: 8, fill: '#E2EAF0'}));
  for (let x = fr.x0; x <= fr.x1; x += 260) n.push(h('rect', {x: x - 5, y: gy, width: 10, height: gh, fill: '#B9C2CC'}));
  // automatic sliding doors
  const dx0 = d.x - d.w / 2, dtop = -40 - d.h, slide = doorOpen * d.w * 0.42;
  n.push(h('rect', {x: dx0 - 16, y: dtop - 16, width: d.w + 32, height: d.h + 16, fill: '#9AA6B2'}), h('rect', {x: dx0, y: dtop, width: d.w, height: d.h, fill: '#F3F6EF'}));
  for (const [sx, base] of [[-1, dx0], [1, d.x]] as const) {
    const px = base + (sx < 0 ? -slide : slide);
    n.push(h('rect', {x: px + 4, y: dtop, width: d.w / 2 - 8, height: d.h, fill: '#CDEBF7', opacity: 0.85}), h('rect', {x: px + 4, y: dtop, width: d.w / 2 - 8, height: d.h, fill: 'none', stroke: '#B9C2CC', 'stroke-width': 8}),
      h('circle', {cx: px + d.w / 4, cy: dtop + d.h * 0.42, r: 20, fill: '#5B8DEF', opacity: 0.85}));
  }
  // pavement, kerb, road
  n.push(h('rect', {x: x0, y: -40, width: W, height: 40, fill: '#B9B2A8'}), h('rect', {x: x0, y: 0, width: W, height: 330, fill: '#D6D0C6'}));
  for (let x = x0; x < x1; x += 220) n.push(h('rect', {x, y: 0, width: 4, height: 330, fill: '#C3BCB1'}));
  n.push(h('rect', {x: x0, y: 330, width: W, height: 26, fill: '#A79F94'}), h('rect', {x: x0, y: 356, width: W, height: bottom - 356, fill: '#7E848A'}));
  for (let x = x0 + 100; x < x1; x += 600) n.push(h('rect', {x, y: 600, width: 300, height: 18, rx: 6, fill: '#F7F9FA'}));
  // vending machine, recycling bins, bicycles
  n.push(h('rect', {x: -1000, y: -560, width: 260, height: 560, rx: 16, fill: '#E26D5C'}), h('rect', {x: -975, y: -530, width: 210, height: 250, rx: 8, fill: '#FFFFFF'}));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) n.push(h('rect', {x: -965 + i * 50, y: -520 + r * 80, width: 30, height: 60, rx: 8, fill: ['#5B8DEF', '#3FA66B', '#F2C14E', '#FFC27A'][(i + r) % 4]}));
  n.push(h('rect', {x: -955, y: -250, width: 170, height: 40, rx: 6, fill: '#3A3550'}), h('rect', {x: -930, y: -120, width: 120, height: 60, rx: 8, fill: '#3A3550'}));
  for (const [i, c] of [[0, '#3FA66B'], [1, '#5B8DEF']] as const) n.push(h('rect', {x: 1600 + i * 130, y: -200, width: 110, height: 200, rx: 18, fill: c}), h('rect', {x: 1625 + i * 130, y: -180, width: 60, height: 14, rx: 7, fill: '#2B2440'}));
  const bike = (bx: number) => [h('circle', {cx: bx, cy: -60, r: 58, fill: 'none', stroke: '#3A3550', 'stroke-width': 10}), h('circle', {cx: bx + 170, cy: -60, r: 58, fill: 'none', stroke: '#3A3550', 'stroke-width': 10}),
    h('path', {d: `M${bx},-60 L${bx + 60},-160 L${bx + 140},-160 L${bx + 170},-60 M${bx + 60},-160 L${bx + 95},-60 L${bx + 140},-160 M${bx + 50},-185 L${bx + 80},-185 M${bx + 140},-160 L${bx + 150},-200 L${bx + 120},-205`, stroke: '#5B8DEF', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}),
    h('rect', {x: bx + 150, y: -230, width: 70, height: 40, rx: 6, fill: '#B9C2CC'})];
  n.push(...bike(-640), ...bike(-380));
  return g(n);
}
