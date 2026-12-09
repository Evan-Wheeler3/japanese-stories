// Episode 2 recap: same format as Episode 1's (recap.ts): title, one card per target word with a repeat pause,
// three key phrases replayed from the story, a two-question quiz. Times are local to the recap (r = t - STORY_END).
import {g, h, label, toSvg, type SvgNode} from '../rig/svg.ts';
import {highlightFilter, outlined} from '../rig/props.ts';
import {drawHuman, HUMAN_HEIGHT} from '../rig/body.ts';
import {drawCoin, drawOnigiri, drawPriceTag, drawShelf, drawShopBag, drawTea, TUNA} from '../rig/store.ts';
import {onigiriIcon} from '../fx/manga.ts';
import {POSES, arm, type Voice} from '../sequence/catClue.ts';
import {spokenSeconds} from '../visemes.ts';
import {APRON} from './ep2.ts';

export type IllusName = 'onigiri' | 'tea' | 'this' | 'that' | 'overThere' | 'what' | 'howMuch' | 'hundred' | 'yen' | 'please' | 'shopBag' | 'oneMore';
export type RecapWord = {id: number; jaRuby: string; ja: string; en: string; illus: IllusName};
/** Must match episodes/002-convenience-store/recap.kana-draft.json (checked by tests). */
export const WORDS: RecapWord[] = [
  {id: 201, jaRuby: 'おにぎり', ja: 'おにぎり', en: 'onigiri', illus: 'onigiri'},
  {id: 202, jaRuby: 'おちゃ', ja: 'おちゃ', en: 'tea', illus: 'tea'},
  {id: 203, jaRuby: 'これ', ja: 'これ', en: 'this (near me)', illus: 'this'},
  {id: 204, jaRuby: 'それ', ja: 'それ', en: 'that (near you)', illus: 'that'},
  {id: 205, jaRuby: 'あそこ', ja: 'あそこ', en: 'over there', illus: 'overThere'},
  {id: 206, jaRuby: 'なん', ja: 'なん', en: 'what', illus: 'what'},
  {id: 207, jaRuby: 'いくら', ja: 'いくら', en: 'how much', illus: 'howMuch'},
  {id: 208, jaRuby: '{百|ひゃく}', ja: '百', en: 'hundred', illus: 'hundred'},
  {id: 209, jaRuby: '{円|えん}', ja: '円', en: 'yen', illus: 'yen'},
  {id: 210, jaRuby: 'ください', ja: 'ください', en: 'please (give me)', illus: 'please'},
  {id: 211, jaRuby: 'ふくろ', ja: 'ふくろ', en: 'shop bag', illus: 'shopBag'},
  {id: 212, jaRuby: 'もう{一|ひと}つ', ja: 'もう一つ', en: 'one more', illus: 'oneMore'},
];
export const RECAP_TITLE = {ja: 'ふくしゅう', en: 'Review'};
/** The three sentence patterns: これは なんですか？ / 〜は いくらですか？ / 〜を ください。 */
export const PHRASE_IDS = [8, 12, 23];
export const QUIZ = [
  {prompt: 'What is this?', illus: 'tea' as IllusName, choices: [201, 202], answer: 202},
  {prompt: 'Which is "over there"?', illus: 'overThere' as IllusName, choices: [203, 205], answer: 205},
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
const yuiClerk = (o: Parameters<typeof drawHuman>[1]) => drawHuman('yui', {apron: APRON, expr: 'happy', ...o});
const ILLUSTRATION: Record<IllusName, {box: [number, number, number, number]; nodes: () => SvgNode[]}> = {
  onigiri: {box: [-150, -140, 300, 260], nodes: () => [onigiriIcon()]},
  tea: {box: [-120, -170, 240, 340], nodes: () => [shown(at(0, 0, [drawTea()], 2.6))]},
  // これ: the speaker holds it close
  this: {box: [-260, -HUMAN_HEIGHT - 50, 520, HUMAN_HEIGHT + 80], nodes: () => [floor(-90, 90),
    drawHuman('haru', {turn: 15, expr: 'happy', pose: {left: POSES.rest, right: arm(25, 115, 70, 95, 'grip')}, held: {right: [shown(drawOnigiri(TUNA))]}})]},
  // それ: Yui points at the one in Haru's hand
  that: {box: [-330, -HUMAN_HEIGHT - 50, 760, HUMAN_HEIGHT + 80], nodes: () => [floor(-200, 330),
    at(-150, 0, [drawHuman('haru', {turn: 40, expr: 'neutral', pose: {left: arm(40, 120, 60, 80, 'grip'), right: POSES.rest}, held: {left: [shown(drawOnigiri(TUNA))]}})]),
    at(260, 0, [yuiClerk({turn: -40, pose: {left: arm(80, 90, 20, 20, 'point'), right: POSES.rest}})])]},
  // あそこ: Yui points across the shop at the far chiller
  overThere: {box: [-560, -HUMAN_HEIGHT - 50, 1020, HUMAN_HEIGHT + 80], nodes: () => [shown(at(-80, -40, [drawShelf()], 0.55)), floor(260, 440),
    at(350, 0, [yuiClerk({turn: 15, headTurn: -45, pose: {left: arm(125, 135, 10, 10, 'point'), right: POSES.rest}})])]},
  what: {box: [-170, -190, 340, 330], nodes: () => [at(0, 20, [drawOnigiri('#B48EDB')], 2.4), mark('?', 110, -60, 150, '#5B8DEF'), mark('?', -120, -20, 100, '#8ED8FF')]},
  howMuch: {box: [-160, -170, 320, 300], nodes: () => [shown(at(0, 0, [h('rect', {x: -40, y: -16, width: 80, height: 32, rx: 6, fill: '#FFD23F'}),
    label('¥ ?', {x: 0, y: 9, 'text-anchor': 'middle', 'font-family': 'sans-serif', 'font-weight': 800, 'font-size': 22, fill: '#2B2440'})], 3)), mark('?', 110, -80, 110, '#5B8DEF')]},
  hundred: {box: [-150, -110, 300, 220], nodes: () => [shown(at(0, 0, [drawPriceTag(100)], 3.2))]},
  yen: {box: [-170, -130, 340, 260], nodes: () => [shown(g([at(-60, 20, [drawCoin()], 4), at(50, -10, [drawCoin()], 4), at(10, 60, [drawCoin()], 4)])), mark('¥', 115, -50, 120, '#2B2440')]},
  please: {box: [-300, -HUMAN_HEIGHT - 50, 640, HUMAN_HEIGHT + 80], nodes: () => [floor(-180, 60),
    at(-60, 0, [drawHuman('haru', {turn: 40, expr: 'happy', pose: {left: POSES.rest, right: arm(20, 40, 55, 95, 'open')}})]),
    at(220, -260, [h('rect', {x: -110, y: 0, width: 220, height: 260, rx: 10, fill: '#F7F9FA'}), shown(at(-45, -34, [drawOnigiri(TUNA)])), shown(at(45, -56, [drawTea()]))])]},
  shopBag: {box: [-150, -200, 300, 230], nodes: () => [floor(-80, 80), shown(at(0, 0, [drawShopBag()], 1.3))]},
  oneMore: {box: [-280, -HUMAN_HEIGHT - 50, 600, HUMAN_HEIGHT + 80], nodes: () => [floor(-180, 60),
    at(-60, 0, [drawHuman('haru', {turn: 30, expr: 'happy', pose: {left: POSES.rest, right: arm(30, 170, 20, 20, 'point')}})]),
    shown(at(170, -420, [drawOnigiri(TUNA)], 1.6)), mark('+1', 250, -480, 90, '#FF8C32')]},
};
export function illustrationSvg(name: IllusName, width: number, height: number): string {
  const {box, nodes} = ILLUSTRATION[name];
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: box.join(' '), preserveAspectRatio: 'xMidYMid meet'}, [h('defs', {}, [highlightFilter()]), ...nodes()]));
}
