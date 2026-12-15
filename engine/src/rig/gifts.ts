// Episode 6 props: a present box (Momo can sit in it), a ball, a soft parcel with a scarf, Yui's paper bag and a small tree.
// Original designs in the flat house style; no text, no brands. Floor props stand on y = 0 at their own origin.
import {h, g, type SvgNode} from './svg.ts';
import {darken} from './geometry.ts';

export const GIFT = {w: 190, h: 120, color: '#E8505B', ribbon: '#FFD84D'};
/** The box in two parts, so a cat can sit between them: back (inside wall) and front (front face, ribbon if still wrapped). */
export function giftBoxParts(wrapped = true): {back: SvgNode[]; front: SvgNode[]} {
  const {w, h: bh, color, ribbon} = GIFT;
  const back = [h('path', {d: `M${-w / 2 + 8},${-bh} L${w / 2 - 8},${-bh} L${w / 2 - 20},${-bh - 22} L${-w / 2 + 20},${-bh - 22} Z`, fill: darken(color, 0.35)})];
  const front = [h('rect', {x: -w / 2, y: -bh, width: w, height: bh, rx: 8, fill: color}),
    h('rect', {x: -w / 2, y: -bh, width: w, height: 12, rx: 6, fill: darken(color, 0.12)})];
  if (wrapped) front.push(h('rect', {x: -14, y: -bh, width: 28, height: bh, fill: ribbon}));
  else front.push(...[-1, 1].map(s => h('circle', {cx: s * w * 0.28, cy: -bh * 0.5, r: 12, fill: '#FFFFFF', opacity: 0.55})));
  return {back, front};
}
/** The lid with its ribbon and bow; lift raises it, tilt (degrees) tips it as it comes off. */
export function drawGiftLid(): SvgNode {
  const {w, color, ribbon} = GIFT;
  return g([
    h('rect', {x: -w / 2 - 8, y: -30, width: w + 16, height: 30, rx: 8, fill: darken(color, -0.08)}),
    h('rect', {x: -14, y: -30, width: 28, height: 30, fill: ribbon}),
    h('ellipse', {cx: -26, cy: -40, rx: 28, ry: 16, fill: ribbon, transform: 'rotate(-20 -26 -40)'}),
    h('ellipse', {cx: 26, cy: -40, rx: 28, ry: 16, fill: ribbon, transform: 'rotate(20 26 -40)'}),
    h('circle', {cx: 0, cy: -36, r: 12, fill: darken(ribbon, 0.12)}),
  ]);
}
/** The whole wrapped present, closed (held or on the floor). */
export function drawGiftBox(scale = 1): SvgNode {
  const p = giftBoxParts(true);
  return g([...p.back, ...p.front, g([drawGiftLid()], {transform: `translate(0 ${-GIFT.h + 6})`})], {transform: scale !== 1 ? `scale(${scale})` : undefined});
}
/** A red ball with a white band; spin turns the band as it rolls. */
export function drawBall(r = 34, spin = 0): SvgNode {
  return g([h('circle', {cx: 0, cy: -r, r, fill: '#E8364F'}),
    g([h('path', {d: `M${-r},${-r} Q0,${-r - r * 0.5} ${r},${-r}`, stroke: '#FFFFFF', 'stroke-width': r * 0.28, fill: 'none'})], {transform: `rotate(${spin.toFixed(1)} 0 ${-r})`}),
    h('ellipse', {cx: -r * 0.35, cy: -r * 1.45, rx: r * 0.28, ry: r * 0.18, fill: '#FFFFFF', opacity: 0.6})]);
}
/** A soft parcel (the scarf, wrapped), centred on the hand. */
export const drawParcel = (): SvgNode => g([
  h('path', {d: 'M-62,-20 Q-66,-52 -30,-54 L30,-54 Q66,-52 62,-20 Q66,14 30,16 L-30,16 Q-66,14 -62,-20 Z', fill: '#5B8DEF'}),
  h('rect', {x: -9, y: -54, width: 18, height: 70, fill: '#FFD84D'}),
  h('ellipse', {cx: -16, cy: -60, rx: 18, ry: 10, fill: '#FFD84D', transform: 'rotate(-20 -16 -60)'}), h('ellipse', {cx: 16, cy: -60, rx: 18, ry: 10, fill: '#FFD84D', transform: 'rotate(20 16 -60)'}),
]);
export const SCARF = {color: '#E8505B', stripe: '#FFF3E0'};
/** The scarf held up by one end, hanging (centred on the hand). */
export function drawScarfHanging(sway = 0): SvgNode {
  const {color, stripe} = SCARF;
  return g([h('path', {d: `M-22,0 L22,0 L${26 + sway},170 L${-18 + sway},170 Z`, fill: color}),
    ...[50, 100, 150].map(y => h('rect', {x: -22 + sway * y / 170, y, width: 46, height: 10, fill: stripe})),
    ...[-14, -2, 10, 22].map(x => h('rect', {x: x + sway - 4, y: 170, width: 5, height: 20, rx: 2, fill: color}))]);
}
/** Yui's paper bag (no text), centred on the hand that holds its handles. */
export const drawPaperBag = (): SvgNode => g([
  h('path', {d: 'M-30,10 Q-30,-20 0,-20 Q30,-20 30,10', stroke: '#B88A5A', 'stroke-width': 6, fill: 'none'}),
  h('rect', {x: -58, y: 8, width: 116, height: 120, rx: 6, fill: '#E9C99A'}), h('rect', {x: -58, y: 8, width: 116, height: 16, fill: '#DDB884'}),
  h('circle', {cx: 0, cy: 72, r: 20, fill: '#F27A8A', opacity: 0.8}),
]);
/** A small decorated tree in a pot (original). twinkle 0..1 phases the lights. */
export function drawTree(twinkle = 0): SvgNode {
  const n: SvgNode[] = [h('path', {d: 'M-60,0 L60,0 L48,-80 L-48,-80 Z', fill: '#C9744A'}), h('rect', {x: -16, y: -110, width: 32, height: 34, fill: '#8A5A3C'})];
  const tiers: [number, number, number][] = [[-110, 170, 150], [-210, 140, 130], [-300, 100, 110]];
  for (const [y, w2, ht] of tiers) n.push(h('path', {d: `M${-w2},${y} L${w2},${y} L0,${y - ht} Z`, fill: '#3E9A62'}), h('path', {d: `M${-w2},${y} L${w2},${y} L${w2 * 0.8},${y - 14} L${-w2 * 0.8},${y - 14} Z`, fill: '#358A55'}));
  const lights: [number, number, string][] = [[-90, -130, '#FFD84D'], [60, -150, '#E8364F'], [-30, -175, '#5B8DEF'], [80, -232, '#FFD84D'], [-70, -240, '#E8364F'],
    [20, -270, '#FFFFFF'], [-30, -330, '#5B8DEF'], [40, -320, '#E8364F'], [110, -125, '#5B8DEF']];
  lights.forEach(([x, y, c], i) => n.push(h('circle', {cx: x, cy: y, r: 11, fill: c, opacity: (0.65 + 0.35 * Math.sin(twinkle * 6.283 + i * 1.7)).toFixed(2)})));
  n.push(h('path', {d: 'M0,-445 L11,-420 L38,-420 L16,-404 L24,-378 L0,-394 L-24,-378 L-16,-404 L-38,-420 L-11,-420 Z', fill: '#FFD84D'}));
  return g(n);
}
