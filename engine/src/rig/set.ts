// Living-room set in the approved flat style (no outlines, soft shapes).
// World coordinates: floor line where characters stand at y = 0; x runs left to right.
import {h, g, type SvgNode} from './svg.ts';
import {darken} from './geometry.ts';

const WALL = '#FCEBD2', WALL_LOW = '#F6DDBB', FLOOR = '#E2B888', PLANK = '#D4A574', SKY = '#BFE6FA';

export const SET_BOUNDS = {x0: -1700, x1: 1700, top: -1300, bottom: 600};

export function drawRoom(): SvgNode {
  const {x0, x1, top, bottom} = SET_BOUNDS, W = x1 - x0, wallBase = -120;
  const nodes: SvgNode[] = [
    h('rect', {x: x0, y: top, width: W, height: wallBase - top, fill: WALL}),
    h('rect', {x: x0, y: -330, width: W, height: wallBase + 330, fill: WALL_LOW}),
    h('rect', {x: x0, y: -344, width: W, height: 14, fill: '#EFCFA4'}),
    h('rect', {x: x0, y: wallBase - 22, width: W, height: 22, fill: '#E9C597'}),
    h('rect', {x: x0, y: wallBase, width: W, height: bottom - wallBase, fill: FLOOR}),
  ];
  for (let y = wallBase + 44, k = 0; y < bottom; y += 52 + k * 10, k++) nodes.push(h('rect', {x: x0, y, width: W, height: 4, fill: PLANK}));
  // window with curtains
  const wx = 180, wy = -900, ww = 420, wh = 380;
  nodes.push(
    h('rect', {x: wx - 16, y: wy - 16, width: ww + 32, height: wh + 32, rx: 18, fill: '#FFFFFF'}),
    h('rect', {x: wx, y: wy, width: ww, height: wh, rx: 10, fill: SKY}),
    h('ellipse', {cx: wx + 120, cy: wy + 110, rx: 70, ry: 26, fill: '#FFFFFF', opacity: 0.9}),
    h('ellipse', {cx: wx + 300, cy: wy + 180, rx: 54, ry: 20, fill: '#FFFFFF', opacity: 0.8}),
    h('rect', {x: wx + ww / 2 - 7, y: wy, width: 14, height: wh, fill: '#FFFFFF'}),
    h('rect', {x: wx, y: wy + wh / 2 - 7, width: ww, height: 14, fill: '#FFFFFF'}),
    h('path', {d: `M${wx - 60},${wy - 40} L${wx + 40},${wy - 40} Q${wx + 10},${wy + 200} ${wx + 30},${wy + wh + 60} L${wx - 60},${wy + wh + 60} Z`, fill: '#F28C6A'}),
    h('path', {d: `M${wx + ww + 60},${wy - 40} L${wx + ww - 40},${wy - 40} Q${wx + ww - 10},${wy + 200} ${wx + ww - 30},${wy + wh + 60} L${wx + ww + 60},${wy + wh + 60} Z`, fill: '#F28C6A'}),
    h('rect', {x: wx - 80, y: wy - 52, width: ww + 160, height: 16, rx: 8, fill: '#B07A4F'}),
  );
  // shelf with books and a clock, left wall
  const sx = -1150, sy = -680;
  nodes.push(h('rect', {x: sx, y: sy, width: 360, height: 18, rx: 6, fill: '#B07A4F'}));
  const books: [number, number, string][] = [[0, 120, '#5B8DEF'], [34, 100, '#F2C14E'], [62, 130, '#E26D5C'], [100, 90, '#6CC3A0']];
  for (const [dx, bh, c] of books) nodes.push(h('rect', {x: sx + 24 + dx, y: sy - bh, width: 30, height: bh, rx: 4, fill: c}));
  nodes.push(h('circle', {cx: sx + 270, cy: sy - 58, r: 52, fill: '#FFFFFF'}), h('circle', {cx: sx + 270, cy: sy - 58, r: 42, fill: '#FFF7EA'}),
    h('path', {d: `M${sx + 270},${sy - 86} L${sx + 270},${sy - 58} L${sx + 292},${sy - 48}`, stroke: '#3A3532', 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none'}));
  // low table (far right) and a plant
  const tx = 900;
  nodes.push(h('rect', {x: tx - 200, y: -230, width: 400, height: 34, rx: 14, fill: '#C68A5A'}),
    h('rect', {x: tx - 170, y: -200, width: 26, height: 110, rx: 8, fill: darken('#C68A5A', 0.15)}),
    h('rect', {x: tx + 144, y: -200, width: 26, height: 110, rx: 8, fill: darken('#C68A5A', 0.15)}),
    h('rect', {x: tx - 90, y: -268, width: 90, height: 38, rx: 10, fill: '#FFFFFF'}),
    h('rect', {x: tx + 30, y: -262, width: 54, height: 32, rx: 8, fill: '#E26D5C'}));
  const px = -1350;
  nodes.push(h('path', {d: `M${px - 60},-260 L${px + 60},-260 L${px + 44},-140 L${px - 44},-140 Z`, fill: '#E07A4F'}));
  for (const [dx, dy, r] of [[-40, -330, 58], [36, -350, 62], [0, -420, 66]]) nodes.push(h('ellipse', {cx: px + dx, cy: dy, rx: r * 0.7, ry: r, fill: '#4FA36B', transform: `rotate(${dx / 2} ${px + dx} ${dy})`}));
  // floor cushion near the camera, far right
  nodes.push(h('ellipse', {cx: 1250, cy: 230, rx: 170, ry: 50, fill: '#F2C14E'}), h('ellipse', {cx: 1250, cy: 214, rx: 140, ry: 34, fill: '#F6D277'}));
  return g(nodes);
}

/** Soft contact shadow on the floor under a character. */
export const contactShadow = (x: number, w: number, y = 0): SvgNode => h('ellipse', {cx: x, cy: y - 4, rx: w, ry: w * 0.16, fill: '#000', opacity: 0.1});
