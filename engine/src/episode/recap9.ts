// Episode 9 recap: same format as Episodes 1-8 (title, one card per target word with a repeat pause,
// three key phrases replayed from the story, a two-question quiz). Times are local to the recap (r = t - STORY_END).
import {g, h, label, toSvg, type SvgNode} from '../rig/svg.ts';
import {highlightFilter, outlined} from '../rig/props.ts';
import {drawHuman, solveReach, HUMAN_HEIGHT, type HumanOptions} from '../rig/body.ts';
import {drawCat} from '../rig/cat.ts';
import {drawCocoa, drawCatScarf, drawSnowCap} from '../rig/winter.ts';
import {drawStoreExterior} from '../rig/store.ts';
import {SCARF} from '../rig/gifts.ts';
import {POSES, type Voice} from '../sequence/catClue.ts';
import {spokenSeconds} from '../visemes.ts';

export type IllusName = 'cold' | 'very' | 'snow' | 'but' | 'warm' | 'drink' | 'buy' | 'cocoa' | 'behind' | 'me' | 'home' | 'goBack';
export type RecapWord = {id: number; jaRuby: string; ja: string; en: string; illus: IllusName};
/** Must match episodes/009-cold/recap.kana-draft.json (checked by tests). */
export const WORDS: RecapWord[] = [
  {id: 901, jaRuby: 'さむい', ja: 'さむい', en: 'cold', illus: 'cold'},
  {id: 902, jaRuby: 'とても', ja: 'とても', en: 'very', illus: 'very'},
  {id: 903, jaRuby: 'ゆき', ja: 'ゆき', en: 'snow', illus: 'snow'},
  {id: 904, jaRuby: 'でも', ja: 'でも', en: 'but', illus: 'but'},
  {id: 905, jaRuby: 'あたたかい', ja: 'あたたかい', en: 'warm', illus: 'warm'},
  {id: 906, jaRuby: 'のみもの', ja: 'のみもの', en: 'drink', illus: 'drink'},
  {id: 907, jaRuby: 'かいましょう', ja: 'かいましょう', en: "let's buy", illus: 'buy'},
  {id: 908, jaRuby: 'ココア', ja: 'ココア', en: 'cocoa', illus: 'cocoa'},
  {id: 909, jaRuby: 'うしろ', ja: 'うしろ', en: 'behind', illus: 'behind'},
  {id: 910, jaRuby: 'わたし', ja: 'わたし', en: 'I, me', illus: 'me'},
  {id: 911, jaRuby: 'いえ', ja: 'いえ', en: 'home', illus: 'home'},
  {id: 912, jaRuby: 'かえりましょう', ja: 'かえりましょう', en: "let's go back", illus: 'goBack'},
];
export const RECAP_TITLE = {ja: 'ふくしゅう', en: 'Review'};
/** The three patterns: さむいですね。 / あたたかい 〜 / 〜を かいましょう。 */
export const PHRASE_IDS = [2, 8, 6];
export const QUIZ = [
  {prompt: "What's this?", illus: 'snow' as IllusName, choices: [908, 903], answer: 903},
  {prompt: 'How is the cocoa?', illus: 'cocoa' as IllusName, choices: [905, 901], answer: 905},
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
const at = (x: number, y: number, n: SvgNode[], s = 1) => g(n, {transform: `translate(${x} ${y})${s !== 1 ? ` scale(${s})` : ''}`});
const mark = (text: string, x: number, y: number, size: number, fill: string) => label(text, {x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 900, 'font-family': 'sans-serif', fill});
const person = (w: number) => [-w / 2, -HUMAN_HEIGHT - 50, w, HUMAN_HEIGHT + 80] as [number, number, number, number];
const flakes = (x0: number, y0: number, w: number, hh: number, n = 14) => Array.from({length: n}, (_, i) => h('circle', {cx: x0 + ((i * 97) % w), cy: y0 + ((i * 53) % hh), r: 7 + (i % 3) * 3, fill: '#FFFFFF', stroke: '#C9D3DE', 'stroke-width': 2}));
const sky = (x: number, y: number, w: number, hh: number) => h('rect', {x, y, width: w, height: hh, rx: 24, fill: '#C9D3DE'});
const hug = (key: 'haru' | 'yui', o: HumanOptions = {}) => drawHuman(key, {turn: 0, expr: 'worried', ...o,
  pose: {left: {...solveReach(key, 'left', {turn: 0}, [30, -300]), hand: 'fist'}, right: {...solveReach(key, 'right', {turn: 0}, [-30, -300]), hand: 'fist'}}});
const shiverLines = (x: number) => [-1, 1].map(s => h('path', {d: `M${x * s},-420 l${12 * s},20 l${-12 * s},20 l${12 * s},20`, stroke: '#5B8DEF', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round'}));
const arrow = (x0: number, x1: number, y: number) => [h('path', {d: `M${x0},${y} L${x1},${y}`, stroke: '#5B8DEF', 'stroke-width': 14, 'stroke-linecap': 'round'}),
  h('path', {d: `M${x1 + Math.sign(x0 - x1) * -0},${y} m${Math.sign(x1 - x0) * -30},-26 l${Math.sign(x1 - x0) * 30},26 l${Math.sign(x1 - x0) * -30},26`, stroke: '#5B8DEF', 'stroke-width': 14, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'})];
const house = () => [h('path', {d: 'M-150,-200 L0,-330 L150,-200 Z', fill: '#E26D5C'}), h('rect', {x: -120, y: -200, width: 240, height: 200, fill: '#FCEBD2'}),
  h('rect', {x: -40, y: -120, width: 80, height: 120, rx: 6, fill: '#B07A4F'}), h('rect', {x: 60, y: -170, width: 46, height: 46, rx: 4, fill: '#FFD98A'}), h('rect', {x: -106, y: -170, width: 46, height: 46, rx: 4, fill: '#FFD98A'})];
const ILLUSTRATION: Record<IllusName, {box: [number, number, number, number]; nodes: () => SvgNode[]}> = {
  // さむい: Haru hugging himself, shivering, snow
  cold: {box: [-320, -HUMAN_HEIGHT - 60, 640, HUMAN_HEIGHT + 90], nodes: () => [sky(-320, -HUMAN_HEIGHT - 60, 640, HUMAN_HEIGHT + 60), ...flakes(-300, -HUMAN_HEIGHT - 40, 600, 500), floor(-120, 120), hug('haru'), ...shiverLines(170)]},
  // とても: a very big shiver (the same, with a big snow pile)
  very: {box: [-320, -HUMAN_HEIGHT - 60, 640, HUMAN_HEIGHT + 90], nodes: () => [sky(-320, -HUMAN_HEIGHT - 60, 640, HUMAN_HEIGHT + 60), ...flakes(-300, -HUMAN_HEIGHT - 40, 600, 520, 28),
    h('ellipse', {cx: 0, cy: 10, rx: 300, ry: 60, fill: '#FFFFFF'}), hug('haru', {expr: 'surprised', mouth: 'o'}), ...shiverLines(150), ...shiverLines(220)]},
  snow: {box: [-300, -220, 600, 420], nodes: () => [sky(-300, -220, 600, 420), ...flakes(-280, -200, 560, 380, 30), h('ellipse', {cx: 0, cy: 200, rx: 320, ry: 60, fill: '#FFFFFF'})]},
  // でも: Yui happy with the snow, Haru cold
  but: {box: [-520, -HUMAN_HEIGHT - 50, 1040, HUMAN_HEIGHT + 80], nodes: () => [floor(-380, -140), floor(140, 380),
    at(-260, 0, [drawHuman('yui', {turn: 20, expr: 'happy', scarf: SCARF.color, pose: {left: POSES.rest, right: POSES.ask}})]), at(260, 0, [hug('haru'), ...shiverLines(150)])]},
  warm: {box: [-150, -220, 300, 280], nodes: () => [at(0, 0, [drawCocoa(0.4)], 2.2)]},
  drink: {box: [-200, -200, 400, 260], nodes: () => [at(-90, 0, [drawCocoa(0.2)], 1.8), at(90, 0, [h('rect', {x: -22, y: -40, width: 44, height: 80, rx: 8, fill: '#5B8DEF'}), h('rect', {x: -22, y: -12, width: 44, height: 30, fill: '#DDF1FB'})], 1.8)]},
  // かいましょう: the konbini front, Yui pointing at it
  buy: {box: [-1200, -1000, 2000, 1100], nodes: () => [drawStoreExterior(0.6)]},
  cocoa: {box: [-110, -200, 220, 260], nodes: () => [at(0, 0, [drawCocoa(0.6)], 2.0)]},
  // うしろ: Haru, and Momo behind him, an arrow
  behind: {box: [-520, -HUMAN_HEIGHT - 50, 900, HUMAN_HEIGHT + 80], nodes: () => [floor(-100, 140), drawHuman('haru', {turn: 60, expr: 'neutral', pose: {left: POSES.rest, right: POSES.rest}}),
    at(-360, 0, [drawCat({pose: 'sit', turn: 30, expr: 'happy'}), drawSnowCap()]), ...arrow(-120, -260, -420)]},
  // わたし: Yui pointing at herself
  me: {box: person(560), nodes: () => [floor(-120, 120), drawHuman('yui', {turn: 0, expr: 'happy', pose: {left: POSES.rest, right: {...solveReach('yui', 'right', {turn: 0}, [10, -330]), hand: 'point'}}})]},
  home: {box: [-200, -360, 400, 400], nodes: () => [floor(-160, 160), ...house()]},
  // かえりましょう: Haru, Yui and Momo (in her scarf) walking toward a house
  goBack: {box: [-700, -HUMAN_HEIGHT - 50, 1400, HUMAN_HEIGHT + 80], nodes: () => [at(-500, 0, [...house()], 1.4), floor(-200, 500),
    at(80, 0, [drawHuman('yui', {turn: -60, expr: 'happy', walk: 1, walkPhase: 1})]), at(380, 0, [drawHuman('haru', {turn: -60, expr: 'happy', walk: 1, walkPhase: 2.5})]),
    at(-150, 0, [drawCat({pose: 'stand', turn: -80, walk: 1, walkPhase: 1, expr: 'happy'})])]},
};
export function illustrationSvg(name: IllusName, width: number, height: number): string {
  const {box, nodes} = ILLUSTRATION[name];
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: box.join(' '), preserveAspectRatio: 'xMidYMid meet'}, [h('defs', {}, [highlightFilter()]), ...nodes()]));
}
