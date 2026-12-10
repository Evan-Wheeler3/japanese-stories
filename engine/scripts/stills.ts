// Quick check sheet for any episode timeline: renders frameSvg at the given times into one tiled PNG (no Remotion).
// Run from engine/: node --experimental-strip-types scripts/stills.ts <ep3> <out.png> <t1,t2,...> [timing.json]
// e.g. node --experimental-strip-types scripts/stills.ts ep3 ../out/ep3-check.png 2,16,32 public/audio/ep3/timing.json
import {existsSync, readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {voiceFromTiming} from '../src/sequence/catClue.ts';

const [ep, out, times, timing] = process.argv.slice(2);
const mod = await import(`../src/episode/${ep}.ts`);
const voice = timing && existsSync(timing) ? voiceFromTiming(JSON.parse(readFileSync(timing, 'utf8'))) : undefined;
const ts = times.split(',').map(Number), W = 640, H = 360, cols = Math.min(4, ts.length), rows = Math.ceil(ts.length / cols);
const cells = ts.map(t => `<div style="position:relative;width:${W}px;height:${H}px;overflow:hidden">${mod.frameSvg(t, voice, W, H)}
  <div style="position:absolute;left:6px;top:4px;font:bold 18px sans-serif;color:#fff;background:#0008;padding:1px 6px;border-radius:4px">${t}s</div></div>`).join('');
const {chromium} = createRequire(new URL('../package.json', import.meta.url).pathname)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: W * cols, height: H * rows}});
await page.setContent(`<html><body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${W}px)">${cells}</body></html>`);
await page.waitForTimeout(400);
await page.screenshot({path: out});
await browser.close();
console.log('wrote', out);
