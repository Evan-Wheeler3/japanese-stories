// Episode 1: さいふがない！ — full episode timeline (owner-approved shot plan:
// episodes/001-missing-wallet/SHOT-PLAN.md). Pure functions of time. Lines 24-29 reuse the
// Gate D-approved cat-clue block unchanged at CLUE_AT, apart from the approved entry changes.
import {h, g, toSvg, type SvgNode} from '../rig/svg.ts';
import {lerp, type P} from '../rig/geometry.ts';
import {drawHuman, handPosition, solveReach, type ArmPose, type HumanOptions} from '../rig/body.ts';
import {drawCat, type CatOptions} from '../rig/cat.ts';
import type {HandKind} from '../rig/hands.ts';
import {drawDesk, drawChair, drawBag, drawPhone, drawKeys, drawNotebook, drawPen, drawTissues, drawSock, highlightFilter, outlined, BAG, CHAIR} from '../rig/props.ts';
import {drawRoom, drawDoor, drawDoorbell, contactShadow, DOOR} from '../rig/set.ts';
import {CAT_SCALE, type HumanKey} from '../rig/style.ts';
import type {Expression, MouthShape} from '../rig/head.ts';
import {plainText, readingText} from '../kanjiPolicy.ts';
import {mouthAtLocal, spokenSeconds} from '../visemes.ts';
import * as clue from '../sequence/catClue.ts';
import {k, step, smoother, walking, blinkAt, arm, POSES, mixArm, type Keys, type Cue, type Keyword, type Voice, wordTime} from '../sequence/catClue.ts';

export const FPS = 30, DURATION = 193, CLUE_AT = 132, CLUE_LEN = 33.5;
export const WIDTH = 1920, HEIGHT = 1080;

// ---------- script ----------
const cue = (id: number, speaker: Cue['speaker'], jaRuby: string, en: string, start: number, end: number, keywords: Keyword[] = []): Cue =>
  ({id, speaker, jaRuby, ja: plainText(jaRuby), en, start, end, speech: Math.round((start + 0.6) * 10) / 10, keywords});
const own: Cue[] = [
  cue(1, 'Haru', 'おなかがすいたなあ。', "I'm hungry.", 2.0, 6.0, [{ja: 'おなかがすいた', en: 'hungry'}]),
  cue(2, 'Haru', 'コンビニにいこう。', "I'll go to the convenience store.", 7.0, 11.0, [{ja: 'コンビニ', en: 'convenience store'}, {ja: 'いこう', en: 'go'}]),
  cue(3, 'Haru', 'けいたい、かぎ、さいふ……。', 'Phone, keys, wallet…', 12.0, 17.0, [{ja: 'けいたい', en: 'phone', target: 'phone'}, {ja: 'かぎ', en: 'keys', target: 'keys'}, {ja: 'さいふ', en: 'wallet'}]),
  cue(4, 'Haru', 'あれ？ さいふがない！', 'Huh? My wallet is missing!', 18.5, 23.0, [{ja: 'さいふ', en: 'wallet'}, {ja: 'ない', en: 'missing'}]),
  cue(5, 'Haru', 'どこだろう？', 'Where could it be?', 24.0, 27.0, [{ja: 'どこ', en: 'where'}]),
  cue(6, 'Haru', 'つくえの{上|うえ}かな？', "Maybe it's on the desk?", 29.0, 33.0, [{ja: 'つくえ', en: 'desk', target: 'desk'}, {ja: '上', en: 'on', reading: 'うえ'}]),
  cue(7, 'Haru', 'ないなあ。かぎはあるけど……。', "It's not here. My keys are here, though…", 34.5, 40.0, [{ja: 'かぎ', en: 'keys', target: 'keys'}, {ja: 'ある', en: 'are here'}]),
  cue(8, 'Haru', 'かばんの{中|なか}は？', 'What about inside my bag?', 42.5, 46.0, [{ja: 'かばん', en: 'bag', target: 'bag'}, {ja: '中', en: 'inside', reading: 'なか'}]),
  cue(9, 'Haru', 'ここにもない。', "It's not here either.", 47.5, 51.0, [{ja: 'ここ', en: 'here'}, {ja: 'ない', en: 'not'}]),
  cue(10, 'Yui', 'おはようございます、ハルさん。', 'Good morning, Haru.', 54.0, 58.5, [{ja: 'おはようございます', en: 'good morning'}]),
  cue(11, 'Haru', 'あ、ユイさん。おはようございます。', 'Oh, Yui. Good morning.', 59.5, 64.5, [{ja: 'おはようございます', en: 'good morning'}]),
  cue(12, 'Yui', 'どうしましたか？', "What's wrong?", 65.5, 69.5, [{ja: 'どうしましたか', en: "what's wrong"}]),
  cue(13, 'Haru', 'さいふがないんです。', "I can't find my wallet.", 70.5, 74.5, [{ja: 'さいふ', en: 'wallet'}]),
  cue(14, 'Yui', 'いっしょにさがしましょうか？', 'Shall we look for it together?', 75.5, 80.5, [{ja: 'いっしょに', en: 'together'}, {ja: 'さがし', en: 'look for'}]),
  cue(15, 'Yui', 'つくえの{上|うえ}にありますか？', 'Is it on the desk?', 83.0, 87.5, [{ja: 'つくえ', en: 'desk', target: 'desk'}, {ja: '上', en: 'on', reading: 'うえ'}]),
  cue(16, 'Haru', 'いいえ、つくえの{上|うえ}にはありません。', "No, it's not on the desk.", 88.5, 94.0, [{ja: 'つくえ', en: 'desk', target: 'desk'}, {ja: 'ありません', en: 'not'}]),
  cue(17, 'Yui', 'じゃあ、いすの{下|した}は？', 'Then what about under the chair?', 95.5, 100.5, [{ja: 'いす', en: 'chair', target: 'chair'}, {ja: '下', en: 'under', reading: 'した'}]),
  cue(18, 'Haru', 'あ、ペンがありました。', 'Oh, I found a pen.', 102.5, 106.5, [{ja: 'ペン', en: 'pen', target: 'pen'}, {ja: 'ありました', en: 'found'}]),
  cue(19, 'Yui', 'さいふは？', 'What about the wallet?', 107.5, 110.5, [{ja: 'さいふ', en: 'wallet'}]),
  cue(20, 'Haru', 'ありませんね。', "It's not there.", 111.5, 114.5, [{ja: 'ありません', en: 'not there'}]),
  cue(21, 'Yui', 'あれ？ モモちゃんだ。', "Oh, it's Momo.", 117.5, 121.5),
  cue(22, 'Haru', 'モモ！ なにをもってるの？', 'Momo! What have you got?', 122.5, 127.0, [{ja: 'なに', en: 'what'}, {ja: 'もってる', en: 'got'}]),
  cue(23, 'Yui', 'くつしたですね。', "It's a sock.", 128.5, 132.0, [{ja: 'くつした', en: 'sock', target: 'sock'}]),
  cue(30, 'Yui', 'よかったですね。', "That's a relief!", 166.5, 170.0, [{ja: 'よかった', en: 'relief'}]),
  cue(31, 'Haru', 'ありがとうございます！ いってきます！', "Thank you! I'm off!", 171.0, 176.5, [{ja: 'ありがとうございます', en: 'thank you'}, {ja: 'いってきます', en: "I'm off"}]),
  cue(32, 'Yui', 'あれ？ かぎがつくえの{上|うえ}にありますよ。', 'Wait, your keys are on the desk.', 180.0, 186.5, [{ja: 'かぎ', en: 'keys', target: 'keys'}, {ja: 'つくえ', en: 'desk'}, {ja: '上', en: 'on', reading: 'うえ'}]),
  cue(33, 'Haru', 'あっ、かぎ！', 'Oh, my keys!', 187.5, 191.0, [{ja: 'かぎ', en: 'keys', target: 'keys'}]),
];
const shifted = clue.CUES.map(c => ({...c, start: c.start + CLUE_AT, end: c.end + CLUE_AT, speech: c.speech + CLUE_AT}));
export const CUES: Cue[] = [...own, ...shifted].sort((a, b) => a.id - b.id);

export const speechEnd = (c: Cue, voice?: Voice) => c.speech + (voice?.[c.id]?.duration ?? spokenSeconds(readingText(c.jaRuby)));
export function highlight(t: number, target: string, voice?: Voice): number { return clue.highlight(t, target, voice, CUES); }
function mouthFor(speaker: Cue['speaker'], t: number, voice?: Voice): MouthShape | undefined {
  const c = CUES.find(c => c.speaker === speaker && t >= c.speech && t < speechEnd(c, voice) + 0.05);
  if (!c) return undefined;
  const v = voice?.[c.id], local = t - c.speech;
  if (!v) return mouthAtLocal(readingText(c.jaRuby), local);
  return v.mouth.find(m => local >= m.start && local < m.end)?.shape ?? 'closed';
}
const inClue = (t: number) => t >= CLUE_AT && t < CLUE_AT + CLUE_LEN;

// ---------- arm tracks: named poses, explicit poses, or reaches to a world point ----------
type ArmSpec = keyof typeof POSES | 'belly' | 'pocket' | 'pull' | 'chin' | 'wave' | 'clap' | ArmPose | {reach: P; hand?: HandKind; seed?: ArmPose};
const EXTRA: Record<string, ArmPose> = {
  belly: arm(-8, -70, 25, 70, 'open'),
  pocket: arm(10, 0, -15, -10, 'open'),
  pull: arm(34, 18, -8, -8, 'grip'),
  chin: arm(-25, -160, 35, 120, 'fist'),
  wave: arm(60, 160, 10, 10, 'open'),
  clap: arm(-5, -40, 60, 85, 'open'),
};
type Ctx = {key: HumanKey; side: 'left' | 'right'; x: number; o: HumanOptions};
function resolve(spec: ArmSpec, ctx: Ctx): ArmPose {
  if (typeof spec === 'string') return (POSES as Record<string, ArmPose>)[spec] ?? EXTRA[spec];
  if ('reach' in spec) {
    const p = solveReach(ctx.key, ctx.side, ctx.o, [spec.reach[0] - ctx.x, spec.reach[1]], spec.seed);
    return {...p, hand: spec.hand ?? 'grip'};
  }
  return spec;
}
function armTrack(t: number, keys: [number, ArmSpec][], ctx: Ctx, blend = 0.45): ArmPose {
  let i = -1;
  for (let j = 0; j < keys.length; j++) if (t >= keys[j][0]) i = j;
  if (i < 0) return resolve(keys[0][1], ctx);
  const cur = resolve(keys[i][1], ctx), since = t - keys[i][0];
  if (i === 0 || since >= blend) return cur;
  return mixArm(resolve(keys[i - 1][1], ctx), cur, smoother(since / blend));
}
const osc = (t: number, a: number, b: number, hz: number, amp: number) => t > a && t < b ? Math.sin((t - a) * hz * Math.PI * 2) * amp * Math.min(1, (t - a) / 0.2, (b - t) / 0.2) : 0;

// ---------- places ----------
const DESK_Y = -288;
const PHONE_AT: P = [800, DESK_Y + 4], KEYS_AT: P = [985, DESK_Y + 2], NOTE_AT: P = [1062, DESK_Y + 6];
const PEN_AT: P = [CHAIR.x + 6, -8], PEN_DESK: P = [850, DESK_Y + 8];
const SOCK_START: P = [-1120, 206], SOCK_FLOOR: P = [255, 4], SOCK_CHAIR: P = [CHAIR.x - 20, CHAIR.seat - 16];
const BAG_X = 1100, DOORWAY = DOOR.x;

export type Actor = {x: number; y: number; scale: number; o: HumanOptions; visible: boolean};
const doorDepth = (d: number) => ({y: -110 * d, scale: 1 - 0.12 * d});

// ---------- Haru ----------
const HARU_X: Keys = [[0, 760], [8.6, 760], [9.6, 880], [40.4, 880], [41.8, 970], [52.0, 970], [53.2, 1430], [53.8, 1430], [54.4, 1270], [79.0, 1270], [82.0, 600], [121.0, 600], [121.8, 680]];
const HARU_X_END: Keys = [[0, -420], [173.8, -420], [177.6, DOORWAY], [186.8, DOORWAY], [188.2, 1235]];
const CLUE_HARU_X: Keys = [[0, 680], [2.3, 340], [11.0, 340], [13.0, -250], [22.8, -250], [23.6, -420]];
const CLUE_YUI_X: Keys = [[6.0, 700], [10.6, 20], [16.6, 20], [18.2, -400], [23.0, -400], [24.0, -120], [26.0, -120], [27.2, -10]];

export function haru(t: number, voice?: Voice): Actor {
  if (inClue(t)) {
    const c = clue.haru(t - CLUE_AT, voice, CLUE_HARU_X);
    return {x: c.x, y: 0, scale: 1, o: c.o, visible: true};
  }
  const end = t >= CLUE_AT + CLUE_LEN, X = end ? HARU_X_END : HARU_X;
  const x = k(t, X), walk = walking(t, X, end ? 160 : 90);
  const sit = k(t, [[0, 1], [7.4, 1], [8.2, 0]]);
  const crouch = k(t, [[41.8, 0], [42.4, 1], [51.2, 1], [51.8, 0], [101.0, 0], [101.6, 1], [110.6, 1], [111.2, 0]]);
  const turn = end
    ? (t < 171.8 ? -35 : t < 173.8 ? k(t, [[171.8, -35], [172.0, 70]]) : t < 186.8 ? 90 : t < 188.4 ? -90 : -60)
    : t < 8.4 ? 0 : t < 9.8 ? 90 : t < 23.6 ? k(t, [[9.8, 90], [10.2, 0], [17.6, 0], [18.0, -20]]) : t < 28 ? -20 : t < 40.2 ? k(t, [[28, -20], [28.4, -25]])
    : t < 52 ? 90 : t < 54.4 ? 90 : t < 79 ? 60 : t < 82 ? -90 : t < 101 ? 60 : t < 115 ? 90 : -90;
  const headTurn = end ? undefined
    : t >= 11.4 && t < 15 ? k(t, [[11.4, 0], [11.8, -45], [13.5, -45], [13.8, 35], [14.6, 35], [15, 0]])
    : t >= 23.8 && t < 27.4 ? turn + osc(t, 23.8, 27.4, 0.55, 55)
    : t >= 29.4 && t < 32 ? k(t, [[29.4, turn], [29.8, 55]])
    : t >= 89.1 && t < 90.4 ? turn + osc(t, 89.1, 90.4, 2.2, 22)
    : t >= 112.1 && t < 113.3 ? turn + osc(t, 112.1, 113.3, 2.2, 22)
    : undefined;
  const lean = end ? k(t, [[171.8, 0], [172.2, 35], [172.9, 35], [173.4, 0]])
    : k(t, [[28.4, 0], [28.9, 14], [32, 14], [32.4, 0], [41.8, 0], [42.4, 22], [51.2, 22], [51.8, 0], [61.4, 0], [61.9, 30], [62.6, 30], [63.1, 0], [101.0, 0], [101.6, 12], [110.6, 12], [111.2, 0], [122.6, 0], [123.2, 10], [126.4, 10], [127.0, 0]]);
  const expr = step<Expression>(t, [[0, 'neutral'], [0.8, 'happy'], [2.3, 'worried'], [5.8, 'neutral'], [6.6, 'happy'], [14.6, 'neutral'], [19.1, 'surprised'], [21.6, 'worried'], [29.6, 'neutral'], [34.0, 'worried'], [37.0, 'neutral'], [43.6, 'neutral'], [48.1, 'worried'], [50.7, 'surprised'], [52.0, 'neutral'], [60.1, 'happy'], [64.0, 'neutral'], [70.8, 'worried'], [78.0, 'happy'], [80.6, 'neutral'], [89.1, 'worried'], [103.1, 'happy'], [105.8, 'neutral'], [112.1, 'worried'], [118.4, 'surprised'], [119.6, 'happy'], [123.1, 'neutral'], [129.4, 'worried'],
    [165.5, 'happy'], [171.6, 'happy'], [186.8, 'worried'], [188.6, 'happy']]);
  const pocketOut = k(t, [[18.8, 0], [19.4, 1], [23.2, 1], [23.6, 0], [70.8, 0], [71.3, 1], [73.8, 1], [74.3, 0]]);
  const headTilt = (t > 6.6 && t < 7.4 ? -8 : 0) + (t > 15.4 && t < 17.4 ? 7 : 0) + (t > 70.8 && t < 74 ? 8 : 0) + osc(t, 77.8, 78.8, 2, 7);
  const bob = walk > 0.1 ? 0 : Math.sin(t * 2.1) * 2.5 - (t > 34 && t < 36 ? 6 : 0);
  const phase = -x * Math.sign(Math.sin(turn * Math.PI / 180) || -1) * Math.PI / 70;
  const o: HumanOptions = {turn, headTurn, sit, crouch, lean, walk, walkPhase: phase, expr, mouth: mouthFor('Haru', t, voice), blink: blinkAt(t, 0.4), bob, headTilt, pocketOut};
  const ctxL: Ctx = {key: 'haru', side: 'left', x, o}, ctxR: Ctx = {key: 'haru', side: 'right', x, o};
  const left = armTrack(t, end ? [[0, 'hip'], [165.8, 'rest'], [186.8, 'rest']] : [
    [0, 'rest'], [0.6, 'cheer'], [1.8, 'belly'], [5.6, 'rest'], [12.1, {reach: PHONE_AT}], [12.9, 'pocket'], [13.7, 'rest'], [14.6, 'pocket'], [16.6, 'rest'],
    [17.4, 'pocket'], [18.8, 'pull'], [23.2, 'rest'], [90.4, {reach: [790, DESK_Y - 30], hand: 'open'}], [91.4, {reach: [1010, DESK_Y - 30], hand: 'open'}], [92.6, 'rest'],
    [101.6, {reach: PEN_AT}], [102.6, {reach: [740, -215]}], [105.8, 'rest'], [111.2, {reach: PEN_DESK}], [112.0, 'rest'],
  ], ctxL, 0.5);
  const right = armTrack(t, end ? [[0, 'holdUp'], [165.8, {reach: [-370, -300]}], [173.2, 'pocket'], [173.8, 'rest'], [189.0, {reach: [1075, -300]}], [190.0, {reach: [1140, -330]}]] : [
    [0, 'rest'], [0.6, 'cheer'], [1.8, 'belly'], [5.6, 'rest'], [13.7, {reach: KEYS_AT, hand: 'point'}], [14.4, 'rest'], [14.6, 'pocket'], [16.6, 'rest'],
    [17.4, 'pocket'], [18.8, 'pull'], [23.2, 'rest'], [23.8, 'chin'], [27.2, 'rest'],
    [28.6, {reach: NOTE_AT}], [29.4, {reach: [NOTE_AT[0] - 30, DESK_Y - 60]}], [31.8, {reach: NOTE_AT}], [32.4, 'rest'],
    [35.6, {reach: KEYS_AT}], [36.4, {reach: [1060, -290]}], [38.8, {reach: KEYS_AT}], [39.4, 'rest'],
    [42.8, {reach: [BAG_X - 30, -126]}], [43.8, 'rest'], [46.8, {reach: [BAG_X - 60, -90]}], [47.8, 'rest'],
    [52.8, {reach: [DOORWAY - 90, -300]}], [53.8, 'rest'],
    [122.8, 'ask'], [126.4, 'rest'],
  ], ctxR, 0.5);
  o.pose = {left, right};
  const exitD = end ? k(t, [[177.2, 0], [177.8, 1], [186.8, 1], [187.2, 0]]) : 0;
  const {y, scale} = doorDepth(exitD);
  return {x, y, scale, o, visible: !(end && t > 177.9 && t < 186.8)};
}

// ---------- Yui ----------
const YUI_X: Keys = [[0, DOORWAY], [75.0, DOORWAY], [76.2, 1530], [79.4, 1530], [80.8, 1340], [94.4, 1340], [95.6, 1060], [120.6, 1060], [122.2, 380], [CLUE_AT, 380], [CLUE_AT + 1.6, 700]];
const YUI_X_END: Keys = [[0, -10], [178.0, -10], [179.8, 880]];
export function yui(t: number, voice?: Voice): Actor {
  const blockT = t - CLUE_AT;
  if (inClue(t) && blockT >= 6.0) {
    const c = clue.yui(blockT, voice, CLUE_YUI_X);
    return {x: c.x, y: 0, scale: 1, o: c.o, visible: true};
  }
  const end = t >= CLUE_AT + CLUE_LEN, X = end ? YUI_X_END : YUI_X;
  const x = k(t, X), walk = walking(t, X);
  const depth = k(t, [[0, 1], [75.0, 1], [76.2, 0]]), {y, scale} = doorDepth(depth);
  const crouch = k(t, [[95.6, 0], [96.2, 1], [106.6, 1], [107.2, 0], [128.2, 0], [128.8, 1], [129.4, 1], [130.0, 0]]);
  const turn = end ? (t < 178 ? -20 : t < 179.8 ? 90 : t < 183.5 ? k(t, [[179.8, 90], [180.4, 30], [182.6, 30], [183.0, 80]]) : 80)
    : t < 76.2 ? -60 : t < 79.4 ? -60 : t < 95.6 ? -60 : t < 107.2 ? -90 : t < 117.4 ? -60 : t < 128.2 ? -90 : t < CLUE_AT ? k(t, [[129.4, -90], [130.0, -40]])
    : blockT < 1.6 ? 90 : blockT < 2.6 ? k(t, [[CLUE_AT + 1.6, 90], [CLUE_AT + 1.9, 0]]) : k(t, [[CLUE_AT + 5.4, 0], [CLUE_AT + 5.9, -90]]);
  const headTurn = !end && t > 65.6 && t < 67.6 ? k(t, [[65.6, turn], [66.0, -100], [67.2, -100], [67.6, turn]]) : end && t > 180.0 && t < 180.6 ? -60 : undefined;
  const lean = k(t, [[62.4, 0], [62.8, 15], [63.2, 0], [95.6, 0], [96.2, 10], [106.6, 10], [107.2, 0], [128.2, 0], [128.8, 20], [129.4, 20], [130.0, 0]]);
  const expr = step<Expression>(t, [[0, 'happy'], [64.0, 'neutral'], [66.1, 'worried'], [70.0, 'neutral'], [75.8, 'happy'], [80.6, 'neutral'], [83.4, 'happy'], [96.0, 'neutral'], [108.1, 'surprised'], [109.4, 'neutral'], [117.8, 'surprised'], [118.6, 'happy'], [123.0, 'neutral'], [129.4, 'happy'],
    [165.5, 'happy'], [180.6, 'surprised'], [181.6, 'happy']]);
  const phase = -x * Math.sign(Math.sin(turn * Math.PI / 180) || -1) * Math.PI / 70;
  const o: HumanOptions = {turn, headTurn, crouch, lean, walk, walkPhase: phase, expr, mouth: mouthFor('Yui', t, voice), blink: blinkAt(t, 1.9), bob: walk > 0.1 ? 0 : Math.sin(t * 2.1 + 1) * 2.5, headTilt: (t > 108 && t < 110 ? 10 : 0)};
  const ctxL: Ctx = {key: 'yui', side: 'left', x, o}, ctxR: Ctx = {key: 'yui', side: 'right', x, o};
  const right = armTrack(t, end ? [[0, 'cheer'], [166.0, 'clap'], [168.4, 'rest'], [180.8, {reach: KEYS_AT}], [181.6, {reach: [1070, -315]}], [186.0, {reach: [1075, -300]}], [189.6, 'rest']] : [
    [0, 'rest'], [53.9, 'wave'], [57.6, 'rest'], [76.4, 'ask'], [78.6, 'rest'], [83.4, {reach: [960, DESK_Y - 20], hand: 'point', seed: arm(10, 10, 80, 80)}], [86.8, 'rest'],
    [107.6, 'ask'], [109.6, 'rest'], [118.4, {reach: [x - 300, -250], hand: 'point', seed: arm(10, 10, 80, 80)}], [120.6, 'rest'],
    [128.6, {reach: SOCK_FLOOR}], [129.2, {reach: [x - 170, -235]}], [131.8, 'rest'], [CLUE_AT + 1.8, {reach: SOCK_CHAIR}], [CLUE_AT + 2.4, 'rest'],
  ], ctxR, 0.45);
  const left = armTrack(t, end ? [[0, 'cheer'], [166.0, 'clap'], [168.4, 'rest']] : [[0, 'rest']], ctxL);
  const wave = (t > 54.1 && t < 57.6) ? osc(t, 54.1, 57.6, 1.6, 20) : 0;
  const clap = end && t > 166.4 && t < 168.4 ? Math.max(0, Math.sin((t - 166.4) * Math.PI * 2 * 2.2)) * 14 : 0;
  o.pose = {left: {...left, upper: left.upper + clap}, right: {...right, fore: right.fore + wave, upper: right.upper + clap}};
  return {x, y, scale, o, visible: t > 53.4};
}

// ---------- Momo ----------
const MOMO_X: Keys = [[0, -1250], [114.6, -1250], [115.4, -1100], [119.6, 190]];
const MOMO_X_END: Keys = [[0, -1010], [183.0, -1010], [187.0, 600]];
export function momo(t: number): {x: number; y: number; o: CatOptions} {
  if (inClue(t)) return clue.momo(t - CLUE_AT);
  if (t >= CLUE_AT + CLUE_LEN) {
    const x = k(t, MOMO_X_END), w = walking(t, MOMO_X_END, 70);
    const o: CatOptions = t > 183 && t < 187.1 ? {pose: 'stand', turn: 90, walk: w, walkPhase: x * Math.PI / 55, expr: 'happy'} : {pose: 'sit', turn: t < 183 ? 50 : 20, headTurn: t > 189 ? 40 : undefined, expr: t > 189.5 ? 'happy' : 'neutral'};
    o.blink = blinkAt(t, 2.7, 2.9);
    return {x, y: 0, o};
  }
  const x = k(t, MOMO_X), w = walking(t, MOMO_X, 70);
  const y = k(t, [[0, 196], [114.6, 196], [115.4, 120], [118.0, 0]]) - (t > 114.6 && t < 115.4 ? Math.sin(Math.PI * (t - 114.6) / 0.8) * 50 : 0);
  const carrying = t > 114.3 && t < 124.8;
  let o: CatOptions;
  if (t < 113.6) o = {pose: 'sit', turn: 20, expr: 'neutral', blink: 1};                                   // asleep on the cushion
  else if (t < 114.6) o = {pose: 'sit', turn: 40, headTurn: 70, expr: 'neutral', blink: blinkAt(t, 0, 0.5)}; // wakes, takes the sock
  else if (t < 119.6) o = {pose: 'stand', turn: 90, walk: Math.max(w, 0.3), walkPhase: x * Math.PI / 55, expr: 'neutral'};
  else o = {pose: 'sit', turn: 0, headTurn: t < 128 ? 35 : 10, headTilt: t > 123.4 && t < 125 ? -12 : 0, expr: t > 125.4 ? 'happy' : 'neutral'};
  if (o.blink === undefined) o.blink = blinkAt(t, 2.7, 2.9);
  if (carrying) o.carry = [outlined([drawSock()], 0)[0]];
  return {x, y, o};
}

// ---------- props ----------
function sockPlace(t: number, Y: Actor): {node: SvgNode; where: 'floor' | 'mouth' | 'yui' | 'chair'} | null {
  if (t < 114.3) return {node: g([drawSock()], {transform: `translate(${SOCK_START[0]} ${SOCK_START[1]}) rotate(-70)`}), where: 'floor'};
  if (t < 124.8) return null; // in Momo's mouth
  if (t < 129.0) {
    const m = smoother((t - 124.8) / 0.35);
    return {node: g([drawSock()], {transform: `translate(${lerp(212, SOCK_FLOOR[0], m).toFixed(1)} ${lerp(-96, SOCK_FLOOR[1], m).toFixed(1)}) rotate(${(-70 * m).toFixed(0)})`}), where: 'floor'};
  }
  if (t < CLUE_AT + 2.4) return null; // in Yui's hand
  return {node: g([drawSock()], {transform: `translate(${SOCK_CHAIR[0]} ${SOCK_CHAIR[1]}) rotate(-80)`}), where: 'chair'};
}

// ---------- camera ----------
export function camera(t: number): {x: number; y: number; zoom: number} {
  if (inClue(t)) return clue.camera(t - CLUE_AT);
  const keys: [number, number, number][] = t < CLUE_AT ? [
    [0, 760, 0.85], [7.0, 790, 1.15], [8.6, 790, 1.15], [11.0, 880, 1.1], [12.0, 900, 1.28], [17.0, 900, 1.28], [18.5, 900, 1.22],
    [23.6, 900, 0.95], [25.0, 120, 0.9], [26.2, -300, 0.9], [27.8, 880, 1.05], [29.0, 930, 1.22], [33.5, 930, 1.22], [35.0, 930, 1.32], [40.0, 930, 1.32],
    [42.0, 1040, 1.2], [50.4, 1060, 1.2], [51.2, 1300, 1.05], [53.4, 1420, 1.12], [58.0, 1400, 1.15], [65.4, 1400, 1.15], [66.6, 1500, 1.3], [69.6, 1500, 1.3], [70.6, 1400, 1.15],
    [78.6, 1300, 1.05], [82.0, 890, 1.0], [94.4, 890, 1.05], [96.4, 790, 1.28], [106.5, 740, 1.28], [107.6, 890, 1.1], [115.0, 890, 1.1],
    [116.4, -300, 1.0], [119.6, 300, 1.0], [122.0, 380, 1.12], [127.5, 380, 1.12], [129.2, 340, 1.08], [CLUE_AT, 260, 0.95],
  ] : [
    [CLUE_AT + CLUE_LEN, -470, 1.02], [167.0, -440, 0.98], [173.8, -380, 1.0], [177.6, 1350, 1.0], [179.0, 1350, 1.0], [181.0, 960, 1.22], [182.6, 990, 1.3], [186.6, 990, 1.3], [189.0, 900, 1.0], [DURATION, 880, 0.98],
  ];
  const x = k(t, keys.map(([tk, v]) => [tk, v])), zoom = k(t, keys.map(([tk, , z]) => [tk, z]));
  return {x, y: 40 - 230 / zoom, zoom};
}

// ---------- the frame ----------
export function sceneAt(t: number, voice?: Voice): SvgNode {
  const cam = camera(t), H = haru(t, voice), Y = yui(t, voice), M = momo(t);
  const hl = (target: string) => highlight(t, target, voice);

  // objects in hands
  const heldH: {left?: SvgNode[]; right?: SvgNode[]} = {}, heldY: {left?: SvgNode[]; right?: SvgNode[]} = {};
  const phoneInHand = t >= 12.9 && t < 13.6, keysInHand = (t >= 36.2 && t < 39.2) || (t >= 189.4), notebookUp = t >= 29.2 && t < 32.2, penInHand = t >= 102.4 && t < 111.9;
  if (phoneInHand) heldH.left = outlined([drawPhone()], hl('phone'));
  if (keysInHand && t < 189.4) heldH.right = outlined([drawKeys()], hl('keys'));
  if (notebookUp) heldH.right = [drawNotebook()];
  if (penInHand) heldH.left = outlined([drawPen()], hl('pen'));
  const yuiKeys = t >= 181.4 && t < 189.4, yuiSock = t >= 129.0 && t < CLUE_AT + 2.2;
  if (yuiKeys) heldY.right = outlined([drawKeys()], hl('keys'));
  if (yuiSock) heldY.right = outlined([drawSock()], hl('sock'));
  if (t >= 189.4) heldH.right = outlined([drawKeys()], hl('keys'));

  // cat-clue block objects (blanket, wallet) and the wallet afterwards
  const blockT = Math.min(Math.max(t - CLUE_AT, 0), CLUE_LEN - 0.001);
  const clueH = clue.haru(blockT, voice, CLUE_HARU_X);
  const clueObjs = clue.clueProps(blockT, clueH, inClue(t) ? hl('blanket') : 0, inClue(t) ? hl('wallet') : 0, CLUE_HARU_X);
  if (inClue(t) && clueObjs.held) heldH.right = [clueObjs.held];
  if (t >= CLUE_AT + CLUE_LEN && t < 173.4) heldH.right = [clueObjs.held ?? g([])];

  const desk: SvgNode[] = [drawDesk()];
  const onDesk: SvgNode[] = [];
  if (t < 12.9) onDesk.push(g(outlined([drawPhone()], hl('phone')), {transform: `translate(${PHONE_AT[0]} ${PHONE_AT[1]}) rotate(90)`}));
  if (!keysInHand && !yuiKeys) onDesk.push(g(outlined([drawKeys()], hl('keys')), {transform: `translate(${KEYS_AT[0]} ${KEYS_AT[1]})`}));
  if (!notebookUp) onDesk.push(g([drawNotebook()], {transform: `translate(${NOTE_AT[0]} ${NOTE_AT[1]})`}));
  if (t >= 111.9) onDesk.push(g([drawPen()], {transform: `translate(${PEN_DESK[0]} ${PEN_DESK[1]})`}));

  const bagOpen = k(t, [[43.0, 0], [43.6, 1]]), bagTip = k(t, [[47.0, 0], [47.6, 1]]);
  const tissues = t >= 47.4 ? [g([drawTissues()], {transform: `translate(${lerp(BAG_X + 60, BAG_X + 125, smoother((t - 47.4) / 0.5)).toFixed(1)} -10) rotate(12)`})] : [];
  const bag = [g(outlined([drawBag(bagOpen, bagTip)], hl('bag')), {transform: `translate(${BAG_X} 0)`}), ...tissues];
  const pen = t < 102.4 ? [g(outlined([drawPen()], hl('pen')), {transform: `translate(${PEN_AT[0]} ${PEN_AT[1]})`})] : [];
  const sock = sockPlace(t, Y);
  const sockNodes = sock ? [g(outlined([sock.node], hl('sock')))] : [];

  const ring = t > 50.6 && t < 51.8 ? 1 - Math.abs(t - 51.2) / 0.6 : 0;
  const doorOpen = k(t, [[53.2, 0], [53.8, 1]]);
  const rumble = t > 2.2 && t < 3.6 ? [g([0, 1, 2].map(i => h('path', {d: `M${40 + i * 14},${-210 + i * 4} q8,-8 0,-16`, fill: 'none', stroke: '#A0522D', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.8 - i * 0.2})), {transform: `translate(${H.x} ${-(Math.sin(t * 30) * 2).toFixed(1)})`})] : [];

  const human = (key: HumanKey, A: Actor, held: {left?: SvgNode[]; right?: SvgNode[]}) => A.visible
    ? [g([drawHuman(key, {...A.o, held})], {transform: `translate(${A.x.toFixed(1)} ${A.y.toFixed(1)})${A.scale !== 1 ? ` scale(${A.scale.toFixed(3)})` : ''}`})] : [];
  const yuiInDoor = Y.y < -5, haruInDoor = H.y < -5;
  const momoNode = g([drawCat(M.o)], {transform: `translate(${M.x.toFixed(1)} ${M.y.toFixed(1)})`});
  const chairDesk = [...outlined(desk, hl('desk')), ...onDesk, ...outlined([drawChair('all')], hl('chair')), ...(sock?.where === 'chair' ? sockNodes : [])];

  const world: SvgNode[] = [
    drawRoom(), drawDoor(doorOpen), drawDoorbell(ring),
    ...(yuiInDoor ? human('yui', Y, heldY) : []), ...(haruInDoor ? human('haru', H, heldH) : []),
    ...chairDesk, ...pen, ...clueObjs.floor, ...bag,
    ...(sock && sock.where === 'floor' && M.y < 100 ? sockNodes : []),
    ...(Y.visible && !yuiInDoor ? [contactShadow(Y.x, 80)] : []), ...(H.visible && !haruInDoor ? [contactShadow(H.x, 86)] : []), contactShadow(M.x, 100 * CAT_SCALE, M.y),
    ...(yuiInDoor ? [] : human('yui', Y, heldY)),
    ...(M.y < 100 ? [momoNode] : []),
    ...(haruInDoor ? [] : human('haru', H, heldH)),
    ...rumble,
    ...(sock && sock.where === 'floor' && M.y >= 100 ? sockNodes : []),
    ...(M.y >= 100 ? [momoNode] : []),
  ];
  return g(world, {transform: `translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${cam.zoom.toFixed(4)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`});
}

export function frameSvg(t: number, voice?: Voice, width = WIDTH, height = HEIGHT): string {
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: `0 0 ${WIDTH} ${HEIGHT}`}, [h('defs', {}, [highlightFilter()]), sceneAt(t, voice)]));
}

/** Sound effects: original synthesized doorbell and door (engine/scripts/make-sfx.py). */
// Volumes put each effect about 6 dB under the dialogue (voices measure about -25 LUFS).
export const SFX = [{file: 'sfx/doorbell.wav', at: 50.6, volume: 0.16}, {file: 'sfx/door-open.wav', at: 53.2, volume: 0.18}];
export {wordTime, handPosition};
