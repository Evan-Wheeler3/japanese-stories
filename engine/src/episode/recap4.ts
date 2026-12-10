// Episode 4 recap: same format as Episodes 1-3 (title, one card per target word with a repeat pause,
// three key phrases replayed from the story, a two-question quiz). Times are local to the recap (r = t - STORY_END).
import {g, h, label, toSvg, type SvgNode} from '../rig/svg.ts';
import {drawChair, drawDesk, drawUmbrella, drawUmbrellaStand, highlightFilter, outlined, CHAIR, DESK, UMBRELLA} from '../rig/props.ts';
import {drawHuman, HUMAN_HEIGHT} from '../rig/body.ts';
import {positionIcon} from '../fx/manga.ts';
import {POSES, arm, type Voice} from '../sequence/catClue.ts';
import {spokenSeconds} from '../visemes.ts';

export type IllusName = 'rain' | 'umbrella' | 'really' | 'have' | 'haveNot' | 'where' | 'under' | 'on' | 'desk' | 'chair' | 'look' | 'together';
export type RecapWord = {id: number; jaRuby: string; ja: string; en: string; illus: IllusName};
/** Must match episodes/004-umbrella/recap.kana-draft.json (checked by tests). */
export const WORDS: RecapWord[] = [
  {id: 401, jaRuby: 'あめ', ja: 'あめ', en: 'rain', illus: 'rain'},
  {id: 402, jaRuby: 'かさ', ja: 'かさ', en: 'umbrella', illus: 'umbrella'},
  {id: 403, jaRuby: 'ほんとう', ja: 'ほんとう', en: 'really, true', illus: 'really'},
  {id: 404, jaRuby: 'あります', ja: 'あります', en: 'have, there is', illus: 'have'},
  {id: 405, jaRuby: 'ありません', ja: 'ありません', en: "don't have, there isn't", illus: 'haveNot'},
  {id: 406, jaRuby: 'どこ', ja: 'どこ', en: 'where', illus: 'where'},
  {id: 407, jaRuby: '{下|した}', ja: '下', en: 'under', illus: 'under'},
  {id: 408, jaRuby: '{上|うえ}', ja: '上', en: 'on, above', illus: 'on'},
  {id: 409, jaRuby: 'つくえ', ja: 'つくえ', en: 'desk', illus: 'desk'},
  {id: 410, jaRuby: 'いす', ja: 'いす', en: 'chair', illus: 'chair'},
  {id: 411, jaRuby: 'みて ください', ja: 'みて ください', en: 'please look', illus: 'look'},
  {id: 412, jaRuby: 'いっしょに', ja: 'いっしょに', en: 'together', illus: 'together'},
];
export const RECAP_TITLE = {ja: 'ふくしゅう', en: 'Review'};
/** The three sentence patterns: 〜は ありますか？ / 〜が ありません。 / 〜の 下は？ */
export const PHRASE_IDS = [5, 9, 10];
export const QUIZ = [
  {prompt: "What's this?", illus: 'rain' as IllusName, choices: [402, 401], answer: 401},
  {prompt: 'Where is the ball?', illus: 'under' as IllusName, choices: [408, 407], answer: 407},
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
/** A rain cloud with falling drops. */
function rainCloud(): SvgNode[] {
  const drops: SvgNode[] = [];
  for (let i = 0; i < 9; i++) drops.push(h('path', {d: `M${-110 + i * 28},${30 + (i % 3) * 34} l-12,40`, stroke: '#5B8DEF', 'stroke-width': 9, 'stroke-linecap': 'round'}));
  return [...drops, h('ellipse', {cx: -60, cy: -20, rx: 80, ry: 56, fill: '#9AA8B8'}), h('ellipse', {cx: 40, cy: -50, rx: 96, ry: 74, fill: '#A9B6C4'}),
    h('ellipse', {cx: 110, cy: -6, rx: 64, ry: 46, fill: '#9AA8B8'}), h('rect', {x: -130, y: -10, width: 300, height: 46, rx: 23, fill: '#9AA8B8'})];
}
const holdOpen = (color: string) => ({right: [g([drawUmbrella('open', color)], {transform: 'rotate(-22)'})]});
const ILLUSTRATION: Record<IllusName, {box: [number, number, number, number]; nodes: () => SvgNode[]}> = {
  rain: {box: [-190, -160, 380, 300], nodes: () => rainCloud()},
  umbrella: {box: [-230, -360, 460, 440], nodes: () => [shown(drawUmbrella('open', UMBRELLA.haru))]},
  // ほんとう: Haru at the rain, surprised: "it really is!"
  really: {box: [-340, -HUMAN_HEIGHT - 260, 680, HUMAN_HEIGHT + 290], nodes: () => [at(130, -HUMAN_HEIGHT - 100, rainCloud(), 0.8), floor(-120, 120),
    at(-80, 0, [drawHuman('haru', {turn: 40, headTilt: -10, expr: 'surprised', pose: {left: POSES.rest, right: POSES.rest}})]), mark('!', -230, -HUMAN_HEIGHT + 40, 140, '#FF5A4E')]},
  // あります: Yui holds up her umbrella, ○
  have: {box: person(560), nodes: () => [floor(-120, 120), drawHuman('yui', {turn: 20, expr: 'happy', pose: {left: POSES.rest, right: POSES.holdUp}, held: {right: [shown(drawUmbrella('closed', UMBRELLA.yui))]}}),
    mark('○', 180, -HUMAN_HEIGHT + 60, 150, '#2EB5A5')]},
  // ありません: the empty stand, ✕
  haveNot: {box: [-200, -300, 400, 330], nodes: () => [floor(-70, 70), shown(drawUmbrellaStand([])), mark('×', 110, -170, 170, '#E26D5C')]},
  where: {box: person(560), nodes: () => [floor(-120, 120), drawHuman('haru', {turn: 30, headTurn: -40, expr: 'worried', pose: {left: POSES.rest, right: POSES.ask}}),
    mark('?', 170, -HUMAN_HEIGHT + 40, 130, '#5B8DEF'), mark('?', -170, -HUMAN_HEIGHT + 120, 90, '#5B8DEF')]},
  under: {box: [-150, -170, 360, 300], nodes: () => [positionIcon('under')]},
  on: {box: [-150, -200, 330, 330], nodes: () => [positionIcon('on')]},
  desk: {box: [-280, -470, 560, 500], nodes: () => [floor(-200, 200), shown(at(-DESK.x, 0, [drawDesk()]))]},
  chair: {box: [-200, -380, 400, 410], nodes: () => [floor(-100, 100), shown(at(-CHAIR.x, 0, [drawChair('all')]))]},
  look: {box: person(620), nodes: () => [floor(-120, 120), drawHuman('yui', {turn: 50, expr: 'happy', pose: {left: POSES.rest, right: arm(80, 90, 10, 0, 'point')}})]},
  together: {box: [-360, -HUMAN_HEIGHT - 260, 720, HUMAN_HEIGHT + 290], nodes: () => [floor(-260, 260),
    at(-70, 0, [drawHuman('haru', {turn: 50, expr: 'happy', pose: {left: POSES.rest, right: POSES.rest}})]),
    at(90, 0, [drawHuman('yui', {turn: -40, expr: 'happy', pose: {left: POSES.rest, right: arm(30, 150, 20, 20, 'grip')}, held: holdOpen(UMBRELLA.yui)})])]},
};
export function illustrationSvg(name: IllusName, width: number, height: number): string {
  const {box, nodes} = ILLUSTRATION[name];
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: box.join(' '), preserveAspectRatio: 'xMidYMid meet'}, [h('defs', {}, [highlightFilter()]), ...nodes()]));
}
