// Quick stills of the cat-clue sequence scene (no captions) for review while iterating.
// Run from engine/: node --experimental-strip-types scripts/sequence-stills.ts 0 3 6 ...
import {mkdirSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {frameSvg} from '../src/sequence/catClue.ts';

const OUT = resolve(import.meta.dirname, '../../out/sequence-stills');
mkdirSync(OUT, {recursive: true});
const times = process.argv.slice(2).map(Number);
const {chromium} = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 960, height: 540}});
for (const t of times) {
  const svg = frameSvg(t, undefined, 960, 540), name = `t${t.toFixed(1).padStart(4, '0')}`;
  writeFileSync(`${OUT}/${name}.svg`, svg);
  await page.setContent(`<body style="margin:0">${svg}</body>`);
  await page.screenshot({path: `${OUT}/${name}.png`});
}
await browser.close();
console.log('wrote', times.length, 'stills to', OUT);
