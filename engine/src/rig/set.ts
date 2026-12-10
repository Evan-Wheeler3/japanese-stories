// Living-room set in the approved flat style (no outlines, soft shapes).
// World coordinates: floor line where characters stand at y = 0; x runs left to right.
import {h, g, type SvgNode} from './svg.ts';
import {darken} from './geometry.ts';

const WALL = '#FCEBD2', WALL_LOW = '#F6DDBB', FLOOR = '#E2B888', PLANK = '#D4A574', SKY = '#BFE6FA';

export const SET_BOUNDS = {x0: -1700, x1: 2300, top: -1300, bottom: 600};

/** The room. `inWindow` is drawn on the window glass, under the frame and curtains (Episode 4: drawRainWindow). */
export function drawRoom(inWindow: SvgNode[] = []): SvgNode {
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
    ...inWindow,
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
  const px = -1350;
  nodes.push(h('path', {d: `M${px - 60},-260 L${px + 60},-260 L${px + 44},-140 L${px - 44},-140 Z`, fill: '#E07A4F'}));
  for (const [dx, dy, r] of [[-40, -330, 58], [36, -350, 62], [0, -420, 66]]) nodes.push(h('ellipse', {cx: px + dx, cy: dy, rx: r * 0.7, ry: r, fill: '#4FA36B', transform: `rotate(${dx / 2} ${px + dx} ${dy})`}));
  // floor cushion near the camera, far left
  nodes.push(h('ellipse', {cx: -1250, cy: 230, rx: 170, ry: 50, fill: '#F2C14E'}), h('ellipse', {cx: -1250, cy: 214, rx: 140, ry: 34, fill: '#F6D277'}));
  // wall picture above the desk
  nodes.push(h('rect', {x: 790, y: -760, width: 220, height: 160, rx: 12, fill: '#FFFFFF'}), h('rect', {x: 806, y: -744, width: 188, height: 128, rx: 8, fill: '#9AD1C8'}),
    h('path', {d: 'M806,-640 L870,-700 L920,-660 L960,-690 L994,-650 L994,-616 L806,-616 Z', fill: '#4FA36B'}), h('circle', {cx: 950, cy: -716, r: 14, fill: '#FFD23F'}));
  return g(nodes);
}

/** Centre and radius of the wall clock on the shelf (Episode 3 draws drawClock over it to set the hands). */
export const ROOM_CLOCK = {x: -880, y: -738, r: 52};

/** Soft contact shadow on the floor under a character. */
export const contactShadow = (x: number, w: number, y = 0): SvgNode => h('ellipse', {cx: x, cy: y - 4, rx: w, ry: w * 0.16, fill: '#000', opacity: 0.1});

export const DOOR = {x: 1560, w: 230, h: 560, base: -120};
/** Front door in the back wall. open 0..1 swings the panel in (hinge on the right). */
export function drawDoor(open = 0): SvgNode {
  const {x, w, h: ht, base} = DOOR, x0 = x - w / 2, top = base - ht;
  const panelW = w * (1 - open * 0.82);
  return g([
    h('rect', {x: x0 - 18, y: top - 18, width: w + 36, height: ht + 18, rx: 10, fill: '#E9C597'}),
    h('rect', {x: x0, y: top, width: w, height: ht, fill: '#FFF3D6'}),
    h('rect', {x: x0, y: base - 26, width: w, height: 26, fill: '#EFD9B4'}),
    h('rect', {x: x0 + w - panelW, y: top, width: panelW, height: ht, rx: 6, fill: open > 0.02 ? darken('#B5794A', 0.1) : '#B5794A'}),
    ...(open < 0.3 ? [h('circle', {cx: x0 + w - panelW + 26, cy: top + ht * 0.55, r: 12, fill: '#F2C14E'})] : []),
  ]);
}
/** Doorbell panel beside the door; ring 0..1 makes it glow. */
export const drawDoorbell = (ring = 0): SvgNode => g([
  h('rect', {x: DOOR.x - DOOR.w / 2 - 80, y: -420, width: 34, height: 50, rx: 8, fill: '#FFFFFF'}),
  h('circle', {cx: DOOR.x - DOOR.w / 2 - 63, cy: -395, r: 9, fill: ring > 0 ? '#FFD23F' : '#D9C3A0'}),
  ...(ring > 0 ? [0, 1].map(i => h('path', {d: `M${DOOR.x - DOOR.w / 2 - 100 - i * 16},${-415 - i * 8} q-10,20 0,40`, fill: 'none', stroke: '#FFB627', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: ring})) : []),
]);

/** Rain on the room's window (Episode 4): amount 0..1 greys the sky and adds falling streaks. Pass to drawRoom(inWindow). */
export const WINDOW = {x: 180, y: -900, w: 420, h: 380};
export function drawRainWindow(t: number, amount: number): SvgNode {
  if (amount <= 0) return g([]);
  const {x, y, w, h: ht} = WINDOW, streaks: SvgNode[] = [];
  for (let i = 0; i < 34; i++) {
    const sx = x + ((i * 97) % w), fall = ((t * 900 + i * 131) % (ht + 120)) - 60, sy = y + fall;
    if (sy < y - 10 || sy > y + ht - 30) continue;
    streaks.push(h('path', {d: `M${sx},${sy} l-10,34`, stroke: '#FFFFFF', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.75 * amount}));
  }
  return g([
    h('rect', {x, y, width: w, height: ht, rx: 10, fill: '#8EA3B5', opacity: 0.85 * amount}),
    ...[[x + 110, y + 70, 110], [x + 300, y + 60, 120], [x + 210, y + 120, 140]].map(([cx, cy, r]) => h('ellipse', {cx, cy, rx: r, ry: r * 0.32, fill: '#C4CDD6', opacity: 0.9 * amount})),
    ...streaks,
  ]);
}
