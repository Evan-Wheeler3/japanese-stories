// Episode 9 (winter): snow on Episode 2's street, a can of warm cocoa, Momo's snow cap and Yui's scarf on Momo. Original, no text.
// World coordinates as in store.ts STREET: pavement top at y = 0, the kerb at -40..0.
import {h, g, type SvgNode} from './svg.ts';
import {STREET} from './store.ts';
import {CAT_SCALE} from './style.ts';
import {SCARF} from './gifts.ts';

/** A grey winter sky over the street's blue one (above the shop sign) and a cool wash over the whole set. */
export function drawWinterSky(): SvgNode {
  const {x0, x1, top} = STREET;
  return g([h('rect', {x: x0, y: top, width: x1 - x0, height: -980 - top, fill: '#C9D3DE', opacity: 0.85}),
    h('ellipse', {cx: -1500, cy: -1150, rx: 260, ry: 60, fill: '#E4E9EF', opacity: 0.9}), h('ellipse', {cx: 900, cy: -1220, rx: 320, ry: 70, fill: '#E4E9EF', opacity: 0.85}),
    h('rect', {x: x0, y: top, width: x1 - x0, height: STREET.bottom - top, fill: '#9FB4CC', opacity: 0.1})]);
}
/** Snow lying on the pavement, the kerb and the road edge. cover 0..1. */
export function drawSnowGround(cover: number): SvgNode {
  const {x0, x1} = STREET, W = x1 - x0, o = Math.max(0, Math.min(1, cover));
  const n: SvgNode[] = [h('rect', {x: x0, y: -44, width: W, height: 14, rx: 7, fill: '#FFFFFF', opacity: (0.4 + 0.6 * o).toFixed(2)}),
    h('rect', {x: x0, y: 0, width: W, height: 330, fill: '#FFFFFF', opacity: (0.75 * o).toFixed(2)}),
    h('rect', {x: x0, y: 330, width: W, height: 26, fill: '#FFFFFF', opacity: (0.6 * o).toFixed(2)})];
  for (let x = x0 + 60, i = 0; x < x1; x += 260, i++) n.push(h('ellipse', {cx: x, cy: 120 + (i % 3) * 70, rx: 90, ry: 14, fill: '#FFFFFF', opacity: (0.5 * o).toFixed(2)}));
  // caps on the vending machine, the recycling bins and the shop sign
  n.push(h('rect', {x: -1006, y: -574, width: 272, height: 22, rx: 11, fill: '#FFFFFF', opacity: (0.5 + 0.5 * o).toFixed(2)}),
    h('rect', {x: 1594, y: -212, width: 252, height: 18, rx: 9, fill: '#FFFFFF', opacity: (0.5 + 0.5 * o).toFixed(2)}),
    h('rect', {x: STREET.front.x0 - 70, y: STREET.front.top - 96, width: STREET.front.x1 - STREET.front.x0 + 140, height: 22, rx: 11, fill: '#FFFFFF'}));
  return g(n);
}
/** Falling snow over the whole set: seeded flakes that drift down and sway. amount 0..1 thins them out; size scales them. */
export function drawSnowfall(t: number, amount: number, opacity = 0.9): SvgNode {
  if (amount <= 0) return g([]);
  const {x0, x1, top} = STREET, W = x1 - x0, H = 900 - top, n: SvgNode[] = [];
  const N = Math.round(150 * amount);
  for (let i = 0; i < N; i++) {
    const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1, r3 = Math.abs(Math.sin(i * 3.17) * 9876.54) % 1;
    const speed = 60 + 70 * r3, y = top + ((r2 * H + t * speed) % H), x = x0 + r1 * W + Math.sin(t * 0.9 + i) * 26;
    n.push(h('circle', {cx: x.toFixed(0), cy: y.toFixed(0), r: (5 + 7 * r3).toFixed(1), fill: '#FFFFFF', opacity: (opacity + (1 - opacity) * r3).toFixed(2)}));
  }
  return g(n);
}
/** One paw print in the snow, centred on the origin. */
export const drawPawPrint = (): SvgNode => g([h('ellipse', {cx: 0, cy: 0, rx: 9, ry: 7, fill: '#A9B4C2', opacity: 0.8}),
  ...[-9, -3, 3, 9].map((x, i) => h('circle', {cx: x, cy: -10 - (i === 1 || i === 2 ? 3 : 0), r: 3.2, fill: '#A9B4C2', opacity: 0.8}))]);
/** A can of warm cocoa (brown, a cream band with a cup picture, no text) with steam; centred on the hand, bottom at +40. */
export function drawCocoa(t = 0): SvgNode {
  const steam = [0, 1].map(i => h('path', {d: `M${-8 + i * 16},-46 q${-8 + Math.sin(t * 3 + i) * 4},-18 0,-34 q${8},-16 0,-32`, stroke: '#FFFFFF', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', opacity: 0.85}));
  return g([h('rect', {x: -22, y: -40, width: 44, height: 80, rx: 8, fill: '#8B5A3C'}), h('rect', {x: -22, y: -40, width: 44, height: 8, rx: 4, fill: '#C9CED4'}),
    h('rect', {x: -22, y: -12, width: 44, height: 30, fill: '#F6E3C8'}), h('path', {d: 'M-9,-6 L7,-6 L5,10 L-7,10 Z', fill: '#8B5A3C'}), h('path', {d: 'M7,-3 q7,3 0,9', stroke: '#8B5A3C', 'stroke-width': 3, fill: 'none'}),
    ...steam]);
}
/** Snow on a sitting cat's head (Momo, draw at her feet). */
export const drawSnowCap = (): SvgNode => g([h('ellipse', {cx: 6, cy: -278, rx: 46, ry: 18, fill: '#FFFFFF'}), h('circle', {cx: -14, cy: -288, r: 14, fill: '#FFFFFF'}),
  h('circle', {cx: 22, cy: -290, r: 16, fill: '#FFFFFF'})], {transform: `scale(${CAT_SCALE})`});
/** Yui's striped scarf wrapped around a sitting cat's neck, one end hanging (Momo, draw at her feet). */
export function drawCatScarf(t = 0): SvgNode {
  const {color, stripe} = SCARF, sway = Math.sin(t * 2) * 3;
  return g([h('path', {d: 'M-70,-180 Q0,-150 70,-180 L72,-150 Q0,-118 -72,-150 Z', fill: color}),
    h('path', {d: `M30,-156 L70,-150 L${66 + sway},-60 L${30 + sway},-66 Z`, fill: color}),
    h('rect', {x: 36 + sway / 2, y: -122, width: 32, height: 8, fill: stripe}), h('rect', {x: 34 + sway, y: -96, width: 34, height: 8, fill: stripe})],
    {transform: `scale(${CAT_SCALE})`});
}
