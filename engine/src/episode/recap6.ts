// Episode 6 recap: same format as Episodes 1-5 (title, one card per target word with a repeat pause,
// three key phrases replayed from the story, a two-question quiz). Times are local to the recap (r = t - STORY_END).
import {g, h, label, toSvg, type SvgNode} from '../rig/svg.ts';
import {highlightFilter, outlined} from '../rig/props.ts';
import {drawHuman, solveReach, HUMAN_HEIGHT, type HumanOptions} from '../rig/body.ts';
import {drawCake} from '../rig/clinic.ts';
import {drawCat} from '../rig/cat.ts';
import {giftBoxParts, drawGiftBox, drawBall, drawScarfHanging, SCARF} from '../rig/gifts.ts';
import {POSES, type Voice} from '../sequence/catClue.ts';
import {spokenSeconds} from '../visemes.ts';

export type IllusName = 'that' | 'present' | 'what' | 'want' | 'hereYouGo' | 'ball' | 'like' | 'box' | 'scarf' | 'thanks' | 'welcome' | 'only';
export type RecapWord = {id: number; jaRuby: string; ja: string; en: string; illus: IllusName};
/** Must match episodes/006-present/recap.kana-draft.json (checked by tests). */
export const WORDS: RecapWord[] = [
  {id: 601, jaRuby: 'それ', ja: 'それ', en: 'that', illus: 'that'},
  {id: 602, jaRuby: 'プレゼント', ja: 'プレゼント', en: 'present', illus: 'present'},
  {id: 603, jaRuby: 'なに', ja: 'なに', en: 'what', illus: 'what'},
  {id: 604, jaRuby: 'ほしい', ja: 'ほしい', en: 'want', illus: 'want'},
  {id: 605, jaRuby: 'どうぞ', ja: 'どうぞ', en: 'here you go', illus: 'hereYouGo'},
  {id: 606, jaRuby: 'ボール', ja: 'ボール', en: 'ball', illus: 'ball'},
  {id: 607, jaRuby: 'すき', ja: 'すき', en: 'like', illus: 'like'},
  {id: 608, jaRuby: 'はこ', ja: 'はこ', en: 'box', illus: 'box'},
  {id: 609, jaRuby: 'マフラー', ja: 'マフラー', en: 'scarf', illus: 'scarf'},
  {id: 610, jaRuby: 'ありがとう', ja: 'ありがとう', en: 'thank you', illus: 'thanks'},
  {id: 611, jaRuby: 'どういたしまして', ja: 'どういたしまして', en: "you're welcome", illus: 'welcome'},
  {id: 612, jaRuby: 'だけ', ja: 'だけ', en: 'only, just', illus: 'only'},
];
export const RECAP_TITLE = {ja: 'ふくしゅう', en: 'Review'};
/** The three sentence patterns: なにが ほしいですか？ / 〜が ほしいです。 / 〜が すきですね。 */
export const PHRASE_IDS = [3, 14, 9];
export const QUIZ = [
  {prompt: 'Where is Momo?', illus: 'box' as IllusName, choices: [606, 608], answer: 608},
  {prompt: "What's this?", illus: 'scarf' as IllusName, choices: [609, 602], answer: 609},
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
const heart = (x: number, y: number, s = 1) => at(x, y, [h('path', {d: 'M0,12 C-30,-10 -22,-36 0,-22 C22,-36 30,-10 0,12 Z', fill: '#FF6F91'})], s);
/** Haru (or Yui) offering something in the near hand, toward the viewer's right. */
function offering(key: 'haru' | 'yui', item: SvgNode[], o: HumanOptions = {}): SvgNode {
  const base: HumanOptions = {turn: 30, expr: 'happy', ...o};
  const left = {...solveReach(key, 'left', base, [150, -330]), hand: 'grip' as const};
  return drawHuman(key, {...base, pose: {left, right: POSES.rest}, held: {left: item}});
}
const openBox = (cat = false) => { const p = giftBoxParts(false); return g([...p.back, ...(cat ? [g([drawCat({pose: 'sit', turn: 10, expr: 'happy'})], {transform: 'translate(0 -30)'})] : []), ...p.front]); };
const ILLUSTRATION: Record<IllusName, {box: [number, number, number, number]; nodes: () => SvgNode[]}> = {
  // それ: Yui points at the present on the floor
  that: {box: [-300, -HUMAN_HEIGHT - 60, 640, HUMAN_HEIGHT + 90], nodes: () => [floor(-120, 260), drawHuman('yui', {turn: 40, expr: 'surprised',
    pose: {left: {...solveReach('yui', 'left', {turn: 40}, [180, -260]), hand: 'point'}, right: POSES.rest}}), at(230, 0, [shown(drawGiftBox(0.8))])]},
  present: {box: [-170, -230, 340, 260], nodes: () => [floor(-100, 100), shown(drawGiftBox())]},
  // なに: a present and a big question mark
  what: {box: [-220, -330, 440, 360], nodes: () => [floor(-100, 100), at(-40, 0, [drawGiftBox(0.9)]), mark('?', 140, -150, 190, '#5B8DEF')]},
  // ほしい: Haru gazing at a cake, hearts
  want: {box: [-330, -HUMAN_HEIGHT - 60, 640, HUMAN_HEIGHT + 90], nodes: () => [floor(-120, 240), drawHuman('haru', {turn: 50, expr: 'happy',
    pose: {left: {...solveReach('haru', 'left', {turn: 50}, [170, -330]), hand: 'open'}, right: POSES.rest}}), at(240, -260, [shown(drawCake(1.1))]), heart(220, -460), heart(130, -520, 0.7)]},
  hereYouGo: {box: [-280, -HUMAN_HEIGHT - 50, 560, HUMAN_HEIGHT + 80], nodes: () => [floor(-120, 160), offering('haru', [g([drawGiftBox(0.62)], {transform: 'translate(0 40)'})])]},
  ball: {box: [-120, -150, 240, 180], nodes: () => [floor(-60, 60), shown(drawBall(60, 20))]},
  // すき: Momo in the box, hearts
  like: {box: [-200, -300, 400, 330], nodes: () => [floor(-110, 110), openBox(true), heart(110, -230), heart(-100, -250, 0.7)]},
  box: {box: [-200, -300, 400, 330], nodes: () => [floor(-110, 110), shown(openBox(true))]},
  scarf: {box: [-120, -40, 240, 260], nodes: () => [at(0, 0, [shown(drawScarfHanging(8))])]},
  // ありがとう: Yui in her new scarf, hands together
  thanks: {box: person(560), nodes: () => [floor(-120, 120), drawHuman('yui', {turn: 10, expr: 'happy', scarf: SCARF.color, pose: {left: POSES.cheer, right: POSES.rest}})]},
  // どういたしまして: Haru smiling, open palm
  welcome: {box: person(560), nodes: () => [floor(-120, 120), drawHuman('haru', {turn: 20, expr: 'happy', pose: {left: POSES.rest, right: POSES.ask}})]},
  // だけ: one cake, a big 1
  only: {box: [-220, -240, 440, 270], nodes: () => [floor(-100, 100), at(-40, 0, [shown(drawCake(1.4))]), mark('1', 150, -60, 180, '#E8505B')]},
};
export function illustrationSvg(name: IllusName, width: number, height: number): string {
  const {box, nodes} = ILLUSTRATION[name];
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: box.join(' '), preserveAspectRatio: 'xMidYMid meet'}, [h('defs', {}, [highlightFilter()]), ...nodes()]));
}
