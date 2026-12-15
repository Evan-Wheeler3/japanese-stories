import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {CUES, FPS, STORY_END, PLANNED_SPEECH, SFX, SCENE_BOUNDS, frameSvg, speechEnd, wordTime, highlight, camera, wordCards, momo, clockAt, countTimes, MIDNIGHT, BURSTS, WAKE, WALK, DOZE} from '../src/episode/ep8.ts';
import {voiceFromTiming} from '../src/sequence/catClue.ts';
import {auditCaptions} from '../src/captionQA.ts';
import {checkKanji} from '../src/kanjiPolicy.ts';

// the sequence's lines match the approved script, in order, without overlapping captions
const draft = JSON.parse(readFileSync(new URL('../../episodes/008-new-year/dialogue.kana-draft.json', import.meta.url), 'utf8'));
assert.deepEqual(CUES.map(c => c.id), draft.lines.map((l: {id: number}) => l.id), 'the story covers every script line in order');
for (const c of CUES) {
  const line = draft.lines.find((l: {id: number}) => l.id === c.id);
  assert.equal(c.jaRuby, line.jaRuby, `cue ${c.id} differs from the script`);
  assert.equal(c.en, line.en, `cue ${c.id} English differs from the script`);
  assert.deepEqual(checkKanji(c.jaRuby, c.ja), [], `cue ${c.id} breaks the kanji policy`);
  assert(c.start >= 4 && c.start < c.speech && c.end <= STORY_END, `cue ${c.id} timing`);
  // hold rule from the shot plan: at least 3 s, speech end + 1.2 s, and 5 Japanese characters/s + 2.5 English words/s
  const hold = c.end - c.start, read = c.ja.replace(/[\s、。！？]/g, '').length / 5 + c.en.split(/\s+/).length / 2.5;
  assert(hold >= 3 && c.end >= speechEnd(c) + 1.2 && hold >= read, `cue ${c.id} held ${hold} s, needs ${Math.max(3, read).toFixed(1)} s`);
}
for (let i = 1; i < CUES.length; i++) assert(CUES[i].start >= CUES[i - 1].end, `captions ${CUES[i - 1].id} and ${CUES[i].id} overlap`);
// owner decision: foods keep their Japanese name in English (none in this episode, kept as a guard)
for (const c of CUES) assert(!/rice ball/i.test(c.en) && !c.keywords.some(k => /rice ball/i.test(k.en)), `cue ${c.id} says rice ball`);

const lines = CUES.map(c => ({id: c.id, speaker: c.speaker, ja: c.ja, en: c.en, start: c.speech, end: speechEnd(c), audio: '', mouth: []}));
const findings = auditCaptions(CUES, lines, STORY_END);
assert.deepEqual(findings.filter(f => f.severity === 'error'), [], JSON.stringify(findings));

// highlights on the spoken word, one object at a time
const targets = [...new Set(CUES.flatMap(c => c.keywords.map(k => k.target).filter(Boolean) as string[]))];
for (const c of CUES) for (const kw of c.keywords) if (kw.target) {
  const w = wordTime(c, kw);
  assert(w >= c.speech && w < speechEnd(c), `cue ${c.id} ${kw.ja} highlight outside speech`);
  let peak = 0;
  for (let d = 0; d <= 0.6; d += 0.05) peak = Math.max(peak, highlight(w + d, kw.target));
  assert(peak > 0.6, `cue ${c.id} ${kw.target} not highlighted`);
}
for (let t = 0; t < STORY_END; t += 0.1) assert(targets.filter(x => highlight(t, x) > 0.5).length <= 1, `two highlights at ${t.toFixed(1)}`);

// camera stays inside the drawn sets
for (let t = 0; t < STORY_END; t += 0.1) {
  const c = camera(t), hw = 960 / c.zoom, hh = 540 / c.zoom;
  const b = SCENE_BOUNDS;
  assert(c.x - hw >= b.x0 && c.x + hw <= b.x1 && c.y - hh >= b.top && c.y + hh <= b.bottom, `camera leaves the set at ${t.toFixed(1)}`);
}
// position cards pop up on the spoken word, about 3 s each, one at a time
{
  const cards = wordCards();
  for (const card of cards) {
    const c = CUES.find(c => c.start <= card.at && card.at < c.end)!;
    assert(c && card.at >= c.speech && card.at < speechEnd(c) && card.until - card.at <= 3.5, `position card ${card.ja}: on the word, about 3 s`);
  }
  for (let i = 1; i < cards.length; i++) assert(cards[i].at > cards[i - 1].until, 'position cards do not overlap');
}
for (const s of SFX) assert(s.at > 0 && s.at < STORY_END);
// the countdown: ten numbers on the clock's last ten seconds; midnight on いち; fireworks after it; Momo asleep, awake, asleep
const at = (id: number) => CUES.find(c => c.id === id)!;
{
  const ct = countTimes();
  assert(ct.length === 10 && ct.every((x, i) => i === 0 || x > ct[i - 1]), 'ten counted numbers in order');
  assert(ct[0] >= at(10).speech && MIDNIGHT >= ct[9] && MIDNIGHT <= speechEnd(at(10)) + 0.2, 'midnight falls at the end of いち');
  for (let i = 0; i < 10; i++) { const [, , sec] = clockAt(ct[i] + 0.05); assert(Math.abs((60 - sec) - (10 - i)) <= 1.5, `count ${10 - i} matches the clock (${sec} s)`); }
  const [hr, mn] = clockAt(at(3).speech); assert(hr === 11 && Math.floor(mn) === 59, 'もうすぐ じゅうにじ: the clock shows 11:59');
  const [h2, m2] = clockAt(at(11).speech); assert(h2 === 0 && m2 < 1, 'あけまして: past midnight');
  assert(BURSTS[0].at > MIDNIGHT && BURSTS[0].at < at(11).speech, 'first burst between いち and あけまして');
  assert(momo(at(8).speech).asleep && !momo(at(13).speech).asleep, 'Momo asleep on ねています, awake for the fireworks');
  assert(WAKE[0] > MIDNIGHT && WALK[0] >= at(15).start && WALK[1] <= at(16).speech, 'Momo walks over during line 15');
  assert(DOZE > at(16).end - 1 && momo(at(17).speech).asleep, 'Momo asleep again on また ねました');
}
for (let f = 0; f < STORY_END * FPS; f += 5) assert(!/NaN|Infinity|undefined/.test(frameSvg(f / FPS)), `frame ${f} invalid`);

// voiced timing, when the local audio exists (EP8_TIMING or public/audio/ep8/timing.json)
const tp = process.env.EP8_TIMING ?? new URL('../public/audio/ep8/timing.json', import.meta.url).pathname;
let voiced = 'planned timing only';
if (existsSync(tp)) {
  const voice = voiceFromTiming(JSON.parse(readFileSync(tp, 'utf8')))!;
  for (const c of CUES) {
    assert(Math.abs(voice[c.id].duration - PLANNED_SPEECH[c.id]) < 0.05, `cue ${c.id} audio length changed: replan the holds`);
    const next = CUES.find(n => n.id === c.id + 1);
    if (next) assert(speechEnd(c, voice) <= next.speech - 0.3, `cue ${c.id} runs into ${next.id}`);
    for (const kw of c.keywords) if (kw.target) { const w = wordTime(c, kw, voice); assert(w >= c.speech && w < speechEnd(c, voice)); }
  }
  for (let f = 0; f < STORY_END * FPS; f += 5) assert(!/NaN|Infinity|undefined/.test(frameSvg(f / FPS, voice)), `voiced frame ${f} invalid`);
  voiced = 'voiced timing checked';
}
// recap: words match the recap draft, all are target vocabulary, kanji policy, quiz answers among the choices
{
  const R = await import('../src/episode/recap8.ts');
  const rd = JSON.parse(readFileSync(new URL('../../episodes/008-new-year/recap.kana-draft.json', import.meta.url), 'utf8'));
  assert.deepEqual(R.WORDS.map(w => [w.id, w.jaRuby, w.en]), rd.lines.map((l: {id: number; jaRuby: string; en: string}) => [l.id, l.jaRuby, l.en]), 'recap words match recap.kana-draft.json');
  assert.deepEqual(R.WORDS.map(w => w.jaRuby), draft.targetVocabulary, 'recap words are the target vocabulary');
  for (const w of R.WORDS) { assert.deepEqual(checkKanji(w.jaRuby, w.ja), [], `recap word ${w.id}`); assert(!/rice ball/i.test(w.en)); assert(!/NaN|undefined/.test(R.illustrationSvg(w.illus, 300, 300))); }
  for (const q of R.QUIZ) assert(q.choices.includes(q.answer));
  for (const id of R.PHRASE_IDS) assert(CUES.some(c => c.id === id));
  assert(R.RECAP_LEN > 60 && R.RECAP_LEN < 100);
}
console.log(`episode 8 tests passed (${voiced}; ${findings.length} caption warnings)`);
