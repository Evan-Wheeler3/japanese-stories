// Hand set. Drawn with the wrist at the origin and fingers pointing along +y
// (down); the body rotates them to follow the forearm. side: -1 screen-left hand, 1 screen-right.
import {h, type SvgNode} from './svg.ts';

export type HandKind = 'rest' | 'open' | 'grip' | 'point' | 'peace' | 'fist';
export const HAND_KINDS: HandKind[] = ['rest', 'open', 'grip', 'point', 'peace', 'fist'];

const finger = (skin: string, r: number, angle: number, from: number, to: number, width = 0.46): SvgNode => {
  const a = angle * Math.PI / 180, dx = Math.sin(a), dy = Math.cos(a);
  return h('path', {d: `M${dx * from},${dy * from} L${dx * to},${dy * to}`, stroke: skin, 'stroke-width': r * width, 'stroke-linecap': 'round', fill: 'none'});
};
const crease = (shade: string, d: string): SvgNode => h('path', {d, stroke: shade, 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none'});

export function drawHand(kind: HandKind, skin: string, shade: string, side = 1, r = 17): SvgNode[] {
  const palm = (k = 1) => h('circle', {cx: 0, cy: 0, r: r * k, fill: skin});
  switch (kind) {
    case 'open': return [
      ...[-33, -11, 11, 33].map(a => finger(skin, r, a, r * 0.5, r * 1.55)),
      finger(skin, r, -side * 78, r * 0.4, r * 1.3, 0.5),
      palm(0.98),
    ];
    case 'point': return [
      finger(skin, r, 0, r * 0.4, r * 1.85),
      palm(0.92),
      h('circle', {cx: -side * r * 0.72, cy: -r * 0.05, r: r * 0.38, fill: skin}),
      crease(shade, `M${side * r * 0.15},${r * 0.55} Q${side * r * 0.55},${r * 0.45} ${side * r * 0.7},${r * 0.1}`),
    ];
    case 'peace': return [
      finger(skin, r, -14, r * 0.4, r * 1.8),
      finger(skin, r, 14, r * 0.4, r * 1.8),
      palm(0.92),
      h('circle', {cx: -side * r * 0.72, cy: r * 0.05, r: r * 0.36, fill: skin}),
    ];
    case 'grip': return [
      palm(1.02),
      crease(shade, `M${-r * 0.55},${-r * 0.1} Q0,${r * 0.6} ${r * 0.55},${-r * 0.1}`),
      h('circle', {cx: -side * r * 0.78, cy: -r * 0.2, r: r * 0.36, fill: skin}),
    ];
    case 'fist': return [
      palm(1),
      crease(shade, `M${side * r * 0.1},${r * 0.2} L${side * r * 0.7},${r * 0.2}`),
      crease(shade, `M${side * r * 0.1},${r * 0.55} L${side * r * 0.6},${r * 0.55}`),
      h('circle', {cx: -side * r * 0.75, cy: 0, r: r * 0.36, fill: skin}),
    ];
    default: return [palm(1)];
  }
}
