// Episode 1 Shorts: clips hold whole caption cues, fit Shorts limits, add no Japanese, and crop inside the frame.
import assert from 'node:assert/strict';
import {SHORTS, SHORT_W, SCALE, OUTRO, shortSeconds, shortTitle, cuesIn, cropLeft} from '../src/shorts/ep1Shorts.ts';
import {DURATION as STORY_END, WIDTH} from '../src/episode/ep1.ts';

const JAPANESE = /[぀-ヿ㐀-鿿]/;
assert.deepEqual(SHORTS.map(s => s.id), [1, 2, 3, 4, 5], 'five Shorts, numbered 1-5');
for (const s of SHORTS) {
  const name = `Short ${s.id}`;
  assert.ok(s.from >= 0 && s.to <= STORY_END && s.from < s.to, `${name}: inside the story`);
  assert.ok(s.poster >= s.from && s.poster <= s.to, `${name}: poster frame inside the clip`);
  const secs = shortSeconds(s);
  assert.ok(secs >= 15 && secs <= 60, `${name}: ${secs.toFixed(1)} s (15-60 s)`);
  const cues = cuesIn(s);
  assert.ok(cues.length >= 3, `${name}: at least three lines`);
  for (const c of cues) assert.ok(c.start >= s.from && c.end <= s.to + 1e-9, `${name}: line ${c.id} (${c.start}-${c.end}) is cut by the clip`);
  for (const text of [s.hook, shortTitle(s)]) assert.ok(!JAPANESE.test(text), `${name}: new text must be English-only (Japanese needs fluent review): ${text}`);
  assert.ok(s.hook.length <= 30, `${name}: hook fits the header (${s.hook.length} chars)`);
  assert.ok(shortTitle(s).length <= 100, `${name}: title within YouTube's 100 characters`);
  const frameW = WIDTH * SCALE;
  for (let t = s.from; t <= s.to; t += 0.5) {
    const l = cropLeft(t);
    assert.ok(Number.isFinite(l) && l <= 0 && l >= SHORT_W - frameW - 1e-6, `${name}: crop at ${t.toFixed(1)} s stays inside the frame (${l})`);
  }
}
for (let i = 1; i < SHORTS.length; i++) assert.ok(SHORTS[i].from >= SHORTS[i - 1].to - 1e-9, 'Shorts do not overlap');
assert.ok(OUTRO >= 1.5 && OUTRO <= 3, 'closing card is brief');
console.log(`shorts tests passed (${SHORTS.map(s => shortSeconds(s).toFixed(1) + ' s').join(', ')})`);
