// Renders character model sheets (turnarounds, hands, mouth shapes) from the rig.
// Run from engine/: node --experimental-strip-types scripts/character-sheets.ts
// Output: ../out/character-sheets/*.svg and *.png (not committed).
import {mkdirSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {h, g, label, toSvg, type SvgNode} from '../src/rig/svg.ts';
import {drawHuman, HUMAN_HEIGHT} from '../src/rig/body.ts';
import {drawHead, MOUTH_SHAPES, EXPRESSIONS} from '../src/rig/head.ts';
import {drawHand, HAND_KINDS} from '../src/rig/hands.ts';
import {drawCat} from '../src/rig/cat.ts';
import {BODY, CAT_SCALE, HEAD, LOOK, PALETTE, type HumanKey} from '../src/rig/style.ts';

const OUT = resolve(import.meta.dirname, '../../out/character-sheets');
const BG = '#FBF3E1', PANEL = '#F6E2C0', TEXT = '#3A3532';
const FONT = 'DejaVu Sans, Arial, sans-serif';
const paper = h('filter', {id: 'paper', x: '-20%', y: '-20%', width: '140%', height: '140%'}, [h('feDropShadow', {dx: 7, dy: 7, stdDeviation: 0, 'flood-color': '#000', 'flood-opacity': 0.16})]);
const txt = (x: number, y: number, size: number, s: string, extra: Record<string, string | number> = {}) => label(s, {x, y, 'font-size': size, fill: TEXT, 'font-family': FONT, ...extra});

function sheet(id: string, title: string, subtitle: string, body: SvgNode[]): [string, string] {
  const svg = h('svg', {xmlns: 'http://www.w3.org/2000/svg', width: 1920, height: 1080, viewBox: '0 0 1920 1080', id}, [
    h('defs', {}, [paper]),
    h('rect', {width: 1920, height: 1080, fill: BG}),
    txt(60, 90, 52, title, {'font-weight': 'bold'}),
    txt(60, 138, 26, subtitle),
    ...body,
  ]);
  return [id, toSvg(svg)];
}

const VIEWS: [number, string][] = [[0, 'Front'], [45, 'Three-quarter'], [90, 'Side'], [180, 'Back']];
const X = [300, 740, 1180, 1620], GROUND = 950;

function guides(lines: [number, string][]): SvgNode[] {
  return lines.flatMap(([y, name]) => [
    h('line', {x1: 80, x2: 1840, y1: y, y2: y, stroke: '#C9B48F', 'stroke-width': 2, 'stroke-dasharray': '10 10'}),
    txt(1850, y + 6, 18, name, {fill: '#A08A66'}),
  ]);
}

function humanTurnaround(key: HumanKey): [string, string] {
  const k = 640 / HUMAN_HEIGHT, sc = k * LOOK[key].height;
  const bottom = -BODY.legH + 10, top = bottom - BODY.h, headY = top - BODY.neck - HEAD.ry * 0.82;
  const at = (y: number) => GROUND + y * sc;
  const body: SvgNode[] = [
    h('rect', {x: 60, y: 175, width: 1780, height: 880, rx: 32, fill: PANEL}),
    ...guides([[at(headY - HEAD.ry * 1.07), 'top'], [at(headY + 30), 'eyes'], [at(headY + HEAD.ry), 'chin'], [at(bottom), 'waist'], [GROUND, 'ground']]),
  ];
  VIEWS.forEach(([turn, name], i) => {
    body.push(g([drawHuman(key, {turn})], {transform: `translate(${X[i]} ${GROUND}) scale(${k.toFixed(4)})`, filter: 'url(#paper)'}));
    body.push(txt(X[i], 1030, 30, name, {'text-anchor': 'middle', 'font-weight': 'bold'}));
  });
  const name = key === 'haru' ? 'Haru' : 'Yui';
  return sheet(`turnaround-${key}`, `${name} · turnaround`, 'Option 2 (C body + D head, no outlines). Draft model sheet for Gate C; not approved.', body);
}

function catTurnaround(): [string, string] {
  const k = 1.95 / CAT_SCALE, body: SvgNode[] = [h('rect', {x: 60, y: 175, width: 1780, height: 880, rx: 32, fill: PANEL}), ...guides([[GROUND - 168 * 1.95, 'shoulders'], [GROUND, 'ground']])];
  VIEWS.forEach(([turn, name], i) => {
    body.push(g([drawCat({turn})], {transform: `translate(${X[i]} ${GROUND}) scale(${k})`, filter: 'url(#paper)'}));
    body.push(txt(X[i], 1030, 30, name, {'text-anchor': 'middle', 'font-weight': 'bold'}));
  });
  return sheet('turnaround-momo', 'Momo · turnaround', 'Sitting pose, four views, enlarged here; in scenes she is about 40% of Haru\'s height. Draft for Gate C.', body);
}

function handsSheet(): [string, string] {
  const pal = PALETTE.haru, body: SvgNode[] = [h('rect', {x: 60, y: 175, width: 1780, height: 880, rx: 32, fill: PANEL})];
  const names: Record<string, string> = {rest: 'rest', open: 'open / wave', grip: 'grip (holding)', point: 'point', peace: 'peace', fist: 'fist'};
  HAND_KINDS.forEach((kind, i) => {
    const x = 220 + i * 296, y = 560, k = 2.3;
    const arm = [
      h('path', {d: 'M0,-120 L0,0', stroke: pal.skin, 'stroke-width': BODY.arm.w * 0.8, 'stroke-linecap': 'round'}),
      h('path', {d: 'M0,-160 L0,-95', stroke: pal.shirt, 'stroke-width': BODY.arm.w, 'stroke-linecap': 'round'}),
      ...drawHand(kind, pal.skin, pal.shade, 1, BODY.arm.hand),
    ];
    body.push(g(arm, {transform: `translate(${x} ${y}) scale(${k})`, filter: 'url(#paper)'}));
    body.push(txt(x, 860, 28, names[kind], {'text-anchor': 'middle', 'font-weight': 'bold'}));
  });
  body.push(txt(120, 960, 24, 'Mitten-style hands with separate finger shapes. Each pose rotates with the forearm; "grip" wraps around held props.'));
  return sheet('hands', 'Hand set', 'Shown for Haru; Yui uses the same shapes in her skin tone. Draft for Gate C.', body);
}

function mouthSheet(): [string, string] {
  const body: SvgNode[] = [h('rect', {x: 60, y: 175, width: 1780, height: 880, rx: 32, fill: PANEL})];
  const labels: Record<string, string> = {closed: 'closed', a: 'A', i: 'I', u: 'U', e: 'E', o: 'O'};
  MOUTH_SHAPES.forEach((m, i) => body.push(txt(250 + i * 284, 240, 30, labels[m], {'text-anchor': 'middle', 'font-weight': 'bold'})));
  (['haru', 'yui'] as HumanKey[]).forEach((key, row) => {
    MOUTH_SHAPES.forEach((m, i) => {
      const head = drawHead({pal: PALETTE[key], hair: LOOK[key].hair, mouth: m});
      body.push(g([...head.back, ...head.front], {transform: `translate(${250 + i * 284} ${430 + row * 360}) scale(1.05)`, filter: 'url(#paper)'}));
    });
  });
  return sheet('mouths', 'Mouth shapes for lip sync', 'A / I / U / E / O / closed, driven by the voice timing. Draft for Gate C.', body);
}

function threeQuarterSheet(): [string, string] {
  const body: SvgNode[] = [h('rect', {x: 60, y: 175, width: 1780, height: 880, rx: 32, fill: PANEL})];
  const k = 640 / HUMAN_HEIGHT;
  body.push(g([drawHuman('haru', {turn: 40, expr: 'happy'})], {transform: `translate(560 ${GROUND}) scale(${k.toFixed(4)})`, filter: 'url(#paper)'}));
  body.push(g([drawHuman('yui', {turn: -40, expr: 'surprised'})], {transform: `translate(1100 ${GROUND}) scale(${k.toFixed(4)})`, filter: 'url(#paper)'}));
  body.push(g([drawCat({turn: -70, expr: 'happy'})], {transform: `translate(1420 ${GROUND}) scale(${k.toFixed(4)})`, filter: 'url(#paper)'}));
  return sheet('cast-three-quarter', 'Cast in three-quarter view', 'Characters turned toward each other, as they will appear in scenes. Draft for Gate C.', body);
}

function expressionTurnSheet(): [string, string] {
  const body: SvgNode[] = [h('rect', {x: 60, y: 175, width: 1780, height: 880, rx: 32, fill: PANEL})];
  EXPRESSIONS.forEach((e, i) => body.push(txt(330 + i * 400, 240, 28, e, {'text-anchor': 'middle', 'font-weight': 'bold'})));
  (['haru', 'yui'] as HumanKey[]).forEach((key, row) => EXPRESSIONS.forEach((e, i) => {
    const hd = drawHead({pal: PALETTE[key], hair: LOOK[key].hair, turn: 35, expr: e});
    body.push(g([...hd.back, ...hd.front], {transform: `translate(${330 + i * 400} ${440 + row * 360}) scale(1.1)`, filter: 'url(#paper)'}));
  }));
  return sheet('expressions-three-quarter', 'Expressions in three-quarter view', 'Checks that faces stay readable when turned. Draft for Gate C.', body);
}

mkdirSync(OUT, {recursive: true});
const sheets = [humanTurnaround('haru'), humanTurnaround('yui'), catTurnaround(), handsSheet(), mouthSheet(), expressionTurnSheet(), threeQuarterSheet()];
writeFileSync(`${OUT}/index.html`, `<!doctype html><meta charset="utf-8"><body style="margin:0">${sheets.map(([, s]) => s).join('')}</body>`);
for (const [id, svg] of sheets) writeFileSync(`${OUT}/${id}.svg`, svg);

let chromium: any;
try { ({chromium} = createRequire(import.meta.url)('playwright')); } catch { console.log(`Wrote SVGs to ${OUT} (no Playwright, no PNGs).`); process.exit(0); }
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1920, height: 1080}, deviceScaleFactor: 1});
await page.goto('file://' + OUT + '/index.html');
for (const [id] of sheets) await page.locator(`#${id}`).screenshot({path: `${OUT}/${id}.png`});
await browser.close();
console.log(`Wrote ${sheets.length} sheets to ${OUT}`);
