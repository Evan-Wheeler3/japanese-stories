// Episode 8 recap: same format as Episodes 1-7 (title, one card per target word with a repeat pause,
// three key phrases replayed from the story, a two-question quiz). Times are local to the recap (r = t - STORY_END).
import {g, h, label, toSvg, type SvgNode} from '../rig/svg.ts';
import {highlightFilter, outlined} from '../rig/props.ts';
import {drawHuman, solveReach, HUMAN_HEIGHT, type HumanOptions} from '../rig/body.ts';
import {drawClock} from '../rig/props.ts';
import {drawCat} from '../rig/cat.ts';
import {drawFirework, FIREWORK_COLORS} from '../rig/newyear.ts';
import {SCARF} from '../rig/gifts.ts';
import {POSES, type Voice} from '../sequence/catClue.ts';
import {spokenSeconds} from '../visemes.ts';

export type IllusName = 'evening' | 'almost' | 'twelve' | 'thisYear' | 'end' | 'goodYear' | 'sleeping' | 'happyNewYear' | 'fireworks' | 'pretty' | 'yoroshiku' | 'kochirakoso';
export type RecapWord = {id: number; jaRuby: string; ja: string; en: string; illus: IllusName};
/** Must match episodes/008-new-year/recap.kana-draft.json (checked by tests). */
export const WORDS: RecapWord[] = [
  {id: 801, jaRuby: 'こんばんは', ja: 'こんばんは', en: 'good evening', illus: 'evening'},
  {id: 802, jaRuby: 'もうすぐ', ja: 'もうすぐ', en: 'soon, almost', illus: 'almost'},
  {id: 803, jaRuby: 'じゅうにじ', ja: 'じゅうにじ', en: "twelve o'clock", illus: 'twelve'},
  {id: 804, jaRuby: 'ことし', ja: 'ことし', en: 'this year', illus: 'thisYear'},
  {id: 805, jaRuby: 'おわり', ja: 'おわり', en: 'the end', illus: 'end'},
  {id: 806, jaRuby: 'よいおとしを', ja: 'よいおとしを', en: 'have a good New Year!', illus: 'goodYear'},
  {id: 807, jaRuby: 'ねています', ja: 'ねています', en: 'is sleeping', illus: 'sleeping'},
  {id: 808, jaRuby: 'あけまして おめでとう', ja: 'あけまして おめでとう', en: 'Happy New Year!', illus: 'happyNewYear'},
  {id: 809, jaRuby: 'はなび', ja: 'はなび', en: 'fireworks', illus: 'fireworks'},
  {id: 810, jaRuby: 'きれい', ja: 'きれい', en: 'pretty', illus: 'pretty'},
  {id: 811, jaRuby: 'よろしく おねがいします', ja: 'よろしく おねがいします', en: "let's have a good year", illus: 'yoroshiku'},
  {id: 812, jaRuby: 'こちらこそ', ja: 'こちらこそ', en: 'same here', illus: 'kochirakoso'},
];
export const RECAP_TITLE = {ja: 'ふくしゅう', en: 'Review'};
/** The three patterns: よいおとしを！ / あけまして おめでとう！ / ことしも よろしく おねがいします。 */
export const PHRASE_IDS = [5, 11, 14];
export const QUIZ = [
  {prompt: "What's this?", illus: 'fireworks' as IllusName, choices: [809, 803], answer: 809},
  {prompt: 'What is Momo doing?', illus: 'sleeping' as IllusName, choices: [808, 807], answer: 807},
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
const sparkle = (x: number, y: number, s = 1) => at(x, y, [h('path', {d: 'M0,-30 L8,-8 L30,0 L8,8 L0,30 L-8,8 L-30,0 L-8,-8 Z', fill: '#FFD84D'})], s);
const night = (x: number, y: number, w: number, hh: number) => h('rect', {x, y, width: w, height: hh, rx: 24, fill: '#1E2A55'});
const moon = (x: number, y: number) => [h('circle', {cx: x, cy: y, r: 40, fill: '#FFF4C8'}), h('circle', {cx: x + 18, cy: y - 10, r: 34, fill: '#1E2A55'})];
const burst = (x: number, y: number, c: number, r = 110) => at(x, y, [drawFirework(0.5, FIREWORK_COLORS[c], r)]);
/** A wall calendar page, numbers only (no words). */
const calendar = (big: string, top: string) => [h('rect', {x: -130, y: -170, width: 260, height: 300, rx: 18, fill: '#FFFFFF', stroke: '#E2D3BE', 'stroke-width': 6}),
  h('rect', {x: -130, y: -170, width: 260, height: 70, rx: 18, fill: '#E8505B'}), mark(top, 0, -118, 44, '#FFFFFF'), mark(big, 0, 70, 150, '#3A3532')];
const bowing = (key: 'haru' | 'yui', turn: number, o: HumanOptions = {}) => drawHuman(key, {turn, expr: 'happy', lean: 24, ...o,
  pose: {left: {upper: -4, fore: 30, swing: 20, foreSwing: 40, hand: 'open'}, right: {upper: -4, fore: 30, swing: 20, foreSwing: 40, hand: 'open'}}});
const sleepyMomo = () => [h('ellipse', {cx: 0, cy: -6, rx: 150, ry: 34, fill: '#8C6BC8'}), h('ellipse', {cx: 0, cy: -20, rx: 124, ry: 24, fill: '#A587DA'}),
  at(0, -24, [drawCat({pose: 'sit', turn: 20, headTilt: 18, expr: 'neutral', blink: 1})]), mark('z', 120, -300, 60, '#7A5AC8'), mark('z', 160, -360, 80, '#7A5AC8')];
const ILLUSTRATION: Record<IllusName, {box: [number, number, number, number]; nodes: () => SvgNode[]}> = {
  // こんばんは: Yui waving under a night sky with the moon
  evening: {box: [-320, -HUMAN_HEIGHT - 60, 640, HUMAN_HEIGHT + 90], nodes: () => [night(-320, -HUMAN_HEIGHT - 60, 640, 300), ...moon(200, -HUMAN_HEIGHT + 30), floor(-120, 120),
    drawHuman('yui', {turn: 10, expr: 'happy', mouth: 'a', scarf: SCARF.color, pose: {left: POSES.rest, right: {upper: 60, fore: 160, swing: 10, foreSwing: 10, hand: 'open'}}})]},
  almost: {box: [-160, -160, 320, 320], nodes: () => [drawClock(11, 59, 140, 50)]},
  twelve: {box: [-160, -160, 320, 320], nodes: () => [drawClock(12, 0, 140)]},
  thisYear: {box: [-180, -200, 360, 360], nodes: () => [...calendar('1', '2027')]},
  end: {box: [-180, -200, 360, 360], nodes: () => [...calendar('31', '12')]},
  // よいおとしを: Yui bowing, night window behind
  goodYear: {box: [-320, -HUMAN_HEIGHT - 60, 640, HUMAN_HEIGHT + 90], nodes: () => [night(-320, -HUMAN_HEIGHT - 60, 640, 260), ...moon(-200, -HUMAN_HEIGHT + 20), floor(-120, 120), bowing('yui', -60, {scarf: SCARF.color})]},
  sleeping: {box: [-200, -420, 400, 460], nodes: () => sleepyMomo()},
  happyNewYear: {box: [-320, -HUMAN_HEIGHT - 120, 640, HUMAN_HEIGHT + 150], nodes: () => [night(-320, -HUMAN_HEIGHT - 120, 640, 330), burst(-170, -HUMAN_HEIGHT - 10, 0, 100), burst(180, -HUMAN_HEIGHT + 20, 1, 90),
    floor(-120, 120), drawHuman('haru', {turn: 0, expr: 'happy', mouth: 'a', pose: {left: POSES.cheer, right: POSES.cheer}})]},
  fireworks: {box: [-300, -220, 600, 420], nodes: () => [night(-300, -220, 600, 420), burst(-120, -40, 0, 120), burst(140, -80, 1, 100), burst(60, 90, 2, 80)]},
  pretty: {box: [-320, -HUMAN_HEIGHT - 120, 640, HUMAN_HEIGHT + 150], nodes: () => [night(-320, -HUMAN_HEIGHT - 120, 640, 330), burst(170, -HUMAN_HEIGHT - 10, 3, 110), floor(-120, 120),
    drawHuman('yui', {turn: 30, expr: 'happy', scarf: SCARF.color, headTilt: -10, pose: {left: POSES.rest, right: POSES.rest}}), sparkle(-170, -HUMAN_HEIGHT + 60), sparkle(-120, -HUMAN_HEIGHT - 40, 0.7)]},
  yoroshiku: {box: person(600), nodes: () => [floor(-120, 120), bowing('haru', 60)]},
  // こちらこそ: Haru and Yui bowing to each other
  kochirakoso: {box: [-520, -HUMAN_HEIGHT - 50, 1040, HUMAN_HEIGHT + 80], nodes: () => [floor(-380, -140), floor(140, 380), at(-260, 0, [bowing('haru', 60)]), at(260, 0, [bowing('yui', -60, {scarf: SCARF.color})])]},
};
export function illustrationSvg(name: IllusName, width: number, height: number): string {
  const {box, nodes} = ILLUSTRATION[name];
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: box.join(' '), preserveAspectRatio: 'xMidYMid meet'}, [h('defs', {}, [highlightFilter()]), ...nodes()]));
}
