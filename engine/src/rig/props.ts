// Props and the learning highlight, in the same flat, outline-free style as the cast.
import {h, g, type SvgNode} from './svg.ts';
import {darken, lerp, pt, roundedPoly, type P} from './geometry.ts';
import {HIGHLIGHT} from './style.ts';

export const WALLET = {w: 80, h: 54, color: '#7A4A2E'};

/** Wallet centred at the origin. */
export function drawWallet(): SvgNode {
  const {w, h: ht, color} = WALLET;
  return g([
    h('rect', {x: -w / 2, y: -ht / 2, width: w, height: ht, rx: 8, fill: color}),
    h('path', {d: roundedPoly([[-w / 2, -ht / 2], [w / 2, -ht / 2], [w / 2, ht * 0.05], [-w / 2, ht * 0.05]], 7), fill: darken(color, 0.18)}),
    h('circle', {cx: w * 0.3, cy: ht * 0.05, r: 5, fill: '#F2C14E'}),
  ]);
}

export const BLANKET = {x0: -900, x1: -560, back: -34, front: 40, color: '#2EB5A5', stripe: '#F5E9D3'};

/**
 * Blanket lying on the floor (world coordinates, floor line at y = 0).
 * lift 0..1 folds the right edge up toward `to` (usually a hand).
 */
export function drawBlanket(lift = 0, to: P = [BLANKET.x1, -200], folded = false): SvgNode {
  const {x0, x1, back, front, color, stripe} = BLANKET;
  const fold = lerp(x1, x1 - 190, lift);
  const sag = 6;
  const flat = `M${x0 + 18},${back} L${fold},${back} L${fold + 8},${front} L${x0},${front + 4} Q${x0 - 8},${(back + front) / 2} ${x0 + 18},${back} Z`;
  const nodes: SvgNode[] = [h('path', {d: flat, fill: color})];
  for (const k of [0.18, 0.32]) {
    const x = lerp(x0, x1, k);
    if (x < fold - 10) nodes.push(h('path', {d: `M${x + 4},${back + 2} L${x - 4},${front + 2}`, stroke: stripe, 'stroke-width': 10, 'stroke-linecap': 'round'}));
  }
  if (lift <= 0.01) {
    nodes[0] = h('path', {d: `M${x0 + 18},${back} L${x1 - 10},${back - sag} Q${x1 + 6},${(back + front) / 2} ${x1 + 6},${front} L${x0},${front + 4} Q${x0 - 8},${(back + front) / 2} ${x0 + 18},${back} Z`, fill: color});
    return g(nodes);
  }
  if (folded) {
    // flap lies doubled over on top of the blanket
    const fx = fold - (x1 - fold) + 6;
    nodes.push(h('path', {d: `M${fx},${back - 8} L${fold + 2},${back - 6} Q${fold + 14},${(back + front) / 2} ${fold + 10},${front - 2} L${fx - 6},${front - 4} Z`, fill: darken(color, 0.16)}));
    return g(nodes);
  }
  // flap: from the fold line up to the hand, underside slightly darker
  const k = Math.min(1, lift * 1.6);
  const tip: P = [lerp(x1 + 6, to[0], k), lerp((back + front) / 2, to[1], k)];
  const flap = `M${fold},${back} Q${lerp(fold, tip[0], 0.5) - 20},${lerp(back, tip[1], 0.4)} ${pt([tip[0] - 10, tip[1] - 26])} L${pt([tip[0] + 12, tip[1] + 24])} Q${lerp(fold, tip[0], 0.5) + 18},${lerp(front, tip[1], 0.35)} ${fold + 8},${front} Z`;
  nodes.push(h('path', {d: flap, fill: darken(color, 0.16)}));
  return g(nodes);
}

/** SVG filter for the light-blue learning outline with a soft drop shadow. Put once in <defs>. */
export function highlightFilter(id = 'learn-outline', radius = 7): SvgNode {
  return h('filter', {id, x: '-40%', y: '-40%', width: '180%', height: '180%'}, [
    h('feMorphology', {in: 'SourceAlpha', operator: 'dilate', radius, result: 'grown'}),
    h('feFlood', {'flood-color': HIGHLIGHT}),
    h('feComposite', {in2: 'grown', operator: 'in', result: 'ring'}),
    h('feGaussianBlur', {in: 'grown', stdDeviation: 6, result: 'blur'}),
    h('feOffset', {in: 'blur', dy: 5, result: 'shadowShape'}),
    h('feFlood', {'flood-color': '#1B2A3A', 'flood-opacity': 0.35}),
    h('feComposite', {in2: 'shadowShape', operator: 'in', result: 'shadow'}),
    h('feMerge', {}, [h('feMergeNode', {in: 'shadow'}), h('feMergeNode', {in: 'ring'})]),
  ]);
}

/** Draws `nodes` with the outline behind them at the given strength (0 = none). */
export function outlined(nodes: SvgNode[], strength: number, id = 'learn-outline'): SvgNode[] {
  if (strength <= 0.01) return nodes;
  return [g(nodes, {filter: `url(#${id})`, opacity: Math.min(1, strength)}), ...nodes];
}

// ---------- Episode 1 furniture and small props ----------
const WOOD = '#C68A5A';
export const DESK = {x: 900, w: 380, top: -270};
/** Desk against the back wall; feet on the floor line (y = 0 is in front of it, legs end at -100). */
export function drawDesk(): SvgNode {
  const {x, w, top} = DESK, x0 = x - w / 2;
  return g([
    h('rect', {x: x0 + 20, y: top + 20, width: 24, height: -top - 120, rx: 8, fill: darken(WOOD, 0.18)}),
    h('rect', {x: x0 + w - 44, y: top + 20, width: 24, height: -top - 120, rx: 8, fill: darken(WOOD, 0.18)}),
    h('rect', {x: x0 + w - 150, y: top + 22, width: 120, height: 90, rx: 8, fill: darken(WOOD, 0.08)}),
    h('rect', {x: x0 + w - 104, y: top + 60, width: 28, height: 8, rx: 4, fill: '#F2C14E'}),
    h('rect', {x: x0, y: top, width: w, height: 30, rx: 10, fill: WOOD}),
    // lamp
    h('rect', {x: x0 + 26, y: top - 14, width: 54, height: 14, rx: 6, fill: '#3E7CB1'}),
    h('path', {d: `M${x0 + 50},${top - 14} L${x0 + 64},${top - 110}`, stroke: '#3E7CB1', 'stroke-width': 9, 'stroke-linecap': 'round'}),
    h('path', {d: `M${x0 + 40},${top - 96} L${x0 + 104},${top - 128} L${x0 + 112},${top - 90} Z`, fill: '#3E7CB1'}),
  ]);
}
export const CHAIR = {x: 760, seat: -100};
/** Chair seen from the front; `back` is drawn behind a seated character, `front` (seat and legs) in front of the wall. */
export function drawChair(part: 'back' | 'front' | 'all' = 'all'): SvgNode {
  const {x, seat} = CHAIR, c = darken(WOOD, 0.05);
  const back = [h('rect', {x: x - 70, y: seat - 230, width: 140, height: 120, rx: 22, fill: c}), h('rect', {x: x - 62, y: seat - 120, width: 16, height: 120, fill: c}), h('rect', {x: x + 46, y: seat - 120, width: 16, height: 120, fill: c})];
  const front = [
    h('rect', {x: x - 68, y: seat + 14, width: 16, height: -seat - 14, rx: 6, fill: darken(c, 0.15)}),
    h('rect', {x: x + 52, y: seat + 14, width: 16, height: -seat - 14, rx: 6, fill: darken(c, 0.15)}),
    h('rect', {x: x - 82, y: seat - 4, width: 164, height: 26, rx: 10, fill: c}),
  ];
  return g(part === 'back' ? back : part === 'front' ? front : [...back, ...front]);
}

/** Small props, centred on the origin (so they sit in a hand or on a surface). */
export const drawPhone = (): SvgNode => g([
  h('rect', {x: -16, y: -28, width: 32, height: 56, rx: 7, fill: '#3A3550'}),
  h('rect', {x: -12, y: -22, width: 24, height: 40, rx: 4, fill: '#8ED8FF'}),
]);
export const drawKeys = (): SvgNode => g([
  h('circle', {cx: 0, cy: -10, r: 11, fill: 'none', stroke: '#B9C2CC', 'stroke-width': 5}),
  h('path', {d: 'M-4,-1 L-12,26 L-6,26 L-4,20 L0,20 L-2,14 Z', fill: '#E2B13C'}),
  h('path', {d: 'M5,-1 L12,22 L17,20 L15,14 L19,13 L12,-3 Z', fill: '#B9C2CC'}),
  h('rect', {x: 6, y: -30, width: 22, height: 14, rx: 5, fill: '#E26D5C'}),
]);
export const drawNotebook = (): SvgNode => g([
  h('rect', {x: -46, y: -12, width: 92, height: 24, rx: 5, fill: '#5B8DEF'}),
  h('rect', {x: -42, y: -16, width: 84, height: 8, rx: 3, fill: '#FFFDF7'}),
]);
export const drawPen = (): SvgNode => g([
  h('rect', {x: -30, y: -5, width: 52, height: 10, rx: 5, fill: '#E26D5C'}),
  h('path', {d: 'M22,-5 L34,0 L22,5 Z', fill: '#F6D277'}),
]);
export const drawTissues = (): SvgNode => g([
  h('rect', {x: -24, y: -14, width: 48, height: 28, rx: 7, fill: '#FFFFFF'}),
  h('rect', {x: -24, y: -6, width: 48, height: 8, fill: '#9AD1C8'}),
]);
export const drawSock = (): SvgNode => g([
  h('path', {d: 'M-12,-34 L12,-34 L12,6 Q12,22 30,22 L36,22 Q46,22 46,32 Q46,42 34,42 L4,42 Q-12,42 -12,24 Z', fill: '#FFFFFF'}),
  h('rect', {x: -12, y: -34, width: 24, height: 12, rx: 4, fill: '#E26D5C'}),
  h('path', {d: 'M34,22 Q46,22 46,32 Q46,42 34,42 Z', fill: '#E26D5C'}),
]);
export const BAG = {x: 1170, w: 150, h: 120};
/** Shoulder bag standing on the floor (bottom centre at origin). open 0..1; tip 0..1 tips it over to the right. */
export function drawBag(open = 0, tip = 0): SvgNode {
  const {w, h: ht} = BAG, col = '#6C5BA8';
  const nodes: SvgNode[] = [
    h('path', {d: `M${-w * 0.32},${-ht} Q0,${-ht * 1.9} ${w * 0.32},${-ht}`, fill: 'none', stroke: darken(col, 0.2), 'stroke-width': 12, 'stroke-linecap': 'round'}),
    h('rect', {x: -w / 2, y: -ht, width: w, height: ht, rx: 22, fill: col}),
  ];
  if (open > 0.05) nodes.push(h('ellipse', {cx: 0, cy: -ht, rx: w * 0.44, ry: 14 * open, fill: '#3A3550'}));
  nodes.push(h('path', {d: `M${-w / 2 + 6},${-ht + 4} L${w / 2 - 6},${-ht + 4} L${w / 2 - 6},${-ht + 4 + 46 * (1 - open)} Q0,${-ht + 60 * (1 - open)} ${-w / 2 + 6},${-ht + 4 + 46 * (1 - open)} Z`, fill: darken(col, 0.12)}));
  nodes.push(h('circle', {cx: 0, cy: -ht + 50 * (1 - open), r: 8, fill: '#F2C14E', opacity: open < 0.7 ? 1 : 0}));
  return g(nodes, {transform: tip ? `rotate(${(tip * 80).toFixed(1)} ${w / 2} 0)` : undefined});
}

/** Haru's cross-body shoulder bag (Episode 2 on): a flat messenger bag with a flap and buckle, same purple as BAG.
 * Origin at the middle of the top edge; about 132 x 108. flapOpen 0..1 swings the flap up on its hinge at the top edge.
 * Drawn in two layers so something (Momo) can sit inside: `back` (the open flap and the dark opening) goes behind it,
 * `front` (the bag's front panel, and the flap while it is closed) goes in front of it. */
export function shoulderBagParts(flapOpen = 0): {back: SvgNode[]; front: SvgNode[]} {
  const col = '#6C5BA8', w = 132, ht = 108, c = Math.cos(Math.PI * Math.min(1, Math.max(0, flapOpen)));
  const flapShape = `M${-w / 2},0 L${w / 2},0 L${w / 2},64 Q${w / 2},76 ${w / 2 - 14},76 L${-w / 2 + 14},76 Q${-w / 2},76 ${-w / 2},64 Z`;
  // rotating about the hinge (y = 0) is a vertical scale by cos(angle): positive = closed over the front, negative = standing up behind
  const flap = g([
    h('path', {d: flapShape, fill: c >= 0 ? darken(col, 0.1) : darken(col, 0.3)}),
    ...(c >= 0 ? [h('rect', {x: -14, y: 56, width: 28, height: 24, rx: 5, fill: '#F2C14E'}), h('rect', {x: -7, y: 63, width: 14, height: 10, rx: 3, fill: darken(col, 0.1)})] : []),
  ], {transform: `scale(1 ${c.toFixed(3)})`});
  const open = flapOpen > 0.05;
  const back: SvgNode[] = [...(c < 0 ? [flap] : []), ...(open ? [h('ellipse', {cx: 0, cy: 6, rx: w / 2 - 4, ry: 14, fill: '#2B2440'})] : [])];
  const front: SvgNode[] = [
    h('path', {d: `M${-w / 2},6 Q0,${open ? 18 : 6} ${w / 2},6 L${w / 2},${ht - 16} Q${w / 2},${ht} ${w / 2 - 16},${ht} L${-w / 2 + 16},${ht} Q${-w / 2},${ht} ${-w / 2},${ht - 16} Z`, fill: col}),
    h('rect', {x: -w / 2 + 8, y: ht - 18, width: w - 16, height: 8, rx: 4, fill: darken(col, 0.14)}),
    ...(c >= 0 ? [flap] : []),
  ];
  return {back, front};
}
export function drawShoulderBag(flapOpen = 0): SvgNode {
  const p = shoulderBagParts(flapOpen);
  return g([...p.back, ...p.front]);
}

/** Round wall clock (Episode 3 on), centred on the origin, radius 52 like the clock on the room's shelf. h 0-12, m 0-59. */
/** second: optional thin red second hand (Episode 8's countdown); left out, the clock is drawn as before. */
export function drawClock(hour: number, minute: number, r = 52, second?: number): SvgNode {
  const ang = (deg: number, len: number) => [Math.sin(deg * Math.PI / 180) * len, -Math.cos(deg * Math.PI / 180) * len];
  const [hx, hy] = ang(((hour % 12) + minute / 60) * 30, r * 0.5), [mx, my] = ang(minute * 6, r * 0.74);
  const ticks: SvgNode[] = [];
  for (let i = 0; i < 12; i++) { const [x0, y0] = ang(i * 30, r * 0.78), [x1, y1] = ang(i * 30, r * (i % 3 ? 0.7 : 0.64));
    ticks.push(h('path', {d: `M${x0.toFixed(1)},${y0.toFixed(1)} L${x1.toFixed(1)},${y1.toFixed(1)}`, stroke: '#C9B8A0', 'stroke-width': r * (i % 3 ? 0.05 : 0.09), 'stroke-linecap': 'round'})); }
  return g([
    h('circle', {r, fill: '#FFFFFF'}), h('circle', {r: r * 0.81, fill: '#FFF7EA'}), ...ticks,
    h('path', {d: `M0,0 L${hx.toFixed(1)},${hy.toFixed(1)}`, stroke: '#3A3532', 'stroke-width': r * 0.14, 'stroke-linecap': 'round'}),
    h('path', {d: `M0,0 L${mx.toFixed(1)},${my.toFixed(1)}`, stroke: '#3A3532', 'stroke-width': r * 0.09, 'stroke-linecap': 'round'}),
    ...(second === undefined ? [] : [(() => { const [sx, sy] = ang(second * 6, r * 0.78), [bx, by] = ang(second * 6 + 180, r * 0.16);
      return h('path', {d: `M${bx.toFixed(1)},${by.toFixed(1)} L${sx.toFixed(1)},${sy.toFixed(1)}`, stroke: '#E26D5C', 'stroke-width': r * 0.04, 'stroke-linecap': 'round'}); })()]),
    h('circle', {r: r * 0.08, fill: '#E26D5C'}),
  ]);
}
/** Two movie tickets fanned out (Episode 3), centred on the origin; no text. */
export function drawTickets(): SvgNode {
  const ticket = (rot: number, fill: string) => g([
    h('rect', {x: -42, y: -22, width: 84, height: 44, rx: 6, fill}),
    h('path', {d: 'M18,-22 L18,22', stroke: '#FFFFFF', 'stroke-width': 3, 'stroke-dasharray': '5 5'}),
    h('circle', {cx: -14, cy: 0, r: 9, fill: '#FFFFFF', opacity: 0.85}), h('path', {d: 'M-18,-5 L-8,0 L-18,5 Z', fill}),
  ], {transform: `rotate(${rot})`});
  return g([ticket(-12, '#E26D5C'), g([ticket(8, '#F2C14E')], {transform: 'translate(10 -8)'})]);
}

/** Umbrella (Episode 4 on). Colours: Haru's blue, Yui's pink. Three states, all centred on the handle grip unless noted:
 * 'closed'  furled, hanging down from the grip (held at the side, or standing in the stand), about 290 long;
 * 'open'    canopy up, the grip at the bottom of the shaft (held overhead);
 * 'bowl'    open and upside down on the floor (origin on the floor under the canopy), as two layers so something
 *           (Momo) can sit inside: `back` (the dark inside of the canopy) and `front` (the outer canopy and the handle). */
export const UMBRELLA = {haru: '#3B82D6', yui: '#FF8FB1'};
const HANDLE = '#7A4A2E';
export function drawUmbrella(state: 'closed' | 'open', color = UMBRELLA.haru, openness = 1): SvgNode {
  if (state === 'closed') return g([
    h('path', {d: 'M0,0 L0,280', stroke: '#8C8C96', 'stroke-width': 7, 'stroke-linecap': 'round'}),
    h('path', {d: 'M-3,40 C-26,90 -22,190 0,262 C22,190 26,90 3,40 Z', fill: color}),
    h('path', {d: 'M0,46 C-8,110 -6,190 0,258', stroke: darken(color, 0.18), 'stroke-width': 4, fill: 'none'}),
    h('rect', {x: -10, y: 96, width: 20, height: 9, rx: 4, fill: darken(color, 0.25)}),
    h('path', {d: 'M0,10 L0,-28 Q0,-58 -26,-58 Q-50,-58 -50,-34', stroke: HANDLE, 'stroke-width': 13, fill: 'none', 'stroke-linecap': 'round'}),
  ]);
  // open: the canopy spreads with `openness` (0 = just furled, 1 = fully open)
  const o = Math.max(0, Math.min(1, openness)), rx = lerp(26, 190, o), top = -300, depth = lerp(170, 92, o);
  const scallop: string[] = [];
  for (let i = 1; i <= 6; i++) { const x = rx - (2 * rx * i) / 6; scallop.push(`Q${(x + rx / 6).toFixed(1)},${(top + depth - 22 * o).toFixed(1)} ${x.toFixed(1)},${(top + depth).toFixed(1)}`); }
  const ribs = [-2, -1, 0, 1, 2].map(i => h('path', {d: `M0,${top - 4} Q${(i * rx / 4).toFixed(1)},${(top + 10).toFixed(1)} ${(i * rx / 3).toFixed(1)},${(top + depth).toFixed(1)}`, stroke: darken(color, 0.15), 'stroke-width': 4, fill: 'none'}));
  return g([
    h('path', {d: `M0,0 L0,${top}`, stroke: '#8C8C96', 'stroke-width': 7, 'stroke-linecap': 'round'}),
    h('path', {d: `M${-rx},${top + depth} Q${-rx},${top - 12} 0,${top - 12} Q${rx},${top - 12} ${rx},${top + depth} ${scallop.join(' ')} Z`, fill: color}),
    ...ribs,
    h('circle', {cx: 0, cy: top - 16, r: 8, fill: darken(color, 0.3)}),
    h('path', {d: 'M0,0 L0,24 Q0,50 -22,50 Q-42,50 -42,30', stroke: HANDLE, 'stroke-width': 13, fill: 'none', 'stroke-linecap': 'round'}),
  ]);
}
export function umbrellaBowlParts(color = UMBRELLA.haru): {back: SvgNode[]; front: SvgNode[]} {
  const rx = 190, rim = -118;
  return {
    back: [h('ellipse', {cx: 0, cy: rim, rx, ry: 34, fill: darken(color, 0.38)}),
      h('path', {d: `M-10,${rim} L-130,${rim - 210}`, stroke: '#8C8C96', 'stroke-width': 7, 'stroke-linecap': 'round'})],
    front: [
      h('path', {d: `M${-rx},${rim} Q${-rx + 6},-6 0,-6 Q${rx - 6},-6 ${rx},${rim} Q${rx * 0.5},${rim + 30} 0,${rim + 34} Q${-rx * 0.5},${rim + 30} ${-rx},${rim} Z`, fill: color}),
      ...[-0.55, 0, 0.55].map(f => h('path', {d: `M${(f * rx).toFixed(1)},${rim + 32} Q${(f * rx * 0.8).toFixed(1)},-30 0,-8`, stroke: darken(color, 0.15), 'stroke-width': 4, fill: 'none'})),
      h('circle', {cx: 0, cy: -8, r: 8, fill: darken(color, 0.3)}),
      h('path', {d: `M-130,${rim - 210} Q-150,${rim - 250} -176,${rim - 236} Q-196,${rim - 222} -186,${rim - 202}`, stroke: HANDLE, 'stroke-width': 13, fill: 'none', 'stroke-linecap': 'round'}),
    ],
  };
}
/** Umbrella stand (Episode 4): a cylinder about 170 tall, origin on the floor at its centre; `umbrellas` are drawn standing in it. */
export function drawUmbrellaStand(umbrellas: string[] = []): SvgNode {
  const col = '#5A7D8C';
  return g([
    ...umbrellas.map((c, i) => g([drawUmbrella('closed', c)], {transform: `translate(${(-14 + i * 26)} -270) rotate(${(-6 + i * 10)})`})),
    h('path', {d: 'M-52,-170 L52,-170 L46,-6 Q46,0 40,0 L-40,0 Q-46,0 -46,-6 Z', fill: col}),
    h('ellipse', {cx: 0, cy: -170, rx: 52, ry: 12, fill: darken(col, 0.35)}),
    h('rect', {x: -50, y: -130, width: 100, height: 10, fill: darken(col, 0.12)}), h('rect', {x: -48, y: -46, width: 96, height: 10, fill: darken(col, 0.12)}),
  ]);
}
