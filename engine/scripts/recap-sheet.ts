// Check sheet of a recap's word illustrations (no Remotion). Run from engine/:
// node --experimental-strip-types scripts/recap-sheet.ts recap4 ../out/ep4-recap-sheet.png
import {createRequire} from 'node:module';
const [mod, out] = process.argv.slice(2);
const R = await import(`../src/episode/${mod}.ts`);
const W = 360, H = 300;
const cells = R.WORDS.map((w: {illus: string; ja: string; en: string}) => `<div style="width:${W}px;height:${H}px;border:1px solid #ddd;position:relative">${R.illustrationSvg(w.illus, W, H - 40)}
  <div style="position:absolute;bottom:4px;width:100%;text-align:center;font:bold 22px sans-serif">${w.ja} · ${w.en}</div></div>`).join('');
const {chromium} = createRequire(new URL('../package.json', import.meta.url).pathname)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: W * 4 + 8, height: H * Math.ceil(R.WORDS.length / 4) + 8}});
await page.setContent(`<html><body style="margin:0;display:grid;grid-template-columns:repeat(4,${W}px);background:#FFF8EE">${cells}</body></html>`);
await page.waitForTimeout(400);
await page.screenshot({path: out});
await browser.close();
console.log('wrote', out);
