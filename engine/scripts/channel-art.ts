// Renders the YouTube thumbnail for Episode 1, three profile-picture options (plus a side-by-side preview) and the channel banner from the character rig.
// Run from engine/: node --experimental-strip-types scripts/channel-art.ts ["Channel Name"]
// Writes PNGs to out/channel-art/. Uses the pre-installed Playwright Chromium.
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {g, h, toSvg, type SvgNode} from '../src/rig/svg.ts';
import {drawRoom} from '../src/rig/set.ts';
import {drawHuman} from '../src/rig/body.ts';
import {drawCat} from '../src/rig/cat.ts';
import {drawBlanket, drawDesk, drawChair, drawWallet, highlightFilter, outlined, BLANKET} from '../src/rig/props.ts';
import {haru} from '../src/episode/ep1.ts';
import {POSES, arm} from '../src/sequence/catClue.ts';

const NAME = process.argv[2] ?? "Momo's Easy Japanese";
const OUT = new URL('../../out/channel-art/', import.meta.url).pathname;
mkdirSync(OUT, {recursive: true});
const JA = "'Noto Sans CJK JP', 'Noto Sans JP', sans-serif";
const BLUE = '#5B8DEF', INK = '#3A3532', CREAM = '#FFF8EC', LIGHT = '#8ED8FF';

const svg = (box: number[], nodes: SvgNode[], w: number, hgt: number, extra = '') =>
  toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width: w, height: hgt, viewBox: box.join(' '), preserveAspectRatio: 'xMidYMid slice', style: extra || undefined}, [h('defs', {}, [highlightFilter()]), ...nodes]));
const room = (box: number[], w: number, hgt: number, blur = 0) => svg(box, [drawRoom(), drawDesk(), drawChair('all')], w, hgt, blur ? `filter: blur(${blur}px)` : '');
/** Momo peeking out from under the blanket, with the wallet's corner showing. */
const momoUnder = (): SvgNode[] => [
  g([drawWallet()], {transform: `translate(${BLANKET.x1 - 18} 20) rotate(-10)`}),
  g([drawCat({pose: 'sit', turn: -10, expr: 'happy'})], {transform: `translate(-760 30)`}),
  drawBlanket(),
];
const text = (s: string, size: number, color: string, stroke: string, sw: number, extra = '') =>
  `<div style="font-family:${JA};font-weight:900;font-size:${size}px;color:${color};-webkit-text-stroke:${sw}px ${stroke};paint-order:stroke fill;line-height:1.05;${extra}">${s}</div>`;

const {chromium} = createRequire(new URL('../package.json', import.meta.url).pathname)('playwright');
const browser = await chromium.launch();
async function shot(name: string, w: number, hgt: number, body: string) {
  const page = await browser.newPage({viewport: {width: w, height: hgt}});
  await page.setContent(`<html><body style="margin:0;width:${w}px;height:${hgt}px;position:relative;overflow:hidden">${body}</body></html>`);
  await page.waitForTimeout(300);
  await page.screenshot({path: `${OUT}${name}.png`});
  await page.close();
  console.log('wrote', `${OUT}${name}.png`);
}

// ---------- thumbnail 1280x720 ----------
{
  const H = haru(20.6);                                     // the story moment: pocket pulled out, surprised
  const pull = arm(34, 18, -8, -8, 'grip');
  const haruNode = drawHuman('haru', {...H.o, turn: 15, expr: 'surprised', walk: 0, crouch: 0, lean: 0, headTurn: 15, headTilt: -6, mouth: 'o', pocketOut: 1, pose: {left: pull, right: pull}});
  const box = [-250, -530, 500, 560];
  await shot('thumbnail', 1280, 720, `
    <div style="position:absolute;inset:0">${room([300, -1000, 1600, 900], 1280, 720, 6)}</div>
    <div style="position:absolute;inset:0;background:rgba(252,235,210,0.35)"></div>
    <div style="position:absolute;left:-20px;top:0px;width:600px;height:720px">${svg(box, [haruNode], 600, 720)}</div>
    <div style="position:absolute;right:120px;bottom:-5px;width:400px;height:280px">${svg([-940, -330, 430, 460], momoUnder(), 400, 280)}</div>
    <div style="position:absolute;left:560px;top:70px;transform:rotate(-3deg)">${text("WHERE'S<br>MY<br>WALLET?", 128, '#FFD23F', '#2B2440', 22)}</div>
    <div style="position:absolute;left:590px;top:500px">${text('さいふ', 60, '#FFFFFF', '#2B2440', 12)}</div>
  `);
}

// ---------- profile picture 800x800 (shown as a circle): three stylized options ----------
{
  // Sticker outline: a white rim, then a dark ink rim, drawn around the art's silhouette.
  const sticker = (white: number, ink: number) => h('filter', {id: 'sticker', x: '-20%', y: '-20%', width: '140%', height: '140%'}, [
    // erode first so thin lines (whiskers) don't get their own rim
    h('feMorphology', {in: 'SourceAlpha', operator: 'erode', radius: 3, result: 'core'}),
    h('feMorphology', {in: 'core', operator: 'dilate', radius: white + ink + 3, result: 'outer'}),
    h('feFlood', {'flood-color': '#2B2440'}), h('feComposite', {in2: 'outer', operator: 'in', result: 'inkRim'}),
    h('feMorphology', {in: 'core', operator: 'dilate', radius: white + 3, result: 'inner'}),
    h('feFlood', {'flood-color': '#FFFFFF'}), h('feComposite', {in2: 'inner', operator: 'in', result: 'whiteRim'}),
    h('feMerge', {}, [h('feMergeNode', {in: 'inkRim'}), h('feMergeNode', {in: 'whiteRim'}), h('feMergeNode', {in: 'SourceGraphic'})]),
  ]);
  const art = (box: number[], nodes: SvgNode[], white = 5, ink = 4) =>
    toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width: 800, height: 800, viewBox: box.join(' '), preserveAspectRatio: 'xMidYMid meet'}, [h('defs', {}, [sticker(white, ink)]), g(nodes, {filter: 'url(#sticker)'})]));
  const cat = (o = {}) => drawCat({pose: 'sit', turn: 0, expr: 'happy', ...o});
  const rays = (a: string, b: string) => `repeating-conic-gradient(from 0deg at 50% 50%, ${a} 0deg 10deg, ${b} 10deg 20deg)`;
  const options: Record<string, string> = {
    // A: whole Momo as a die-cut sticker on a sunburst
    sticker: `<div style="position:absolute;inset:0;background:${rays('#46C9B9', '#2EB5A5')}"></div>
      <div style="position:absolute;inset:0;background:radial-gradient(circle, rgba(230,255,250,0.85) 0%, rgba(230,255,250,0) 55%)"></div>
      <div style="position:absolute;inset:0">${art([-165, -282, 330, 330], [cat()])}</div>`,
    // B: big head, popping up from the bottom edge, on bold blue with soft dots
    peek: `<div style="position:absolute;inset:0;background:#3F7BEA"></div>
      <div style="position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,0.16) 9px, transparent 10px);background-size:70px 70px;background-position:0 0"></div>
      <div style="position:absolute;left:50%;top:50%;width:560px;height:560px;margin:-300px 0 0 -280px;border-radius:50%;background:#FFD84D"></div>
      <div style="position:absolute;inset:0">${art([-108, -248, 216, 216], [cat({headTilt: -8})], 3, 3)}</div>`,
    // C: Momo sitting on her teal blanket inside a cream badge ring
    badge: `<div style="position:absolute;inset:0;background:#2EB5A5"></div>
      <div style="position:absolute;left:60px;top:60px;width:680px;height:680px;border-radius:50%;background:${CREAM};box-shadow:inset 0 0 0 22px #FFB84D, inset 0 0 0 30px #2B2440"></div>
      <div style="position:absolute;inset:0">${art([-180, -290, 360, 360], [cat({turn: -15})])}</div>`,
  };
  for (const [k, body] of Object.entries(options)) await shot(`profile-${k}`, 800, 800, body);
  await shot('profile', 800, 800, options.peek);   // owner's choice (2026-12-09): B, peek
  // side-by-side preview at YouTube's circular crop
  const {readFileSync} = await import('node:fs');
  const img = (k: string) => `data:image/png;base64,${readFileSync(`${OUT}profile-${k}.png`).toString('base64')}`;
  await shot('profile-options', 1500, 600, `<div style="position:absolute;inset:0;background:#F2F2F2;display:flex;align-items:center;justify-content:space-around">${
    Object.keys(options).map((k, i) => `<div style="text-align:center;font:700 34px sans-serif;color:#333"><img src="${img(k)}" style="width:400px;height:400px;border-radius:50%;display:block;margin-bottom:24px"/>${'ABC'[i]}: ${k}<br><img src="${img(k)}" style="width:88px;height:88px;border-radius:50%;margin-top:14px"/></div>`).join('')}</div>`);
}

// ---------- banner 2560x1440 (safe area: centre 1546x423) ----------
{
  const yui = drawHuman('yui', {turn: 25, expr: 'happy', pose: {left: POSES.rest, right: {upper: 60, fore: 160, swing: 10, foreSwing: 10, hand: 'open'}}});
  const haruWave = drawHuman('haru', {turn: 25, expr: 'happy', pose: {left: POSES.rest, right: {upper: 60, fore: 160, swing: 10, foreSwing: 10, hand: 'open'}}});
  const momoBlanket = [drawBlanket(), g([outlined([drawCat({pose: 'sit', turn: -20, expr: 'happy'})], 0)[0]], {transform: 'translate(-730 2)'})];
  const safeL = (2560 - 1546) / 2, safeT = (1440 - 423) / 2;
  await shot('banner', 2560, 1440, `
    <div style="position:absolute;inset:0">${room([-300, -1150, 2400, 1350], 2560, 1440, 3)}</div>
    <div style="position:absolute;inset:0;background:rgba(252,235,210,0.45)"></div>
    <div style="position:absolute;left:${safeL}px;top:${safeT}px;width:400px;height:423px">${svg([-210, -570, 600, 600], [g([haruWave], {transform: 'translate(-20 0)'}), g([yui], {transform: 'translate(220 0)'})], 400, 423)}</div>
    <div style="position:absolute;left:${safeL + 1546 - 360}px;top:${safeT + 90}px;width:360px;height:330px">${svg([-940, -330, 430, 400], momoBlanket, 360, 330)}</div>
    <div style="position:absolute;left:${safeL + 400}px;width:${1546 - 760}px;top:${safeT}px;height:423px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px">
      <div style="background:${CREAM};border-radius:40px;padding:26px 54px;box-shadow:0 14px 40px rgba(58,53,50,0.25);text-align:center">
        ${text(NAME, 84, INK, INK, 0)}
        <div style="font-family:${JA};font-weight:900;font-size:48px;color:${BLUE};margin-top:14px">Learn Japanese with stories</div>
      </div>
    </div>
  `);
}
await browser.close();
