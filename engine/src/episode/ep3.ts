// Episode 3: いま なんじですか？ (What Time Is It?) — timeline as pure functions of time.
// Built straight through as an owner-requested no-gate test (2026-12-09). Set: Haru's room (Episode 1).
// Story: Yui calls for the 4 o'clock movie; Haru's wall clock has stopped at 1:00; it is really 3:35; a rush to leave,
// and Momo has climbed into Haru's bag again. Shot notes: episodes/003-what-time/SHOT-PLAN.md.
import {h, g, toSvg, type SvgNode} from '../rig/svg.ts';
import type {P} from '../rig/geometry.ts';
import {lerp} from '../rig/geometry.ts';
import {drawHuman, type HumanOptions} from '../rig/body.ts';
import {drawCat, type CatOptions} from '../rig/cat.ts';
import {drawChair, drawClock, drawDesk, drawKeys, drawNotebook, drawPhone, drawTickets, drawWallet, highlightFilter, outlined, shoulderBagParts, CHAIR} from '../rig/props.ts';
import {drawRoom, drawDoor, drawDoorbell, contactShadow, DOOR, ROOM_CLOCK} from '../rig/set.ts';
import {drawHaruWithBag, bagPoint, type Actor} from '../rig/haruBag.ts';
import {CAT_SCALE} from '../rig/style.ts';
import type {Expression} from '../rig/head.ts';
import {exclaim, focusLines, hearts, soundWord, sparkles, sweat, titleBanner, wordCard, backOut, type WordCard} from '../fx/manga.ts';
import {plainText, readingText} from '../kanjiPolicy.ts';
import {spokenSeconds} from '../visemes.ts';
import {k, step, smoother, walking, blinkAt, wordTime, highlight as hlFor, type Keys, type Cue, type Keyword, type Voice} from '../sequence/catClue.ts';
import {armTrack, osc, doorDepth, mouthFor as mouthFrom, walkPhase, type Ctx} from '../sequence/staging.ts';

export const FPS = 30, WIDTH = 1920, HEIGHT = 1080;
export const STORY_END = 103.0;

// ---------- script (text identical to dialogue.kana-draft.json; tests check this) ----------
const cue = (id: number, speaker: Cue['speaker'], jaRuby: string, en: string, start: number, end: number, keywords: Keyword[] = []): Cue =>
  ({id, speaker, jaRuby, ja: plainText(jaRuby), en, start, end, speech: Math.round((start + 0.6) * 10) / 10, keywords});
export const CUES: Cue[] = [
  cue(1, 'Haru', 'はーい！', 'Coming!', 5.0, 8.0, [{ja: 'はーい', en: 'Coming'}]),
  cue(2, 'Yui', 'ハルさん、こんにちは！', 'Hi, Haru!', 11.0, 15.0, [{ja: 'こんにちは', en: 'Hi'}]),
  cue(3, 'Yui', 'えいがは {四時|よじ}からですよ。', 'The movie starts at four, you know.', 15.5, 20.5, [{ja: 'えいが', en: 'movie', target: 'tickets'}, {ja: '四時', en: 'four', reading: 'よじ'}, {ja: 'から', en: 'starts at'}]),
  cue(4, 'Haru', 'はい。いま なんじですか？', 'Sure. What time is it now?', 21.0, 25.5, [{ja: 'いま', en: 'now'}, {ja: 'なんじ', en: 'What time'}]),
  cue(5, 'Yui', '{三時|さんじ}はんです。', "It's half past three.", 26.0, 29.5, [{ja: '三時', en: 'three', reading: 'さんじ', target: 'yuiPhone'}, {ja: 'はん', en: 'half past'}]),
  cue(6, 'Haru', 'えっ！？ でも、とけいは {一時|いちじ}ですよ。', "What!? But the clock says one o'clock.", 30.0, 35.5, [{ja: 'とけい', en: 'clock', target: 'clock'}, {ja: '一時', en: "one o'clock", reading: 'いちじ', target: 'clock'}]),
  cue(7, 'Yui', 'けいたいは？', 'What about your phone?', 36.0, 39.5, [{ja: 'けいたい', en: 'phone', target: 'phone'}]),
  cue(8, 'Haru', 'あ…{三時|さんじ}{三十五分|さんじゅうごふん}！', 'Oh… 3:35!', 41.5, 45.5, [{ja: '三時三十五分', en: '3:35', reading: 'さんじさんじゅうごふん', target: 'phone'}]),
  cue(9, 'Haru', 'たいへん！', 'Oh no!', 46.0, 49.0, [{ja: 'たいへん', en: 'Oh no'}]),
  cue(10, 'Yui', 'はやく！', 'Hurry!', 49.5, 52.5, [{ja: 'はやく', en: 'Hurry'}]),
  cue(11, 'Haru', 'ちょっと まって ください！', 'Just a moment, please!', 53.0, 57.0, [{ja: 'ちょっと まって', en: 'Just a moment'}, {ja: 'ください', en: 'please'}]),
  cue(12, 'Haru', 'さいふ、かぎ、けいたい…', 'Wallet, keys, phone…', 57.5, 62.0, [{ja: 'さいふ', en: 'Wallet', target: 'wallet'}, {ja: 'かぎ', en: 'keys', target: 'keys'}, {ja: 'けいたい', en: 'phone', target: 'phone'}]),
  cue(13, 'Yui', 'かばんは？', 'And your bag?', 62.5, 65.5, [{ja: 'かばん', en: 'bag', target: 'haruBag'}]),
  cue(14, 'Haru', 'はい、あります！', 'Yes, got it!', 67.0, 70.5, [{ja: 'あります', en: 'got it'}]),
  cue(15, 'Haru', 'いきましょう！', "Let's go!", 71.0, 74.0, [{ja: 'いきましょう', en: "Let's go"}]),
  cue(16, 'Yui', 'あれ？ モモちゃんも いきますか？', 'Huh? Is Momo coming too?', 75.5, 81.0, [{ja: 'も', en: 'too'}, {ja: 'いきます', en: 'coming'}]),
  cue(17, 'Haru', 'モモ！', 'Momo!', 81.5, 84.5),
  cue(18, 'Haru', 'モモ、いってきます！', "I'm off, Momo!", 87.5, 91.5, [{ja: 'いってきます', en: "I'm off"}]),
  cue(19, 'Yui', 'いま {三時|さんじ}{四十分|よんじゅっぷん}です。はやく！', "It's 3:40 now. Hurry!", 92.0, 97.5, [{ja: 'いま', en: 'now'}, {ja: '三時四十分', en: '3:40', reading: 'さんじよんじゅっぷん'}, {ja: 'はやく', en: 'Hurry'}]),
];
/** Draft synthesis lengths (public/audio/ep3/timing.json) used to plan caption holds without the audio present. */
export const PLANNED_SPEECH: Record<number, number> = {1: 0.67, 2: 2.09, 3: 2.19, 4: 2.21, 5: 1.33, 6: 3.36, 7: 1.23, 8: 2.09, 9: 0.7, 10: 0.76, 11: 1.41, 12: 2.61,
  13: 1.11, 14: 1.5, 15: 0.89, 16: 3.24, 17: 0.55, 18: 1.75, 19: 3.48};
export const speechEnd = (c: Cue, voice?: Voice) => c.speech + (voice?.[c.id]?.duration ?? PLANNED_SPEECH[c.id] ?? spokenSeconds(readingText(c.jaRuby)));
export const highlight = (t: number, target: string, voice?: Voice) => hlFor(t, target, voice, CUES);
const mouthFor = (speaker: Cue['speaker'], t: number, voice?: Voice) => mouthFrom(CUES, speechEnd, speaker, t, voice);
const kwTime = (id: number, ja: string, voice?: Voice) => { const c = CUES.find(c => c.id === id)!; return wordTime(c, c.keywords.find(kw => kw.ja === ja)!, voice); };

// ---------- places ----------
const DESK_Y = -288;
export const PHONE_AT: P = [800, DESK_Y + 4], KEYS_AT: P = [985, DESK_Y + 2], WALLET_AT: P = [1045, DESK_Y + 2], BOOK_AT: P = [880, DESK_Y + 6];
export const BAG_FLOOR_X = 520, DOORWAY = DOOR.x, CHAIR_SEAT: P = [CHAIR.x, CHAIR.seat];
const DOOR_HANDLE: P = [DOOR.x - DOOR.w / 2 + 30, -430];

// ---------- Haru ----------
const HARU_X: Keys = [[0, 760], [6.9, 760], [7.4, 800], [10.0, 1330], [10.9, 1330], [12.0, 1250], [37.4, 1250], [39.6, 920], [63.4, 920], [65.4, BAG_FLOOR_X + 90], [72.4, BAG_FLOOR_X + 90],
  [74.6, 1000], [85.6, 1000], [87.4, 1300], [95.6, 1300], [96.2, DOORWAY - 40]];
/** Haru has his bag on from 66.3 (picked up off the floor). */
export const BAG_WORN_AT = 66.3;
export function haru(t: number, voice?: Voice): Actor {
  const X = HARU_X, x = k(t, X), walk = walking(t, X, 110);
  const sit = k(t, [[0, 1], [6.4, 1], [7.0, 0]]);
  const depth = k(t, [[96.2, 0], [96.8, 1]]);
  const turn = t < 6.9 ? 0 : t < 10.0 ? 90 : t < 31.0 ? 60 : t < 34.6 ? k(t, [[31.0, 60], [31.3, -60]]) : t < 37.4 ? k(t, [[34.6, -60], [34.9, 60]])
    : t < 39.6 ? -90 : t < 46.2 ? k(t, [[39.6, -90], [39.9, 10]]) : t < 57.6 ? 40 : t < 62.4 ? -10 : t < 63.4 ? 40 : t < 65.4 ? -90 : t < 72.4 ? -20
    : t < 74.6 ? 90 : t < 85.6 ? 50 : t < 87.4 ? 90 : t < 95.0 ? k(t, [[87.4, 90], [87.8, -60]]) : k(t, [[95.0, -60], [95.6, 90], [96.2, 170]]);
  const headTurn = t >= 4.4 && t < 6.9 ? k(t, [[4.4, 0], [4.8, 60]])                       // the doorbell
    : t >= 40.4 && t < 45.6 ? k(t, [[40.4, turn], [40.8, 40]])                              // looks at the phone in his hand
    : t >= 46.2 && t < 48.6 ? turn + osc(t, 46.2, 48.6, 2.2, 30)                            // たいへん: looks around in a panic
    : t >= 75.4 && t < 81.0 ? k(t, [[75.4, turn], [75.8, 85]])                              // looks down at the bag
    : undefined;
  const headTilt = (t > 1.0 && t < 4.4 ? 10 : 0) + (t > 21.4 && t < 25.0 ? -8 : 0) + osc(t, 33.6, 35.2, 1.4, 6);
  const lean = k(t, [[46.2, 0], [46.5, -10], [48.4, -10], [48.8, 0], [75.4, 0], [75.8, 12], [80.8, 12], [81.2, 0]]);
  const crouch = k(t, [[65.4, 0], [65.9, 1], [66.4, 1], [66.9, 0]]);
  const expr = step<Expression>(t, [[0, 'neutral'], [4.6, 'surprised'], [5.4, 'happy'], [21.4, 'happy'], [26.8, 'neutral'], [30.5, 'surprised'], [31.4, 'happy'], [33.4, 'worried'],
    [36.6, 'neutral'], [42.2, 'surprised'], [46.3, 'worried'], [62.8, 'neutral'], [67.4, 'happy'], [76.0, 'surprised'], [81.6, 'worried'], [85.0, 'happy'], [92.4, 'surprised'], [93.4, 'happy']]);
  const bob = walk > 0.1 || sit > 0.5 ? 0 : Math.sin(t * 2.1) * 2.5;
  const o: HumanOptions = {turn, headTurn, lean, sit, crouch, walk, walkPhase: walkPhase(x, turn), expr, mouth: mouthFor('Haru', t, voice), blink: blinkAt(t, 0.4), bob, headTilt};
  const ctxL: Ctx = {key: 'haru', side: 'left', x, o}, ctxR: Ctx = {key: 'haru', side: 'right', x, o};
  const bag = bagPoint({x, y: 0, scale: 1, o, visible: true});
  const right = armTrack(t, [[0, {reach: [x + 50, -235]}], [5.9, {reach: BOOK_AT}], [6.5, 'rest'], [9.6, {reach: DOOR_HANDLE}], [10.6, 'rest'],
    [31.4, {reach: [x - 320, -560], hand: 'point'}], [34.4, 'rest'], [39.9, {reach: PHONE_AT}], [40.5, {reach: [x + 70, -390]}], [46.3, 'cheer'], [48.6, 'pocket'], [49.2, 'rest'],
    [53.4, {reach: [x + 210, -390], hand: 'open'}], [56.6, 'rest'], [58.0, {reach: WALLET_AT}], [58.6, 'pocket'], [58.9, {reach: KEYS_AT}], [59.5, 'pocket'],
    [59.8, {reach: [x + 70, -380]}], [60.6, 'pocket'], [61.1, 'rest'], [65.6, {reach: [BAG_FLOOR_X, -100]}], [66.6, 'rest'],
    [67.8, {reach: [bag[0] + 10, -200], hand: 'open'}], [69.4, 'rest'], [71.4, 'cheer'], [72.4, 'rest'], [82.0, {reach: [bag[0], -300], hand: 'open'}], [83.6, 'rest'],
    [88.2, 'wave'], [90.8, 'rest']], ctxR, 0.4);
  const left = armTrack(t, [[0, 'rest'], [46.3, 'cheer'], [48.6, 'rest']], ctxL);
  const pat = osc(t, 68.0, 69.2, 2.2, 10), wave = osc(t, 88.4, 90.6, 1.6, 20);
  o.pose = {left, right: {...right, fore: right.fore + pat + wave}};
  const {y, scale} = doorDepth(depth);
  return {x, y, scale, o, visible: t < 97.0};
}

// ---------- Yui ----------
const YUI_X: Keys = [[0, DOORWAY], [12.0, DOORWAY], [13.0, 1540], [37.0, 1540], [38.0, 1460], [86.0, 1460], [87.2, 1540], [94.4, 1540], [95.0, DOORWAY]];
export function yui(t: number, voice?: Voice): Actor {
  const X = YUI_X, x = k(t, X), walk = walking(t, X, 110);
  const depth = k(t, [[0, 1], [12.0, 1], [13.0, 0], [94.4, 0], [95.4, 1]]);
  const hx = haru(t, voice).x;
  const turn = t < 94.4 ? -60 : k(t, [[94.4, -60], [94.8, 170]]);
  const headTurn = t >= 26.2 && t < 29.2 ? -15 : t >= 92.2 && t < 93.8 ? -15 : t >= 76.0 && t < 80.6 ? -80 : undefined; // reads her phone; looks at the bag
  const lean = k(t, [[49.6, 0], [49.9, -12], [51.6, -12], [52.0, 0], [76.0, 0], [76.4, -14], [80.4, -14], [80.8, 0]]);
  const headTilt = (t > 16.0 && t < 19.6 ? -8 : 0) + osc(t, 36.4, 37.6, 1.6, 6);
  const expr = step<Expression>(t, [[0, 'happy'], [33.6, 'neutral'], [36.4, 'happy'], [46.4, 'worried'], [53.4, 'neutral'], [62.8, 'happy'], [76.0, 'surprised'], [77.4, 'happy'], [92.4, 'worried'], [94.0, 'happy']]);
  const o: HumanOptions = {turn, headTurn, lean, walk, walkPhase: walkPhase(x, turn), expr, mouth: mouthFor('Yui', t, voice), blink: blinkAt(t, 1.9), bob: walk > 0.1 ? 0 : Math.sin(t * 2.1 + 1) * 2.5, headTilt};
  const ctxL: Ctx = {key: 'yui', side: 'left', x, o}, ctxR: Ctx = {key: 'yui', side: 'right', x, o};
  const right = armTrack(t, [[0, 'rest'], [11.4, 'wave'], [13.6, 'rest'], [15.9, 'holdUp'], [19.8, 'rest'], [26.0, {reach: [x - 70, -420]}], [29.4, 'rest'],
    [49.8, 'ask'], [52.0, 'rest'], [92.2, {reach: [x - 70, -420]}], [94.2, 'rest']], ctxR, 0.4);
  const left = armTrack(t, [[0, 'rest'], [36.4, {reach: [PHONE_AT[0] + 260, -360], hand: 'point'}], [38.8, 'rest'],
    [62.8, {reach: [x - 220, -300], hand: 'point'}], [65.2, 'rest'], [76.4, {reach: [hx + 160, -320], hand: 'point'}], [79.6, 'rest']], ctxL, 0.4);
  const wave = osc(t, 11.6, 13.4, 1.6, 20);
  o.pose = {left, right: {...right, fore: right.fore + wave}};
  const {y, scale} = doorDepth(depth);
  return {x, y, scale, o, visible: t > 10.3 && t < 95.8};
}

// ---------- Momo (in Haru's bag from the start; jumps onto the chair; naps) ----------
export const momoOut = (t: number) => t >= 84.6 ? 0 : k(t, [[75.3, 0], [75.9, 1]]);
const JUMP = [84.6, 85.4];
function momoInBag(t: number): CatOptions {
  return {pose: 'sit', turn: 0, headTurn: t < 77.0 ? osc(t, 75.9, 77.0, 1.4, 30) : t < 81.4 ? -50 : 20, expr: t < 77.0 ? 'surprised' : 'happy', blink: blinkAt(t, 2.7, 2.9)};
}
/** Momo in the world (not in the bag): the jump to the chair and the nap. */
export function momoWorld(t: number, H: Actor): {x: number; y: number; s: number; o: CatOptions} | null {
  if (t < JUMP[0]) return null;
  if (t < JUMP[1]) {
    const m = smoother((t - JUMP[0]) / (JUMP[1] - JUMP[0])), b = bagPoint(H);
    return {x: lerp(b[0], CHAIR_SEAT[0], m), y: lerp(-213, CHAIR_SEAT[1], m) - Math.sin(Math.PI * m) * 140, s: lerp(0.62, 1, m), o: {pose: 'stand', turn: -90, expr: 'happy', walk: 0}};
  }
  const asleep = t > 99.0;
  return {x: CHAIR_SEAT[0], y: CHAIR_SEAT[1], s: 1, o: {pose: 'sit', turn: 20, headTurn: t > 87.6 && t < 92.0 ? 50 : t > 92 && t < 97.4 ? 40 : undefined, headTilt: asleep ? 12 : 0,
    expr: 'happy', blink: asleep ? 1 : blinkAt(t, 2.7, 2.9)}};
}
/** The bag twitches when the camera is on it (Momo is inside). */
const bagWiggle = (t: number) => osc(t, 2.0, 2.6, 4, 6) + osc(t, 63.9, 64.5, 4.5, 8) + osc(t, 73.0, 73.4, 5, 7) + osc(t, 74.8, 75.3, 6, 10);

// ---------- camera ----------
// [t, x, zoom, lift]: lift raises the view (the wall clock is high on the left wall).
const CAM: [number, number, number, number][] = [
  [0, 640, 0.84, 0], [3.8, 660, 0.86, 0], [4.8, 760, 1.05, 0], [6.8, 760, 1.1, 0], [8.2, 1100, 0.95, 0], [10.4, 1380, 1.05, 0], [14.8, 1420, 1.12, 0], [16.2, 1440, 1.22, 0],
  [20.2, 1440, 1.22, 0], [21.2, 1420, 1.12, 0], [29.6, 1420, 1.12, 0], [30.2, 1350, 1.3, 0], [31.0, 1350, 1.3, 0], [31.9, -860, 1.8, 480], [34.4, -860, 1.8, 480],
  [35.4, 1300, 1.05, 0], [36.2, 1200, 0.95, 0], [39.8, 1050, 1.0, 0], [41.0, 980, 1.3, 0], [45.6, 980, 1.3, 0], [46.0, 980, 1.45, 0], [48.8, 980, 1.45, 0],
  [49.6, 1180, 1.0, 0], [56.8, 1180, 1.0, 0], [57.6, 1000, 1.2, 0], [62.2, 1000, 1.2, 0], [63.2, 760, 0.95, 0], [65.6, 660, 1.15, 0], [70.4, 660, 1.15, 0],
  [71.4, 760, 0.95, 0], [74.8, 1100, 1.05, 0], [75.4, 1060, 1.4, 0], [77.6, 1060, 1.4, 0], [78.4, 1150, 1.1, 0], [84.4, 1150, 1.1, 0], [85.6, 1000, 0.9, 0],
  [87.4, 1050, 0.85, 0], [91.6, 1100, 0.9, 0], [92.4, 1330, 1.1, 0], [97.0, 1330, 1.1, 0], [98.6, 820, 1.35, 0], [100.4, 820, 1.35, 0], [102.4, 0, 0.75, 0], [STORY_END, 0, 0.75, 0],
];
export function camera(t: number): {x: number; y: number; zoom: number} {
  const x = k(t, CAM.map(([tk, v]) => [tk, v])), zoom = k(t, CAM.map(([tk, , z]) => [tk, z])), lift = k(t, CAM.map(([tk, , , l]) => [tk, l]));
  return {x, y: 40 - 230 / zoom - 160 * Math.min(1, Math.max(0, (zoom - 0.8) / 0.5)) - lift, zoom};
}

// ---------- marks, sound words, cards ----------
const HEAD_TOP = -690;
const popIn = (t: number, a: number, b: number) => t < a || t > b ? 0 : backOut((t - a) / 0.3) * Math.min(1, (b - t) / 0.25);
function marks(t: number, H: Actor, Y: Actor): SvgNode[] {
  const n: SvgNode[] = [];
  n.push(...exclaim(H.x + 140, HEAD_TOP + 230, popIn(t, 30.4, 31.6)));                     // えっ！？
  n.push(...sweat(H.x - 95, -560, popIn(t, 33.4, 35.4), t));                               // Yui's look: the clock is wrong
  n.push(...sweat(H.x - 95, -560, popIn(t, 42.6, 45.4), t));                               // 3:35!
  n.push(...exclaim(H.x + 150, HEAD_TOP + 230, popIn(t, 46.3, 48.6)));                     // たいへん！
  if (t > 15.9 && t < 19.8) n.push(...sparkles(Y.x - 150, -560, t, popIn(t, 16.2, 19.4))); // the tickets
  if (Y.visible) n.push(...exclaim(Y.x - 110, Y.y + HEAD_TOP + 150, 0.7 * popIn(t, 75.9, 77.4), '#FF8C32')); // Momo!
  return n;
}
/** Sound words (katakana onomatopoeia, pending fluent review). */
export const SOUND_WORDS = [
  {ja: 'ピンポーン', en: 'doorbell', at: 4.0, until: 5.8, world: [1250, -640] as P, color: '#FF8C32', rot: 6},
  {ja: 'ニャー', en: 'meow', at: 76.0, until: 77.8, world: [800, -290] as P, color: '#FF6F91', rot: -8},
  {ja: 'スヤスヤ', en: 'sleeping', at: 99.4, until: 102.8, world: [CHAIR_SEAT[0] + 60, -360] as P, color: '#7A5AC8', rot: -6},
];
/** Time cards: when a time is said, a clock face with the time and its reading pops up. */
export function wordCards(voice?: Voice): WordCard[] {
  const card = (id: number, kw: string, ja: string, romaji: string, clock: [number, number]): WordCard => { const at = kwTime(id, kw, voice); return {ja, romaji, icon: {clock}, at, until: at + 3.2, pulses: []}; };
  return [card(3, '四時', '4:00', 'よじ', [4, 0]), card(5, '三時', '3:30', 'さんじ はん', [3, 30]), card(8, '三時三十五分', '3:35', 'さんじ さんじゅうごふん', [3, 35]),
    card(19, '三時四十分', '3:40', 'さんじ よんじゅっぷん', [3, 40])];
}
const toScreen = (wx: number, wy: number, cam: {x: number; y: number; zoom: number}): [number, number] => [WIDTH / 2 + (wx - cam.x) * cam.zoom, HEIGHT / 2 + (wy - cam.y) * cam.zoom];
export function overlay(t: number, voice?: Voice): SvgNode[] {
  const cam = camera(t), n: SvgNode[] = [];
  n.push(...titleBanner(t, 0.3, 4.1, 'いま なんじですか？', 'What Time Is It?', 'Episode 3'));
  for (const w of SOUND_WORDS) { const [sx, sy] = toScreen(w.world[0], w.world[1], cam); n.push(...soundWord(w.ja, sx, sy, t, w.at, w.until, w.color, w.rot)); }
  const H = haru(t, voice);
  const [fx, fy] = toScreen(H.x, -480, cam);
  n.push(...focusLines(fx, fy, t, 46.2, 47.8));
  const [mx, my] = toScreen(...bagPoint(H), cam);
  n.push(...focusLines(mx, my - 80, t, 75.7, 77.0));
  for (const c of wordCards(voice)) n.push(...wordCard(c, t));
  return n;
}

// ---------- the frame ----------
export function sceneAt(t: number, voice?: Voice): SvgNode {
  const cam = camera(t), H = haru(t, voice), Y = yui(t, voice), hl = (target: string) => highlight(t, target, voice);
  const at = (p: P, nodes: SvgNode[], extra = '') => g(nodes, {transform: `translate(${p[0]} ${p[1]})${extra}`});
  // what is held
  const heldH: {left?: SvgNode[]; right?: SvgNode[]} = {}, heldY: {left?: SvgNode[]; right?: SvgNode[]} = {};
  const bookHeld = t < 6.2, phoneH = (t >= 40.2 && t < 48.9) || (t >= 59.9 && t < 60.8), walletH = t >= 58.3 && t < 58.8, keysH = t >= 59.2 && t < 59.7;
  if (bookHeld) heldH.right = [drawNotebook()];
  if (phoneH) heldH.right = outlined([drawPhone()], hl('phone'));
  if (walletH) heldH.right = outlined([drawWallet()], hl('wallet'));
  if (keysH) heldH.right = outlined([drawKeys()], hl('keys'));
  if (t >= 15.9 && t < 19.8) heldY.right = outlined([g([drawTickets()], {transform: 'scale(1.2)'})], hl('tickets'));
  if ((t >= 26.2 && t < 29.4) || (t >= 92.4 && t < 94.2)) heldY.right = outlined([drawPhone()], hl('yuiPhone'));
  // on the desk
  const onDesk: SvgNode[] = [];
  if (t < 40.2) onDesk.push(at(PHONE_AT, outlined([drawPhone()], hl('phone')), ' rotate(90)'));
  if (t < 58.3) onDesk.push(at(WALLET_AT, outlined([drawWallet()], hl('wallet')), ' scale(0.8)'));
  if (t < 59.2) onDesk.push(at(KEYS_AT, outlined([drawKeys()], hl('keys'))));
  if (t >= 6.2) onDesk.push(at(BOOK_AT, [drawNotebook()]));
  // the stopped wall clock (over the shelf clock), the bag on the floor until Haru picks it up
  const clock = at([ROOM_CLOCK.x, ROOM_CLOCK.y], outlined([drawClock(1, 0, ROOM_CLOCK.r)], hl('clock')));
  const bagParts = shoulderBagParts(0);
  const floorBag = t < BAG_WORN_AT ? [g(outlined([...bagParts.back, ...bagParts.front], hl('haruBag')), {transform: `translate(${BAG_FLOOR_X} -108) rotate(${bagWiggle(t).toFixed(1)} 0 108)`})] : [];
  const ring = t > 4.0 && t < 5.2 ? 1 - Math.abs(t - 4.6) / 0.6 : 0;
  const doorOpen = k(t, [[10.0, 0], [10.6, 1], [96.9, 1], [97.6, 0]]);
  const person = (A: Actor, key: 'haru' | 'yui', held: typeof heldH) => !A.visible ? [] : key === 'haru'
    ? [t >= BAG_WORN_AT ? drawHaruWithBag(A, held, bagWiggle(t), momoOut(t), hl('haruBag'), [drawCat(momoInBag(t))])
      : g([drawHuman('haru', {...A.o, held})], {transform: `translate(${A.x.toFixed(1)} ${A.y.toFixed(1)})${A.scale !== 1 ? ` scale(${A.scale.toFixed(3)})` : ''}`})]
    : [g([drawHuman('yui', {...A.o, held})], {transform: `translate(${A.x.toFixed(1)} ${A.y.toFixed(1)})${A.scale !== 1 ? ` scale(${A.scale.toFixed(3)})` : ''}`})];
  const yuiInDoor = Y.y < -5, haruInDoor = H.y < -5;
  const M = momoWorld(t, H);
  const momoNode = M ? [contactShadow(M.x, 100 * CAT_SCALE * M.s, M.y), g([drawCat(M.o)], {transform: `translate(${M.x.toFixed(1)} ${M.y.toFixed(1)}) scale(${M.s.toFixed(3)})`})] : [];
  const world: SvgNode[] = [
    drawRoom(), clock, drawDoor(doorOpen), drawDoorbell(ring),
    ...(yuiInDoor ? person(Y, 'yui', heldY) : []), ...(haruInDoor ? person(H, 'haru', heldH) : []),
    drawDesk(), ...onDesk, drawChair('all'), ...floorBag,
    ...(Y.visible && !yuiInDoor ? [contactShadow(Y.x, 80)] : []), ...(H.visible && !haruInDoor ? [contactShadow(H.x, 86)] : []),
    ...(t < JUMP[1] ? [] : momoNode),
    ...(yuiInDoor ? [] : person(Y, 'yui', heldY)),
    ...(haruInDoor ? [] : person(H, 'haru', heldH)),
    ...(t < JUMP[1] ? momoNode : []),
    ...marks(t, H, Y),
  ];
  return g(world, {transform: `translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${cam.zoom.toFixed(4)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`});
}
export function frameSvg(t: number, voice?: Voice, width = WIDTH, height = HEIGHT): string {
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: `0 0 ${WIDTH} ${HEIGHT}`}, [h('defs', {}, [highlightFilter()]), sceneAt(t, voice), ...overlay(t, voice)]));
}

/** Sound effects (original, engine/scripts/make-sfx.py), each about 6 dB under the dialogue. */
export const SFX = [{file: 'sfx/doorbell.wav', at: 4.0, volume: 0.16}, {file: 'sfx/door-open.wav', at: 10.0, volume: 0.18}, {file: 'sfx/door-open.wav', at: 96.9, volume: 0.12}];
export {wordTime};
