// Episode 9: さむいですね (It's Cold!) — timeline as pure functions of time. One set: Episode 2's street outside the konbini
// (rig/store.ts drawStoreExterior) in winter, with falling snow (rig/winter.ts). Story: Haru and Yui walk in the cold; it starts
// to snow; they buy warm cocoa at the konbini; Momo has followed them (paw prints in the snow); Yui wraps her scarf around
// Momo, and then she is the cold one. Brief: episodes/009-cold/BRIEF.md.
import {h, g, toSvg, type SvgNode} from '../rig/svg.ts';
import type {P} from '../rig/geometry.ts';
import {drawHuman, type HumanOptions} from '../rig/body.ts';
import {drawCat, type CatOptions} from '../rig/cat.ts';
import {highlightFilter, outlined} from '../rig/props.ts';
import {contactShadow} from '../rig/set.ts';
import {drawStoreExterior, STREET} from '../rig/store.ts';
import {SCARF, drawScarfHanging} from '../rig/gifts.ts';
import {drawSnowfall, drawSnowGround, drawWinterSky, drawPawPrint, drawCocoa, drawCatScarf, drawSnowCap} from '../rig/winter.ts';
import {CAT_SCALE} from '../rig/style.ts';
import type {Actor} from '../rig/haruBag.ts';
import type {Expression, MouthShape} from '../rig/head.ts';
import {exclaim, soundWord, sparkles, sweat, hearts, titleBanner, wordCard, backOut, type WordCard} from '../fx/manga.ts';
import {plainText, readingText} from '../kanjiPolicy.ts';
import {spokenSeconds} from '../visemes.ts';
import {k, step, walking, blinkAt, wordTime, highlight as hlFor, type Keys, type Cue, type Keyword, type Voice} from '../sequence/catClue.ts';
import {armTrack, osc, doorDepth, mouthFor as mouthFrom, walkPhase, type Ctx} from '../sequence/staging.ts';

export const FPS = 30, WIDTH = 1920, HEIGHT = 1080;
export const STORY_END = 93.0;
export const SCENE_BOUNDS = {x0: STREET.x0, x1: STREET.x1, top: STREET.top, bottom: STREET.bottom};

// ---------- script (text identical to dialogue.kana-draft.json; tests check this) ----------
const cue = (id: number, speaker: Cue['speaker'], jaRuby: string, en: string, start: number, end: number, keywords: Keyword[] = []): Cue =>
  ({id, speaker, jaRuby, ja: plainText(jaRuby), en, start, end, speech: Math.round((start + 0.6) * 10) / 10, keywords});
export const CUES: Cue[] = [
  cue(1, 'Haru', 'さむいですね！', "It's cold, isn't it!", 5.5, 8.6, [{ja: 'さむい', en: 'cold'}]),
  cue(2, 'Yui', 'はい、とても さむいですね。', "Yes, it's very cold.", 9.0, 13.7, [{ja: 'とても', en: 'very'}, {ja: 'さむい', en: 'cold'}]),
  cue(3, 'Haru', 'あ、ゆきです！', "Oh, it's snowing!", 14.5, 17.7, [{ja: 'ゆき', en: 'snowing'}]),
  cue(4, 'Yui', 'わあ、きれい！', 'Wow, how pretty!', 18.1, 21.8, [{ja: 'きれい', en: 'pretty'}]),
  cue(5, 'Haru', 'でも… さむい！', "But... it's cold!", 22.4, 25.8, [{ja: 'でも', en: 'But'}, {ja: 'さむい', en: 'cold'}]),
  cue(6, 'Yui', 'コンビニで あたたかい のみものを かいましょう。', "Let's buy a warm drink at the konbini.", 26.2, 33.7,
    [{ja: 'コンビニ', en: 'konbini', target: 'store'}, {ja: 'あたたかい', en: 'warm'}, {ja: 'のみもの', en: 'drink'}, {ja: 'かいましょう', en: "Let's buy"}]),
  cue(7, 'Haru', 'いいですね！', 'Good idea!', 34.1, 37.2),
  cue(8, 'Yui', 'はい、あたたかい ココアです。', 'Here, a warm cocoa.', 44.2, 48.9, [{ja: 'あたたかい', en: 'warm'}, {ja: 'ココア', en: 'cocoa', target: 'cocoa'}]),
  cue(9, 'Haru', 'ありがとう！ あたたかい！', "Thanks! It's warm!", 49.3, 53.3, [{ja: 'ありがとう', en: 'Thanks'}, {ja: 'あたたかい', en: 'warm'}]),
  cue(10, 'Yui', 'あ… ハルさん、うしろ！', 'Oh... Haru, behind you!', 54.7, 59.8, [{ja: 'うしろ', en: 'behind you', target: 'momo'}]),
  cue(11, 'Haru', 'モモちゃん！？', 'Momo!?', 60.4, 63.5, [{ja: 'モモちゃん', en: 'Momo'}]),
  cue(12, 'Yui', 'モモちゃんも さむいですね。', "Momo's cold too.", 63.9, 68.0, [{ja: 'モモちゃん', en: 'Momo'}, {ja: 'さむい', en: 'cold'}]),
  cue(13, 'Yui', 'はい、どうぞ。', 'Here you go.', 68.6, 72.2, [{ja: 'どうぞ', en: 'Here you go'}]),
  cue(14, 'Haru', 'モモちゃん、あたたかいですか？', 'Momo, are you warm?', 73.8, 78.1, [{ja: 'あたたかい', en: 'warm'}]),
  cue(15, 'Yui', '…でも、わたしは さむいです！', "...But now I'm cold!", 79.1, 83.7, [{ja: 'わたし', en: 'I'}, {ja: 'さむい', en: 'cold'}]),
  cue(16, 'Haru', 'ははは。いえに かえりましょう！', "Ha ha. Let's go home!", 84.3, 89.2, [{ja: 'いえ', en: 'home'}, {ja: 'かえりましょう', en: "Let's go"}]),
];
/** Draft synthesis lengths (public/audio/ep9/timing.json) used to plan caption holds without the audio present. */
export const PLANNED_SPEECH: Record<number, number> = {1: 0.97, 2: 2.73, 3: 1.27, 4: 1.75, 5: 1.49, 6: 3.91, 7: 0.83, 8: 2.75, 9: 2.04, 10: 3.1, 11: 0.94,
  12: 2.17, 13: 1.66, 14: 2.4, 15: 2.65, 16: 2.95};
export const speechEnd = (c: Cue, voice?: Voice) => c.speech + (voice?.[c.id]?.duration ?? PLANNED_SPEECH[c.id] ?? spokenSeconds(readingText(c.jaRuby)));
export const highlight = (t: number, target: string, voice?: Voice) => hlFor(t, target, voice, CUES);
const mouthFor = (speaker: Cue['speaker'], t: number, voice?: Voice) => mouthFrom(CUES, speechEnd, speaker, t, voice);
const kwTime = (id: number, ja: string, voice?: Voice) => { const c = CUES.find(c => c.id === id)!; return wordTime(c, c.keywords.find(kw => kw.ja === ja)!, voice); };

// ---------- places and beats ----------
const DOOR_X = STREET.door.x;
export const HARU_SPOT = 650, YUI_SPOT = 1050, MOMO_SPOT = 230;
/** Snow starts on line 3 (あ、ゆきです), the ground whitens over the episode. */
export const SNOW_START = 14.9;
/** Into the konbini and out again with the cocoa (the doors stay open while they pass). */
export const IN = [38.0, 39.4] as const, OUT = [42.0, 43.4] as const;
/** The can passes to Haru on line 8; Yui's scarf goes on Momo on line 13. */
export const CAN_GIVEN = 46.4, SCARF_OFF = 69.6, SCARF_ON_MOMO = 71.2;
/** Momo follows their tracks in from the left, arriving behind Haru before line 10. */
export const MOMO_WALK = [48.8, 54.4] as const;
/** Everyone sets off home after line 16. */
export const HOME = 88.4;

// ---------- Haru ----------
const HARU_X: Keys = [[0, -700], [5.0, 450], [37.4, 450], [IN[0], DOOR_X - 40], [OUT[1], DOOR_X - 40], [44.0, HARU_SPOT], [HOME, HARU_SPOT], [STORY_END, HARU_SPOT - 1000]];
export function haru(t: number, voice?: Voice): Actor {
  const x = k(t, HARU_X), walk = walking(t, HARU_X, 110);
  const shiver = osc(t, 22.6, 25.4, 9, 5) + osc(t, 6.0, 7.6, 9, 3);
  const depth = k(t, [[IN[0], 0], [IN[1], 1], [OUT[0], 1], [OUT[1], 0]]);
  const turn = t >= HOME ? -60 : t > 37.4 && t < IN[1] ? 20 : t > OUT[0] && t < OUT[1] ? -20 : t > 60.4 && t < 84.0 ? -60 : 60;
  const headTurn = t > 54.8 && t < 60.4 ? osc(t, 54.8, 60.4, 0.5, 10) + 40 : t > 84.0 && t < HOME ? 60 : undefined;
  const headTilt = (t > 15.0 && t < 17.6 ? -14 : 0) + (t > 49.6 && t < 52.8 ? 14 : 0) + (t > 84.4 && t < 87.6 ? osc(t, 84.4, 87.6, 2.4, 6) : 0);
  const expr = step<Expression>(t, [[0, 'worried'], [9.8, 'neutral'], [15.0, 'surprised'], [16.4, 'happy'], [22.6, 'worried'], [26.8, 'neutral'], [34.2, 'happy'],
    [49.4, 'happy'], [55.0, 'neutral'], [60.5, 'surprised'], [62.2, 'happy'], [79.4, 'surprised'], [84.4, 'happy']]);
  const mouth: MouthShape | undefined = mouthFor('Haru', t, voice);
  const o: HumanOptions = {turn, headTurn, walk, walkPhase: walkPhase(x, turn), expr, mouth, blink: blinkAt(t, 0.4), bob: walk > 0.1 ? 0 : Math.sin(t * 2.1) * 2, headTilt, plantFeet: true};
  const ctxL: Ctx = {key: 'haru', side: 'left', x, o}, ctxR: Ctx = {key: 'haru', side: 'right', x, o};
  // facing right his left arm is the near one (it takes the can); arms hug the body while he shivers
  const left = armTrack(t, [[0, {reach: [x + 30, -280], hand: 'fist'}], [5.2, 'rest'], [6.0, {reach: [x + 40, -300], hand: 'fist'}], [8.0, 'rest'],
    [22.4, {reach: [x + 40, -300], hand: 'fist'}], [25.6, 'rest'], [45.8, {reach: [x + 140, -330], hand: 'grip'}], [CAN_GIVEN + 0.4, 'lift'],
    [49.8, {reach: [x + 70, -400], hand: 'grip'}], [53.0, 'lift']], ctxL, 0.4);
  const right = armTrack(t, [[0, {reach: [x + 10, -290], hand: 'fist'}], [5.2, 'rest'], [22.4, {reach: [x + 20, -310], hand: 'fist'}], [25.6, 'rest'],
    [34.2, 'cheer'], [36.0, 'rest'], [84.6, 'ask'], [87.4, 'rest']], ctxR, 0.4);
  o.pose = {left, right};
  const {y, scale} = doorDepth(depth);
  return {x: x + shiver, y, scale, o, visible: depth < 0.98};
}

// ---------- Yui ----------
const YUI_X: Keys = [[0, -350], [5.0, 850], [37.4, 850], [IN[0] - 0.2, DOOR_X + 40], [OUT[1] - 0.2, DOOR_X + 40], [43.8, YUI_SPOT], [64.0, YUI_SPOT], [65.4, MOMO_SPOT + 200],
  [HOME, MOMO_SPOT + 200], [STORY_END, MOMO_SPOT - 800]];
export function yui(t: number, voice?: Voice): Actor {
  const x = k(t, YUI_X), walk = walking(t, YUI_X, 110);
  const depth = k(t, [[IN[0] - 0.2, 0], [IN[1] - 0.2, 1], [OUT[0] - 0.2, 1], [OUT[1] - 0.2, 0]]);
  const shiver = osc(t, 79.6, 83.4, 9, 5);
  const turn = t < 5.0 ? 60 : t > 26.6 && t < 31.0 ? 50 : t > 37.2 && t < IN[1] ? 20 : t > OUT[0] && t < OUT[1] ? -20 : t >= HOME ? -60 : -60;
  const headTurn = t > 15.0 && t < 21.8 ? -40 : undefined;
  const headTilt = (t > 15.0 && t < 21.6 ? -12 : 0) + osc(t, 9.6, 12.2, 1.2, 5) + (t > 74.0 && t < 78.0 ? 8 : 0);
  const crouch = k(t, [[65.4, 0], [66.0, 0.6], [77.6, 0.6], [78.4, 0]]);
  const lean = k(t, [[44.6, 0], [45.0, 10], [46.6, 10], [47.0, 0]]);
  const expr = step<Expression>(t, [[0, 'happy'], [15.2, 'surprised'], [16.2, 'happy'], [26.8, 'happy'], [54.8, 'surprised'], [56.4, 'neutral'], [64.4, 'happy'],
    [79.2, 'worried'], [84.6, 'happy']]);
  const scarfOn = t < SCARF_OFF;
  const o: HumanOptions = {turn, headTurn, crouch, lean, walk, plantFeet: true, walkPhase: walkPhase(x, turn), expr, mouth: mouthFor('Yui', t, voice), blink: blinkAt(t, 1.9),
    bob: walk > 0.1 ? 0 : Math.sin(t * 2.1 + 1) * 2.5, headTilt, scarf: scarfOn ? SCARF.color : undefined};
  const ctxL: Ctx = {key: 'yui', side: 'left', x, o}, ctxR: Ctx = {key: 'yui', side: 'right', x, o};
  // facing left her right arm is the near one (catches a flake, points, gives the can and the scarf)
  const right = armTrack(t, [[0, 'rest'], [18.6, 'ask'], [21.4, 'rest'], [26.8, {reach: [x + 260, -480], hand: 'point'}], [30.6, 'rest'],
    [OUT[1], 'lift'], [44.8, {reach: [x - 170, -330], hand: 'grip'}], [CAN_GIVEN + 0.2, 'rest'],
    [55.2, {reach: [x - 240, -260], hand: 'point'}], [58.2, 'rest'], [69.0, {reach: [x - 10, -440], hand: 'grip'}], [69.8, {reach: [x - 100, -300], hand: 'grip'}],
    [70.4, {reach: [MOMO_SPOT + 20, -150], hand: 'grip'}], [SCARF_ON_MOMO + 0.2, 'rest'], [80.0, {reach: [x - 10, -320], hand: 'fist'}], [83.4, 'rest']], ctxR, 0.4);
  const left = armTrack(t, [[0, 'rest'], [OUT[1], 'lift'], [80.0, {reach: [x - 30, -300], hand: 'fist'}], [83.4, 'lift']], ctxL, 0.4);
  o.pose = {left, right};
  const {y, scale} = doorDepth(depth);
  return {x: x + shiver, y, scale, o, visible: depth < 0.98};
}
/** Who holds which can: Yui carries both out (one per hand), gives Haru his on line 8. */
export const cansAt = (t: number) => ({yuiRight: t >= OUT[0] && t < CAN_GIVEN, yuiLeft: t >= OUT[0], haru: t >= CAN_GIVEN});

// ---------- Momo ----------
/** Momo: walks in along their tracks, sits behind Haru shivering with snow on her head, then snug in Yui's scarf. */
export function momo(t: number): {x: number; y: number; o: CatOptions; visible: boolean; snow: boolean; scarf: boolean} {
  if (t < MOMO_WALK[0]) return {x: -2300, y: 0, o: {}, visible: false, snow: false, scarf: false};
  if (t < HOME + 0.6) {
    if (t < MOMO_WALK[1]) {
      const p = (t - MOMO_WALK[0]) / (MOMO_WALK[1] - MOMO_WALK[0]);
      return {x: -1300 + (MOMO_SPOT + 1300) * p, y: 0, o: {pose: 'stand', turn: 80, walk: 1, walkPhase: p * 18, expr: 'neutral', blink: blinkAt(t, 2.7)}, visible: true, snow: true, scarf: false};
    }
    const snug = t >= SCARF_ON_MOMO, shiver = snug ? 0 : osc(t, 55.0, SCARF_ON_MOMO, 8, 3);
    return {x: MOMO_SPOT + shiver, y: 0, o: {pose: 'sit', turn: 30, headTurn: t > 60.5 && t < 64.0 ? 50 : t > 65.8 && !snug ? 10 : 30, headTilt: snug ? osc(t, 72.0, 78.0, 0.7, 8) : 0,
      expr: snug ? 'happy' : t > 60.4 && t < 62.0 ? 'surprised' : 'worried', blink: snug ? 0 : blinkAt(t, 2.7)}, visible: true, snow: !snug, scarf: snug};
  }
  const p = Math.min(1, (t - HOME - 0.6) / (STORY_END - HOME - 0.6));
  return {x: MOMO_SPOT - 1000 * p, y: 0, o: {pose: 'stand', turn: -80, walk: 1, walkPhase: p * 14, expr: 'happy', blink: 0}, visible: true, snow: false, scarf: true};
}
/** Paw prints left on the snow along Momo's path (only where she has already walked). */
export function pawPrints(t: number): P[] {
  const m = momo(t), out: P[] = [];
  if (!m.visible || t < MOMO_WALK[0]) return out;
  const reach = t < MOMO_WALK[1] ? m.x : MOMO_SPOT;
  for (let x = -1350, i = 0; x < reach - 40; x += 46, i++) out.push([x, 18 + (i % 2) * 16]);
  return out;
}

// ---------- camera ----------
type CamKey = [number, number, number, number];
const CAM: CamKey[] = [
  [0, 500, 0.8, 0], [5.2, 500, 0.8, 0], [5.8, 650, 1.1, 0], [14.6, 650, 1.1, 0], [15.1, 650, 0.95, 90], [17.8, 650, 0.95, 90], [18.3, 700, 1.1, 0], [26.4, 700, 1.1, 0],
  [27.0, 880, 0.9, 0], [33.8, 880, 0.9, 0], [34.4, 860, 1.0, 0], [37.4, 860, 1.0, 0], [38.2, 980, 0.9, 0], [43.6, 980, 0.9, 0], [44.4, 850, 1.15, 0], [54.6, 850, 1.15, 0],
  [55.4, 450, 0.9, 0], [60.2, 450, 0.9, 0], [60.8, 400, 1.25, 0], [72.6, 400, 1.25, 0], [73.4, 330, 1.5, 0], [78.4, 330, 1.5, 0], [79.0, 440, 1.2, 0],
  [HOME, 440, 1.2, 0], [STORY_END, 100, 1.0, 0],
];
export function camera(t: number): {x: number; y: number; zoom: number} {
  const x = k(t, CAM.map(([tk, v]) => [tk, v])), zoom = k(t, CAM.map(([tk, , z]) => [tk, z])), lift = k(t, CAM.map(([tk, , , l]) => [tk, l]));
  return {x, y: 40 - 230 / zoom - 160 * Math.min(1, Math.max(0, (zoom - 0.8) / 0.5)) - lift, zoom};
}

// ---------- marks, sound words, cards ----------
const popIn = (t: number, a: number, b: number) => t < a || t > b ? 0 : backOut((t - a) / 0.3) * Math.min(1, (b - t) / 0.25);
function marks(t: number, H: Actor, Y: Actor): SvgNode[] {
  const n: SvgNode[] = [];
  n.push(...exclaim(H.x + 100, -480, popIn(t, 15.0, 16.4), '#FF8C32'));
  if (t > 18.6 && t < 21.4) n.push(...sparkles(Y.x - 150, -420, t, popIn(t, 18.6, 21.4)));
  if (t > 50.0 && t < 53.0) n.push(...hearts(H.x + 90, -520, t, popIn(t, 50.0, 53.0)));
  n.push(...exclaim(Y.x - 80, -470, popIn(t, 54.8, 56.4), '#FF8C32'));
  n.push(...exclaim(H.x - 90, -480, popIn(t, 60.5, 62.0), '#FF8C32'));
  if (t > 74.2 && t < 77.8) n.push(...hearts(MOMO_SPOT + 20, -230, t, popIn(t, 74.2, 77.8)));
  n.push(...sweat(Y.x - 90, -560, popIn(t, 80.0, 83.4), t));
  return n;
}
/** Sound words (katakana onomatopoeia, pending fluent review). */
export const SOUND_WORDS = [
  {ja: 'ブルブル', en: 'shiver', at: 22.6, until: 25.4, world: [600, -560] as P, color: '#5B8DEF', rot: -8},
  {ja: 'ヒラヒラ', en: 'flakes drifting', at: 15.2, until: 17.6, world: [650, -860] as P, color: '#7AA7E8', rot: 6},
  {ja: 'ブルブル', en: 'shiver', at: 60.8, until: 63.4, world: [MOMO_SPOT + 60, -290] as P, color: '#5B8DEF', rot: 8},
  {ja: 'ゴロゴロ', en: 'purr', at: 74.4, until: 77.6, world: [MOMO_SPOT - 170, -250] as P, color: '#E8505B', rot: -6},
  {ja: 'ブルブル', en: 'shiver', at: 79.8, until: 83.2, world: [MOMO_SPOT + 200, -600] as P, color: '#5B8DEF', rot: -8},
];
/** The cocoa on a card when ココア is said. */
export function wordCards(voice?: Voice): WordCard[] {
  const a = kwTime(8, 'ココア', voice);
  return [{ja: 'ココア', romaji: 'kokoa', icon: {node: g([drawCocoa(t0Steam)], {transform: 'translate(0 40) scale(1.6)'})}, at: a, until: a + 3.2, pulses: []}];
}
const t0Steam = 0.5;
const toScreen = (wx: number, wy: number, cam: {x: number; y: number; zoom: number}): [number, number] => [WIDTH / 2 + (wx - cam.x) * cam.zoom, HEIGHT / 2 + (wy - cam.y) * cam.zoom];
export function overlay(t: number, voice?: Voice): SvgNode[] {
  const cam = camera(t), n: SvgNode[] = [];
  n.push(...titleBanner(t, 0.3, 4.1, 'さむいですね', "It's Cold!", 'Episode 9'));
  for (const w of SOUND_WORDS) { const [sx, sy] = toScreen(w.world[0], w.world[1], cam); n.push(...soundWord(w.ja, sx, sy, t, w.at, w.until, w.color, w.rot)); }
  for (const c of wordCards(voice)) n.push(...wordCard(c, t));
  return n;
}

// ---------- the frame ----------
function person(A: Actor, key: 'haru' | 'yui', held: {left?: SvgNode[]; right?: SvgNode[]} = {}): SvgNode[] {
  return A.visible ? [g([drawHuman(key, {...A.o, held})], {transform: `translate(${A.x.toFixed(1)} ${A.y.toFixed(1)})${A.scale !== 1 ? ` scale(${A.scale.toFixed(3)})` : ''}`})] : [];
}
/** Snow intensity: light before line 3, full from a second after. */
export const snowAt = (t: number) => k(t, [[SNOW_START, 0], [SNOW_START + 1.2, 1]]);
export function sceneAt(t: number, voice?: Voice): SvgNode {
  const cam = camera(t), H = haru(t, voice), Y = yui(t, voice), M = momo(t), hl = (target: string) => highlight(t, target, voice);
  const doorOpen = k(t, [[37.6, 0], [38.2, 1], [IN[1] + 0.2, 1], [IN[1] + 0.8, 0], [OUT[0] - 0.6, 0], [OUT[0], 1], [OUT[1] + 0.2, 1], [OUT[1] + 0.8, 0]]);
  const inDoor = (A: Actor) => A.y < -5;
  const cans = cansAt(t), steam = (dx: number) => g([drawCocoa(t + dx)], {transform: 'translate(0 22)'});
  const yuiRight = cans.yuiRight ? outlined([steam(0)], hl('cocoa')) : t >= SCARF_OFF - 0.2 && t < SCARF_ON_MOMO ? [drawScarfHanging(Math.sin(t * 3) * 5)] : undefined;
  const yuiLeft = cans.yuiLeft && (t < 69.0 || t > SCARF_ON_MOMO + 0.4) && !(t > 79.8 && t < 83.4) ? [steam(0.7)] : undefined;
  const haruLeft = cans.haru ? outlined([steam(1.3)], t < CAN_GIVEN + 1.5 ? hl('cocoa') : 0) : undefined;
  const momoNodes: SvgNode[] = M.visible ? [contactShadow(M.x, 100 * CAT_SCALE), ...outlined([g([drawCat(M.o), ...(M.snow && M.o.pose === 'sit' ? [drawSnowCap()] : []), ...(M.scarf && M.o.pose === 'sit' ? [drawCatScarf(t)] : [])],
    {transform: `translate(${M.x.toFixed(1)} ${M.y.toFixed(1)})`})], hl('momo'))] : [];
  const world: SvgNode[] = [
    ...outlined([drawStoreExterior(doorOpen)], hl('store')), drawWinterSky(), drawSnowGround(k(t, [[0, 0.25], [SNOW_START, 0.3], [50, 0.75]])),
    ...pawPrints(t).map(([x, y]) => g([drawPawPrint()], {transform: `translate(${x} ${y})`})),
    ...(inDoor(H) ? person(H, 'haru', {left: haruLeft}) : []), ...(inDoor(Y) ? person(Y, 'yui', {right: yuiRight, left: yuiLeft}) : []),
    ...(H.visible && !inDoor(H) ? [contactShadow(H.x, 86)] : []), ...(Y.visible && !inDoor(Y) ? [contactShadow(Y.x, 80)] : []),
    ...momoNodes,
    ...(inDoor(H) ? [] : person(H, 'haru', {left: haruLeft})), ...(inDoor(Y) ? [] : person(Y, 'yui', {right: yuiRight, left: yuiLeft})),
    drawSnowfall(t, snowAt(t), 0.35), ...marks(t, H, Y),
  ];
  return g(world, {transform: `translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${cam.zoom.toFixed(4)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`});
}
export function frameSvg(t: number, voice?: Voice, width = WIDTH, height = HEIGHT): string {
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: `0 0 ${WIDTH} ${HEIGHT}`}, [h('defs', {}, [highlightFilter()]), sceneAt(t, voice), ...overlay(t, voice)]));
}

/** Sound effects (original, engine/scripts/make-sfx.py), each about 6 dB under the dialogue. */
export const SFX = [
  {file: 'sfx/auto-door.wav', at: 37.6, volume: 0.12}, {file: 'sfx/store-chime.wav', at: 38.2, volume: 0.1},
  {file: 'sfx/auto-door.wav', at: OUT[0] - 0.6, volume: 0.12}, {file: 'sfx/rustle.wav', at: SCARF_OFF, volume: 0.12},
];
export {wordTime};
