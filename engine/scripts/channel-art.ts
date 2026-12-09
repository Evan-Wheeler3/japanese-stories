// Renders the YouTube thumbnail for Episode 1, the channel profile picture and the channel banner from the character rig.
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
  const box = [-230, -470, 460, 500];
  await shot('thumbnail', 1280, 720, `
    <div style="position:absolute;inset:0">${room([300, -1000, 1600, 900], 1280, 720, 6)}</div>
    <div style="position:absolute;inset:0;background:rgba(252,235,210,0.35)"></div>
    <div style="position:absolute;left:-30px;top:20px;width:620px;height:700px">${svg(box, [haruNode], 620, 700)}</div>
    <div style="position:absolute;right:120px;bottom:-5px;width:400px;height:280px">${svg([-940, -330, 430, 460], momoUnder(), 400, 280)}</div>
    <div style="position:absolute;left:560px;top:120px;transform:rotate(-3deg)">${text('さいふが<br>ない！', 150, '#FFFFFF', '#2B2440', 22)}</div>
    <div style="position:absolute;left:575px;top:470px">${text("Where's my wallet?", 58, '#FFD23F', '#2B2440', 12)}</div>
    <div style="position:absolute;left:30px;top:28px;background:${BLUE};color:#fff;font-family:${JA};font-weight:900;font-size:40px;padding:10px 26px;border-radius:999px;box-shadow:0 6px 0 #3E6BC8">Easy Japanese</div>
  `);
}

// ---------- profile picture 800x800 (shown as a circle) ----------
{
  const cat = drawCat({pose: 'sit', turn: 0, expr: 'happy'});
  await shot('profile', 800, 800, `
    <div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 45%, #CFEFFF 0%, ${LIGHT} 60%, #6CC4F0 100%)"></div>
    <div style="position:absolute;left:0;top:0;width:800px;height:800px">${svg([-130, -275, 260, 260], [cat], 800, 800)}</div>
  `);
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
    <div style="position:absolute;left:${safeL}px;top:${safeT}px;width:400px;height:423px">${svg([-180, -480, 560, 500], [g([haruWave], {transform: 'translate(-20 0)'}), g([yui], {transform: 'translate(220 0)'})], 400, 423)}</div>
    <div style="position:absolute;left:${safeL + 1546 - 360}px;top:${safeT + 90}px;width:360px;height:330px">${svg([-940, -330, 430, 400], momoBlanket, 360, 330)}</div>
    <div style="position:absolute;left:${safeL + 400}px;width:${1546 - 760}px;top:${safeT}px;height:423px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px">
      <div style="background:${CREAM};border-radius:40px;padding:26px 54px;box-shadow:0 14px 40px rgba(58,53,50,0.25);text-align:center">
        ${text(NAME, 84, INK, INK, 0)}
        <div style="font-family:${JA};font-weight:700;font-size:34px;color:${BLUE};margin-top:12px">Learn Japanese through short stories<br>やさしいにほんご</div>
      </div>
    </div>
  `);
}
await browser.close();
