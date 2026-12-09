// Episode 1 recap: after the story, a short review of the target words (owner request, 2026-12-09).
// 1. Title card. 2. One card per keyword: Yui says the word, then a pause for the learner to repeat it.
// 3. Three key phrases replayed from the story, each followed by a repeat pause. 4. A two-question quiz.
// Times here are local to the recap (r = t - RECAP_AT).
import {g, h, label, toSvg, type SvgNode} from '../rig/svg.ts';
import {drawBag, drawBlanket, drawChair, drawDesk, drawKeys, drawNotebook, drawWallet, highlightFilter, outlined} from '../rig/props.ts';
import {drawCat} from '../rig/cat.ts';
import {drawHuman, HUMAN_HEIGHT} from '../rig/body.ts';
import {spokenSeconds} from '../visemes.ts';
import type {Voice} from '../sequence/catClue.ts';

export type RecapWord = {id: number; jaRuby: string; ja: string; en: string; illus: IllusName};
type IllusName = 'wallet' | 'keys' | 'desk' | 'chair' | 'bag' | 'blanket' | 'on' | 'under' | 'inside' | 'where';

/** The recap words, in order. Must match episodes/001-missing-wallet/recap.kana-draft.json (checked by tests). */
export const WORDS: RecapWord[] = [
  {id: 101, jaRuby: 'さいふ', ja: 'さいふ', en: 'wallet', illus: 'wallet'},
  {id: 102, jaRuby: 'かぎ', ja: 'かぎ', en: 'keys', illus: 'keys'},
  {id: 103, jaRuby: 'つくえ', ja: 'つくえ', en: 'desk', illus: 'desk'},
  {id: 104, jaRuby: 'いす', ja: 'いす', en: 'chair', illus: 'chair'},
  {id: 105, jaRuby: 'かばん', ja: 'かばん', en: 'bag', illus: 'bag'},
  {id: 106, jaRuby: 'もうふ', ja: 'もうふ', en: 'blanket', illus: 'blanket'},
  {id: 107, jaRuby: '{上|うえ}', ja: '上', en: 'on / above', illus: 'on'},
  {id: 108, jaRuby: '{下|した}', ja: '下', en: 'under / below', illus: 'under'},
  {id: 109, jaRuby: '{中|なか}', ja: '中', en: 'inside', illus: 'inside'},
  {id: 110, jaRuby: 'どこ', ja: 'どこ', en: 'where?', illus: 'where'},
];
export const RECAP_TITLE = {ja: 'ふくしゅう', en: 'Review'};

/** Story lines replayed as phrases: 上, 下 and 中 in context. */
export const PHRASE_IDS = [15, 29, 8];
export const QUIZ = [
  {prompt: 'Where is Momo?', illus: 'on' as IllusName, choices: [107, 108], answer: 107},
  {prompt: 'What is this?', illus: 'keys' as IllusName, choices: [101, 102], answer: 102},
];

export const TITLE_LEN = 2.5, CARD_LEN = 4.0, PHRASE_LEN = 7.5, QUIZ_LEN = 5.5, TAIL = 1.0;
export const CARDS_AT = TITLE_LEN;
export const PHRASES_AT = CARDS_AT + WORDS.length * CARD_LEN;
export const QUIZ_AT = PHRASES_AT + PHRASE_IDS.length * PHRASE_LEN;
export const RECAP_LEN = QUIZ_AT + QUIZ.length * QUIZ_LEN + TAIL;
export const WORD_VOICE_AT = 0.45;     // within a card
export const PHRASE_VOICE_AT = 0.6;    // within a phrase slot
export const QUIZ_THINK = 3.0;         // within a quiz slot: the answer is revealed and spoken here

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
/** Spoken length of a recap word: measured when voiced, estimated otherwise. */
export const wordSeconds = (id: number, voice?: Voice) => voice?.[id]?.duration ?? spokenSeconds(reading(WORDS.find(w => w.id === id)!.jaRuby));

/** Every interval (recap-local seconds) in which the recap voice speaks, for ducking the music. */
export function recapSpeech(storyDur: (id: number) => number, voice?: Voice): [number, number][] {
  const out: [number, number][] = [];
  WORDS.forEach((w, i) => { const s = CARDS_AT + i * CARD_LEN + WORD_VOICE_AT; out.push([s, s + wordSeconds(w.id, voice)]); });
  PHRASE_IDS.forEach((id, i) => { const s = PHRASES_AT + i * PHRASE_LEN + PHRASE_VOICE_AT; out.push([s, s + storyDur(id)]); });
  QUIZ.forEach((q, i) => { const s = QUIZ_AT + i * QUIZ_LEN + QUIZ_THINK + 0.1; out.push([s, s + wordSeconds(q.answer, voice)]); });
  return out;
}

// ---------- illustrations (world-unit drawings cropped by a viewBox) ----------
const floor = (x0: number, x1: number, y = 0) => h('ellipse', {cx: (x0 + x1) / 2, cy: y + 10, rx: (x1 - x0) / 2, ry: 14, fill: 'rgba(90,60,40,0.12)'});
const shown = (n: SvgNode) => g(outlined([n], 1));
const ILLUSTRATION: Record<IllusName, {box: [number, number, number, number]; nodes: () => SvgNode[]}> = {
  wallet: {box: [-170, -140, 340, 280], nodes: () => [shown(g([drawWallet()], {transform: 'scale(2.6)'}))]},
  keys: {box: [-170, -190, 340, 340], nodes: () => [shown(g([drawKeys()], {transform: 'translate(-30 0) scale(4.6)'}))]},
  desk: {box: [680, -440, 440, 470], nodes: () => [floor(700, 1100), shown(drawDesk())]},
  chair: {box: [620, -370, 280, 400], nodes: () => [floor(670, 850), shown(drawChair('all'))]},
  bag: {box: [-120, -260, 240, 290], nodes: () => [floor(-90, 90), shown(drawBag(0, 0))]},
  blanket: {box: [-940, -150, 420, 230], nodes: () => [shown(drawBlanket())]},
  on: {box: [-940, -330, 420, 410], nodes: () => [drawBlanket(), g([shown(drawCat({pose: 'sit', turn: 15, expr: 'happy'}))], {transform: 'translate(-730 2)'})]},
  under: {box: [-940, -150, 450, 230], nodes: () => [g([shown(drawWallet())], {transform: 'translate(-572 18) rotate(-8) scale(1.15)'}), drawBlanket()]},
  inside: {box: [-125, -270, 250, 300], nodes: () => [floor(-90, 90), g([shown(drawNotebook())], {transform: 'translate(-10 -150) rotate(-75) scale(1.4)'}), drawBag(1, 0)]},
  where: {box: [-230, -HUMAN_HEIGHT - 60, 460, HUMAN_HEIGHT + 90], nodes: () => [floor(-90, 90), drawHuman('haru', {turn: -20, expr: 'worried', headTilt: 8}),
    label('?', {x: 150, y: -HUMAN_HEIGHT + 60, 'font-size': 170, 'font-weight': 900, 'font-family': 'sans-serif', fill: '#5B8DEF'}), label('?', {x: -190, y: -HUMAN_HEIGHT + 150, 'font-size': 110, 'font-weight': 900, 'font-family': 'sans-serif', fill: '#8ED8FF'})]},
};

/** An illustration as an SVG string sized to the given box. */
export function illustrationSvg(name: IllusName, width: number, height: number): string {
  const {box, nodes} = ILLUSTRATION[name];
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: box.join(' '), preserveAspectRatio: 'xMidYMid meet'}, [h('defs', {}, [highlightFilter()]), ...nodes()]));
}
