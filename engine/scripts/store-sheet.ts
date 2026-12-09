// Gate C stills for Episode 2: the convenience-store set, Yui's shop apron, props and Momo in Haru's bag.
// Run from engine/: node --experimental-strip-types scripts/store-sheet.ts  -> out/store-sheet/*.png (not committed)
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {g, h, toSvg, type SvgNode} from '../src/rig/svg.ts';
import {drawHuman} from '../src/rig/body.ts';
import {drawCat} from '../src/rig/cat.ts';
import {drawBag, drawWallet, highlightFilter, outlined} from '../src/rig/props.ts';
import {contactShadow} from '../src/rig/set.ts';
import {CAT_SCALE} from '../src/rig/style.ts';
import {STORE, TUNA, drawCoin, drawCounterBack, drawCounterFront, drawFridge, drawOnigiri, drawPriceTag, drawRegister, drawShelf, drawShopBag, drawStore, drawStoreExterior, drawTea} from '../src/rig/store.ts';
import {POSES, arm} from '../src/sequence/catClue.ts';

const OUT = new URL('../../out/store-sheet/', import.meta.url).pathname;
mkdirSync(OUT, {recursive: true});
export const APRON = '#25A194';
const at = (x: number, y: number, nodes: SvgNode[], scale = 1) => g(nodes, {transform: `translate(${x} ${y})${scale !== 1 ? ` scale(${scale})` : ''}`});
/** Haru's shoulder bag at his side, optionally with Momo peeking out. */
function haruWithBag(x: number, o: Parameters<typeof drawHuman>[1], momo = 0): SvgNode[] {
  const bagX = x + 118, bagY = -130, k = 0.72;
  const cat = momo > 0 ? [at(bagX, bagY - 50 * k - 70 * momo, [g([drawCat({pose: 'sit', turn: 0, expr: 'happy'})], {transform: `scale(${CAT_SCALE})`})])] : [];
  // cross-body strap from the far shoulder, over the chest, to the bag at the near hip
  return [contactShadow(x, 86), g([drawHuman('haru', o)], {transform: `translate(${x} 0)`}),
    h('path', {d: `M${x - 34},-292 L${x + 52},-160 Q${bagX - 30},${bagY - 80} ${bagX - 26},${bagY - 80}`, stroke: '#4F4380', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round'}),
    ...cat, at(bagX, bagY, [drawBag(0.4)], k)];
}
const view = (box: number[], nodes: SvgNode[], w: number, hgt: number) =>
  toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width: w, height: hgt, viewBox: box.join(' ')}, [h('defs', {}, [highlightFilter()]), ...nodes]));

const yuiClerk = (o = {}) => drawHuman('yui', {turn: -20, expr: 'happy', apron: APRON, ...o});
const counterScene = (total: number | null, momo: number, extra: SvgNode[] = []) => [
  drawStore(), drawShelf(1), drawFridge(0, true), drawCounterBack(),
  at(1500, -30, [yuiClerk({pose: {left: POSES.rest, right: POSES.rest}})]),
  drawCounterFront(), at(1760, STORE.counter.top, [drawRegister(total)]),
  at(1480, STORE.counter.top - 34, [drawOnigiri(TUNA)]), at(1570, STORE.counter.top - 56, [drawTea()]),
  ...haruWithBag(950, {turn: 30, expr: momo ? 'surprised' : 'happy', mouth: momo ? 'o' : undefined}, momo), ...extra,
];
const scenes: Record<string, string> = {
  // 0. outside: Haru walks up to the shopfront; the automatic doors are opening
  'store-outside': view([-1700, -1300, 3600, 2025], [drawStoreExterior(0.6), ...haruWithBag(-150, {turn: 60, expr: 'happy', walk: 1, walkPhase: 0.8})], 1920, 1080),
  // 1. establishing wide shot
  'store-wide': view([-1580, -1250, 3440, 1935], [
    drawStore(1), drawShelf(), drawFridge(), drawCounterBack(), at(1500, -30, [yuiClerk({pose: {left: POSES.rest, right: arm(150, 150, 10, 10, 'open')}})]), drawCounterFront(),
    at(1760, STORE.counter.top, [drawRegister()]), ...haruWithBag(-1050, {turn: 40, expr: 'surprised', mouth: 'o'}),
  ], 1920, 1080),
  // 2. at the shelf: これは なんですか？ (Haru holds the tuna rice ball, highlighted)
  'store-shelf': view([-900, -900, 1700, 956], [
    drawStore(), drawShelf(1), drawFridge(),
    ...haruWithBag(-420, {turn: 25, expr: 'neutral', headTurn: 10, pose: {left: POSES.rest, right: arm(80, 120, 60, 70, 'grip')}, held: {right: outlined([drawOnigiri(TUNA)], 1)}}),
    at(200, 0, [contactShadow(0, 80), yuiClerk({turn: -30, pose: {left: arm(40, 60, -20, -20, 'point'), right: POSES.rest}})]),
  ], 1920, 1080),
  // 3. the counter: register shows ¥200
  'store-counter': view([700, -930, 1400, 788], counterScene(200, 0), 1920, 1080),
  // 4. payoff: Momo pops out of Haru's bag
  'store-momo': view([700, -930, 1400, 788], counterScene(200, 1), 1920, 1080),
  // 5. props
  'store-props': view([-60, -140, 1120, 280], [
    h('rect', {x: -60, y: -140, width: 1120, height: 280, fill: '#F3F6EF'}),
    at(60, 0, [drawOnigiri('#5B8DEF')], 1.6), at(190, 0, [drawOnigiri('#E26D5C')], 1.6), at(320, -10, [drawTea()], 1.2),
    at(470, 60, [drawShopBag()], 0.9), at(590, 0, [drawCoin()], 2), at(680, 0, [drawPriceTag(100)], 1.2), at(840, 80, [drawRegister(200)], 0.9), at(990, 0, [drawWallet()], 1.2),
  ], 1920, 480),
};
const {chromium} = createRequire(new URL('../package.json', import.meta.url).pathname)('playwright');
const browser = await chromium.launch();
for (const [name, svg] of Object.entries(scenes)) {
  const m = /width="(\d+)" height="(\d+)"/.exec(svg)!;
  const page = await browser.newPage({viewport: {width: +m[1], height: +m[2]}});
  await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await page.screenshot({path: `${OUT}${name}.png`});
  console.log('wrote', `${OUT}${name}.png`);
}
await browser.close();
