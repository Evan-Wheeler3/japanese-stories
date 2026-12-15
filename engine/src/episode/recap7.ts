// Episode 7 recap: same format as Episodes 1-6 (title, one card per target word with a repeat pause,
// three key phrases replayed from the story, a two-question quiz). Times are local to the recap (r = t - STORY_END).
import {g, h, label, toSvg, type SvgNode} from '../rig/svg.ts';
import {highlightFilter, outlined} from '../rig/props.ts';
import {drawHuman, solveReach, HUMAN_HEIGHT, type HumanOptions} from '../rig/body.ts';
import {drawRamenBowl, drawWaterGlass, drawChopsticks, drawFishPlate} from '../rig/ramen.ts';
import {POSES, type Voice} from '../sequence/catClue.ts';
import {spokenSeconds} from '../visemes.ts';

export type IllusName = 'welcome' | 'order' | 'ramen' | 'please' | 'one' | 'water' | 'hot' | 'itadakimasu' | 'delicious' | 'fish' | 'gochisousama' | 'thanks';
export type RecapWord = {id: number; jaRuby: string; ja: string; en: string; illus: IllusName};
/** Must match episodes/007-ramen/recap.kana-draft.json (checked by tests). */
export const WORDS: RecapWord[] = [
  {id: 701, jaRuby: 'いらっしゃいませ', ja: 'いらっしゃいませ', en: 'welcome (in a shop)', illus: 'welcome'},
  {id: 702, jaRuby: 'なにに しますか', ja: 'なにに しますか', en: 'what would you like?', illus: 'order'},
  {id: 703, jaRuby: 'ラーメン', ja: 'ラーメン', en: 'ramen', illus: 'ramen'},
  {id: 704, jaRuby: 'ください', ja: 'ください', en: 'please (give me)', illus: 'please'},
  {id: 705, jaRuby: 'ひとつ', ja: 'ひとつ', en: 'one (thing)', illus: 'one'},
  {id: 706, jaRuby: 'おみず', ja: 'おみず', en: 'water', illus: 'water'},
  {id: 707, jaRuby: 'あつい', ja: 'あつい', en: 'hot', illus: 'hot'},
  {id: 708, jaRuby: 'いただきます', ja: 'いただきます', en: '(said before eating)', illus: 'itadakimasu'},
  {id: 709, jaRuby: 'おいしい', ja: 'おいしい', en: 'delicious', illus: 'delicious'},
  {id: 710, jaRuby: 'さかな', ja: 'さかな', en: 'fish', illus: 'fish'},
  {id: 711, jaRuby: 'ごちそうさまでした', ja: 'ごちそうさまでした', en: '(said after eating)', illus: 'gochisousama'},
  {id: 712, jaRuby: 'ありがとうございました', ja: 'ありがとうございました', en: 'thank you very much', illus: 'thanks'},
];
export const RECAP_TITLE = {ja: 'ふくしゅう', en: 'Review'};
/** The three sentence patterns: 〜を ください。 / 〜を ひとつ ください。 / なにに しますか？ */
export const PHRASE_IDS = [4, 6, 3];
export const QUIZ = [
  {prompt: "What's this?", illus: 'water' as IllusName, choices: [703, 706], answer: 706},
  {prompt: 'What does Momo eat?', illus: 'fish' as IllusName, choices: [710, 703], answer: 710},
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
const APRON = '#2E3E6B';
const sparkle = (x: number, y: number, s = 1) => at(x, y, [h('path', {d: 'M0,-30 L8,-8 L30,0 L8,8 L0,30 L-8,8 L-30,0 L-8,-8 Z', fill: '#FFD84D'})], s);
const heat = (x: number) => [0, 1, 2].map(i => h('path', {d: `M${x + i * 36},-120 q-14,-26 0,-52 q14,-26 0,-52`, stroke: '#FF5A4E', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round'}));
/** Haru with both hands together in front of his chest (いただきます / ごちそうさま). */
function haruHands(o: HumanOptions = {}): SvgNode {
  const base: HumanOptions = {turn: 0, expr: 'happy', ...o};
  return drawHuman('haru', {...base, pose: {left: {...solveReach('haru', 'left', base, [6, -340]), hand: 'open'}, right: {...solveReach('haru', 'right', base, [-6, -340]), hand: 'open'}}});
}
const ILLUSTRATION: Record<IllusName, {box: [number, number, number, number]; nodes: () => SvgNode[]}> = {
  welcome: {box: person(560), nodes: () => [floor(-120, 120), drawHuman('yui', {turn: 10, expr: 'happy', mouth: 'a', apron: APRON, pose: {left: POSES.rest, right: {upper: 60, fore: 160, swing: 10, foreSwing: 10, hand: 'open'}}})]},
  // なにに しますか: Yui with a question mark over the bowl
  order: {box: [-300, -HUMAN_HEIGHT - 60, 600, HUMAN_HEIGHT + 90], nodes: () => [floor(-120, 120), drawHuman('yui', {turn: 20, expr: 'happy', apron: APRON, pose: {left: POSES.rest, right: POSES.ask}}), mark('?', 190, -HUMAN_HEIGHT + 60, 170, '#5B8DEF')]},
  ramen: {box: [-130, -180, 260, 200], nodes: () => [floor(-80, 80), shown(drawRamenBowl(0, 0))]},
  // ください: Haru asking, open hand out
  please: {box: person(560), nodes: () => [floor(-120, 120), drawHuman('haru', {turn: 30, expr: 'happy', mouth: 'a', pose: {left: {...solveReach('haru', 'left', {turn: 30}, [170, -300]), hand: 'open'}, right: POSES.rest}})]},
  one: {box: [-200, -200, 400, 230], nodes: () => [floor(-80, 80), at(-60, 0, [shown(drawRamenBowl(0, 0))]), mark('1', 130, -30, 170, '#E8505B')]},
  water: {box: [-90, -120, 180, 140], nodes: () => [floor(-40, 40), shown(drawWaterGlass())]},
  hot: {box: [-150, -320, 300, 340], nodes: () => [floor(-80, 80), shown(drawRamenBowl(0, 0)), ...heat(-36)]},
  itadakimasu: {box: [-300, -HUMAN_HEIGHT - 50, 600, HUMAN_HEIGHT + 80], nodes: () => [floor(-120, 120), haruHands(), at(200, -300, [drawRamenBowl(0, 1, 0.2)], 0.9)]},
  // おいしい: Haru beaming with chopsticks and noodles, sparkles
  delicious: {box: person(600), nodes: () => [floor(-120, 120), drawHuman('haru', {turn: 25, expr: 'happy', pose: {left: {...solveReach('haru', 'left', {turn: 25}, [90, -420]), hand: 'grip'}, right: POSES.rest},
    held: {left: [g([drawChopsticks(0.8)], {transform: 'rotate(-30)'})]}}), sparkle(-170, -HUMAN_HEIGHT + 60), sparkle(190, -HUMAN_HEIGHT + 20, 0.8)]},
  fish: {box: [-110, -80, 220, 100], nodes: () => [shown(drawFishPlate())]},
  gochisousama: {box: [-300, -HUMAN_HEIGHT - 50, 600, HUMAN_HEIGHT + 80], nodes: () => [floor(-120, 120), haruHands(), at(200, -300, [drawRamenBowl(1, 0)], 0.9)]},
  thanks: {box: person(560), nodes: () => [floor(-120, 120), drawHuman('yui', {turn: -60, expr: 'happy', lean: 22, apron: APRON, pose: {left: {upper: -4, fore: 30, swing: 20, foreSwing: 40, hand: 'open'}, right: {upper: -4, fore: 30, swing: 20, foreSwing: 40, hand: 'open'}}})]},
};
export function illustrationSvg(name: IllusName, width: number, height: number): string {
  const {box, nodes} = ILLUSTRATION[name];
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: box.join(' '), preserveAspectRatio: 'xMidYMid meet'}, [h('defs', {}, [highlightFilter()]), ...nodes()]));
}
