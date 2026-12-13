// Episode 5 set and props: a small, original clinic exam room in the approved flat style (no outlines, soft shapes).
// World coordinates as in set.ts: floor line at y = 0, back-wall base at y = -120, x left to right.
// No red cross anywhere (the emblem is protected): the room reads as a clinic through its furniture.
import {h, g, type SvgNode} from './svg.ts';
import {darken} from './geometry.ts';
import {SEAT_Y} from './body.ts';

const WALL = '#EEF5F3', WALL_LOW = '#DDEBE7', FLOOR = '#E9E4DA', SEAM = '#D8D1C4', TEAL = '#2BA59A', WOOD = '#C99A6B';
export const CLINIC_BOUNDS = {x0: -1900, x1: 2300, top: -1300, bottom: 900};
const BASE = -120;
/** Layout: door on the left, exam bed with curtain, eye chart, patient stool, doctor's desk, medicine shelf. */
export const CLINIC = {
  door: {x: -1450, w: 240, h: 560},
  bed: {x0: -1080, x1: -480, top: -200},
  rail: {x0: -1200, x1: -380, y: -980},
  chart: {x: -120, y: -800},
  stool: {x: 330},
  doctorChair: {x: 780},
  desk: {x0: 980, x1: 1580, top: -270},
  shelf: {x: 1900, w: 420, top: -900},
};

/** Back wall, floor, door, window, eye chart and the curtain rail. Furniture is drawn separately so actors can sit in front. */
export function drawClinic(curtain = 0.35): SvgNode {
  const {x0, x1, top, bottom} = CLINIC_BOUNDS, W = x1 - x0;
  const n: SvgNode[] = [
    h('rect', {x: x0, y: top, width: W, height: BASE - top, fill: WALL}),
    h('rect', {x: x0, y: -330, width: W, height: BASE + 330, fill: WALL_LOW}),
    h('rect', {x: x0, y: -346, width: W, height: 16, fill: '#FFFFFF'}),
    h('rect', {x: x0, y: BASE - 18, width: W, height: 18, fill: '#CFC8BA'}),
    h('rect', {x: x0, y: BASE, width: W, height: bottom - BASE, fill: FLOOR}),
  ];
  for (let y = BASE + 60, k = 0; y < bottom; y += 70 + k * 12, k++) n.push(h('rect', {x: x0, y, width: W, height: 4, fill: SEAM}));
  // ceiling light panels
  for (let x = -1500; x < 2200; x += 800) n.push(h('rect', {x, y: -1230, width: 420, height: 24, rx: 12, fill: '#FFFFFF'}), h('rect', {x: x + 24, y: -1206, width: 372, height: 10, rx: 5, fill: '#F4FBFF', opacity: 0.8}));
  // door: pale wood with a round window and a lever
  const d = CLINIC.door, dx0 = d.x - d.w / 2, dtop = BASE - d.h;
  n.push(h('rect', {x: dx0 - 16, y: dtop - 16, width: d.w + 32, height: d.h + 16, rx: 6, fill: '#C9D6D2'}),
    h('rect', {x: dx0, y: dtop, width: d.w, height: d.h, rx: 4, fill: '#E7D3B5'}),
    h('circle', {cx: d.x, cy: dtop + 140, r: 52, fill: '#CDEBF7'}), h('circle', {cx: d.x - 14, cy: dtop + 126, r: 14, fill: '#FFFFFF', opacity: 0.7}),
    h('rect', {x: dx0 + d.w - 54, y: dtop + d.h * 0.52, width: 40, height: 12, rx: 6, fill: '#9AA6AE'}));
  // window with half-closed blinds, between the chart and the desk
  const wx = 420, wy = -1000, ww = 380, wh = 360;
  n.push(h('rect', {x: wx - 16, y: wy - 16, width: ww + 32, height: wh + 32, rx: 8, fill: '#FFFFFF'}), h('rect', {x: wx, y: wy, width: ww, height: wh, fill: '#BFE6F5'}),
    h('ellipse', {cx: wx + 120, cy: wy + 250, rx: 140, ry: 60, fill: '#A6D98C'}), h('ellipse', {cx: wx + 300, cy: wy + 270, rx: 120, ry: 50, fill: '#8FCB78'}));
  for (let y = wy; y < wy + wh * 0.5; y += 22) n.push(h('rect', {x: wx, y, width: ww, height: 15, fill: '#F7F7F2'}));
  // eye chart: rings with one gap each (no letters), getting smaller down the chart
  const c = CLINIC.chart;
  n.push(h('rect', {x: c.x - 120, y: c.y - 220, width: 240, height: 440, rx: 10, fill: '#FFFFFF'}), h('rect', {x: c.x - 120, y: c.y - 220, width: 240, height: 22, rx: 10, fill: TEAL}));
  const rows: [number, number, number][] = [[1, 40, -130], [2, 26, -50], [3, 18, 20], [4, 12, 80], [5, 9, 130], [5, 7, 172]];
  const gaps = [0, 90, 180, 270, 45, 135];
  rows.forEach(([count, r, y], ri) => {
    for (let i = 0; i < count; i++) {
      const x = c.x + (i - (count - 1) / 2) * r * 2.8, gap = gaps[(ri * 3 + i) % gaps.length];
      n.push(g([h('circle', {r: r * 0.78, fill: 'none', stroke: '#2E2522', 'stroke-width': r * 0.36}), h('rect', {x: r * 0.5, y: -r * 0.16, width: r * 0.6, height: r * 0.32, fill: '#FFFFFF'})],
        {transform: `translate(${x.toFixed(1)} ${c.y + y}) rotate(${gap})`}));
    }
  });
  // a small stethoscope sign over the desk (teal circle, white line drawing; no cross)
  n.push(g([h('circle', {r: 70, fill: TEAL}), h('path', {d: 'M-26,-34 L-26,0 Q-26,30 0,30 Q26,30 26,0 L26,-34 M0,30 L0,44 Q0,58 18,58 L30,58', stroke: '#FFFFFF', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round'}), h('circle', {cx: 36, cy: 58, r: 11, fill: '#FFFFFF'})],
    {transform: `translate(1280 -880)`}));
  // curtain rail and the curtain bunched at the head of the bed (0 = gathered, 1 = drawn across)
  const r = CLINIC.rail, cw = 140 + curtain * (r.x1 - r.x0 - 140);
  n.push(h('rect', {x: r.x0, y: r.y - 8, width: r.x1 - r.x0, height: 14, rx: 7, fill: '#B8C2CC'}));
  const folds = Math.max(3, Math.round(cw / 70));
  for (let i = 0; i < folds; i++) n.push(h('rect', {x: r.x0 + 10 + i * (cw / folds), y: r.y, width: cw / folds + 4, height: 760, fill: i % 2 ? '#BFE3DC' : '#CDEAE4'}));
  return g(n);
}

/** Exam bed with a pillow and paper sheet. */
export function drawExamBed(): SvgNode {
  const b = CLINIC.bed, w = b.x1 - b.x0;
  return g([
    ...[b.x0 + 50, b.x1 - 60].map(x => h('rect', {x, y: b.top + 40, width: 18, height: -b.top - 46, fill: '#9AA6AE'})),
    h('rect', {x: b.x0, y: b.top, width: w, height: 70, rx: 22, fill: '#4F9C93'}),
    h('rect', {x: b.x0 + 90, y: b.top - 6, width: w - 110, height: 24, rx: 10, fill: '#F7F9FB'}),
    h('rect', {x: b.x0 + 12, y: b.top - 34, width: 150, height: 44, rx: 20, fill: '#FFFFFF'}),
  ]);
}

/** Round patient stool; seat at SEAT_Y so `sit: 1` lines up. */
export function drawStool(x = CLINIC.stool.x): SvgNode {
  return g([
    h('rect', {x: x - 8, y: SEAT_Y + 14, width: 16, height: -SEAT_Y - 40, fill: '#9AA6AE'}),
    h('path', {d: `M${x - 70},-6 L${x},-30 L${x + 70},-6`, stroke: '#9AA6AE', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round'}),
    h('ellipse', {cx: x, cy: SEAT_Y + 8, rx: 86, ry: 22, fill: '#3F8F86'}), h('ellipse', {cx: x, cy: SEAT_Y + 2, rx: 86, ry: 18, fill: '#4FA79D'}),
  ]);
}

/** The doctor's office chair (back on the right, she faces left toward the patient). */
export function drawDoctorChair(part: 'back' | 'front' = 'back', x = CLINIC.doctorChair.x): SvgNode {
  if (part === 'back') return g([h('rect', {x: x + 40, y: SEAT_Y - 230, width: 46, height: 240, rx: 18, fill: '#3E4C63'})]);
  return g([
    h('rect', {x: x - 8, y: SEAT_Y + 10, width: 16, height: -SEAT_Y - 30, fill: '#7D8894'}),
    h('path', {d: `M${x - 80},-10 L${x},-24 L${x + 80},-10`, stroke: '#7D8894', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round'}),
    ...[-80, 0, 80].map(dx => h('circle', {cx: x + dx, cy: -8, r: 9, fill: '#3A3340'})),
    h('rect', {x: x - 90, y: SEAT_Y - 4, width: 180, height: 30, rx: 14, fill: '#4A5A74'}),
  ]);
}

/** Doctor's desk with a blank monitor, a keyboard, a pen pot and a small plant. */
export function drawClinicDesk(): SvgNode {
  const d = CLINIC.desk, w = d.x1 - d.x0;
  return g([
    h('rect', {x: d.x0 + 20, y: d.top, width: 26, height: -d.top, fill: darken(WOOD, 0.15)}), h('rect', {x: d.x1 - 46, y: d.top, width: 26, height: -d.top, fill: darken(WOOD, 0.15)}),
    h('rect', {x: d.x1 - 220, y: d.top + 20, width: 190, height: -d.top - 30, rx: 8, fill: darken(WOOD, 0.08)}),
    h('rect', {x: d.x1 - 140, y: d.top + 70, width: 40, height: 10, rx: 5, fill: '#8A6A48'}),
    h('rect', {x: d.x0, y: d.top - 22, width: w, height: 30, rx: 10, fill: WOOD}),
    // monitor (blank, softly lit), keyboard
    h('rect', {x: d.x0 + 250, y: d.top - 80, width: 24, height: 60, fill: '#5B6470'}), h('rect', {x: d.x0 + 210, y: d.top - 30, width: 104, height: 10, rx: 5, fill: '#5B6470'}),
    h('rect', {x: d.x0 + 130, y: d.top - 300, width: 264, height: 220, rx: 14, fill: '#3A4250'}), h('rect', {x: d.x0 + 146, y: d.top - 284, width: 232, height: 188, rx: 8, fill: '#CFEFF0'}),
    h('rect', {x: d.x0 + 60, y: d.top - 34, width: 150, height: 14, rx: 6, fill: '#E4E8EC'}),
    // pen pot and a plant
    h('rect', {x: d.x0 + 450, y: d.top - 80, width: 46, height: 58, rx: 8, fill: TEAL}), h('rect', {x: d.x0 + 460, y: d.top - 112, width: 7, height: 40, rx: 3, fill: '#2F6FD6'}), h('rect', {x: d.x0 + 476, y: d.top - 104, width: 7, height: 34, rx: 3, fill: '#FF8C32'}),
    h('rect', {x: d.x1 - 70, y: d.top - 70, width: 54, height: 48, rx: 10, fill: '#E8B48A'}),
    ...[[-14, -40, -20], [10, -48, 18], [-2, -56, 0]].map(([dx, dy, rot]) => h('ellipse', {cx: d.x1 - 43 + dx, cy: d.top - 70 + dy + 20, rx: 14, ry: 30, fill: '#6CC3A0', transform: `rotate(${rot} ${d.x1 - 43 + dx} ${d.top - 50 + dy})`})),
  ]);
}

/** Tall medicine shelf: glass doors, plain boxes and bottles (no text). */
export function drawMedicineShelf(): SvgNode {
  const s = CLINIC.shelf, x0 = s.x - s.w / 2, n: SvgNode[] = [h('rect', {x: x0, y: s.top, width: s.w, height: -s.top, rx: 10, fill: '#F7F9FB'})];
  const tiers = [s.top + 40, s.top + 230, s.top + 420];
  const colours = ['#8ECDF0', '#FFC1CC', '#FFE08A', '#B8E3C9', '#C8B8F0'];
  tiers.forEach((ty, ti) => {
    n.push(h('rect', {x: x0 + 20, y: ty, width: s.w - 40, height: 170, fill: '#E3EEF0'}), h('rect', {x: x0 + 20, y: ty + 166, width: s.w - 40, height: 8, fill: '#C9D6D8'}));
    for (let i = 0; i < 5; i++) {
      const bx = x0 + 44 + i * 72, col = colours[(i + ti * 2) % colours.length];
      if ((i + ti) % 2) n.push(h('rect', {x: bx, y: ty + 166 - 90, width: 56, height: 90, rx: 6, fill: col}), h('rect', {x: bx + 8, y: ty + 166 - 62, width: 40, height: 18, rx: 4, fill: '#FFFFFF', opacity: 0.8}));
      else n.push(h('rect', {x: bx + 8, y: ty + 166 - 110, width: 40, height: 110, rx: 12, fill: col}), h('rect', {x: bx + 14, y: ty + 166 - 126, width: 28, height: 20, rx: 4, fill: darken(col, 0.25)}));
    }
    n.push(h('rect', {x: x0 + 20, y: ty, width: s.w - 40, height: 170, fill: '#FFFFFF', opacity: 0.22}), h('rect', {x: x0 + s.w / 2 - 3, y: ty, width: 6, height: 170, fill: '#FFFFFF', opacity: 0.6}));
  });
  n.push(h('rect', {x: x0 + 20, y: s.top + 620, width: s.w - 40, height: -s.top - 640, rx: 8, fill: '#E6ECEF'}), h('rect', {x: s.x - 40, y: s.top + 700, width: 80, height: 12, rx: 6, fill: '#9AA6AE'}));
  return g(n);
}

// ---------- props (centred on the hand when held) ----------
/** Digital thermometer; `beep` lights the display (ピピッ). */
export function drawThermometer(beep = 0): SvgNode {
  return g([
    h('rect', {x: -10, y: -70, width: 20, height: 110, rx: 10, fill: '#F7F9FB'}), h('rect', {x: -4, y: 40, width: 8, height: 26, rx: 4, fill: '#B8C2CC'}),
    h('rect', {x: -10, y: -70, width: 20, height: 26, rx: 8, fill: TEAL}),
    h('rect', {x: -7, y: -30, width: 14, height: 30, rx: 3, fill: beep > 0 ? '#BFF3D8' : '#C9D3D6'}),
  ], {transform: 'rotate(-20)'});
}
/** Pen light; `on` adds a soft beam. */
export function drawPenLight(on = 0): SvgNode {
  return g([
    ...(on > 0 ? [h('path', {d: 'M-6,-46 L-40,-150 L40,-150 L6,-46 Z', fill: '#FFF6C8', opacity: 0.55 * on})] : []),
    h('rect', {x: -8, y: -48, width: 16, height: 80, rx: 6, fill: '#3E4C63'}), h('rect', {x: -8, y: -48, width: 16, height: 12, rx: 4, fill: '#D6DCE2'}),
  ]);
}
/** Paper medicine bag with a teal band and a fold (no text). */
export function drawMedicineBag(): SvgNode {
  return g([
    h('path', {d: 'M-46,-58 L46,-58 L52,50 L-52,50 Z', fill: '#FFFFFF'}), h('path', {d: 'M-46,-58 L46,-58 L44,-40 L-44,-40 Z', fill: '#E7ECEF'}),
    h('rect', {x: -51, y: 0, width: 102, height: 16, fill: TEAL}), h('circle', {cx: 0, cy: -16, r: 10, fill: '#FFC1CC'}),
  ]);
}
/** A slice of strawberry shortcake on a small plate. */
export function drawCake(scale = 1): SvgNode {
  return g([
    h('ellipse', {cx: 0, cy: 6, rx: 70, ry: 14, fill: '#FFFFFF'}),
    h('path', {d: 'M-50,0 L50,0 L50,-56 L-50,-40 Z', fill: '#FFF3D6'}), h('rect', {x: -50, y: -26, width: 100, height: 10, fill: '#F27A8A'}),
    h('path', {d: 'M-56,-38 Q0,-66 56,-58 L50,-48 L-50,-32 Z', fill: '#FFFFFF'}),
    h('path', {d: 'M18,-68 Q30,-90 42,-68 Q30,-52 18,-68 Z', fill: '#E8364F'}), h('path', {d: 'M24,-80 L30,-90 L36,-80', stroke: '#4CAF50', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round'}),
  ], {transform: scale !== 1 ? `scale(${scale})` : undefined});
}
/** A dab of cream (on Momo's nose at the end). */
export const drawCream = (): SvgNode => g([h('ellipse', {cx: 0, cy: 1, rx: 19, ry: 13, fill: '#E9DCC6'}), h('ellipse', {cx: 0, cy: 0, rx: 18, ry: 12, fill: '#FFFDF6'}), h('ellipse', {cx: 4, cy: -8, rx: 10, ry: 8, fill: '#FFFDF6'}), h('circle', {cx: 9, cy: -13, r: 5, fill: '#E8364F'})]);
/** Cream for Momo's nose, as a cat `carry` item (carry items sit under the nose, so this lifts it onto the nose bridge). */
export const creamOnNose = (): SvgNode[] => [g([h('ellipse', {cx: 0, cy: 3, rx: 22, ry: 15, fill: '#D9C7A8'}), drawCream()], {transform: 'translate(0 -46) scale(1.35)'})];
