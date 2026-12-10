// Renders the YouTube thumbnail for Episode 4 (かさは ありますか？ / Do You Have an Umbrella?) from the episode's own scene.
// Run from engine/: node --experimental-strip-types scripts/thumbnail-ep4.ts [t]
// Writes out/ep4-thumb/thumbnail.png (1280x720). Uses the pre-installed Playwright Chromium.
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {h, toSvg} from '../src/rig/svg.ts';
import {highlightFilter} from '../src/rig/props.ts';
import {sceneAt, WIDTH, HEIGHT} from '../src/episode/ep4.ts';
import {FX_FONT} from '../src/fx/manga.ts';


const T = Number(process.argv[2] ?? 76.0);    // モモ！ Haru points at Momo asleep in his umbrella
const OUT = new URL('../../out/ep4-thumb/', import.meta.url).pathname;
mkdirSync(OUT, {recursive: true});
const scene = toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width: 1280, height: 720, viewBox: '230 100 1450 816', preserveAspectRatio: 'xMidYMid slice'},
  [h('defs', {}, [highlightFilter()]), sceneAt(T)]));
const text = (s: string, size: number, color: string, stroke: string, sw: number, extra = '') =>
  `<div style="font-family:${FX_FONT};font-weight:900;font-size:${size}px;color:${color};-webkit-text-stroke:${sw}px ${stroke};paint-order:stroke fill;line-height:1.02;${extra}">${s}</div>`;

const {chromium} = createRequire(new URL('../package.json', import.meta.url).pathname)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1280, height: 720}});
await page.setContent(`<html><body style="margin:0;width:1280px;height:720px;position:relative;overflow:hidden">
  <div style="position:absolute;left:0;top:0">${scene}</div>
  <div style="position:absolute;left:0;top:0;width:470px;height:290px;background:radial-gradient(ellipse at 35% 45%,rgba(255,248,236,0.9) 0%,rgba(255,248,236,0.6) 55%,rgba(255,248,236,0) 75%)"></div>
  <div style="position:absolute;left:40px;top:28px;transform:rotate(-4deg)">${text('RAINY<br>DAY!', 112, '#FFD23F', '#2B2440', 22)}</div>
  <div style="position:absolute;left:150px;top:560px;transform:rotate(-5deg)">${text('かさ', 72, '#FFFFFF', '#2B2440', 13)}</div>
</body></html>`);
await page.waitForTimeout(300);
await page.screenshot({path: `${OUT}thumbnail.png`});
console.log('wrote', `${OUT}thumbnail.png`);
await browser.close();
