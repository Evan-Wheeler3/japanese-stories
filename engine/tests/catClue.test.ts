import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CUES, DURATION, FPS, frameSvg, speechEnd, wordTime, highlight, voiceFromTiming} from '../src/sequence/catClue.ts';
import {auditCaptions} from '../src/captionQA.ts';
import {checkKanji} from '../src/kanjiPolicy.ts';
import {morae, mouthAtLocal} from '../src/visemes.ts';
import {drawCat} from '../src/rig/cat.ts';
import {drawHuman} from '../src/rig/body.ts';
import {toSvg} from '../src/rig/svg.ts';

// visemes
assert.deepEqual(morae('ちゃん').map(m => m.text), ['ちゃ', 'ん']);
assert.equal(morae('ちゃ')[0].shape, 'a');
assert.equal(mouthAtLocal('さいふ', 0.01), 'a');
assert.equal(mouthAtLocal('さいふ', 0.14), 'i');
assert.equal(mouthAtLocal('さいふ', 5), 'closed');

// script matches the kana draft and the kanji policy
const draft = JSON.parse(readFileSync(new URL('../../episodes/001-missing-wallet/dialogue.kana-draft.json', import.meta.url), 'utf8'));
for (const c of CUES) {
  const line = draft.lines.find((l: {id: number}) => l.id === c.id);
  assert.equal(c.jaRuby, line.jaRuby, `cue ${c.id} differs from the kana draft`);
  assert.equal(c.en, line.en, `cue ${c.id} English differs from the kana draft`);
  assert.deepEqual(checkKanji(c.jaRuby, c.ja), [], `cue ${c.id} breaks the kanji policy`);
}

// caption QA: no errors (reading time, sync, keywords)
const lines = CUES.map(c => ({id: c.id, speaker: c.speaker, ja: c.ja, en: c.en, start: c.speech, end: speechEnd(c), audio: '', mouth: []}));
const findings = auditCaptions(CUES, lines, DURATION);
assert.deepEqual(findings.filter(f => f.severity === 'error'), [], JSON.stringify(findings));
assert.deepEqual(findings.filter(f => f.code === 'reading-time'), [], 'every caption is held for its reading time');

// highlights start on the spoken word and only cover objects named in that cue
for (const c of CUES) for (const kw of c.keywords) if (kw.target) {
  const w = wordTime(c, kw);
  assert(w >= c.speech && w < speechEnd(c), `cue ${c.id} ${kw.ja} highlight outside speech`);
  assert(highlight(w + 0.4, kw.target) > 0.9, `cue ${c.id} ${kw.target} not highlighted`);
}
assert.equal(highlight(3, 'blanket'), 0);
assert.equal(highlight(3, 'wallet'), 0);

// every 5th frame renders valid SVG
for (let f = 0; f < DURATION * FPS; f += 5) assert(!/NaN|Infinity|undefined/.test(frameSvg(f / FPS)), `frame ${f} invalid`);

// new rig options stay valid across turns
for (const turn of [-180, -90, -45, 0, 45, 90, 180]) {
  for (const phase of [0, 1, 2, 3]) {
    assert(!/NaN|Infinity|undefined/.test(toSvg(drawCat({pose: 'stand', turn, walk: 1, walkPhase: phase, blink: 0.5}))));
    assert(!/NaN|Infinity|undefined/.test(toSvg(drawHuman('yui', {turn, walk: 1, walkPhase: phase, crouch: phase / 3, lean: 20, blink: 1}))));
  }
}
// voiced timing (optional): CAT_CLUE_TIMING=path/to/timing.json from voices/build_episode.py
let voiced = 'estimated timing only';
if (process.env.CAT_CLUE_TIMING) {
  const timing = JSON.parse(readFileSync(process.env.CAT_CLUE_TIMING, 'utf8'));
  const voice = voiceFromTiming(timing);
  for (const c of CUES) {
    const v = voice?.[c.id];
    assert(v, `no synthesised audio for cue ${c.id}`);
    assert.equal(v.spoken, draft.lines.find((l: {id: number}) => l.id === c.id).jaRuby.replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$2'), `cue ${c.id} synthesised text differs from the reading`);
    for (const kw of c.keywords) if (kw.target) {
      const w = wordTime(c, kw, voice);
      assert(w >= c.speech && w < speechEnd(c, voice), `cue ${c.id} ${kw.ja} voiced highlight outside speech`);
    }
  }
  const vlines = CUES.map(c => ({id: c.id, speaker: c.speaker, ja: c.ja, en: c.en, start: c.speech, end: speechEnd(c, voice), audio: voice![c.id].audio, mouth: []}));
  const vf = auditCaptions(CUES, vlines, DURATION);
  assert.deepEqual(vf.filter(f => f.severity === 'error'), [], JSON.stringify(vf));
  for (let f = 0; f < DURATION * FPS; f += 5) assert(!/NaN|Infinity|undefined/.test(frameSvg(f / FPS, voice)), `voiced frame ${f} invalid`);
  voiced = 'voiced timing checked';
}
console.log(`cat-clue sequence tests passed (${voiced}; ${findings.length} warnings: ${findings.map(f => f.code).join(', ') || 'none'})`);
