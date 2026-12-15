// Episode 8: あけまして おめでとう (Happy New Year!) — timeline as pure functions of time. One set: Haru's room (Episode 1) at
// night on New Year's Eve, fireworks in the window (rig/newyear.ts). Story: Yui visits just before midnight; they wish each
// other よいおとしを, count down from ten with the clock, and greet the new year; Momo wakes up for the fireworks, comes over,
// and falls asleep again. Brief: episodes/008-new-year/BRIEF.md.
import {h, g, toSvg, label, type SvgNode} from '../rig/svg.ts';
import type {P} from '../rig/geometry.ts';
import {drawHuman, type HumanOptions} from '../rig/body.ts';
import {drawCat, type CatOptions} from '../rig/cat.ts';
import {drawClock, highlightFilter, outlined} from '../rig/props.ts';
import {drawRoom, drawDoor, contactShadow, DOOR, ROOM_CLOCK, SET_BOUNDS} from '../rig/set.ts';
import {SCARF} from '../rig/gifts.ts';
import {drawNightWindow, FIREWORK_COLORS, WINDOW, type Burst} from '../rig/newyear.ts';
import {CAT_SCALE} from '../rig/style.ts';
import type {Actor} from '../rig/haruBag.ts';
import type {Expression, MouthShape} from '../rig/head.ts';
import {exclaim, focusLines, questions, soundWord, sparkles, sweat, hearts, titleBanner, wordCard, backOut, FX_FONT, type WordCard} from '../fx/manga.ts';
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
  cue(1, 'Yui', 'こんばんは！', 'Good evening!', 5.5, 8.6, [{ja: 'こんばんは', en: 'Good evening'}]),
  cue(2, 'Haru', 'あ、ユイさん！ こんばんは。', 'Oh, Yui! Good evening.', 9.0, 13.3, [{ja: 'こんばんは', en: 'Good evening'}]),
  cue(3, 'Yui', 'もうすぐ じゅうにじですね。', "It's almost twelve o'clock.", 13.9, 18.0, [{ja: 'もうすぐ', en: 'almost'}, {ja: 'じゅうにじ', en: "twelve o'clock", target: 'clock'}]),
  cue(4, 'Haru', 'はい。ことしも もう おわりですね。', 'Yes. This year is almost over.', 18.4, 23.7, [{ja: 'ことし', en: 'This year'}, {ja: 'おわり', en: 'over'}]),
  cue(5, 'Yui', 'ハルさん、よいおとしを！', 'Haru, have a good New Year!', 24.3, 28.9, [{ja: 'よいおとしを', en: 'have a good New Year'}]),
  cue(6, 'Haru', 'ユイさんも、よいおとしを！', 'You too, Yui!', 29.3, 33.3, [{ja: 'よいおとしを', en: 'You too'}]),
  cue(7, 'Yui', 'モモちゃんは？', "Where's Momo?", 34.3, 37.5, [{ja: 'モモちゃん', en: 'Momo'}]),
  cue(8, 'Haru', 'ねています。', "She's sleeping.", 37.9, 41.0, [{ja: 'ねています', en: 'sleeping', target: 'momo'}]),
  cue(9, 'Yui', 'あ！ カウントダウンです！', "Oh! It's the countdown!", 42.8, 47.6, [{ja: 'カウントダウン', en: 'countdown', target: 'clock'}]),
  cue(10, 'Yui', 'じゅう、きゅう、はち、なな、ろく、ご、よん、さん、に、いち！', 'Ten, nine, eight, seven, six, five, four, three, two, one!', 47.9, 59.9,
    [{ja: 'じゅう', en: 'Ten'}, {ja: 'いち', en: 'one'}]),
  cue(11, 'Haru', 'あけまして おめでとう！', 'Happy New Year!', 60.5, 63.9, [{ja: 'あけまして おめでとう', en: 'Happy New Year'}]),
  cue(12, 'Yui', 'あけまして おめでとう ございます！', 'Happy New Year!', 64.3, 68.9, [{ja: 'あけまして おめでとう', en: 'Happy New Year'}]),
  cue(13, 'Haru', 'わあ、はなび！ きれいですね！', "Wow, fireworks! They're pretty!", 69.5, 74.2, [{ja: 'はなび', en: 'fireworks'}, {ja: 'きれい', en: 'pretty'}]),
  cue(14, 'Haru', 'ユイさん、ことしも よろしく おねがいします。', "Yui, let's have a good year together.", 75.2, 81.9, [{ja: 'ことし', en: 'year'}, {ja: 'よろしく おねがいします', en: "let's have a good year together"}]),
  cue(15, 'Yui', 'こちらこそ、よろしく おねがいします。', 'Same here!', 82.3, 87.7, [{ja: 'こちらこそ', en: 'Same here'}]),
  cue(16, 'Haru', 'モモちゃんも、ことしも よろしく！', "You too, Momo. Here's to a good year!", 89.1, 95.2, [{ja: 'モモちゃん', en: 'Momo'}, {ja: 'よろしく', en: "Here's to a good year"}]),
  cue(17, 'Yui', 'あ… また ねました。', "Oh... she's asleep again.", 96.4, 100.7, [{ja: 'また', en: 'again'}, {ja: 'ねました', en: 'asleep', target: 'momo'}]),
];
/** Draft synthesis lengths (public/audio/ep8/timing.json) used to plan caption holds without the audio present. */
export const PLANNED_SPEECH: Record<number, number> = {1: 1.01, 2: 2.4, 3: 2.18, 4: 2.51, 5: 2.66, 6: 2.03, 7: 1.22, 8: 0.91, 9: 2.81, 10: 10.01, 11: 1.44,
  12: 2.63, 13: 2.77, 14: 3.15, 15: 3.43, 16: 2.44, 17: 2.38};
export const speechEnd = (c: Cue, voice?: Voice) => c.speech + (voice?.[c.id]?.duration ?? PLANNED_SPEECH[c.id] ?? spokenSeconds(readingText(c.jaRuby)));
export const highlight = (t: number, target: string, voice?: Voice) => hlFor(t, target, voice, CUES);
const mouthFor = (speaker: Cue['speaker'], t: number, voice?: Voice) => mouthFrom(CUES, speechEnd, speaker, t, voice);
const kwTime = (id: number, ja: string, voice?: Voice) => { const c = CUES.find(c => c.id === id)!; return wordTime(c, c.keywords.find(kw => kw.ja === ja)!, voice); };
const at = (id: number) => CUES.find(c => c.id === id)!;

// ---------- the countdown ----------
/** The ten numbers of line 10, with their onsets in the line (from the synthesis morae; used when no voice timing is passed). */
export const COUNT = [
  {n: 10, ja: 'じゅう'}, {n: 9, ja: 'きゅう'}, {n: 8, ja: 'はち'}, {n: 7, ja: 'なな'}, {n: 6, ja: 'ろく'},
  {n: 5, ja: 'ご'}, {n: 4, ja: 'よん'}, {n: 3, ja: 'さん'}, {n: 2, ja: 'に'}, {n: 1, ja: 'いち'},
];
const COUNT_OFFSETS = [0.12, 1.41, 2.39, 3.32, 4.1, 4.85, 5.8, 7.21, 8.35, 9.37];
/** Onset of each number (episode time): a number starts on the first mora after a pause in line 10. */
export function countTimes(voice?: Voice): number[] {
  const c = at(10), v = voice?.[10];
  if (!v) return COUNT_OFFSETS.map(o => c.speech + o);
  const starts = [v.moras[0].start];
  for (let i = 1; i < v.moras.length; i++) if (v.moras[i].start - v.moras[i - 1].end > 0.3) starts.push(v.moras[i].start);
  if (starts.length !== 10) throw new Error(`line 10: expected 10 counted numbers, found ${starts.length}`);
  return starts.map(s => c.speech + s);
}
/** Midnight: the end of いち (the clock's hands meet at 12; the fireworks start just after). */
export const MIDNIGHT = 58.4;
/** The clock keeps real time: 23:59:00 is 60 s before MIDNIGHT. Returns 12-hour [hour, minute (with seconds), second]. */
export function clockAt(t: number): [number, number, number] {
  const total = (((86400 - (MIDNIGHT - t)) % 86400) + 86400) % 86400;
  const hr = Math.floor(total / 3600), min = Math.floor((total % 3600) / 60), sec = total % 60;
  return [hr % 12, min + sec / 60, Math.floor(sec)];
}
/** Bursts in the window from midnight to the end (positions in window-glass coordinates). */
export const BURSTS: Burst[] = (() => {
  const out: Burst[] = [{at: MIDNIGHT + 0.2, x: 210, y: 130, color: FIREWORK_COLORS[0], r: 130}];
  const pos: [number, number][] = [[110, 110], [310, 90], [200, 170], [90, 180], [330, 160], [240, 80], [150, 140], [290, 200]];
  let t = MIDNIGHT + 1.3, i = 0;
  while (t < STORY_END) { const [x, y] = pos[i % pos.length]; out.push({at: t, x, y, color: FIREWORK_COLORS[(i + 1) % FIREWORK_COLORS.length], r: 80 + (i * 37) % 40}); t += 1.1 + ((i * 7) % 5) * 0.12; i++; }
  return out;
})();
const glowAt = (t: number) => Math.max(0, ...BURSTS.map(b => t > b.at && t < b.at + 0.6 ? 1 - (t - b.at) / 0.6 : 0));

// ---------- places ----------
export const HARU_HOME = 60, YUI_HOME = 640, CUSHION_X = -600, MOMO_SPOT = 330;
/** Momo wakes with a hop at the first burst, walks over during line 15 and dozes off again before line 17. */
export const WAKE = [MIDNIGHT + 0.25, MIDNIGHT + 0.85] as const, WALK = [87.0, 89.2] as const, DOZE = 95.4;

// ---------- Haru ----------
export function haru(t: number, voice?: Voice): Actor {
  const x = HARU_HOME, turn = 60;
  const crouch = k(t, [[89.0, 0], [89.8, 0.55], [95.8, 0.55], [96.4, 0.2], [STORY_END, 0.2]]);
  const lean = k(t, [[30.0, 0], [30.4, 24], [31.6, 24], [32.0, 0], [77.6, 0], [78.0, 26], [79.4, 26], [79.8, 0]]);
  // he looks left (-40) at the clock and Momo, up (toward the window behind him) for the fireworks
  const headTurn = t > 14.4 && t < 17.8 ? -40 : t > 37.8 && t < 41.2 ? -40 : t > 43.0 && t < MIDNIGHT ? -40 : t > MIDNIGHT && t < 60.4 ? -60 : t > 69.4 && t < 74.4 ? -20
    : t > 86.6 && t < 89.2 ? -40 : undefined;
  const headTilt = (t > 19.0 && t < 23.0 ? -10 : 0) + (t > 69.4 && t < 74.4 ? -12 : 0) + osc(t, 48.6, 58.2, 1.0, 5) + (t > 89.4 ? 8 : 0);
  const expr = step<Expression>(t, [[0, 'neutral'], [9.2, 'happy'], [18.6, 'neutral'], [24.6, 'happy'], [43.0, 'surprised'], [44.0, 'happy'], [MIDNIGHT, 'surprised'],
    [60.4, 'happy'], [96.6, 'happy']]);
  const mouth: MouthShape | undefined = mouthFor('Haru', t, voice);
  const o: HumanOptions = {turn, headTurn, crouch, lean, walk: 0, walkPhase: 0, expr, mouth, blink: blinkAt(t, 0.4), bob: Math.sin(t * 2.1) * 2, headTilt, plantFeet: true};
  const ctxL: Ctx = {key: 'haru', side: 'left', x, o}, ctxR: Ctx = {key: 'haru', side: 'right', x, o};
  // he faces right, so his left arm is the near one
  const left = armTrack(t, [[0, 'rest'], [9.4, 'wave'], [11.6, 'rest'], [30.0, 'bow'], [32.0, 'rest'], [38.2, {reach: [CUSHION_X + 200, -260], hand: 'point'}], [40.6, 'rest'],
    [MIDNIGHT + 1.8, 'cheer'], [63.6, 'rest'], [77.6, 'bow'], [79.8, 'rest'],
    [89.8, {reach: [MOMO_SPOT - 30, -250], hand: 'open'}], [95.0, 'rest']], ctxL, 0.4);
  const right = armTrack(t, [[0, 'rest'], [MIDNIGHT + 1.8, 'cheer'], [63.6, 'rest'], [77.6, 'bow'], [79.8, 'rest']], ctxR, 0.4);
  o.pose = {left, right};
  return {x, y: 0, scale: 1, o, visible: true};
}
/** Haru pets Momo during line 16 (a small stroke of his hand). */
export const petting = (t: number) => t > 90.2 && t < 94.6;

// ---------- Yui ----------
const YUI_X: Keys = [[0, DOOR.x], [2.4, DOOR.x], [4.6, YUI_HOME]];
export function yui(t: number, voice?: Voice): Actor {
  const x = k(t, YUI_X), walk = walking(t, YUI_X, 110);
  const depth = k(t, [[1.8, 1], [2.4, 0]]);
  const turn = t < 2.4 ? 0 : t < 4.6 ? -90 : -60;
  const headTurn = t > 34.4 && t < 36.2 ? osc(t, 34.4, 36.2, 0.6, 50) - 60 : t > 69.4 && t < 74.4 ? -30 : t > 86.6 && t < 89.2 ? -60 : undefined;
  const headTilt = osc(t, 34.6, 37.0, 1.2, 6) + (t > 69.4 && t < 74.4 ? -10 : 0) + osc(t, 48.6, 58.2, 1.0, 5) + (t > 96.6 ? 8 : 0);
  const lean = k(t, [[25.0, 0], [25.4, 24], [26.8, 24], [27.2, 0], [84.0, 0], [84.4, 26], [85.8, 26], [86.2, 0], [96.8, 0], [97.2, 10], [STORY_END, 10]]);
  const expr = step<Expression>(t, [[0, 'happy'], [14.0, 'neutral'], [16.8, 'happy'], [34.4, 'neutral'], [38.4, 'happy'], [42.9, 'surprised'], [44.0, 'happy'],
    [MIDNIGHT, 'surprised'], [60.0, 'happy'], [96.6, 'surprised'], [98.0, 'happy']]);
  const o: HumanOptions = {turn, headTurn, lean, walk, plantFeet: true, walkPhase: walkPhase(x, turn), expr, mouth: mouthFor('Yui', t, voice), blink: blinkAt(t, 1.9),
    bob: walk > 0.1 ? 0 : Math.sin(t * 2.1 + 1) * 2.5, headTilt, scarf: SCARF.color};
  const ctxL: Ctx = {key: 'yui', side: 'left', x, o}, ctxR: Ctx = {key: 'yui', side: 'right', x, o};
  // she faces left, so her right arm is the near one
  const right = armTrack(t, [[0, 'rest'], [5.8, 'wave'], [7.6, 'rest'], [14.4, {reach: [x - 220, -560], hand: 'point'}], [17.2, 'rest'], [25.0, 'bow'], [27.2, 'rest'],
    [43.0, {reach: [x - 220, -560], hand: 'point'}], [45.6, 'rest'], [48.4, 'ask'], [58.0, 'rest'], [64.6, 'cheer'], [67.8, 'rest'], [84.0, 'bow'], [86.2, 'rest'],
    [97.0, {reach: [MOMO_SPOT + 120, -200], hand: 'point'}], [99.6, 'rest']], ctxR, 0.4);
  const left = armTrack(t, [[0, 'rest'], [64.6, 'cheer'], [67.8, 'rest'], [84.0, 'bow'], [86.2, 'rest']], ctxL, 0.4);
  o.pose = {left, right};
  const {y, scale} = doorDepth(depth);
  return {x, y, scale, o, visible: t > 1.8};
}

// ---------- Momo ----------
/** Momo: asleep on her cushion, wakes with a hop at the fireworks, walks over to Haru, dozes off again. */
export function momo(t: number): {x: number; y: number; o: CatOptions; asleep: boolean} {
  const breathe = Math.sin(t * 2.4) * 1.5;
  if (t < WAKE[0]) return {x: CUSHION_X, y: -24 + breathe, o: {pose: 'sit', turn: 20, headTilt: 18, expr: 'neutral', blink: 1}, asleep: true};
  if (t < WALK[0]) {
    const p = Math.min(1, Math.max(0, (t - WAKE[0]) / (WAKE[1] - WAKE[0])));
    const y = -24 - 90 * Math.sin(Math.PI * p);
    const expr: Expression = t < WAKE[1] + 1.4 ? 'surprised' : 'happy';
    const headTurn = t > 69.4 && t < 74.6 ? 40 : t > 77.0 ? 50 : 20;
    return {x: CUSHION_X, y, o: {pose: 'sit', turn: 20, headTurn, headTilt: t > 69.4 && t < 74.6 ? -10 : 0, expr, blink: t < WAKE[1] + 1.4 ? 0 : blinkAt(t, 2.7)}, asleep: false};
  }
  if (t < WALK[1]) {
    const p = (t - WALK[0]) / (WALK[1] - WALK[0]), x = CUSHION_X + (MOMO_SPOT - CUSHION_X) * p;
    return {x, y: 0, o: {pose: 'stand', turn: 80, walk: 1, walkPhase: p * 9, expr: 'happy', blink: 0}, asleep: false};
  }
  const doze = Math.min(1, Math.max(0, (t - DOZE) / 0.8));
  return {x: MOMO_SPOT, y: 0, o: {pose: 'sit', turn: -30, headTurn: doze > 0 ? 0 : -20, headTilt: 18 * doze + (petting(t) ? osc(t, 90.2, 94.6, 0.8, 8) : 0),
    expr: doze > 0 ? 'neutral' : 'happy', blink: doze > 0 ? Math.max(doze, blinkAt(t, 2.7)) : blinkAt(t, 2.7)}, asleep: doze >= 1};
}

// ---------- camera ----------
type CamKey = [number, number, number, number];
const CLOCK_LIFT = 470;
const CAM: CamKey[] = [
  [0, 250, 0.8, 0], [4.8, 250, 0.8, 0], [5.4, 340, 1.0, 0], [14.2, 340, 1.0, 0], [14.8, ROOM_CLOCK.x, 1.7, CLOCK_LIFT], [17.6, ROOM_CLOCK.x, 1.7, CLOCK_LIFT],
  [18.2, 220, 1.2, 230], [23.8, 220, 1.2, 230], [24.2, 340, 1.05, 0], [33.4, 340, 1.05, 0], [37.8, 340, 1.05, 0], [38.3, CUSHION_X, 1.6, 30], [41.6, CUSHION_X, 1.6, 30],
  [42.6, 340, 1.05, 0], [43.0, 340, 1.05, 0], [43.6, ROOM_CLOCK.x, 1.9, CLOCK_LIFT + 30], [47.8, ROOM_CLOCK.x, 1.9, CLOCK_LIFT + 30], [48.3, 340, 1.05, 0],
  [53.0, 340, 1.05, 0], [53.6, ROOM_CLOCK.x, 2.1, CLOCK_LIFT + 50], [MIDNIGHT, ROOM_CLOCK.x, 2.1, CLOCK_LIFT + 50], [MIDNIGHT + 0.01, 0, 0.95, 60], [61.0, 0, 0.95, 60],
  [61.6, 250, 1.1, 40], [69.2, 250, 1.1, 40], [69.8, 220, 1.3, 220], [74.4, 220, 1.3, 220], [75.0, 340, 1.15, 0], [86.6, 340, 1.15, 0], [87.0, 60, 0.95, 0],
  [89.4, 60, 0.95, 0], [89.9, 220, 1.3, 0], [95.6, 220, 1.3, 0], [96.2, 320, 1.5, 0], [STORY_END, 320, 1.5, 0],
];
export function camera(t: number): {x: number; y: number; zoom: number} {
  // cuts: no blending across MIDNIGHT (the countdown snaps to the fireworks)
  const keys = t < MIDNIGHT ? CAM.filter(c => c[0] <= MIDNIGHT) : CAM.filter(c => c[0] > MIDNIGHT);
  const x = k(t, keys.map(([tk, v]) => [tk, v])), zoom = k(t, keys.map(([tk, , z]) => [tk, z])), lift = k(t, keys.map(([tk, , , l]) => [tk, l]));
  return {x, y: 40 - 230 / zoom - 160 * Math.min(1, Math.max(0, (zoom - 0.8) / 0.5)) - lift, zoom};
}

// ---------- marks, sound words, cards ----------
const popIn = (t: number, a: number, b: number) => t < a || t > b ? 0 : backOut((t - a) / 0.3) * Math.min(1, (b - t) / 0.25);
function marks(t: number, H: Actor, Y: Actor, M: ReturnType<typeof momo>): SvgNode[] {
  const n: SvgNode[] = [];
  if (t > 34.6 && t < 37.2) n.push(...questions(Y.x - 110, -480, t, popIn(t, 34.6, 37.2)));
  n.push(...exclaim(Y.x - 90, -470, popIn(t, 42.9, 44.4), '#FF8C32'));
  n.push(...exclaim(M.x + 60, -300, popIn(t, WAKE[0], WAKE[0] + 1.6), '#FF8C32'));
  if (t > 60.8 && t < 63.8) n.push(...sparkles(H.x + 120, -520, t, popIn(t, 60.8, 63.8)), ...sparkles(Y.x - 100, -520, t, popIn(t, 60.8, 63.8)));
  if (t > 90.4 && t < 94.4) n.push(...hearts(MOMO_SPOT + 30, -300, t, popIn(t, 90.4, 94.4)));
  n.push(...sweat(Y.x - 90, -560, popIn(t, 97.4, 101.6), t));
  return n;
}
/** Sound words (katakana onomatopoeia, pending fluent review). */
export const SOUND_WORDS = [
  {ja: 'スースー', en: 'sleeping breaths', at: 38.4, until: 41.4, world: [CUSHION_X + 90, -330] as P, color: '#7A5AC8', rot: -6},
  {ja: 'ドーン', en: 'boom', at: MIDNIGHT + 0.2, until: MIDNIGHT + 1.8, world: [WINDOW.x + 330, -820] as P, color: '#FF6B8B', rot: -8},
  {ja: 'ピョン', en: 'hop', at: WAKE[0], until: WAKE[0] + 1.2, world: [CUSHION_X - 60, -330] as P, color: '#7A5AC8', rot: 8},
  {ja: 'スースー', en: 'sleeping breaths', at: 97.0, until: 100.6, world: [MOMO_SPOT + 70, -300] as P, color: '#7A5AC8', rot: -6},
];
/** じゅうにじ as a clock card when it is said. */
export function wordCards(voice?: Voice): WordCard[] {
  const a = kwTime(3, 'じゅうにじ', voice);
  return [{ja: 'じゅうにじ', romaji: 'jūni-ji', icon: {clock: [12, 0]}, at: a, until: a + 3.2, pulses: []}];
}
/** The counted number, big, with its reading under it (screen space), from its onset to the next. */
function countOverlay(t: number, voice?: Voice): SvgNode[] {
  const times = countTimes(voice); let i = -1; times.forEach((x, j) => { if (t >= x) i = j; });
  if (i < 0 || t > times[9] + 0.9) return [];
  const a = times[i], s = backOut((t - a) / 0.22) * (i === 9 ? Math.min(1, (times[9] + 0.9 - t) / 0.2) : 1);
  return [g([
    label(String(COUNT[i].n), {x: 0, y: 0, 'text-anchor': 'middle', 'font-family': FX_FONT, 'font-weight': 900, 'font-size': 230, fill: '#FFD23F', stroke: '#2B2440', 'stroke-width': 18, 'stroke-linejoin': 'round', 'paint-order': 'stroke'}),
    label(COUNT[i].ja, {x: 0, y: 92, 'text-anchor': 'middle', 'font-family': FX_FONT, 'font-weight': 900, 'font-size': 72, fill: '#FFFFFF', stroke: '#2B2440', 'stroke-width': 12, 'stroke-linejoin': 'round', 'paint-order': 'stroke'}),
  ], {transform: `translate(${WIDTH / 2} 300) scale(${s.toFixed(3)})`})];
}
const toScreen = (wx: number, wy: number, cam: {x: number; y: number; zoom: number}): [number, number] => [WIDTH / 2 + (wx - cam.x) * cam.zoom, HEIGHT / 2 + (wy - cam.y) * cam.zoom];
export function overlay(t: number, voice?: Voice): SvgNode[] {
  const cam = camera(t), n: SvgNode[] = [];
  n.push(...titleBanner(t, 0.3, 4.1, 'あけまして おめでとう', 'Happy New Year!', 'Episode 8'));
  for (const w of SOUND_WORDS) { const [sx, sy] = toScreen(w.world[0], w.world[1], cam); n.push(...soundWord(w.ja, sx, sy, t, w.at, w.until, w.color, w.rot)); }
  const [fx, fy] = toScreen(WINDOW.x + WINDOW.w / 2, WINDOW.y + WINDOW.h / 2, cam);
  n.push(...focusLines(fx, fy, t, MIDNIGHT + 0.05, MIDNIGHT + 1.3));
  n.push(...countOverlay(t, voice));
  for (const c of wordCards(voice)) n.push(...wordCard(c, t));
  return n;
}

// ---------- the frame ----------
function person(A: Actor, key: 'haru' | 'yui'): SvgNode[] {
  return A.visible ? [g([drawHuman(key, A.o)], {transform: `translate(${A.x.toFixed(1)} ${A.y.toFixed(1)})${A.scale !== 1 ? ` scale(${A.scale.toFixed(3)})` : ''}`})] : [];
}
const drawCushion = (): SvgNode => g([h('ellipse', {cx: 0, cy: -6, rx: 150, ry: 34, fill: '#8C6BC8'}), h('ellipse', {cx: 0, cy: -20, rx: 124, ry: 24, fill: '#A587DA'})]);
/** The room at night: a soft blue dusk over everything but the lamp-lit middle (a gentle tint, not a dark frame). */
const nightTint = (): SvgNode => h('rect', {x: SET_BOUNDS.x0, y: SET_BOUNDS.top, width: SET_BOUNDS.x1 - SET_BOUNDS.x0, height: SET_BOUNDS.bottom - SET_BOUNDS.top, fill: '#2B3A6E', opacity: 0.12});
export function sceneAt(t: number, voice?: Voice): SvgNode {
  const cam = camera(t), H = haru(t, voice), Y = yui(t, voice), M = momo(t), hl = (target: string) => highlight(t, target, voice);
  const doorOpen = k(t, [[1.4, 0], [2.0, 1], [3.0, 1], [3.6, 0]]);
  const yuiInDoor = Y.y < -5;
  const [hr, mn, sec] = clockAt(t);
  const world: SvgNode[] = [
    drawRoom(drawNightWindow(t, BURSTS, glowAt(t))), drawDoor(doorOpen), ...(yuiInDoor ? person(Y, 'yui') : []),
    ...outlined([g([drawClock(hr, mn, ROOM_CLOCK.r, sec)], {transform: `translate(${ROOM_CLOCK.x} ${ROOM_CLOCK.y})`})], hl('clock')),
    nightTint(),
    g([drawCushion()], {transform: `translate(${CUSHION_X} 0)`}),
    contactShadow(H.x, 86), ...(Y.visible && !yuiInDoor ? [contactShadow(Y.x, 80)] : []),
    contactShadow(M.x, 100 * CAT_SCALE * (1 + Math.min(0, M.y + 24) / 400)),
    ...outlined([g([drawCat(M.o)], {transform: `translate(${M.x.toFixed(1)} ${M.y.toFixed(1)})`})], hl('momo')),
    ...person(H, 'haru'), ...(yuiInDoor ? [] : person(Y, 'yui')),
    ...marks(t, H, Y, M),
  ];
  return g(world, {transform: `translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${cam.zoom.toFixed(4)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`});
}
export function frameSvg(t: number, voice?: Voice, width = WIDTH, height = HEIGHT): string {
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: `0 0 ${WIDTH} ${HEIGHT}`}, [h('defs', {}, [highlightFilter()]), sceneAt(t, voice), ...overlay(t, voice)]));
}

/** Sound effects (original, engine/scripts/make-sfx.py), each about 6 dB under the dialogue. */
export const SFX = [
  {file: 'sfx/door-open.wav', at: 1.4, volume: 0.14},
  {file: 'sfx/firework.wav', at: MIDNIGHT + 0.2, volume: 0.07}, {file: 'sfx/firework.wav', at: BURSTS[2].at, volume: 0.035},
  {file: 'sfx/firework.wav', at: BURSTS[5].at, volume: 0.03}, {file: 'sfx/firework.wav', at: BURSTS[9].at, volume: 0.025},
];
export {wordTime};
