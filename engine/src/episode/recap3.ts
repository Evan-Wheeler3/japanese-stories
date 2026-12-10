// Episode 3 recap: same format as Episodes 1-2 (title, one card per target word with a repeat pause,
// three key phrases replayed from the story, a two-question quiz). Times are local to the recap (r = t - STORY_END).
import {g, h, label, toSvg, type SvgNode} from '../rig/svg.ts';
import {drawClock, drawTickets, drawPhone, highlightFilter, outlined} from '../rig/props.ts';
import {drawHuman, HUMAN_HEIGHT} from '../rig/body.ts';
import {drawCat} from '../rig/cat.ts';
import {drawDoor, DOOR} from '../rig/set.ts';
import {POSES, arm, type Voice} from '../sequence/catClue.ts';
import {spokenSeconds} from '../visemes.ts';

export type IllusName = 'now' | 'whatTime' | 'one' | 'three' | 'four' | 'half' | 'clock' | 'movie' | 'hurry' | 'wait' | 'letsGo' | 'imOff';
export type RecapWord = {id: number; jaRuby: string; ja: string; en: string; illus: IllusName};
/** Must match episodes/003-what-time/recap.kana-draft.json (checked by tests). */
export const WORDS: RecapWord[] = [
  {id: 301, jaRuby: 'いま', ja: 'いま', en: 'now', illus: 'now'},
  {id: 302, jaRuby: 'なんじ', ja: 'なんじ', en: 'what time', illus: 'whatTime'},
  {id: 303, jaRuby: '{一時|いちじ}', ja: '一時', en: "one o'clock", illus: 'one'},
  {id: 304, jaRuby: '{三時|さんじ}', ja: '三時', en: "three o'clock", illus: 'three'},
  {id: 305, jaRuby: '{四時|よじ}', ja: '四時', en: "four o'clock", illus: 'four'},
  {id: 306, jaRuby: 'はん', ja: 'はん', en: 'half past', illus: 'half'},
  {id: 307, jaRuby: 'とけい', ja: 'とけい', en: 'clock', illus: 'clock'},
  {id: 308, jaRuby: 'えいが', ja: 'えいが', en: 'movie', illus: 'movie'},
  {id: 309, jaRuby: 'はやく', ja: 'はやく', en: 'hurry', illus: 'hurry'},
  {id: 310, jaRuby: 'ちょっと まって', ja: 'ちょっと まって', en: 'just a moment', illus: 'wait'},
  {id: 311, jaRuby: 'いきましょう', ja: 'いきましょう', en: "let's go", illus: 'letsGo'},
  {id: 312, jaRuby: 'いってきます', ja: 'いってきます', en: "I'm off", illus: 'imOff'},
];
export const RECAP_TITLE = {ja: 'ふくしゅう', en: 'Review'};
/** The three sentence patterns: 〜は 〜時からです / いま なんじですか？ / ちょっと まって ください. */
export const PHRASE_IDS = [3, 4, 11];
export const QUIZ = [
  {prompt: 'What time is it?', illus: 'four' as IllusName, choices: [304, 305], answer: 305},
  {prompt: 'Which means "Let\'s go!"?', illus: 'letsGo' as IllusName, choices: [312, 311], answer: 311},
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
const clockBox: [number, number, number, number] = [-150, -150, 300, 300];
const clock = (hh: number, mm: number) => [shown(drawClock(hh, mm, 120))];
const person = (w: number) => [-w / 2, -HUMAN_HEIGHT - 50, w, HUMAN_HEIGHT + 80] as [number, number, number, number];
const ILLUSTRATION: Record<IllusName, {box: [number, number, number, number]; nodes: () => SvgNode[]}> = {
  // いま: the clock right now, with a "now" pointer
  now: {box: [-170, -190, 340, 340], nodes: () => [...clock(3, 40), mark('▼', 0, -140, 60, '#FF8C32')]},
  whatTime: {box: [-170, -170, 340, 320], nodes: () => [at(-20, 0, clock(3, 0)), mark('?', 125, -60, 130, '#5B8DEF')]},
  one: {box: clockBox, nodes: () => clock(1, 0)},
  three: {box: clockBox, nodes: () => clock(3, 0)},
  four: {box: clockBox, nodes: () => clock(4, 0)},
  half: {box: clockBox, nodes: () => [...clock(3, 30), h('path', {d: 'M0,0 L0,-118 A118,118 0 0 1 0,118 Z', fill: '#8ED8FF', opacity: 0.35})]},
  clock: {box: clockBox, nodes: () => clock(10, 10)},
  movie: {box: [-170, -120, 340, 240], nodes: () => [shown(at(0, 0, [drawTickets()], 2.6))]},
  // はやく: Yui taps her phone, Haru runs
  hurry: {box: person(760), nodes: () => [floor(-300, 300),
    at(-140, 0, [drawHuman('haru', {turn: 90, walk: 1, walkPhase: 1.2, expr: 'worried', lean: 10, pose: {left: arm(30, 60, -40, -60, 'fist'), right: arm(30, 60, 40, 60, 'fist')}})]),
    at(200, 0, [drawHuman('yui', {turn: -40, expr: 'worried', pose: {left: POSES.rest, right: arm(40, 120, 60, 90, 'grip')}, held: {right: [drawPhone()]}})])]},
  // ちょっと まって: palm out
  wait: {box: person(520), nodes: () => [floor(-90, 90), drawHuman('haru', {turn: 30, expr: 'worried', pose: {left: POSES.rest, right: arm(70, 40, 50, 80, 'open')}})]},
  letsGo: {box: person(700), nodes: () => [floor(-260, 260),
    at(-120, 0, [drawHuman('haru', {turn: 60, expr: 'happy', pose: {left: POSES.rest, right: POSES.cheer}})]),
    at(140, 0, [drawHuman('yui', {turn: 60, expr: 'happy', pose: {left: POSES.rest, right: POSES.cheer}})])]},
  // いってきます: waving goodbye from the door to Momo
  imOff: {box: [-420, -HUMAN_HEIGHT - 120, 820, HUMAN_HEIGHT + 150], nodes: () => [at(-DOOR.x + 160, 0, [drawDoor(1)]), floor(60, 280),
    at(170, 0, [drawHuman('haru', {turn: -60, expr: 'happy', pose: {left: POSES.rest, right: arm(60, 160, 10, 10, 'open')}})]),
    at(-260, 0, [drawCat({pose: 'sit', turn: 30, expr: 'happy'})])]},
};
export function illustrationSvg(name: IllusName, width: number, height: number): string {
  const {box, nodes} = ILLUSTRATION[name];
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: box.join(' '), preserveAspectRatio: 'xMidYMid meet'}, [h('defs', {}, [highlightFilter()]), ...nodes()]));
}
