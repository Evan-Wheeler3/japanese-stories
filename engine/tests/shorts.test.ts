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

// ---------- Episode 2 Shorts: same rules ----------
import {SHORTS2, SERIES2, shortSeconds2, shortTitle2, cuesIn2, cropLeft2} from '../src/shorts/ep2Shorts.ts';
import {STORY_END as STORY_END2, WIDTH as WIDTH2, CUES as CUES2} from '../src/episode/ep2.ts';
assert.deepEqual(SHORTS2.map(s => s.id), [1, 2, 3, 4, 5], 'Episode 2: five Shorts, numbered 1-5');
assert.ok(!JAPANESE.test(SERIES2.story + SERIES2.outro + SERIES2.label), 'Episode 2 series text is English-only');
for (const s of SHORTS2) {
  const name = `Episode 2 Short ${s.id}`;
  assert.ok(s.from >= 0 && s.to <= STORY_END2 && s.from < s.to, `${name}: inside the story`);
  assert.ok(s.poster >= s.from && s.poster <= s.to, `${name}: poster frame inside the clip`);
  const secs = shortSeconds2(s);
  assert.ok(secs >= 15 && secs <= 60, `${name}: ${secs.toFixed(1)} s (15-60 s)`);
  const cues = cuesIn2(s);
  assert.ok(cues.length >= 3, `${name}: at least three lines`);
  for (const c of cues) assert.ok(c.start >= s.from && c.end <= s.to + 1e-9, `${name}: line ${c.id} (${c.start}-${c.end}) is cut by the clip`);
  for (const text of [s.hook, shortTitle2(s)]) assert.ok(!JAPANESE.test(text), `${name}: new text must be English-only: ${text}`);
  assert.ok(s.hook.length <= 30, `${name}: hook fits the header (${s.hook.length} chars)`);
  assert.ok(shortTitle2(s).length <= 100, `${name}: title within 100 characters`);
  const frameW = WIDTH2 * SCALE;
  for (let t = s.from; t <= s.to; t += 0.5) {
    const l = cropLeft2(t);
    assert.ok(Number.isFinite(l) && l <= 0 && l >= SHORT_W - frameW - 1e-6, `${name}: crop at ${t.toFixed(1)} s stays inside the frame (${l})`);
  }
}
for (let i = 1; i < SHORTS2.length; i++) assert.ok(SHORTS2[i].from >= SHORTS2[i - 1].to - 1e-9, 'Episode 2 Shorts do not overlap');
// every story line from 1 to 24 is in some Short (the series covers the whole story)
for (const c of CUES2) assert.ok(SHORTS2.some(s => c.start >= s.from && c.end <= s.to), `Episode 2 line ${c.id} is in a Short`);
console.log(`episode 2 shorts tests passed (${SHORTS2.map(s => shortSeconds2(s).toFixed(1) + ' s').join(', ')})`);
