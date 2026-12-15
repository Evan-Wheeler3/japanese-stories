// Checks for flash-format Shorts (Episodes 6 on). Imported by tests/shorts.test.ts.
import assert from 'node:assert/strict';
import type {Cue} from '../src/sequence/catClue.ts';
import {SHORT_W, SCALE, type Short} from '../src/shorts/ep1Shorts.ts';
import {shortSecondsOf, cuesInOf} from '../src/shorts/kit.ts';

const JAPANESE = /[぀-ヿ㐀-鿿]/;
export function checkFlashShorts(ep: number, shorts: Short[], cues: Cue[], storyEnd: number, width: number, crop: (t: number) => number,
  series: {story: string; outro: string; label: string}, titles: string[], cuts: number[] = []) {
  assert.deepEqual(shorts.map(s => s.id), [1, 2, 3, 4, 5], `Episode ${ep}: five Shorts, numbered 1-5`);
  assert.ok(!JAPANESE.test(series.story + series.outro + series.label), `Episode ${ep} series text is English-only`);
  shorts.forEach((s, i) => {
    const name = `Episode ${ep} Short ${s.id}`;
    assert.ok(s.from >= 0 && s.to <= storyEnd && s.from < s.to, `${name}: inside the story`);
    assert.ok(s.poster >= s.from && s.poster <= s.to, `${name}: poster frame inside the clip`);
    const secs = shortSecondsOf(s);
    assert.ok(secs >= 15 && secs <= 60, `${name}: ${secs.toFixed(1)} s (15-60 s)`);
    const inClip = cuesInOf(cues, s);
    assert.ok(inClip.length >= 3, `${name}: at least three lines`);
    // starts right on its first spoken line: no silent lead-in, the caption already up
    const first = inClip[0];
    assert.ok(s.from >= first.start + 0.2 && s.from <= first.speech && first.speech - s.from <= 0.3, `${name}: starts on line ${first.id}'s voice (from ${s.from}, voice ${first.speech})`);
    for (const c of inClip.slice(1)) assert.ok(c.start >= s.from && c.end <= s.to + 1e-9, `${name}: line ${c.id} is cut by the clip`);
    assert.ok(inClip[inClip.length - 1].end <= s.to + 1e-9, `${name}: last line is whole`);
    // the flash: about 1 s of this clip's own payoff line, its caption fully on screen
    assert.ok(s.flash && !s.coldOpen, `${name}: has a flash opening`);
    const [a, b] = s.flash!;
    assert.ok(b - a >= 0.8 && b - a <= 1.5, `${name}: flash lasts about 1 s (${(b - a).toFixed(2)})`);
    assert.ok(a >= s.from && b <= s.to, `${name}: flash is from this clip`);
    const pay = cues.find(c => a >= c.start + 0.2 && b <= c.end);
    assert.ok(pay && a <= pay.speech + 0.3, `${name}: flash sits on one line's voice, caption on screen`);
    for (const x of cuts) assert.ok(s.to <= x || s.from >= x + 0.5, `${name}: does not cross the cut at ${x}`);
    assert.ok(s.hook.trim().endsWith('?') && s.hook.length <= 40 && !JAPANESE.test(s.hook), `${name}: hook is a short English question (${s.hook})`);
    assert.ok(!JAPANESE.test(titles[i]) && titles[i].length <= 100, `${name}: title`);
    for (let t = s.from; t <= s.to; t += 0.5) {
      const l = crop(t);
      assert.ok(Number.isFinite(l) && l <= 0 && l >= SHORT_W - width * SCALE - 1e-6, `${name}: crop at ${t.toFixed(1)} s stays inside the frame (${l})`);
    }
  });
  for (let i = 1; i < shorts.length; i++) assert.ok(shorts[i].from >= shorts[i - 1].to - 1e-9, `Episode ${ep} Shorts do not overlap`);
  for (const c of cues) assert.ok(shorts.some(s => c.speech >= s.from && c.end <= s.to + 1e-9), `Episode ${ep} line ${c.id} is in a Short`);
  console.log(`episode ${ep} shorts tests passed (${shorts.map(s => shortSecondsOf(s).toFixed(1) + ' s').join(', ')})`);
}
