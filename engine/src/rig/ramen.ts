// Episode 7 set: a small ramen shop (original design, no words or logos anywhere: the menu is pictures only).
// World coordinates as in the other sets: the floor line is y = 0, x runs left to right.
// Layout: the entrance with a shop curtain on the left, a long wooden counter across the middle (customers sit in front of it
// on stools, the cook stands behind it), the kitchen on the back wall (stove with a pot, shelves, the picture menu, lanterns).
import {h, g, type SvgNode} from './svg.ts';
import {darken} from './geometry.ts';

export const RAMEN_BOUNDS = {x0: -1900, x1: 2300, top: -1300, bottom: 900};
export const RAMEN = {door: {x: -1300, w: 300, h: 600}, counter: {x0: -380, x1: 2000, top: -180}, stools: [380, 760], stove: {x: 1250}, menu: {x0: 560, y: -720}};
const WALL = '#F3DDB6', WALL_LOW = '#D9A86C', FLOOR = '#CFC7BC', TILE = '#BDB4A8', WOOD = '#B97A45', WOOD_DARK = '#8E5A31', NAVY = '#2E3E6B';

/** A picture-only menu card (bowl, dumplings, rice, drink). */
function menuCard(x: number, kind: number): SvgNode {
  const pics: SvgNode[][] = [
    [h('path', {d: 'M-46,0 Q-46,40 0,40 Q46,40 46,0 Z', fill: '#E8505B'}), h('ellipse', {cx: 0, cy: 0, rx: 46, ry: 10, fill: '#F2C98A'}), h('circle', {cx: 16, cy: -2, r: 9, fill: '#FFFFFF'}), h('circle', {cx: 16, cy: -2, r: 4, fill: '#F27A8A'})],
    [...[-30, 0, 30].map(dx => h('path', {d: `M${dx - 18},20 Q${dx},-14 ${dx + 18},20 Z`, fill: '#F2C98A'})), h('rect', {x: -52, y: 20, width: 104, height: 8, rx: 4, fill: '#FFFFFF'})],
    [h('path', {d: 'M-40,4 Q-40,40 0,40 Q40,40 40,4 Z', fill: '#5B8DEF'}), h('ellipse', {cx: 0, cy: 2, rx: 38, ry: 18, fill: '#FFFFFF'})],
    [h('rect', {x: -20, y: -26, width: 40, height: 64, rx: 8, fill: '#9AD1C8'}), h('rect', {x: -20, y: -6, width: 40, height: 44, rx: 8, fill: '#E9A23B'})],
  ];
  return g([h('rect', {x: -70, y: -60, width: 140, height: 130, rx: 10, fill: '#FFF8EA'}), g(pics[kind], {transform: 'translate(0 -6)'}),
    ...[0, 1, 2].map(i => h('circle', {cx: -18 + i * 18, cy: 52, r: 6, fill: '#C9B79C'}))], {transform: `translate(${x} ${RAMEN.menu.y})`});
}
/** A paper lantern (plain, no writing). */
const lantern = (x: number, y: number): SvgNode => g([h('rect', {x: -4, y: -60, width: 8, height: 30, fill: '#3A3532'}),
  h('ellipse', {cx: 0, cy: 30, rx: 52, ry: 66, fill: '#E8433F'}), ...[-30, 0, 30].map(dy => h('path', {d: `M-48,${30 + dy} Q0,${40 + dy} 48,${30 + dy}`, stroke: '#C2312E', 'stroke-width': 4, fill: 'none'})),
  h('rect', {x: -28, y: -40, width: 56, height: 12, rx: 4, fill: '#2E2522'}), h('rect', {x: -28, y: 92, width: 56, height: 12, rx: 4, fill: '#2E2522'})], {transform: `translate(${x} ${y})`});

/** The room: walls, floor, entrance with curtain (sway 0..1 when someone walks through), the kitchen and the menu. */
export function drawRamenShop(sway = 0, steam = 0, t = 0): SvgNode {
  const {x0, x1, top, bottom} = RAMEN_BOUNDS, W = x1 - x0, base = -120;
  const n: SvgNode[] = [
    h('rect', {x: x0, y: top, width: W, height: base - top, fill: WALL}),
    h('rect', {x: x0, y: -300, width: W, height: base + 300, fill: WALL_LOW}),
    h('rect', {x: x0, y: base, width: W, height: bottom - base, fill: FLOOR}),
  ];
  for (let x = x0; x < x1; x += 120) n.push(h('rect', {x, y: base, width: 4, height: bottom - base, fill: TILE}));
  for (let y = base + 60; y < bottom; y += 90) n.push(h('rect', {x: x0, y, width: W, height: 4, fill: TILE}));
  for (let x = x0 + 40; x < x1; x += 160) n.push(h('rect', {x, y: top, width: 10, height: -300 - top, fill: '#EBCFA2'}));
  // entrance: dark doorway, a short curtain in three panels (one plain white circle, no lettering)
  const {x: dx, w: dw, h: dh} = RAMEN.door;
  n.push(h('rect', {x: dx - dw / 2 - 22, y: base - dh - 22, width: dw + 44, height: dh + 22, fill: WOOD_DARK}), h('rect', {x: dx - dw / 2, y: base - dh, width: dw, height: dh, fill: '#9FC6E6'}),
    h('rect', {x: dx - dw / 2, y: base - 200, width: dw, height: 200, fill: '#B9D7EE'}));
  const pw = dw / 3;
  for (let i = 0; i < 3; i++) {
    const px = dx - dw / 2 + i * pw, sw = sway * Math.sin(t * 9 + i) * 18;
    n.push(h('path', {d: `M${px + 3},${base - dh} L${px + pw - 3},${base - dh} L${px + pw - 3 + sw},${base - dh + 250} L${px + 3 + sw},${base - dh + 250} Z`, fill: NAVY}));
  }
  n.push(h('circle', {cx: dx, cy: base - dh + 110, r: 46, fill: '#FFFFFF', opacity: 0.92}), h('circle', {cx: dx, cy: base - dh + 110, r: 30, fill: NAVY}),
    h('rect', {x: dx - dw / 2 - 30, y: base - dh - 34, width: dw + 60, height: 18, rx: 8, fill: WOOD}));
  // kitchen on the back wall: shelves with bowls, the stove with a pot and steam, the picture menu, lanterns
  const sx = RAMEN.stove.x;
  // back counter along the wall, a shelf of bowls above it, the stove and its pot on the back counter
  n.push(h('rect', {x: 260, y: -230, width: 1740, height: 110, fill: '#8C9AA6'}), h('rect', {x: 250, y: -244, width: 1760, height: 18, rx: 6, fill: '#B8C2CC'}));
  n.push(h('rect', {x: 300, y: -540, width: 760, height: 16, rx: 6, fill: WOOD}));
  for (let i = 0; i < 7; i++) n.push(g([h('path', {d: 'M-34,0 Q-34,30 0,30 Q34,30 34,0 Z', fill: i % 2 ? '#FFFFFF' : '#E8505B'}), h('ellipse', {cx: 0, cy: 0, rx: 34, ry: 7, fill: darken(i % 2 ? '#FFFFFF' : '#E8505B', 0.12)})], {transform: `translate(${360 + i * 100} -570)`}));
  n.push(h('rect', {x: sx - 150, y: -330, width: 300, height: 90, rx: 10, fill: '#6F7C88'}), ...[-80, 80].map(dx => h('circle', {cx: sx + dx, cy: -285, r: 14, fill: '#3A3532'})),
    h('path', {d: `M${sx - 110},-330 L${sx - 110},-450 Q${sx - 110},-470 ${sx - 90},-470 L${sx + 90},-470 Q${sx + 110},-470 ${sx + 110},-450 L${sx + 110},-330 Z`, fill: '#B8C2CC'}),
    h('rect', {x: sx - 126, y: -480, width: 252, height: 22, rx: 10, fill: '#9AA6B2'}));
  for (let i = 0; i < 3; i++) {
    const ph = t * 0.7 + i / 3, k = ph % 1, o = (0.5 + 0.5 * steam) * Math.sin(Math.PI * k) * 0.7;
    n.push(h('path', {d: `M${sx - 50 + i * 50},${-490 - k * 180} q-22,-30 0,-60 q22,-30 0,-60`, stroke: '#FFFFFF', 'stroke-width': 14, fill: 'none', 'stroke-linecap': 'round', opacity: o.toFixed(2)}));
  }
  n.push(h('rect', {x: RAMEN.menu.x0 - 110, y: RAMEN.menu.y - 90, width: 4 * 170 + 50, height: 200, rx: 12, fill: WOOD_DARK}));
  for (let i = 0; i < 4; i++) n.push(menuCard(RAMEN.menu.x0 - 40 + i * 170 + 55, i));
  n.push(lantern(-620, -900), lantern(1950, -900));
  return g(n);
}
/** The counter in front of the cook (draw it after the cook so it hides her legs, before the customers). */
export function drawRamenCounter(): SvgNode {
  const {x0, x1, top} = RAMEN.counter;
  return g([h('rect', {x: x0, y: top, width: x1 - x0, height: -top, fill: WOOD}),
    ...Array.from({length: Math.floor((x1 - x0) / 140)}, (_, i) => h('rect', {x: x0 + 40 + i * 140, y: top + 40, width: 6, height: -top - 60, fill: darken(WOOD, 0.1)})),
    h('rect', {x: x0 - 20, y: top - 26, width: x1 - x0 + 40, height: 30, rx: 8, fill: '#D69A5F'})]);
}
/** A round stool (seat at the SEAT_Y height). */
export function drawRamenStool(x: number): SvgNode {
  return g([h('rect', {x: x - 8, y: -100, width: 16, height: 100, fill: '#5E6670'}), h('ellipse', {cx: x, cy: -4, rx: 50, ry: 10, fill: '#5E6670'}),
    h('ellipse', {cx: x, cy: -104, rx: 62, ry: 18, fill: '#E8433F'}), h('ellipse', {cx: x, cy: -110, rx: 58, ry: 14, fill: '#F2605B'})]);
}
/** A bowl of ramen on the counter (origin: the bowl's base). eaten 0..1 empties it; steam 0..1. */
export function drawRamenBowl(eaten = 0, steam = 1, t = 0): SvgNode {
  const n: SvgNode[] = [h('path', {d: 'M-80,-56 Q-80,0 0,0 Q80,0 80,-56 Z', fill: '#E8505B'}), h('path', {d: 'M-80,-56 Q-80,-40 -70,-30 L70,-30 Q80,-40 80,-56 Z', fill: '#C93D48'}),
    h('ellipse', {cx: 0, cy: -56, rx: 80, ry: 18, fill: '#FFFFFF'}), h('ellipse', {cx: 0, cy: -55, rx: 70, ry: 13, fill: eaten > 0.95 ? '#F7E6C8' : '#E9B25F'})];
  if (eaten < 0.95) {
    const k = 1 - eaten;
    n.push(...[-34, -14, 6, 26].map(x => h('path', {d: `M${x * k - 10},-58 q8,-8 16,0 q8,8 16,0`, stroke: '#FFE7A6', 'stroke-width': 6, fill: 'none', opacity: k.toFixed(2)})));
    if (eaten < 0.5) n.push(h('circle', {cx: 30, cy: -60, r: 15, fill: '#FFFFFF'}), h('path', {d: 'M22,-60 q8,-8 16,0', stroke: '#F27A8A', 'stroke-width': 4, fill: 'none'}),
      h('ellipse', {cx: -32, cy: -60, rx: 16, ry: 11, fill: '#FFFFFF'}), h('ellipse', {cx: -32, cy: -60, rx: 8, ry: 6, fill: '#F7B500'}),
      h('rect', {x: -4, y: -98, width: 30, height: 40, rx: 3, fill: '#2E4A3A', transform: 'rotate(-12 10 -78)'}));
  }
  for (let i = 0; i < 3 && steam > 0; i++) {
    const k = (t * 0.8 + i / 3) % 1;
    n.push(h('path', {d: `M${-30 + i * 30},${-80 - k * 120} q-14,-20 0,-40 q14,-20 0,-40`, stroke: '#FFFFFF', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round', opacity: (steam * Math.sin(Math.PI * k) * 0.8).toFixed(2)}));
  }
  return g(n);
}
/** A glass of water (origin: its base). */
export const drawWaterGlass = (): SvgNode => g([h('path', {d: 'M-24,-80 L24,-80 L20,0 L-20,0 Z', fill: '#DDF1FB', opacity: 0.95}), h('path', {d: 'M-22,-60 L22,-60 L20,0 L-20,0 Z', fill: '#9FD3F0'}),
  h('rect', {x: -14, y: -72, width: 6, height: 60, rx: 3, fill: '#FFFFFF', opacity: 0.7})]);
/** Chopsticks held in a hand (centred on the hand), with noodles hanging when slurping. */
export function drawChopsticks(noodles = 0): SvgNode {
  const n: SvgNode[] = [h('path', {d: 'M-6,10 L60,-70', stroke: '#B97A45', 'stroke-width': 7, 'stroke-linecap': 'round'}), h('path', {d: 'M6,12 L72,-62', stroke: '#B97A45', 'stroke-width': 7, 'stroke-linecap': 'round'})];
  if (noodles > 0) n.push(...[0, 8, 16].map(d => h('path', {d: `M${62 + d * 0.2},-66 q${-8 + d},${30 * noodles} 0,${60 * noodles} q${8 - d},${30 * noodles} 0,${60 * noodles}`, stroke: '#FFE7A6', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round'})));
  return g(n);
}
/** A small plate with a fish (for Momo); eaten 0..1 leaves the bones. */
export function drawFishPlate(eaten = 0): SvgNode {
  return g([h('ellipse', {cx: 0, cy: -6, rx: 62, ry: 14, fill: '#FFFFFF'}), h('ellipse', {cx: 0, cy: -8, rx: 46, ry: 9, fill: '#E6EEF2'}),
    eaten < 0.9 ? h('path', {d: 'M-40,-18 Q-10,-40 22,-18 L40,-30 L36,-6 L40,4 L22,-8 Q-10,8 -40,-18 Z', fill: '#9DB6C8', opacity: (1 - eaten * 0.6).toFixed(2)})
      : h('path', {d: 'M-34,-14 L26,-14 M-20,-22 L-20,-6 M-6,-22 L-6,-6 M8,-22 L8,-6 M26,-14 L38,-24 M26,-14 L38,-4', stroke: '#C7CFD6', 'stroke-width': 4, fill: 'none'}),
    ...(eaten < 0.9 ? [h('circle', {cx: -28, cy: -18, r: 3, fill: '#2E2522'})] : [])]);
}
