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

// ---------- Episode 3 Shorts: same rules ----------
import {SHORTS3, SERIES3, shortSeconds3, shortTitle3, cuesIn3, cropLeft3} from '../src/shorts/ep3Shorts.ts';
import {STORY_END as STORY_END3, CUES as CUES3} from '../src/episode/ep3.ts';
assert.deepEqual(SHORTS3.map(s => s.id), [1, 2, 3, 4, 5], 'Episode 3: five Shorts, numbered 1-5');
assert.ok(!JAPANESE.test(SERIES3.story + SERIES3.outro + SERIES3.label), 'Episode 3 series text is English-only');
for (const s of SHORTS3) {
  const name = `Episode 3 Short ${s.id}`;
  assert.ok(s.from >= 0 && s.to <= STORY_END3 && s.from < s.to, `${name}: inside the story`);
  assert.ok(s.poster >= s.from && s.poster <= s.to, `${name}: poster frame inside the clip`);
  const secs = shortSeconds3(s);
  assert.ok(secs >= 15 && secs <= 60, `${name}: ${secs.toFixed(1)} s (15-60 s)`);
  const cues = cuesIn3(s);
  assert.ok(cues.length >= 3, `${name}: at least three lines`);
  for (const c of cues) assert.ok(c.start >= s.from && c.end <= s.to + 1e-9, `${name}: line ${c.id} (${c.start}-${c.end}) is cut by the clip`);
  for (const text of [s.hook, shortTitle3(s)]) assert.ok(!JAPANESE.test(text), `${name}: new text must be English-only: ${text}`);
  assert.ok(s.hook.length <= 30, `${name}: hook fits the header (${s.hook.length} chars)`);
  for (let t = s.from; t <= s.to; t += 0.5) {
    const l = cropLeft3(t);
    assert.ok(Number.isFinite(l) && l <= 0 && l >= SHORT_W - WIDTH2 * SCALE - 1e-6, `${name}: crop at ${t.toFixed(1)} s stays inside the frame (${l})`);
  }
}
for (let i = 1; i < SHORTS3.length; i++) assert.ok(SHORTS3[i].from >= SHORTS3[i - 1].to - 1e-9, 'Episode 3 Shorts do not overlap');
for (const c of CUES3) assert.ok(SHORTS3.some(s => c.start >= s.from && c.end <= s.to), `Episode 3 line ${c.id} is in a Short`);
console.log(`episode 3 shorts tests passed (${SHORTS3.map(s => shortSeconds3(s).toFixed(1) + ' s').join(', ')})`);
// ---------- Episode 4 Shorts: same rules ----------
import {SHORTS4, SERIES4, shortSeconds4, shortTitle4, cuesIn4, cropLeft4} from '../src/shorts/ep4Shorts.ts';
import {STORY_END as STORY_END4, CUES as CUES4} from '../src/episode/ep4.ts';
assert.deepEqual(SHORTS4.map(s => s.id), [1, 2, 3, 4, 5], 'Episode 4: five Shorts, numbered 1-5');
assert.ok(!JAPANESE.test(SERIES4.story + SERIES4.outro + SERIES4.label), 'Episode 4 series text is English-only');
for (const s of SHORTS4) {
  const name = `Episode 4 Short ${s.id}`;
  assert.ok(s.from >= 0 && s.to <= STORY_END4 && s.from < s.to, `${name}: inside the story`);
  assert.ok(s.poster >= s.from && s.poster <= s.to, `${name}: poster frame inside the clip`);
  const secs = shortSeconds4(s);
  assert.ok(secs >= 15 && secs <= 60, `${name}: ${secs.toFixed(1)} s (15-60 s)`);
  const cues = cuesIn4(s);
  assert.ok(cues.length >= 3, `${name}: at least three lines`);
  for (const c of cues) assert.ok(c.start >= s.from && c.end <= s.to + 1e-9, `${name}: line ${c.id} (${c.start}-${c.end}) is cut by the clip`);
  for (const text of [s.hook, shortTitle4(s)]) assert.ok(!JAPANESE.test(text), `${name}: new text must be English-only: ${text}`);
  assert.ok(s.hook.length <= 40, `${name}: hook fits the header (${s.hook.length} chars)`);
  for (let t = s.from; t <= s.to; t += 0.5) {
    const l = cropLeft4(t);
    assert.ok(Number.isFinite(l) && l <= 0 && l >= SHORT_W - WIDTH2 * SCALE - 1e-6, `${name}: crop at ${t.toFixed(1)} s stays inside the frame (${l})`);
  }
}
for (const s of SHORTS4.filter(x => x.coldOpen)) {
  const [a, b] = s.coldOpen!;
  assert.ok(b > a && b - a >= 0.8 && b - a <= 2.5, `Episode 4 Short ${s.id}: cold open lasts 0.8-2.5 s`);
  assert.ok(a >= 0 && b <= 110, `Episode 4 Short ${s.id}: cold open is inside the story`);
  for (const c of CUES4) assert.ok(b <= c.start || a >= c.end, `Episode 4 Short ${s.id}: cold open does not cut into line ${c.id}`);
}
for (let i = 1; i < SHORTS4.length; i++) assert.ok(SHORTS4[i].from >= SHORTS4[i - 1].to - 1e-9, 'Episode 4 Shorts do not overlap');
for (const c of CUES4) assert.ok(SHORTS4.some(s => c.start >= s.from && c.end <= s.to), `Episode 4 line ${c.id} is in a Short`);
console.log(`episode 4 shorts tests passed (${SHORTS4.map(s => shortSeconds4(s).toFixed(1) + ' s').join(', ')})`);

// ---------- Episode 5 Shorts: same rules ----------
import {SHORTS5, SERIES5, shortSeconds5, shortTitle5, cuesIn5, cropLeft5} from '../src/shorts/ep5Shorts.ts';
import {STORY_END as STORY_END5, CUES as CUES5, CUT as CUT5} from '../src/episode/ep5.ts';
assert.deepEqual(SHORTS5.map(s => s.id), [1, 2, 3, 4, 5], 'Episode 5: five Shorts, numbered 1-5');
assert.ok(!JAPANESE.test(SERIES5.story + SERIES5.outro + SERIES5.label), 'Episode 5 series text is English-only');
for (const s of SHORTS5) {
  const name = `Episode 5 Short ${s.id}`;
  assert.ok(s.from >= 0 && s.to <= STORY_END5 && s.from < s.to, `${name}: inside the story`);
  assert.ok(s.poster >= s.from && s.poster <= s.to, `${name}: poster frame inside the clip`);
  const secs = shortSeconds5(s);
  assert.ok(secs >= 15 && secs <= 60, `${name}: ${secs.toFixed(1)} s (15-60 s)`);
  const cues = cuesIn5(s);
  assert.ok(cues.length >= 3, `${name}: at least three lines`);
  for (const c of cues) assert.ok(c.start >= s.from && c.end <= s.to + 1e-9, `${name}: line ${c.id} (${c.start}-${c.end}) is cut by the clip`);
  for (const text of [s.hook, shortTitle5(s)]) assert.ok(!JAPANESE.test(text), `${name}: new text must be English-only: ${text}`);
  assert.ok(s.hook.length <= 40, `${name}: hook fits the header (${s.hook.length} chars)`);
  for (let t = s.from; t <= s.to; t += 0.5) {
    const l = cropLeft5(t);
    assert.ok(Number.isFinite(l) && l <= 0 && l >= SHORT_W - WIDTH2 * SCALE - 1e-6, `${name}: crop at ${t.toFixed(1)} s stays inside the frame (${l})`);
  }
}
for (const s of SHORTS5.filter(x => x.coldOpen)) {
  const [a, b] = s.coldOpen!;
  assert.ok(b > a && b - a >= 0.8 && b - a <= 2.5, `Episode 5 Short ${s.id}: cold open lasts 0.8-2.5 s`);
  assert.ok(a >= 0 && b <= STORY_END5, `Episode 5 Short ${s.id}: cold open is inside the story`);
  for (const c of CUES5) assert.ok(b <= c.start || a >= c.end, `Episode 5 Short ${s.id}: cold open does not cut into line ${c.id}`);
}
for (const s of SHORTS5) assert.ok(s.to <= CUT5 || s.from >= CUT5 + 0.8, `Episode 5 Short ${s.id} does not cross the cut to the clinic`);
for (let i = 1; i < SHORTS5.length; i++) assert.ok(SHORTS5[i].from >= SHORTS5[i - 1].to - 1e-9, 'Episode 5 Shorts do not overlap');
for (const c of CUES5) assert.ok(SHORTS5.some(s => c.start >= s.from && c.end <= s.to), `Episode 5 line ${c.id} is in a Short`);
console.log(`episode 5 shorts tests passed (${SHORTS5.map(s => shortSeconds5(s).toFixed(1) + ' s').join(', ')})`);

// ---------- Episodes 6 on: the flash format (owner, 2026-12-15) ----------
import {checkFlashShorts} from './shortsFlash.ts';
import {SHORTS6, SERIES6, shortTitle6, cropLeft6} from '../src/shorts/ep6Shorts.ts';
import {STORY_END as STORY_END6, CUES as CUES6, WIDTH as WIDTH6} from '../src/episode/ep6.ts';
checkFlashShorts(6, SHORTS6, CUES6, STORY_END6, WIDTH6, cropLeft6, SERIES6, SHORTS6.map(shortTitle6));
import {SHORTS7, SERIES7, shortTitle7, cropLeft7} from '../src/shorts/ep7Shorts.ts';
import {STORY_END as STORY_END7, CUES as CUES7, WIDTH as WIDTH7} from '../src/episode/ep7.ts';
checkFlashShorts(7, SHORTS7, CUES7, STORY_END7, WIDTH7, cropLeft7, SERIES7, SHORTS7.map(shortTitle7));
import {SHORTS8, SERIES8, shortTitle8, cropLeft8} from '../src/shorts/ep8Shorts.ts';
import {STORY_END as STORY_END8, CUES as CUES8, WIDTH as WIDTH8} from '../src/episode/ep8.ts';
checkFlashShorts(8, SHORTS8, CUES8, STORY_END8, WIDTH8, cropLeft8, SERIES8, SHORTS8.map(shortTitle8));
import {SHORTS9, SERIES9, shortTitle9, cropLeft9} from '../src/shorts/ep9Shorts.ts';
import {STORY_END as STORY_END9, CUES as CUES9, WIDTH as WIDTH9} from '../src/episode/ep9.ts';
checkFlashShorts(9, SHORTS9, CUES9, STORY_END9, WIDTH9, cropLeft9, SERIES9, SHORTS9.map(shortTitle9));
