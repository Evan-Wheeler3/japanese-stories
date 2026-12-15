// Episode 6: なにが ほしいですか？ (What Do You Want?) — timeline as pure functions of time. One set: Haru's room (Episode 1),
// with a small tree. Story: Haru gives Momo a present (a ball); Momo ignores the ball and gets in the box. Haru gives Yui a
// scarf; Yui gives Haru one small cake, and Momo pops out of the box for it. Brief: episodes/006-present/BRIEF.md.
import {h, g, toSvg, type SvgNode} from '../rig/svg.ts';
import type {P} from '../rig/geometry.ts';
import {drawHuman, type HumanOptions} from '../rig/body.ts';
import {drawCat, type CatOptions} from '../rig/cat.ts';
import {drawChair, drawDesk, highlightFilter, outlined, DESK} from '../rig/props.ts';
import {drawRoom, drawDoor, contactShadow, DOOR, SET_BOUNDS} from '../rig/set.ts';
import {drawCake} from '../rig/clinic.ts';
import {giftBoxParts, drawGiftLid, drawGiftBox, drawBall, drawParcel, drawScarfHanging, drawPaperBag, drawTree, GIFT, SCARF} from '../rig/gifts.ts';
import {CAT_SCALE} from '../rig/style.ts';
import type {Actor} from '../rig/haruBag.ts';
import type {Expression, MouthShape} from '../rig/head.ts';
import {exclaim, focusLines, questions, soundWord, sparkles, sweat, hearts, titleBanner, wordCard, backOut, type WordCard} from '../fx/manga.ts';
import {plainText, readingText} from '../kanjiPolicy.ts';
import {spokenSeconds} from '../visemes.ts';
import {k, step, walking, blinkAt, wordTime, highlight as hlFor, type Keys, type Cue, type Keyword, type Voice} from '../sequence/catClue.ts';
import {armTrack, osc, doorDepth, mouthFor as mouthFrom, walkPhase, type Ctx} from '../sequence/staging.ts';

export const FPS = 30, WIDTH = 1920, HEIGHT = 1080;
export const STORY_END = 102.0;
export const SCENE_BOUNDS = SET_BOUNDS;

// ---------- script (text identical to dialogue.kana-draft.json; tests check this) ----------
const cue = (id: number, speaker: Cue['speaker'], jaRuby: string, en: string, start: number, end: number, keywords: Keyword[] = []): Cue =>
  ({id, speaker, jaRuby, ja: plainText(jaRuby), en, start, end, speech: Math.round((start + 0.6) * 10) / 10, keywords});
export const CUES: Cue[] = [
  cue(1, 'Yui', 'ハルさん、それは なんですか？', "Haru, what's that?", 5.5, 10.4, [{ja: 'それ', en: 'that'}, {ja: 'なん', en: 'what'}]),
  cue(2, 'Haru', 'モモちゃんの プレゼントです。', "It's a present for Momo.", 10.8, 15.5, [{ja: 'プレゼント', en: 'present'}]),
  cue(3, 'Haru', 'モモちゃん、なにが ほしいですか？', 'Momo, what do you want?', 16.1, 21.0, [{ja: 'なに', en: 'what'}, {ja: 'ほしい', en: 'want'}]),
  cue(4, 'Haru', 'はい、どうぞ！', 'Here you go!', 21.4, 24.9, [{ja: 'どうぞ', en: 'Here you go'}]),
  cue(5, 'Haru', 'ボールです！', "It's a ball!", 26.3, 29.4, [{ja: 'ボール', en: 'ball', target: 'ball'}]),
  cue(6, 'Haru', 'ボールは すきですか？', 'Do you like the ball?', 30.0, 33.9, [{ja: 'ボール', en: 'ball'}, {ja: 'すき', en: 'like'}]),
  cue(7, 'Yui', 'あ！ はこに はいりました！', 'Oh! She got in the box!', 36.7, 41.6, [{ja: 'はこ', en: 'box', target: 'box'}]),
  cue(8, 'Haru', 'え… ボールは？', 'Huh... what about the ball?', 42.0, 45.5, [{ja: 'ボール', en: 'ball'}]),
  cue(9, 'Yui', 'モモちゃんは はこが すきですね！', 'Momo likes the box!', 46.1, 50.8, [{ja: 'はこ', en: 'box'}, {ja: 'すき', en: 'likes'}]),
  cue(10, 'Haru', 'ユイさんにも プレゼントです。どうぞ。', 'And a present for you, Yui. Here you go.', 53.0, 59.9, [{ja: 'プレゼント', en: 'present'}, {ja: 'どうぞ', en: 'Here you go'}]),
  cue(11, 'Yui', 'わあ、マフラー！ ありがとう！', 'Wow, a scarf! Thank you!', 61.5, 66.5, [{ja: 'マフラー', en: 'scarf', target: 'scarf'}, {ja: 'ありがとう', en: 'Thank you'}]),
  cue(12, 'Haru', 'どういたしまして。', "You're welcome.", 67.5, 70.6, [{ja: 'どういたしまして', en: "You're welcome"}]),
  cue(13, 'Yui', 'ハルさんは なにが ほしいですか？', 'Haru, what do you want?', 71.2, 76.3, [{ja: 'なに', en: 'what'}, {ja: 'ほしい', en: 'want'}]),
  cue(14, 'Haru', 'ケーキが ほしいです！', 'I want cake!', 76.7, 80.0, [{ja: 'ケーキ', en: 'cake'}, {ja: 'ほしい', en: 'want'}]),
  cue(15, 'Yui', 'はい、どうぞ。ひとつ だけですよ。', 'Here you go. Just one, okay?', 81.4, 86.6, [{ja: 'どうぞ', en: 'Here you go'}, {ja: 'ひとつ', en: 'one'}, {ja: 'だけ', en: 'Just'}]),
  cue(16, 'Haru', 'ありがとう！', 'Thank you!', 87.0, 90.1, [{ja: 'ありがとう', en: 'Thank you'}]),
  cue(17, 'Yui', 'あ！ モモちゃんも ほしいですか？', 'Oh! Momo, do you want some too?', 92.5, 98.0, [{ja: 'モモちゃん', en: 'Momo'}, {ja: 'ほしい', en: 'want'}]),
];
/** Draft synthesis lengths (public/audio/ep6/timing.json) used to plan caption holds without the audio present. */
export const PLANNED_SPEECH: Record<number, number> = {1: 2.93, 2: 1.66, 3: 2.56, 4: 1.56, 5: 0.83, 6: 1.47, 7: 2.99, 8: 1.55, 9: 2.78, 10: 2.61, 11: 3.06, 12: 1.16,
  13: 3.1, 14: 1.34, 15: 3.21, 16: 0.86, 17: 3.57};
export const speechEnd = (c: Cue, voice?: Voice) => c.speech + (voice?.[c.id]?.duration ?? PLANNED_SPEECH[c.id] ?? spokenSeconds(readingText(c.jaRuby)));
export const highlight = (t: number, target: string, voice?: Voice) => hlFor(t, target, voice, CUES);
const mouthFor = (speaker: Cue['speaker'], t: number, voice?: Voice) => mouthFrom(CUES, speechEnd, speaker, t, voice);
const kwTime = (id: number, ja: string, voice?: Voice) => { const c = CUES.find(c => c.id === id)!; return wordTime(c, c.keywords.find(kw => kw.ja === ja)!, voice); };

// ---------- places ----------
export const TREE_X = -80, BOX_X = 390, MOMO_HOME = 570, YUI_BAG_X = 1270;
const DOORWAY = DOOR.x, PARCEL_AT: P = [DESK.x - 60, DESK.top - 30];
/** The box: in Haru's hand until it is set down (22.8), then on the floor at BOX_X. */
export const BOX_DOWN = 22.8, LID_OFF = 24.4, BALL_OUT = 26.2, BALL_ROLL = 32.6;
/** Momo jumps into the box over 35.0-35.8 (after ボールは すきですか, before line 7). */
export const JUMP = [35.0, 35.8] as const;
/** The scarf goes on at 65.4; the cake is Yui's from 81.0 and Haru's from 85.9. */
const SCARF_ON = 65.4, CAKE_OUT = 81.0, CAKE_GIVEN = 85.9;

// ---------- Haru ----------
const HARU_X: Keys = [[0, 170], [50.8, 170], [52.6, 760]];
export function haru(t: number, voice?: Voice): Actor {
  const x = k(t, HARU_X), walk = walking(t, HARU_X, 110);
  const turn = 60;
  // crouched down to Momo from line 3 to the end of line 9
  const crouch = k(t, [[15.6, 0], [16.4, 0.6], [50.4, 0.6], [51.0, 0]]);
  const headTurn = t > 92.0 && t < STORY_END ? k(t, [[92.0, 60], [92.5, -40]]) : t > 35.4 && t < 36.6 ? k(t, [[35.4, 60], [35.8, 20]]) : undefined;
  const headTilt = osc(t, 42.4, 44.2, 1.4, 8) + (t > 42.2 && t < 45.4 ? 8 : 0) + osc(t, 96.0, 101.0, 1.2, 5);
  const expr = step<Expression>(t, [[0, 'happy'], [5.6, 'neutral'], [11.0, 'happy'], [21.0, 'happy'], [33.8, 'neutral'], [35.0, 'surprised'], [37.6, 'worried'],
    [46.6, 'happy'], [53.0, 'happy'], [61.8, 'happy'], [71.4, 'neutral'], [77.0, 'happy'], [85.0, 'happy'], [90.8, 'surprised'], [92.6, 'worried']]);
  const mouth: MouthShape | undefined = mouthFor('Haru', t, voice);
  const bob = walk > 0.1 ? 0 : Math.sin(t * 2.1) * 2;
  const o: HumanOptions = {turn, headTurn, crouch, walk, walkPhase: walkPhase(x, turn), expr, mouth, blink: blinkAt(t, 0.4), bob, headTilt, plantFeet: true};
  const ctxL: Ctx = {key: 'haru', side: 'left', x, o}, ctxR: Ctx = {key: 'haru', side: 'right', x, o};
  // he faces right, so his left arm is the near one: it carries and gives the presents
  const right = armTrack(t, [[0, 'rest'], [42.4, 'ask'], [44.8, 'rest'], [77.0, 'cheer'], [79.6, 'rest'], [96.4, 'holdUp']], ctxR, 0.4);
  const left = armTrack(t, [[0, 'lift'], [10.9, 'holdUp'], [14.6, 'lift'], [21.8, {reach: [BOX_X, -150], hand: 'grip'}], [22.9, 'rest'],
    [23.9, {reach: [BOX_X, -150], hand: 'grip'}], [24.6, {reach: [BOX_X - 70, -210], hand: 'grip'}], [25.4, {reach: [250, -60], hand: 'grip'}], [25.7, {reach: [BOX_X, -120], hand: 'grip'}],
    [26.5, 'holdUp'], [30.4, 'lift'], [31.9, {reach: [BOX_X + 90, -50], hand: 'grip'}], [32.9, 'rest'],
    [42.4, {reach: [500, -40], hand: 'point'}], [44.8, 'rest'], [52.4, {reach: PARCEL_AT, hand: 'grip'}], [53.1, 'lift'], [53.9, {reach: [930, -330], hand: 'grip'}], [57.4, 'rest'],
    [84.6, {reach: [945, -320], hand: 'grip'}], [86.1, 'lift'], [87.4, 'holdUp'], [90.0, 'lift'], [96.4, 'holdUp']], ctxL, 0.4);
  o.pose = {left, right};
  return {x, y: 0, scale: 1, o, visible: true};
}

// ---------- Yui ----------
const YUI_X: Keys = [[0, DOORWAY], [3.0, DOORWAY], [4.6, 1120]];
export function yui(t: number, voice?: Voice): Actor {
  const x = k(t, YUI_X), walk = walking(t, YUI_X, 110);
  const depth = k(t, [[2.4, 1], [3.0, 0]]);
  const turn = t < 3.0 ? 0 : t < 4.6 ? -90 : -60;
  const headTurn = t > 36.4 && t < 50.8 ? -80 : t > 90.8 ? -80 : undefined;
  const headTilt = osc(t, 6.4, 8.2, 1.4, 6) + (t > 46.4 && t < 50.4 ? -8 : 0) + osc(t, 72.0, 74.6, 1.2, 6);
  const lean = k(t, [[4.6, 0], [4.9, 0], [5.3, 18], [5.6, 18], [5.9, 0], [79.8, 0], [80.4, 18], [81.0, 18], [81.4, 0], [92.6, 0], [93.0, 8], [96.6, 8], [97.0, 0]]);
  const expr = step<Expression>(t, [[0, 'happy'], [6.0, 'neutral'], [11.2, 'happy'], [36.8, 'surprised'], [38.4, 'happy'], [53.6, 'surprised'], [55.0, 'happy'],
    [71.4, 'neutral'], [77.4, 'happy'], [91.0, 'surprised'], [93.6, 'happy']]);
  const o: HumanOptions = {turn, headTurn, lean, walk, plantFeet: true, walkPhase: walkPhase(x, turn), expr, mouth: mouthFor('Yui', t, voice), blink: blinkAt(t, 1.9),
    bob: walk > 0.1 ? 0 : Math.sin(t * 2.1 + 1) * 2.5, headTilt, scarf: t >= SCARF_ON ? SCARF.color : undefined};
  const ctxL: Ctx = {key: 'yui', side: 'left', x, o}, ctxR: Ctx = {key: 'yui', side: 'right', x, o};
  // she faces left, so her right arm is the near one; the paper bag is set down beside her on arrival
  const right = armTrack(t, [[0, 'rest'], [4.9, {reach: [YUI_BAG_X, -70], hand: 'grip'}], [5.9, 'rest'], [6.6, {reach: [700, -320], hand: 'point'}], [8.8, 'rest'],
    [37.2, {reach: [BOX_X + 120, -200], hand: 'point'}], [39.6, 'rest'], [55.4, {reach: [950, -330], hand: 'grip'}], [57.4, 'lift'], [60.2, {reach: [x - 120, -440], hand: 'grip'}],
    [64.6, {reach: [x - 30, -470], hand: 'grip'}], [SCARF_ON + 0.2, 'rest'],
    [80.2, {reach: [YUI_BAG_X, -70], hand: 'grip'}], [CAKE_OUT, {reach: [x - 120, -380], hand: 'grip'}], [83.6, {reach: [955, -320], hand: 'grip'}], [86.2, 'rest'],
    [93.2, {reach: [BOX_X + 120, -200], hand: 'point'}], [95.8, 'rest']], ctxR, 0.4);
  const left = armTrack(t, [[0, 'rest'], [11.4, 'ask'], [13.6, 'rest'], [61.9, 'cheer'], [64.0, 'rest'], [72.0, 'ask'], [74.6, 'rest']], ctxL, 0.4);
  o.pose = {left, right};
  const {y, scale} = doorDepth(depth);
  return {x, y, scale, o, visible: t > 2.4};
}

// ---------- props on the move ----------
/** Where the ball is: in the box, in Haru's hand, then rolled toward Momo. */
export function ballAt(t: number): {where: 'box' | 'hand' | 'floor'; x: number; spin: number} {
  if (t < BALL_OUT) return {where: 'box', x: BOX_X, spin: 0};
  if (t < BALL_ROLL) return {where: 'hand', x: 0, spin: 0};
  const x = k(t, [[BALL_ROLL, BOX_X + 95], [33.8, 500]]);
  return {where: 'floor', x, spin: (x - BOX_X) * 1.7};
}

// ---------- Momo ----------
/** How far Momo rises out of the box (0 hidden, 1 head and shoulders out). */
export const momoRise = (t: number) => t < JUMP[1] ? 0 : k(t, [[35.8, 0.75], [36.6, 0.7], [46.0, 0.7], [46.6, 0.9], [50.6, 0.9], [51.4, 0.3], [89.8, 0.3], [90.6, 1.15], [96.0, 1.15], [96.6, 1.35]]);
export const boxWiggle = (t: number) => osc(t, 35.8, 36.6, 3.2, 3) + osc(t, 89.0, 90.6, 3.4, 3);
/** Momo out of the box: sitting by Haru, then the jump (x, y, options). */
export function momoFree(t: number): {x: number; y: number; o: CatOptions} | null {
  if (t >= JUMP[1]) return null;
  const blink = blinkAt(t, 2.7);
  if (t < JUMP[0] - 0.3) {
    // looks at the presents, then at the ball when it rolls up, then away
    const headTurn = t > 33.2 ? k(t, [[33.2, -10], [33.9, 70]]) : t > 26.6 && t < 29.4 ? -30 : -10;
    return {x: MOMO_HOME, y: 0, o: {pose: 'sit', turn: -30, headTurn, headTilt: t > 16.6 && t < 20.6 ? osc(t, 16.6, 20.6, 0.6, 10) : 0, expr: t > 33.9 ? 'neutral' : 'happy', blink}};
  }
  const p = Math.min(1, Math.max(0, (t - JUMP[0]) / (JUMP[1] - JUMP[0])));
  const x = MOMO_HOME + (BOX_X - MOMO_HOME) * p, y = -170 * Math.sin(Math.PI * p);
  return {x, y, o: {pose: 'stand', turn: -80, walk: 0.6, walkPhase: p * 3, expr: 'happy', blink: 0}};
}
function momoInBox(t: number): CatOptions {
  const cake = t > 90.6;
  return {pose: 'sit', turn: 10, headTurn: cake ? 40 : t > 46.4 && t < 50.6 ? -10 : 0, headTilt: osc(t, 46.8, 50.2, 0.8, 8) + (cake ? -6 : 0),
    expr: t < 37.0 ? 'surprised' : cake && t < 92.0 ? 'surprised' : 'happy', blink: t > 51.4 && t < 89.8 ? 1 : blinkAt(t, 2.7)};
}

// ---------- camera ----------
type CamKey = [number, number, number, number];
const CAM: CamKey[] = [
  [0, 570, 0.85, 0], [4.8, 570, 0.85, 0], [5.4, 610, 1.0, 0], [15.6, 610, 1.0, 0], [16.2, 390, 1.3, 0], [26.2, 390, 1.3, 0], [26.6, 320, 1.6, 30], [29.4, 320, 1.6, 30],
  [29.9, 390, 1.3, 0], [36.4, 390, 1.3, 0], [36.8, 390, 1.7, 40], [41.6, 390, 1.7, 40], [42.0, 390, 1.3, 0], [45.6, 390, 1.3, 0], [46.1, 400, 1.8, 60], [50.8, 400, 1.8, 60],
  [51.4, 760, 1.0, 0], [60.6, 760, 1.0, 0], [61.3, 1020, 1.35, 0], [66.6, 1020, 1.35, 0], [67.2, 900, 1.1, 0], [80.6, 900, 1.1, 0], [81.2, 1000, 1.3, 0], [86.8, 1000, 1.3, 0],
  [87.2, 880, 1.1, 0], [89.6, 880, 1.1, 0], [90.4, 640, 1.05, 0], [96.6, 640, 1.05, 0], [97.4, 620, 1.45, 30], [STORY_END, 620, 1.45, 30],
];
export function camera(t: number): {x: number; y: number; zoom: number} {
  const x = k(t, CAM.map(([tk, v]) => [tk, v])), zoom = k(t, CAM.map(([tk, , z]) => [tk, z])), lift = k(t, CAM.map(([tk, , , l]) => [tk, l]));
  return {x, y: 40 - 230 / zoom - 160 * Math.min(1, Math.max(0, (zoom - 0.8) / 0.5)) - lift, zoom};
}

// ---------- marks, sound words, cards ----------
const popIn = (t: number, a: number, b: number) => t < a || t > b ? 0 : backOut((t - a) / 0.3) * Math.min(1, (b - t) / 0.25);
function marks(t: number, H: Actor, Y: Actor): SvgNode[] {
  const n: SvgNode[] = [];
  if (t > 1.0 && t < 5.0) n.push(...sparkles(H.x + 150, -420, t, popIn(t, 1.0, 5.0)));
  if (t > 25.0 && t < 26.6) n.push(...sparkles(BOX_X, -200, t, popIn(t, 25.0, 26.6)));
  n.push(...exclaim(Y.x - 90, -470, popIn(t, 36.8, 38.4), '#FF8C32'));                         // あ！
  if (t > 42.2 && t < 45.0) n.push(...questions(H.x + 120, -440, t, popIn(t, 42.2, 45.0)));
  if (t > 46.6 && t < 50.4) n.push(...hearts(BOX_X + 60, -260, t, popIn(t, 46.6, 50.4)));
  if (t > 61.8 && t < 64.6) n.push(...sparkles(Y.x - 60, -520, t, popIn(t, 61.8, 64.6)));
  n.push(...exclaim(BOX_X + 110, -330, popIn(t, 90.8, 92.2), '#FF8C32'));                      // Momo spots the cake
  n.push(...sweat(H.x + 110, -560, popIn(t, 97.2, 101.6), t));
  return n;
}
/** Sound words (katakana onomatopoeia, pending fluent review). */
export const SOUND_WORDS = [
  {ja: 'コロコロ', en: 'roll', at: 32.8, until: 34.2, world: [470, -150] as P, color: '#E8364F', rot: -6},
  {ja: 'ピョン', en: 'hop', at: 35.0, until: 36.2, world: [MOMO_HOME - 40, -330] as P, color: '#7A5AC8', rot: 8},
  {ja: 'ガサガサ', en: 'rustle', at: 89.0, until: 90.6, world: [BOX_X + 10, -260] as P, color: '#7A5AC8', rot: -8},
];
/** One small cake on a card when ひとつ is said. */
export function wordCards(voice?: Voice): WordCard[] {
  const at = kwTime(15, 'ひとつ', voice);
  return [{ja: 'ひとつ', romaji: 'hitotsu', icon: {node: g([drawCake(1.1)], {transform: 'translate(0 40)'})}, at, until: at + 3.2, pulses: []}];
}
const toScreen = (wx: number, wy: number, cam: {x: number; y: number; zoom: number}): [number, number] => [WIDTH / 2 + (wx - cam.x) * cam.zoom, HEIGHT / 2 + (wy - cam.y) * cam.zoom];
export function overlay(t: number, voice?: Voice): SvgNode[] {
  const cam = camera(t), n: SvgNode[] = [];
  n.push(...titleBanner(t, 0.3, 4.1, 'なにが ほしいですか？', 'What Do You Want?', 'Episode 6'));
  for (const w of SOUND_WORDS) { const [sx, sy] = toScreen(w.world[0], w.world[1], cam); n.push(...soundWord(w.ja, sx, sy, t, w.at, w.until, w.color, w.rot)); }
  const [fx, fy] = toScreen(BOX_X, -200, cam);
  n.push(...focusLines(fx, fy, t, 90.8, 92.4));
  for (const c of wordCards(voice)) n.push(...wordCard(c, t));
  return n;
}

// ---------- the frame ----------
function person(A: Actor, key: 'haru' | 'yui', held: {left?: SvgNode[]; right?: SvgNode[]} = {}): SvgNode[] {
  return A.visible ? [g([drawHuman(key, {...A.o, held})], {transform: `translate(${A.x.toFixed(1)} ${A.y.toFixed(1)})${A.scale !== 1 ? ` scale(${A.scale.toFixed(3)})` : ''}`})] : [];
}
/** The open box on the floor with Momo inside it (clipped at the box's rim, rising by momoRise). */
function boxWithMomo(t: number, hl: number): SvgNode {
  const lidOn = t < LID_OFF, parts = giftBoxParts(lidOn), rise = momoRise(t), ball = ballAt(t);
  const inside: SvgNode[] = [];
  if (ball.where === 'box' && !lidOn) inside.push(g([drawBall(30)], {transform: `translate(20 ${-GIFT.h + 40})`}));
  if (rise > 0) inside.push(h('clipPath', {id: 'momo-in-box'}, [h('rect', {x: -260, y: -600, width: 520, height: 600 - GIFT.h + 30})]),
    g([g([drawCat(momoInBox(t))], {transform: `translate(0 ${(-70 + 140 * (1 - rise)).toFixed(1)})`})], {'clip-path': 'url(#momo-in-box)'}));
  const lid = lidOn ? [g([drawGiftLid()], {transform: `translate(0 ${-GIFT.h + 6})`})] : [];
  return g([...outlined([...parts.back, ...inside, ...parts.front, ...lid], hl)], {transform: `translate(${BOX_X} 0) rotate(${boxWiggle(t).toFixed(1)} 0 0)`});
}
export function sceneAt(t: number, voice?: Voice): SvgNode {
  const cam = camera(t), H = haru(t, voice), Y = yui(t, voice), hl = (target: string) => highlight(t, target, voice);
  const doorOpen = k(t, [[2.0, 0], [2.6, 1], [3.6, 1], [4.2, 0]]);
  const yuiInDoor = Y.y < -5, ball = ballAt(t), M = momoFree(t);
  // what each hand holds
  const lidInHand = t > 24.6 && t < 25.5 ? [g([drawGiftLid()], {transform: 'translate(0 20) scale(0.9)'})] : undefined;
  const haruLeft = t < BOX_DOWN ? [g([drawGiftBox(0.62)], {transform: 'translate(0 40)'})] : lidInHand ?? (ball.where === 'hand' ? outlined([g([drawBall(30)], {transform: 'translate(0 30)'})], hl('ball'))
    : t > 53.1 && t < 56.9 ? [drawParcel()] : t >= CAKE_GIVEN ? [g([drawCake(0.8)], {transform: 'translate(0 14)'})] : undefined);
  const yuiRight = t > 56.9 && t < 60.4 ? [drawParcel()] : t >= 60.4 && t < SCARF_ON ? outlined([drawScarfHanging(Math.sin(t * 3) * 6)], hl('scarf'))
    : t >= CAKE_OUT && t < CAKE_GIVEN ? [g([drawCake(0.8)], {transform: 'translate(0 14)'})] : undefined;
  const bagOnFloor = t > 5.4 || !Y.visible;
  const world: SvgNode[] = [
    drawRoom([]), drawDoor(doorOpen), ...(yuiInDoor ? person(Y, 'yui') : []),
    g([drawTree(t * 0.4)], {transform: `translate(${TREE_X} -100)`}),
    drawDesk(), ...(t < 52.9 ? [g([drawParcel()], {transform: `translate(${PARCEL_AT[0]} ${DESK.top + 16})`})] : []), drawChair('all'),
    ...(t > LID_OFF + 1.1 ? [g([drawGiftLid()], {transform: 'translate(250 0)'})] : []),
    ...(bagOnFloor && Y.visible ? [g([drawPaperBag()], {transform: `translate(${YUI_BAG_X} -128)`})] : []),
    contactShadow(H.x, 86), ...(Y.visible && !yuiInDoor ? [contactShadow(Y.x, 80)] : []),
    ...(t >= BOX_DOWN ? [contactShadow(BOX_X, 100), boxWithMomo(t, hl('box'))] : []),
    ...(ball.where === 'floor' ? [contactShadow(ball.x, 30), outlined([g([drawBall(30, ball.spin)], {transform: `translate(${ball.x.toFixed(1)} 0)`})], hl('ball'))].flat() : []),
    ...(M ? [contactShadow(M.x, 100 * CAT_SCALE * (1 + M.y / 400)), g([drawCat(M.o)], {transform: `translate(${M.x.toFixed(1)} ${M.y.toFixed(1)})`})] : []),
    ...person(H, 'haru', {left: haruLeft}),
    ...(yuiInDoor ? [] : person(Y, 'yui', {right: yuiRight, left: bagOnFloor ? undefined : [g([drawPaperBag()], {transform: 'translate(0 -10) scale(0.8)'})]})),
    ...marks(t, H, Y),
  ];
  return g(world, {transform: `translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${cam.zoom.toFixed(4)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`});
}
export function frameSvg(t: number, voice?: Voice, width = WIDTH, height = HEIGHT): string {
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: `0 0 ${WIDTH} ${HEIGHT}`}, [h('defs', {}, [highlightFilter()]), sceneAt(t, voice), ...overlay(t, voice)]));
}

/** Sound effects (original, engine/scripts/make-sfx.py), each about 6 dB under the dialogue. */
export const SFX = [
  {file: 'sfx/door-open.wav', at: 2.0, volume: 0.14}, {file: 'sfx/twinkle.wav', at: 24.4, volume: 0.12},
  {file: 'sfx/rustle.wav', at: 35.8, volume: 0.16}, {file: 'sfx/twinkle.wav', at: 60.4, volume: 0.1}, {file: 'sfx/rustle.wav', at: 89.0, volume: 0.16},
];
export {wordTime};
