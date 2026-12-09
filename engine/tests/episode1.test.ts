import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CUES, DURATION, FPS, CLUE_AT, SFX, frameSvg, speechEnd, wordTime, highlight} from '../src/episode/ep1.ts';
import {CUES as CLUE_CUES, voiceFromTiming} from '../src/sequence/catClue.ts';
import {auditCaptions} from '../src/captionQA.ts';
import {checkKanji} from '../src/kanjiPolicy.ts';

// every line of the kana draft is in the episode, in order, without overlapping captions
const draft = JSON.parse(readFileSync(new URL('../../episodes/001-missing-wallet/dialogue.kana-draft.json', import.meta.url), 'utf8'));
assert.deepEqual(CUES.map(c => c.id), draft.lines.map((l: {id: number}) => l.id), 'episode covers every draft line');
for (const c of CUES) {
  const line = draft.lines.find((l: {id: number}) => l.id === c.id);
  assert.equal(c.jaRuby, line.jaRuby, `cue ${c.id} differs from the kana draft`);
  assert.equal(c.en, line.en, `cue ${c.id} English differs from the kana draft`);
  assert.deepEqual(checkKanji(c.jaRuby, c.ja), [], `cue ${c.id} breaks the kanji policy`);
  assert(c.start < c.speech && c.end <= DURATION, `cue ${c.id} timing`);
}
for (let i = 1; i < CUES.length; i++) assert(CUES[i].start >= CUES[i - 1].end, `captions ${CUES[i - 1].id} and ${CUES[i].id} overlap`);
assert(DURATION - CUES[CUES.length - 1].end <= 2.5, 'no padding after the last line');

// the approved cat-clue block is reused unchanged, shifted to CLUE_AT
for (const c of CLUE_CUES) {
  const e = CUES.find(x => x.id === c.id)!;
  assert.equal(e.start, c.start + CLUE_AT); assert.equal(e.end, c.end + CLUE_AT); assert.equal(e.speech, c.speech + CLUE_AT);
}

// caption QA
const lines = CUES.map(c => ({id: c.id, speaker: c.speaker, ja: c.ja, en: c.en, start: c.speech, end: speechEnd(c), audio: '', mouth: []}));
const findings = auditCaptions(CUES, lines, DURATION);
assert.deepEqual(findings.filter(f => f.severity === 'error'), [], JSON.stringify(findings));
assert.deepEqual(findings.filter(f => f.code === 'reading-time'), [], 'every caption is held for its reading time');

// highlights: on the spoken word, and at most one outlined object at a time
const targets = [...new Set(CUES.flatMap(c => c.keywords.map(k => k.target).filter(Boolean) as string[]))];
for (const c of CUES) for (const kw of c.keywords) if (kw.target) {
  const w = wordTime(c, kw);
  assert(w >= c.speech && w < speechEnd(c), `cue ${c.id} ${kw.ja} highlight outside speech`);
  assert(highlight(w + 0.4, kw.target) > 0.9, `cue ${c.id} ${kw.target} not highlighted`);
}
for (let t = 0; t < DURATION; t += 0.1) assert(targets.filter(x => highlight(t, x) > 0.5).length <= 1, `more than one highlight at ${t.toFixed(1)}`);

// SFX inside the episode
for (const s of SFX) assert(s.at > 0 && s.at < DURATION);

// every 5th frame renders valid SVG
for (let f = 0; f < DURATION * FPS; f += 5) assert(!/NaN|Infinity|undefined/.test(frameSvg(f / FPS)), `frame ${f} invalid`);

// voiced timing (optional): EP1_TIMING=path/to/timing.json from voices/build_episode.py
let voiced = 'estimated timing only';
if (process.env.EP1_TIMING) {
  const voice = voiceFromTiming(JSON.parse(readFileSync(process.env.EP1_TIMING, 'utf8')))!;
  for (const c of CUES) {
    const v = voice[c.id];
    assert(v, `no synthesised audio for cue ${c.id}`);
    assert.equal(v.spoken, c.jaRuby.replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$2'), `cue ${c.id} synthesised text differs from the reading`);
    const end = speechEnd(c, voice);
    assert(end + 0.4 <= c.end, `cue ${c.id}: voice ends ${end.toFixed(2)}, caption ends ${c.end}`);
    const next = CUES.find(n => n.id === c.id + 1);
    if (next) assert(end <= next.speech - 0.3, `cue ${c.id} voice runs into cue ${next.id}`);
    for (const kw of c.keywords) if (kw.target) {
      const w = wordTime(c, kw, voice);
      assert(w >= c.speech && w < end, `cue ${c.id} ${kw.ja} voiced highlight outside speech`);
    }
  }
  const vlines = CUES.map(c => ({id: c.id, speaker: c.speaker, ja: c.ja, en: c.en, start: c.speech, end: speechEnd(c, voice), audio: voice[c.id].audio, mouth: []}));
  const vf = auditCaptions(CUES, vlines, DURATION);
  assert.deepEqual(vf.filter(f => f.severity === 'error'), [], JSON.stringify(vf));
  for (let f = 0; f < DURATION * FPS; f += 5) assert(!/NaN|Infinity|undefined/.test(frameSvg(f / FPS, voice)), `voiced frame ${f} invalid`);
  voiced = 'voiced timing checked';
}
console.log(`episode 1 tests passed (${voiced}; ${findings.length} warnings: ${findings.map(f => f.code).join(', ') || 'none'})`);
