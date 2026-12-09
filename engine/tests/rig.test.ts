import assert from 'node:assert/strict';
import {toSvg} from '../src/rig/svg.ts';
import {drawHuman} from '../src/rig/body.ts';
import {drawHead, EXPRESSIONS, MOUTH_SHAPES, project, anchor} from '../src/rig/head.ts';
import {drawCat} from '../src/rig/cat.ts';
import {drawHand, HAND_KINDS} from '../src/rig/hands.ts';
import {PALETTE} from '../src/rig/style.ts';

const clean = (svg: string, what: string) => assert(!/NaN|Infinity|undefined/.test(svg), `${what} produced invalid SVG`);
const turns = [-180, -135, -90, -45, -10, 0, 10, 45, 90, 135, 180, 270];
for (const turn of turns) {
  for (const expr of EXPRESSIONS) {
    clean(toSvg(drawHuman('haru', {turn, expr})), `haru ${turn} ${expr}`);
    clean(toSvg(drawHuman('yui', {turn, expr})), `yui ${turn} ${expr}`);
    clean(toSvg(drawCat({turn, expr})), `momo ${turn} ${expr}`);
  }
  for (const mouth of MOUTH_SHAPES) clean(toSvg({tag: 'g', attrs: {}, children: drawHead({pal: PALETTE.haru, hair: 'spiky', turn, mouth}).front}), `mouth ${mouth}`);
}
for (const kind of HAND_KINDS) for (const side of [-1, 1]) clean(toSvg({tag: 'g', attrs: {}, children: drawHand(kind, '#ffffff', '#eeeeee', side)}), `hand ${kind}`);

// Front view must reproduce front-view coordinates exactly.
for (const [x, y] of [[44, 30], [-44, 30], [0, 70], [53, 61]]) {
  const {lon, lat} = anchor(x, y), p = project(lon, lat, 0);
  assert(Math.abs(p.x - x) < 1e-9 && Math.abs(p.y - y) < 1e-9, `anchor/project round trip ${x},${y}`);
}
// Faces are hidden from behind and visible from the front.
const backHead = toSvg({tag: 'g', attrs: {}, children: drawHead({pal: PALETTE.haru, hair: 'spiky', turn: 180}).front});
const frontHead = toSvg({tag: 'g', attrs: {}, children: drawHead({pal: PALETTE.haru, hair: 'spiky', turn: 0}).front});
assert(!backHead.includes(PALETTE.haru.eye) && frontHead.includes(PALETTE.haru.eye), 'eyes visible only from the front');
// Turning left mirrors turning right for the face position.
const p1 = project(0, -40, 45), p2 = project(0, -40, -45);
assert(Math.abs(p1.x + p2.x) < 1e-9, 'symmetric turns');
// Episode 2 store set, props and the shop apron render without invalid numbers, in every state.
{
  const st = await import('../src/rig/store.ts');
  const {toSvg: svgOf} = await import('../src/rig/svg.ts');
  const {drawHuman: human} = await import('../src/rig/body.ts');
  const parts = [st.drawStore(0), st.drawStore(1), st.drawStoreExterior(0), st.drawStoreExterior(1), st.drawShelf(0), st.drawShelf(2), st.drawFridge(0), st.drawFridge(1, true), st.drawCounterBack(), st.drawCounterFront(),
    st.drawRegister(null), st.drawRegister(200, 1), st.drawShopBag(), st.drawCoin(), st.drawTea(), st.drawOnigiri(st.TUNA), st.drawPriceTag(100)];
  for (const turn of [-90, -30, 0, 30, 90]) parts.push(human('yui', {turn, apron: '#25A194', crouch: 0.3}));
  for (const p of parts) assert(!/NaN|undefined|Infinity/.test(svgOf(p)), 'store parts render cleanly');
  assert(svgOf(st.drawRegister(200)).includes('¥200') && svgOf(st.drawPriceTag(100)).includes('¥100'), 'register and tags show prices (no Japanese text)');
}
console.log('Rig regression tests passed');
