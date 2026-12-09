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

// ---------- recap (after the story) ----------
{
  const {WORDS, RECAP_TITLE, PHRASE_IDS, QUIZ, CARD_LEN, PHRASE_LEN, QUIZ_LEN, QUIZ_THINK, WORD_VOICE_AT, PHRASE_VOICE_AT, RECAP_LEN, recapState, recapSpeech, illustrationSvg, wordSeconds} = await import('../src/episode/recap.ts');
  const {musicGain, MUSIC, TOTAL} = await import('../src/episode/mix.ts');
  const recapDraft = JSON.parse(readFileSync(new URL('../../episodes/001-missing-wallet/recap.kana-draft.json', import.meta.url), 'utf8'));
  assert.deepEqual(WORDS.map(w => [w.id, w.jaRuby, w.en]), recapDraft.lines.map((l: {id: number; jaRuby: string; en: string}) => [l.id, l.jaRuby, l.en]), 'recap words match recap.kana-draft.json');
  assert.equal(RECAP_TITLE.ja, recapDraft.onScreen[0].ja);
  for (const w of WORDS) assert.deepEqual(checkKanji(w.jaRuby, w.ja), [], `recap word ${w.id} breaks the kanji policy`);
  // each card leaves time to repeat; quiz answers are recap words; phrases are story lines
  for (const q of QUIZ) assert(q.choices.includes(q.answer) && q.choices.every(id => WORDS.some(w => w.id === id)));
  for (const id of PHRASE_IDS) assert(CUES.some(c => c.id === id));
  assert(RECAP_LEN > 60 && RECAP_LEN < 80, `recap length ${RECAP_LEN}`);
  for (const w of WORDS) assert(!/NaN|undefined/.test(illustrationSvg(w.illus, 600, 560)), `illustration ${w.illus}`);
  for (let r = 0; r < RECAP_LEN; r += 0.25) assert(recapState(r).kind);
  const storyDur = (id: number, voice?: Parameters<typeof speechEnd>[1]) => { const c = CUES.find(x => x.id === id)!; return speechEnd(c, voice) - c.speech; };
  const checkFits = (voice?: Parameters<typeof speechEnd>[1], recapVoice?: Parameters<typeof wordSeconds>[1]) => {
    for (const w of WORDS) assert(WORD_VOICE_AT + wordSeconds(w.id, recapVoice) + 0.25 + 1.5 <= CARD_LEN, `card ${w.id}: too little time to repeat`);
    for (const id of PHRASE_IDS) { const d = storyDur(id, voice); assert(PHRASE_VOICE_AT + d + 0.4 + Math.max(2, d) <= PHRASE_LEN, `phrase ${id}: too little time to repeat`); }
    for (const q of QUIZ) assert(QUIZ_THINK + 0.1 + wordSeconds(q.answer, recapVoice) <= QUIZ_LEN - 0.3, 'quiz answer fits');
  };
  checkFits();
  // music: quiet, lower under speech, silent at the very start and end
  const speech = recapSpeech(id => storyDur(id)).map(([a, b]) => [a + DURATION, b + DURATION] as [number, number]);
  const mid = (speech[0][0] + speech[0][1]) / 2;
  assert(Math.abs(musicGain(mid, speech) - MUSIC.duck) < 1e-6, 'music ducks under speech');
  assert(Math.abs(musicGain(DURATION + 1.0, speech) - MUSIC.base) < 1e-6, 'music at base level between lines');
  assert.equal(musicGain(0, speech), 0); assert(musicGain(TOTAL, speech) < 1e-6);
  if (process.env.EP1_TIMING && process.env.EP1_RECAP_TIMING) {
    const voice = voiceFromTiming(JSON.parse(readFileSync(process.env.EP1_TIMING, 'utf8')))!;
    const recapVoice = voiceFromTiming(JSON.parse(readFileSync(process.env.EP1_RECAP_TIMING, 'utf8')))!;
    for (const w of WORDS) assert.equal(recapVoice[w.id]?.spoken, w.jaRuby.replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$2'), `recap word ${w.id} reading`);
    checkFits(voice, recapVoice);
    console.log('recap voiced timing checked');
  }
  void QUIZ_LEN;
  console.log(`recap tests passed (${RECAP_LEN.toFixed(1)} s)`);
}
