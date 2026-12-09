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
