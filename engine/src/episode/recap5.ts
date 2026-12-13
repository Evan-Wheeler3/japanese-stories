// Episode 5 recap: same format as Episodes 1-4 (title, one card per target word with a repeat pause,
// three key phrases replayed from the story, a two-question quiz). Times are local to the recap (r = t - STORY_END).
import {g, h, label, toSvg, type SvgNode} from '../rig/svg.ts';
import {highlightFilter, outlined} from '../rig/props.ts';
import {drawHuman, solveReach, HUMAN_HEIGHT, type HumanOptions} from '../rig/body.ts';
import {drawThermometer, drawPenLight, drawMedicineBag, drawCake} from '../rig/clinic.ts';
import {POSES, type Voice} from '../sequence/catClue.ts';
import {spokenSeconds} from '../visemes.ts';

export type IllusName = 'okay' | 'head' | 'stomach' | 'hurts' | 'fever' | 'clinic' | 'mouth' | 'open' | 'throat' | 'tooMuch' | 'medicine' | 'takeCare';
export type RecapWord = {id: number; jaRuby: string; ja: string; en: string; illus: IllusName};
/** Must match episodes/005-doctor/recap.kana-draft.json (checked by tests). */
export const WORDS: RecapWord[] = [
  {id: 501, jaRuby: 'だいじょうぶ', ja: 'だいじょうぶ', en: 'okay, all right', illus: 'okay'},
  {id: 502, jaRuby: 'あたま', ja: 'あたま', en: 'head', illus: 'head'},
  {id: 503, jaRuby: 'おなか', ja: 'おなか', en: 'stomach', illus: 'stomach'},
  {id: 504, jaRuby: 'いたい', ja: 'いたい', en: 'hurts, painful', illus: 'hurts'},
  {id: 505, jaRuby: 'ねつ', ja: 'ねつ', en: 'fever', illus: 'fever'},
  {id: 506, jaRuby: 'びょういん', ja: 'びょういん', en: 'clinic, hospital', illus: 'clinic'},
  {id: 507, jaRuby: '{口|くち}', ja: '口', en: 'mouth', illus: 'mouth'},
  {id: 508, jaRuby: 'あけて ください', ja: 'あけて ください', en: 'please open', illus: 'open'},
  {id: 509, jaRuby: 'のど', ja: 'のど', en: 'throat', illus: 'throat'},
  {id: 510, jaRuby: 'たべすぎ', ja: 'たべすぎ', en: 'eating too much', illus: 'tooMuch'},
  {id: 511, jaRuby: 'くすり', ja: 'くすり', en: 'medicine', illus: 'medicine'},
  {id: 512, jaRuby: 'おだいじに', ja: 'おだいじに', en: 'take care (get well)', illus: 'takeCare'},
];
export const RECAP_TITLE = {ja: 'ふくしゅう', en: 'Review'};
/** The three sentence patterns: 〜が いたいです。 / どこが いたいですか？ / 〜を あけて ください。 */
export const PHRASE_IDS = [2, 6, 8];
export const QUIZ = [
  {prompt: 'Where does it hurt?', illus: 'head' as IllusName, choices: [503, 502], answer: 502},
  {prompt: "What's this?", illus: 'medicine' as IllusName, choices: [505, 511], answer: 511},
];
export const TITLE_LEN = 2.5, CARD_LEN = 4.0, PHRASE_LEN = 7.5, QUIZ_LEN = 5.5, TAIL = 1.0;
export const CARDS_AT = TITLE_LEN;
export const PHRASES_AT = CARDS_AT + WORDS.length * CARD_LEN;
export const QUIZ_AT = PHRASES_AT + PHRASE_IDS.length * PHRASE_LEN;
export const RECAP_LEN = QUIZ_AT + QUIZ.length * QUIZ_LEN + TAIL;
export const WORD_VOICE_AT = 0.45, PHRASE_VOICE_AT = 0.6, QUIZ_THINK = 3.0;

export type RecapState =
  | {kind: 'title'; local: number}
  | {kind: 'card'; local: number; word: RecapWord; index: number}
  | {kind: 'phrase'; local: number; id: number; index: number; slotStart: number}
  | {kind: 'quiz'; local: number; q: typeof QUIZ[number]; index: number}
  | {kind: 'end'; local: number};
export function recapState(r: number): RecapState {
  if (r < CARDS_AT) return {kind: 'title', local: r};
  if (r < PHRASES_AT) { const i = Math.floor((r - CARDS_AT) / CARD_LEN); return {kind: 'card', local: r - CARDS_AT - i * CARD_LEN, word: WORDS[i], index: i}; }
  if (r < QUIZ_AT) { const i = Math.floor((r - PHRASES_AT) / PHRASE_LEN); return {kind: 'phrase', local: r - PHRASES_AT - i * PHRASE_LEN, id: PHRASE_IDS[i], index: i, slotStart: PHRASES_AT + i * PHRASE_LEN}; }
  const qEnd = QUIZ_AT + QUIZ.length * QUIZ_LEN;
  if (r < qEnd) { const i = Math.floor((r - QUIZ_AT) / QUIZ_LEN); return {kind: 'quiz', local: r - QUIZ_AT - i * QUIZ_LEN, q: QUIZ[i], index: i}; }
  return {kind: 'end', local: r - qEnd};
}
const reading = (jaRuby: string) => jaRuby.replace(/\{([^{}|]+)\|([^{}|]+)\}/g, '$2');
export const wordSeconds = (id: number, voice?: Voice) => voice?.[id]?.duration ?? spokenSeconds(reading(WORDS.find(w => w.id === id)!.jaRuby));
export function recapSpeech(storyDur: (id: number) => number, voice?: Voice): [number, number][] {
  const out: [number, number][] = [];
  WORDS.forEach((w, i) => { const s = CARDS_AT + i * CARD_LEN + WORD_VOICE_AT; out.push([s, s + wordSeconds(w.id, voice)]); });
  PHRASE_IDS.forEach((id, i) => { const s = PHRASES_AT + i * PHRASE_LEN + PHRASE_VOICE_AT; out.push([s, s + storyDur(id)]); });
  QUIZ.forEach((q, i) => { const s = QUIZ_AT + i * QUIZ_LEN + QUIZ_THINK + 0.1; out.push([s, s + wordSeconds(q.answer, voice)]); });
  return out;
}

// ---------- illustrations ----------
const floor = (x0: number, x1: number, y = 0) => h('ellipse', {cx: (x0 + x1) / 2, cy: y + 10, rx: (x1 - x0) / 2, ry: 14, fill: 'rgba(90,60,40,0.12)'});
const shown = (n: SvgNode) => g(outlined([n], 1));
const at = (x: number, y: number, n: SvgNode[], s = 1) => g(n, {transform: `translate(${x} ${y})${s !== 1 ? ` scale(${s})` : ''}`});
const mark = (text: string, x: number, y: number, size: number, fill: string) => label(text, {x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 900, 'font-family': 'sans-serif', fill});
const person = (w: number) => [-w / 2, -HUMAN_HEIGHT - 50, w, HUMAN_HEIGHT + 80] as [number, number, number, number];
/** The head and shoulders only (for the mouth and throat cards). */
const face: [number, number, number, number] = [-190, -560, 380, 330];
/** Haru (front-ish) with his near hand on a point of his own body. */
function haruTouching(target: [number, number], o: HumanOptions = {}): SvgNode {
  const base: HumanOptions = {turn: 20, expr: 'worried', ...o};
  const left = {...solveReach('haru', 'left', base, target), hand: 'open' as const};
  return drawHuman('haru', {...base, pose: {left, right: POSES.rest}});
}
/** A red "ouch" burst. */
const ouch = (x: number, y: number, s = 1) => at(x, y, [h('path', {d: 'M0,-40 L10,-12 L38,-16 L16,4 L30,30 L2,16 L-20,36 L-14,8 L-40,-4 L-12,-12 Z', fill: '#FF5A4E'})], s);
const ILLUSTRATION: Record<IllusName, {box: [number, number, number, number]; nodes: () => SvgNode[]}> = {
  // だいじょうぶ: Haru, happy, peace sign, ○
  okay: {box: person(560), nodes: () => [floor(-120, 120), drawHuman('haru', {turn: 20, expr: 'happy', pose: {left: POSES.rest, right: {upper: 40, fore: 150, swing: 15, foreSwing: 15, hand: 'peace'}}}),
    mark('○', 190, -HUMAN_HEIGHT + 80, 150, '#2EB5A5')]},
  head: {box: person(560), nodes: () => [floor(-120, 120), haruTouching([45, -515]), ouch(150, -HUMAN_HEIGHT + 60)]},
  stomach: {box: person(560), nodes: () => [floor(-120, 120), haruTouching([40, -210]), ouch(150, -240, 0.9)]},
  // いたい: both hands on his head, eyes shut, two bursts
  hurts: {box: person(600), nodes: () => [floor(-120, 120), drawHuman('haru', {turn: 0, expr: 'worried', blink: 1,
    pose: {left: {...solveReach('haru', 'left', {turn: 0}, [-70, -500]), hand: 'open'}, right: {...solveReach('haru', 'right', {turn: 0}, [70, -500]), hand: 'open'}}}),
    ouch(-180, -HUMAN_HEIGHT + 40), ouch(180, -HUMAN_HEIGHT + 90, 0.8)]},
  // ねつ: a big thermometer and heat lines
  fever: {box: [-230, -290, 460, 400], nodes: () => [at(-50, -10, [shown(drawThermometer(1))], 1.9),
    ...[0, 1, 2].map(i => h('path', {d: `M${90 + i * 40},40 q-16,-30 0,-60 q16,-30 0,-60`, stroke: '#FF5A4E', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round'}))]},
  // びょういん: the doctor under the clinic sign (no cross)
  clinic: {box: [-300, -HUMAN_HEIGHT - 260, 600, HUMAN_HEIGHT + 290], nodes: () => [floor(-120, 120),
    at(150, -HUMAN_HEIGHT - 130, [h('circle', {r: 70, fill: '#2BA59A'}), h('path', {d: 'M-26,-34 L-26,0 Q-26,30 0,30 Q26,30 26,0 L26,-34 M0,30 L0,44 Q0,58 18,58 L30,58', stroke: '#FFFFFF', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round'}), h('circle', {cx: 36, cy: 58, r: 11, fill: '#FFFFFF'})]),
    drawHuman('doctor', {turn: -20, expr: 'happy', pose: {left: POSES.rest, right: POSES.ask}})]},
  mouth: {box: face, nodes: () => [drawHuman('haru', {turn: 0, expr: 'neutral', mouth: 'a'})]},
  // あけて ください: the doctor asks, holding her light
  open: {box: person(560), nodes: () => [floor(-120, 120), drawHuman('doctor', {turn: -30, expr: 'happy', mouth: 'a', pose: {left: POSES.rest, right: POSES.ask}, held: {right: [drawPenLight(0)]}})]},
  // のど: the light shines into Haru's open mouth
  throat: {box: face, nodes: () => [drawHuman('haru', {turn: 0, expr: 'neutral', mouth: 'a'}), g([at(0, 0, [drawPenLight(1)], 1.1)], {transform: 'translate(175 -300) rotate(-78)'})]},
  // たべすぎ: three empty cake plates and Haru holding his tummy
  tooMuch: {box: [-420, -HUMAN_HEIGHT - 60, 760, HUMAN_HEIGHT + 90], nodes: () => [floor(-120, 200), at(100, 0, [haruTouching([40, -210])]),
    ...[0, 1, 2].map(i => at(-330 + i * 115, -6, [drawCake(0.8)]))]},
  medicine: {box: [-160, -180, 320, 300], nodes: () => [at(0, 0, [shown(drawMedicineBag())], 2)]},
  // おだいじに: the doctor waves goodbye
  takeCare: {box: person(560), nodes: () => [floor(-120, 120), drawHuman('doctor', {turn: -20, expr: 'happy', pose: {left: POSES.rest, right: {upper: 60, fore: 160, swing: 10, foreSwing: 10, hand: 'open'}}})]},
};
export function illustrationSvg(name: IllusName, width: number, height: number): string {
  const {box, nodes} = ILLUSTRATION[name];
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: box.join(' '), preserveAspectRatio: 'xMidYMid meet'}, [h('defs', {}, [highlightFilter()]), ...nodes()]));
}
