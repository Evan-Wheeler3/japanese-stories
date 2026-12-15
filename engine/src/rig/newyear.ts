// Episode 8 (New Year's Eve): the night outside Haru's window and fireworks. Original, no text.
// Drawn into drawRoom's `inWindow` slot, so the window frame and curtains stay on top.
import {h, g, type SvgNode} from './svg.ts';

/** Haru's room window glass (set.ts drawRoom). */
export const WINDOW = {x: 180, y: -900, w: 420, h: 380};
export const FIREWORK_COLORS = ['#FFD23F', '#FF6B8B', '#7FD8FF', '#B7F27A', '#FF9F43', '#D59BFF'];

/** One firework burst, centred on the origin. age 0..1 (expanding, then fading), r the full radius. */
export function drawFirework(age: number, color: string, r = 90, rays = 14): SvgNode {
  if (age <= 0 || age >= 1) return g([]);
  const grow = 1 - (1 - Math.min(1, age / 0.45)) ** 3, fade = age < 0.55 ? 1 : 1 - (age - 0.55) / 0.45, R = r * grow, sag = age * age * r * 0.25;
  const n: SvgNode[] = [h('circle', {r: Math.max(4, R * 0.08), fill: '#FFFFFF', opacity: (0.8 * fade).toFixed(2)})];
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2, x = Math.cos(a) * R, y = Math.sin(a) * R + sag;
    n.push(h('path', {d: `M${(x * 0.55).toFixed(1)},${(y * 0.55 + sag * 0.5).toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)}`, stroke: color, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: fade.toFixed(2)}),
      h('circle', {cx: x.toFixed(1), cy: y.toFixed(1), r: 6, fill: '#FFFFFF', opacity: (fade * 0.9).toFixed(2)}));
  }
  return g(n);
}

export type Burst = {at: number; x: number; y: number; color: string; r?: number};
/** The night sky in the window: dark blue, a moon, stars that twinkle, roofs at the bottom, and bursts that started before t. */
export function drawNightWindow(t: number, bursts: Burst[] = [], glow = 0): SvgNode[] {
  const {x, y, w, h: H} = WINDOW, n: SvgNode[] = [];
  n.push(h('rect', {x, y, width: w, height: H, rx: 10, fill: '#1E2A55'}), h('rect', {x, y: y + H * 0.55, width: w, height: H * 0.45, fill: '#2B3A6E', opacity: 0.7}));
  if (glow > 0) n.push(h('rect', {x, y, width: w, height: H, rx: 10, fill: '#5B4A8C', opacity: (glow * 0.5).toFixed(2)}));
  n.push(h('circle', {cx: x + 330, cy: y + 80, r: 30, fill: '#FFF4C8'}), h('circle', {cx: x + 344, cy: y + 72, r: 26, fill: '#1E2A55'}));
  const stars: [number, number][] = [[40, 40], [120, 90], [200, 30], [260, 130], [60, 160], [380, 170], [160, 200], [300, 220]];
  stars.forEach(([sx, sy], i) => n.push(h('circle', {cx: x + sx, cy: y + sy, r: 3.5, fill: '#FFFFFF', opacity: (0.55 + 0.45 * Math.sin(t * 2.3 + i * 1.7)).toFixed(2)})));
  for (const b of bursts) { const age = (t - b.at) / 1.8; if (age > 0 && age < 1) n.push(g([drawFirework(age, b.color, b.r ?? 90)], {transform: `translate(${x + b.x} ${y + b.y})`})); }
  // roofs and lit windows of the town below
  n.push(h('path', {d: `M${x},${y + H} L${x},${y + 300} L${x + 60},${y + 270} L${x + 120},${y + 300} L${x + 120},${y + 280} L${x + 200},${y + 250} L${x + 280},${y + 285} L${x + 330},${y + 262} L${x + w},${y + 295} L${x + w},${y + H} Z`, fill: '#141C3D'}));
  for (const [lx, ly] of [[40, 320], [150, 310], [230, 300], [300, 330], [370, 320]]) n.push(h('rect', {x: x + lx, y: y + ly, width: 16, height: 14, rx: 2, fill: '#FFD98A', opacity: 0.85}));
  return n;
}
