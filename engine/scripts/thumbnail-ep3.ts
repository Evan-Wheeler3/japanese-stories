// Renders the YouTube thumbnail for Episode 3 (いま なんじですか？ / What Time Is It?) from the episode's own scene.
// Run from engine/: node --experimental-strip-types scripts/thumbnail-ep3.ts [t]
// Writes out/ep3-thumb/thumbnail.png (1280x720). Uses the pre-installed Playwright Chromium.
import {mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {h, toSvg} from '../src/rig/svg.ts';
import {highlightFilter} from '../src/rig/props.ts';
import {sceneAt, WIDTH, HEIGHT} from '../src/episode/ep3.ts';
import {FX_FONT} from '../src/fx/manga.ts';
import {drawClock} from '../src/rig/props.ts';

const T = Number(process.argv[2] ?? 47.2);    // たいへん: Haru panics
const OUT = new URL('../../out/ep3-thumb/', import.meta.url).pathname;
mkdirSync(OUT, {recursive: true});
const scene = toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width: 1280, height: 720, viewBox: `0 0 ${WIDTH} ${HEIGHT}`, preserveAspectRatio: 'xMidYMid slice'},
  [h('defs', {}, [highlightFilter()]), sceneAt(T)]));
const icon = toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width: 300, height: 300, viewBox: '-170 -170 340 340'}, [drawClock(3, 35, 150)]));
const text = (s: string, size: number, color: string, stroke: string, sw: number, extra = '') =>
  `<div style="font-family:${FX_FONT};font-weight:900;font-size:${size}px;color:${color};-webkit-text-stroke:${sw}px ${stroke};paint-order:stroke fill;line-height:1.02;${extra}">${s}</div>`;

const {chromium} = createRequire(new URL('../package.json', import.meta.url).pathname)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1280, height: 720}});
await page.setContent(`<html><body style="margin:0;width:1280px;height:720px;position:relative;overflow:hidden">
  <div style="position:absolute;left:-250px;top:0">${scene}</div>
  <div style="position:absolute;right:0;top:0;width:560px;height:720px;background:linear-gradient(90deg,rgba(255,248,236,0) 0%,rgba(255,248,236,0.85) 30%,rgba(255,248,236,0.92) 100%)"></div>
  <div style="position:absolute;right:36px;top:90px;transform:rotate(-3deg);text-align:right">${text('RUNNING<br>LATE!', 104, '#FFD23F', '#2B2440', 22)}</div>
  <div style="position:absolute;right:40px;bottom:40px;transform:rotate(-6deg)">${icon}</div>
  <div style="position:absolute;right:330px;bottom:50px;transform:rotate(-4deg)">${text('とけい', 60, '#FFFFFF', '#2B2440', 12)}</div>
</body></html>`);
await page.waitForTimeout(300);
await page.screenshot({path: `${OUT}thumbnail.png`});
console.log('wrote', `${OUT}thumbnail.png`);
await browser.close();
