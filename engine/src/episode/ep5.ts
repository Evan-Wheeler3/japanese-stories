// Episode 5: どこが いたいですか？ (Where Does It Hurt?) — timeline as pure functions of time.
// Built straight through like Episodes 3 and 4. Two sets: Haru's room (Episode 1), then a cut to the clinic (rig/clinic.ts).
// Story: Haru feels ill; Yui takes him to the clinic; the doctor checks his throat and temperature; he ate three cakes.
// Momo pops out of his bag with cream on her nose: she ate too much too. Brief: episodes/005-doctor/BRIEF.md.
import {h, g, toSvg, type SvgNode} from '../rig/svg.ts';
import type {P} from '../rig/geometry.ts';
import {drawHuman, type HumanOptions} from '../rig/body.ts';
import {drawCat, type CatOptions} from '../rig/cat.ts';
import {drawBlanket, drawChair, drawDesk, highlightFilter, outlined, CHAIR, DESK} from '../rig/props.ts';
import {drawRoom, drawDoor, contactShadow, DOOR, SET_BOUNDS} from '../rig/set.ts';
import {drawClinic, drawClinicDesk, drawDoctorChair, drawExamBed, drawMedicineShelf, drawStool, drawThermometer, drawPenLight, drawMedicineBag, drawCake, creamOnNose, CLINIC, CLINIC_BOUNDS} from '../rig/clinic.ts';
import {drawHaruWithBag, bagPoint, type Actor} from '../rig/haruBag.ts';
import type {Expression, MouthShape} from '../rig/head.ts';
import {exclaim, focusLines, questions, soundWord, sparkles, sweat, hearts, titleBanner, wordCard, backOut, type WordCard} from '../fx/manga.ts';
import {plainText, readingText} from '../kanjiPolicy.ts';
import {spokenSeconds} from '../visemes.ts';
import {k, step, walking, blinkAt, wordTime, highlight as hlFor, type Keys, type Cue, type Keyword, type Voice} from '../sequence/catClue.ts';
import {armTrack, osc, doorDepth, mouthFor as mouthFrom, walkPhase, type Ctx} from '../sequence/staging.ts';

export const FPS = 30, WIDTH = 1920, HEIGHT = 1080;
export const STORY_END = 117.0;
/** The cut from Haru's room to the clinic, through a short white fade (27.3 to 28.9). */
export const CUT = 28.1;
export type Scene = 'room' | 'clinic';
export const sceneOf = (t: number): Scene => t < CUT ? 'room' : 'clinic';
export const SCENE_BOUNDS: Record<Scene, {x0: number; x1: number; top: number; bottom: number}> = {room: SET_BOUNDS, clinic: CLINIC_BOUNDS};

// ---------- script (text identical to dialogue.kana-draft.json; tests check this) ----------
const cue = (id: number, speaker: Cue['speaker'], jaRuby: string, en: string, start: number, end: number, keywords: Keyword[] = []): Cue =>
  ({id, speaker, jaRuby, ja: plainText(jaRuby), en, start, end, speech: Math.round((start + 0.6) * 10) / 10, keywords});
export const CUES: Cue[] = [
  cue(1, 'Yui', 'ハルさん、だいじょうぶですか？', 'Haru, are you okay?', 5.5, 10.0, [{ja: 'だいじょうぶ', en: 'okay'}]),
  cue(2, 'Haru', 'あたまが いたいです…。', 'My head hurts...', 10.5, 13.8, [{ja: 'あたま', en: 'head'}, {ja: 'いたい', en: 'hurts'}]),
  cue(3, 'Yui', 'ねつは ありますか？', 'Do you have a fever?', 14.2, 18.1, [{ja: 'ねつ', en: 'fever'}, {ja: 'ありますか', en: 'Do you have'}]),
  cue(4, 'Haru', 'わかりません…。', "I don't know...", 18.6, 21.7, [{ja: 'わかりません', en: "I don't know"}]),
  cue(5, 'Yui', 'びょういんに いきましょう！', "Let's go to the clinic!", 22.2, 26.7, [{ja: 'びょういん', en: 'clinic'}, {ja: 'いきましょう', en: "Let's go"}]),
  cue(6, 'Doctor', 'こんにちは。どこが いたいですか？', 'Hello. Where does it hurt?', 30.3, 37.2, [{ja: 'どこ', en: 'Where'}, {ja: 'いたい', en: 'hurt'}]),
  cue(7, 'Haru', 'あたまと おなかが いたいです。', 'My head and my stomach hurt.', 37.7, 42.8, [{ja: 'あたま', en: 'head'}, {ja: 'おなか', en: 'stomach'}, {ja: 'いたい', en: 'hurt'}]),
  cue(8, 'Doctor', '{口|くち}を あけて ください。', 'Please open your mouth.', 43.3, 47.9, [{ja: '口', en: 'mouth', reading: 'くち'}, {ja: 'あけて ください', en: 'Please open'}]),
  cue(9, 'Haru', 'あーん。', 'Aaah.', 48.2, 51.3),
  cue(10, 'Doctor', 'のどは だいじょうぶですね。', 'Your throat is fine.', 51.7, 56.3, [{ja: 'のど', en: 'throat'}, {ja: 'だいじょうぶ', en: 'fine'}]),
  cue(11, 'Doctor', 'ねつを はかりましょう。', "Let's take your temperature.", 56.8, 62.0, [{ja: 'ねつ', en: 'temperature', target: 'thermometer'}]),
  cue(12, 'Doctor', 'ねつは ありません。', "You don't have a fever.", 64.1, 69.0, [{ja: 'ねつ', en: 'fever'}, {ja: 'ありません', en: "don't have"}]),
  cue(13, 'Yui', 'よかった！', 'Thank goodness!', 69.5, 72.6, [{ja: 'よかった', en: 'Thank goodness'}]),
  cue(14, 'Doctor', 'きのう、なにを たべましたか？', 'What did you eat yesterday?', 73.0, 79.2, [{ja: 'きのう', en: 'yesterday'}, {ja: 'たべましたか', en: 'did you eat'}]),
  cue(15, 'Haru', 'ケーキを… {三|みっ}つ たべました。', 'Cake... I ate three.', 79.5, 83.6, [{ja: 'ケーキ', en: 'Cake'}, {ja: '三つ', en: 'three', reading: 'みっつ'}]),
  cue(16, 'Yui', '{三|みっ}つ！？', 'Three!?', 83.7, 86.8, [{ja: '三つ', en: 'Three', reading: 'みっつ'}]),
  cue(17, 'Doctor', 'たべすぎですね。', 'You ate too much.', 87.3, 90.9, [{ja: 'たべすぎ', en: 'ate too much'}]),
  cue(18, 'Doctor', 'くすりです。きょうは ケーキは だめですよ。', "Here's some medicine. No cake today.", 91.1, 98.6, [{ja: 'くすり', en: 'medicine', target: 'medicine'}, {ja: 'きょう', en: 'today'}, {ja: 'だめ', en: 'No'}]),
  cue(19, 'Haru', 'はい…。', 'Okay...', 99.1, 102.2),
  cue(20, 'Doctor', 'おだいじに。', 'Take care.', 102.4, 105.5, [{ja: 'おだいじに', en: 'Take care'}]),
  cue(21, 'Yui', 'あ！ モモちゃんも たべすぎですね！', 'Oh! Momo ate too much too!', 108.1, 113.5, [{ja: 'モモちゃん', en: 'Momo'}, {ja: 'たべすぎ', en: 'ate too much'}]),
];
/** Draft synthesis lengths (public/audio/ep5/timing.json) used to plan caption holds without the audio present. */
export const PLANNED_SPEECH: Record<number, number> = {1: 2.67, 2: 1.32, 3: 2.03, 4: 0.95, 5: 2.03, 6: 5.01, 7: 1.77, 8: 2.73, 9: 0.57, 10: 2.74, 11: 3.3, 12: 3.05,
  13: 0.9, 14: 4.31, 15: 2.1, 16: 0.95, 17: 1.75, 18: 5.69, 19: 0.51, 20: 1.28, 21: 3.5};
export const speechEnd = (c: Cue, voice?: Voice) => c.speech + (voice?.[c.id]?.duration ?? PLANNED_SPEECH[c.id] ?? spokenSeconds(readingText(c.jaRuby)));
export const highlight = (t: number, target: string, voice?: Voice) => hlFor(t, target, voice, CUES);
const mouthFor = (speaker: Cue['speaker'], t: number, voice?: Voice) => mouthFrom(CUES, speechEnd, speaker, t, voice);
const kwTime = (id: number, ja: string, voice?: Voice) => { const c = CUES.find(c => c.id === id)!; return wordTime(c, c.keywords.find(kw => kw.ja === ja)!, voice); };

// ---------- places ----------
export const ROOM_CHAIR: P = [CHAIR.x, CHAIR.seat], DOORWAY = DOOR.x;
const STOOL_X = CLINIC.stool.x, DOC_HOME = CLINIC.doctorChair.x;
/** The doctor's chair rolls toward Haru for the throat check, the thermometer and the medicine. */
const DOC_X: Keys = [[0, DOC_HOME], [42.6, DOC_HOME], [43.4, 710], [51.6, 710], [52.4, DOC_HOME], [59.0, DOC_HOME], [59.6, 700], [61.0, 700], [61.6, DOC_HOME],
  [90.8, DOC_HOME], [91.4, 700], [93.6, 700], [94.2, DOC_HOME]];
const MOUTH_AT: P = [480, -330], HAND_OVER: P = [470, -255];

// ---------- Haru (wears his bag throughout; Momo is hiding in it) ----------
const HARU_X_ROOM: Keys = [[0, ROOM_CHAIR[0]], [25.4, ROOM_CHAIR[0]], [27.6, 1380]];
export function haru(t: number, voice?: Voice): Actor {
  const room = sceneOf(t) === 'room';
  const x = room ? k(t, HARU_X_ROOM) : STOOL_X, walk = room ? walking(t, HARU_X_ROOM, 110) : 0;
  const sit = room ? k(t, [[0, 1], [24.4, 1], [25.0, 0]]) : 1;
  const turn = room ? (t < 25.0 ? 60 : 90) : 60;
  // slumped at the desk at first, sits up to answer; in the clinic looks at Yui for よかった and at Momo at the end
  const lean = room ? k(t, [[0, 16], [5.8, 16], [6.4, 4], [24.4, 4], [25.0, 0]]) : k(t, [[96.0, 0], [99.4, 0], [99.8, 10], [102.0, 10], [102.4, 0]]);
  const headTurn = !room && t > 69.4 && t < 72.6 ? -50 : !room && t > 107.0 && t < 113.6 ? k(t, [[107.0, 60], [107.4, 120]]) : undefined;
  const headTilt = (room ? k(t, [[0, 14], [5.8, 14], [6.4, 6], [24.4, 6], [24.8, 0]]) : 0) + osc(t, 18.9, 20.6, 1.6, 8) + (t > 79.6 && t < 83.4 ? 10 : 0) + (t > 99.4 && t < 102.2 ? 12 : 0);
  const expr = step<Expression>(t, [[0, 'worried'], [24.0, 'neutral'], [CUT, 'worried'], [52.0, 'neutral'], [64.8, 'happy'], [73.2, 'neutral'], [79.6, 'worried'],
    [84.0, 'surprised'], [85.2, 'worried'], [105.6, 'surprised'], [108.0, 'surprised'], [110.6, 'happy']]);
  // あーん: the mouth stays open while the doctor looks
  const mouth: MouthShape | undefined = t > 48.8 && t < 50.9 ? 'a' : mouthFor('Haru', t, voice);
  const bob = walk > 0.1 ? 0 : Math.sin(t * 2.1) * 2;
  const o: HumanOptions = {turn, headTurn, lean, sit, walk, walkPhase: walkPhase(x, turn), expr, mouth, blink: blinkAt(t, 0.4), bob, headTilt, plantFeet: true};
  const ctxL: Ctx = {key: 'haru', side: 'left', x, o}, ctxR: Ctx = {key: 'haru', side: 'right', x, o};
  const head: P = [x + 40, -505], tummy: P = [x + 70, -205];
  // he faces right, so his left arm is the near one: it does the gestures and takes the props
  const right = armTrack(t, [[0, 'rest'], [19.0, 'ask'], [21.0, 'rest'], [CUT, 'rest'], [110.6, 'cheer'], [112.6, 'rest']], ctxR, 0.4);
  const left = armTrack(t, [[0, 'rest'], [11.0, {reach: head, hand: 'open'}], [13.0, 'rest'], [19.0, 'ask'], [21.0, 'rest'],
    [CUT, 'rest'], [38.2, {reach: head, hand: 'open'}], [39.2, {reach: tummy, hand: 'open'}], [41.6, 'rest'],
    [60.0, {reach: HAND_OVER, hand: 'grip'}], [60.9, 'lift'], [63.2, {reach: HAND_OVER, hand: 'grip'}], [63.9, 'rest'],
    [80.2, {reach: head, hand: 'open'}], [83.2, 'rest'], [92.8, {reach: HAND_OVER, hand: 'grip'}], [93.6, 'lift'], [99.4, 'rest'], [110.6, 'cheer'], [112.6, 'rest']], ctxL, 0.4);
  o.pose = {left, right};
  return {x, y: 0, scale: 1, o, visible: !room || t < 27.6};
}

// ---------- Yui ----------
const YUI_X_ROOM: Keys = [[0, DOORWAY], [3.2, DOORWAY], [4.8, 1140], [14.2, 1140], [14.8, 1030], [17.6, 1030], [18.2, 1140], [25.0, 1140], [26.8, DOORWAY]];
const YUI_X_CLINIC = 0;
export function yui(t: number, voice?: Voice): Actor {
  const room = sceneOf(t) === 'room';
  const x = room ? k(t, YUI_X_ROOM) : YUI_X_CLINIC, walk = room ? walking(t, YUI_X_ROOM, 110) : 0;
  const depth = room ? k(t, [[2.6, 1], [3.2, 0], [26.8, 0], [27.3, 1]]) : 0;
  const turn = room ? (t < 3.2 ? 0 : t < 14.2 ? -60 : t < 14.8 ? -90 : t < 17.6 ? -60 : t < 18.2 ? 90 : t < 18.6 ? k(t, [[18.2, 90], [18.6, -60]]) : t < 25.0 ? -60 : t < 26.8 ? 90 : 170) : 40;
  const headTurn = !room && t > 105.6 && t < 113.6 ? 70 : undefined;
  const headTilt = osc(t, 14.8, 16.2, 1.4, 6) + (t > 69.8 && t < 72.0 ? -8 : 0);
  const lean = room ? k(t, [[14.6, 0], [15.0, 8], [17.6, 8], [18.0, 0]]) : k(t, [[108.0, 0], [108.4, 10], [111.4, 10], [111.8, 0]]);
  const expr = step<Expression>(t, [[0, 'worried'], [22.4, 'happy'], [24.8, 'neutral'], [CUT, 'worried'], [64.8, 'neutral'], [69.6, 'happy'], [73.2, 'neutral'],
    [83.8, 'surprised'], [86.0, 'neutral'], [107.6, 'surprised'], [109.6, 'happy']]);
  const o: HumanOptions = {turn, headTurn, lean, walk, plantFeet: true, walkPhase: walkPhase(x, turn), expr, mouth: mouthFor('Yui', t, voice), blink: blinkAt(t, 1.9), bob: walk > 0.1 ? 0 : Math.sin(t * 2.1 + 1) * 2.5, headTilt};
  const ctxL: Ctx = {key: 'yui', side: 'left', x, o}, ctxR: Ctx = {key: 'yui', side: 'right', x, o};
  const H = haru(t, voice), bag = bagPoint(H);
  const right = armTrack(t, [[0, 'rest'], [6.0, 'ask'], [8.6, 'rest'], [14.8, {reach: [ROOM_CHAIR[0] + 95, -470], hand: 'open'}], [17.4, 'rest'], [22.8, 'cheer'], [24.6, 'rest'],
    [CUT, 'rest'], [69.9, 'cheer'], [71.8, 'rest'], [84.2, 'ask'], [86.0, 'rest']], ctxR, 0.4);
  const left = armTrack(t, [[0, 'rest'], [23.2, {reach: [DOORWAY, -380], hand: 'point'}], [24.8, 'rest'], [CUT, 'rest'], [69.9, 'cheer'], [71.8, 'rest'],
    [108.4, {reach: [bag[0], bag[1] - 40], hand: 'point'}], [111.2, 'rest']], ctxL, 0.4);
  o.pose = {left, right};
  const {y, scale} = doorDepth(depth);
  return {x, y, scale, o, visible: !room || (t > 2.6 && t < 27.3)};
}

// ---------- the doctor (clinic only, seated in her rolling chair) ----------
export function doctor(t: number, voice?: Voice): Actor {
  const x = k(t, DOC_X);
  const lean = k(t, [[43.2, 0], [43.6, 6], [51.2, 6], [51.6, 0], [64.4, 0], [64.8, 6], [68.6, 6], [69.0, 0]]);
  const headTurn = t > 69.4 && t < 72.6 ? -80 : t > 105.8 && t < 113.6 ? -40 : undefined;
  const headTilt = osc(t, 33.6, 35.2, 1.4, 6) + osc(t, 51.8, 52.8, 2, 6) + (t > 64.4 && t < 66.6 ? 10 : 0) + osc(t, 102.9, 104.2, 1.5, 8);
  const expr = step<Expression>(t, [[0, 'happy'], [33.4, 'neutral'], [52.0, 'happy'], [53.6, 'neutral'], [64.6, 'happy'], [73.2, 'neutral'], [84.0, 'surprised'],
    [85.4, 'neutral'], [87.6, 'happy'], [94.4, 'neutral'], [96.8, 'happy'], [105.8, 'surprised'], [108.0, 'happy']]);
  const o: HumanOptions = {turn: -60, headTurn, headTilt, lean, sit: 1, plantFeet: true, expr, mouth: mouthFor('Doctor', t, voice), blink: blinkAt(t, 2.3)};
  const ctxL: Ctx = {key: 'doctor', side: 'left', x, o}, ctxR: Ctx = {key: 'doctor', side: 'right', x, o};
  const right = armTrack(t, [[0, 'rest'], [30.9, 'wave'], [32.4, 'rest'], [33.6, 'ask'], [36.0, 'rest'],
    [43.6, {reach: [MOUTH_AT[0] + 40, MOUTH_AT[1] - 40], hand: 'grip'}], [44.4, {reach: MOUTH_AT, hand: 'grip'}], [51.0, 'rest'],
    [57.4, 'lift'], [59.6, {reach: HAND_OVER, hand: 'grip'}], [60.9, 'rest'], [63.2, {reach: HAND_OVER, hand: 'grip'}], [63.9, 'holdUp'], [68.4, 'rest'],
    [73.8, 'ask'], [76.4, 'rest'], [91.3, {reach: HAND_OVER, hand: 'grip'}], [93.6, 'rest'], [94.6, 'holdUp'], [97.6, 'rest'], [103.0, 'wave'], [104.6, 'rest']], ctxR, 0.4);
  const left = armTrack(t, [[0, 'rest'], [87.8, 'ask'], [89.8, 'rest']], ctxL, 0.4);
  // だめですよ: a wag of the raised hand; おだいじに: a little wave
  const wag = osc(t, 94.8, 97.4, 2.2, 14) + osc(t, 103.2, 104.4, 1.6, 18) + osc(t, 31.1, 32.2, 1.6, 18);
  o.pose = {left, right: {...right, fore: right.fore + wag, hand: t > 94.6 && t < 97.6 ? 'point' : right.hand}};
  return {x, y: 0, scale: 1, o, visible: sceneOf(t) === 'clinic'};
}

/** Haru's bag at the clinic, smaller than in Episodes 2-4 (owner, 2026-12-13: it looked huge). */
export const BAG_SCALE = 0.75;

// ---------- Momo (hidden in Haru's bag; pops out at the end with cream on her nose) ----------
export const momoOut = (t: number) => k(t, [[107.2, 0], [107.8, 1]]);
export const bagWiggle = (t: number) => osc(t, 105.6, 107.4, 3.2, 7);
function momo(t: number): CatOptions {
  const cream = creamOnNose();
  const lick = t > 113.8 && t < 116.4;
  return {pose: 'sit', turn: 20, headTurn: t > 109.0 && t < 113.6 ? -20 : 10, headTilt: lick ? osc(t, 113.8, 116.4, 1.2, 8) : 0,
    expr: t < 108.6 ? 'surprised' : 'happy', blink: blinkAt(t, 2.7), carry: cream};
}

// ---------- camera ----------
// [t, x, zoom, lift]: lift raises the view. The room and the clinic have their own keys; the cut happens under the white fade.
type CamKey = [number, number, number, number];
const CAM_ROOM: CamKey[] = [
  [0, 1000, 0.95, 0], [4.8, 1000, 0.95, 0], [5.6, 880, 1.2, 0], [21.8, 880, 1.2, 0], [22.6, 960, 1.0, 0], [CUT, 1100, 0.95, 0],
];
const CAM_CLINIC: CamKey[] = [
  [CUT, 560, 0.85, 0], [36.8, 560, 0.85, 0], [37.4, 380, 1.25, 0], [42.6, 380, 1.25, 0], [43.0, 520, 1.15, 0], [47.6, 520, 1.15, 0],
  [48.0, 420, 1.7, 40], [51.2, 420, 1.7, 40], [51.6, 540, 1.15, 0], [62.0, 540, 1.15, 0], [62.4, 430, 1.45, 0], [63.8, 430, 1.45, 0],
  [64.2, 600, 1.15, 0], [69.0, 600, 1.15, 0], [69.4, 200, 1.1, 0], [72.6, 200, 1.1, 0], [73.0, 560, 0.95, 0], [83.4, 560, 0.95, 0],
  [83.7, 340, 1.35, 0], [86.6, 340, 1.35, 0], [87.0, 560, 1.0, 0], [105.4, 560, 1.0, 0], [105.8, 400, 1.5, 0], [108.6, 400, 1.5, 0],
  [109.2, 460, 1.0, 0], [113.6, 460, 1.0, 0], [114.0, 400, 1.9, 70], [STORY_END, 400, 1.9, 70],
];
export function camera(t: number): {x: number; y: number; zoom: number} {
  const C = sceneOf(t) === 'room' ? CAM_ROOM : CAM_CLINIC;
  const x = k(t, C.map(([tk, v]) => [tk, v])), zoom = k(t, C.map(([tk, , z]) => [tk, z])), lift = k(t, C.map(([tk, , , l]) => [tk, l]));
  return {x, y: 40 - 230 / zoom - 160 * Math.min(1, Math.max(0, (zoom - 0.8) / 0.5)) - lift, zoom};
}
/** White fade over the cut. */
export const fadeAt = (t: number) => k(t, [[27.3, 0], [CUT, 1], [28.9, 0]]);

// ---------- marks, sound words, cards ----------
const popIn = (t: number, a: number, b: number) => t < a || t > b ? 0 : backOut((t - a) / 0.3) * Math.min(1, (b - t) / 0.25);
function marks(t: number, H: Actor, Y: Actor): SvgNode[] {
  const n: SvgNode[] = [];
  if (sceneOf(t) === 'room') {
    n.push(...sweat(H.x + 110, -560, popIn(t, 0.6, 9.4), t));
    if (t > 19.0 && t < 21.6) n.push(...questions(H.x + 150, -520, t, popIn(t, 19.0, 21.6)));
    return n;
  }
  n.push(...sweat(H.x + 110, -560, popIn(t, 80.0, 83.2), t));
  n.push(...exclaim(Y.x + 120, -460, popIn(t, 84.0, 85.6), '#FF8C32'));                        // 三つ！？
  n.push(...exclaim(Y.x + 120, -460, popIn(t, 108.0, 109.4), '#FF8C32'));                       // あ！
  const [bx, by] = bagPoint(H);
  if (t > 107.6 && t < 109.0) n.push(...sparkles(bx, by - 120, t, popIn(t, 107.6, 109.0)));
  if (t > 114.0 && t < 116.8) n.push(...hearts(bx + 80, by - 110, t, popIn(t, 114.0, 116.8)));
  return n;
}
/** Sound words (katakana onomatopoeia, pending fluent review). */
export const SOUND_WORDS = [
  {ja: 'ピピッ', en: 'beep', at: 62.6, until: 64.0, world: [STOOL_X + 210, -440] as P, color: '#2BA59A', rot: -8},
  {ja: 'ゴソゴソ', en: 'rustle', at: 105.6, until: 107.4, world: [STOOL_X + 200, -120] as P, color: '#7A5AC8', rot: 8},
];
/** Three cakes on a card when 三つ is said. */
const threeCakes = (): SvgNode => g([-120, 0, 120].map(x => g([drawCake(0.9)], {transform: `translate(${x} 40)`})));
export function wordCards(voice?: Voice): WordCard[] {
  const at = kwTime(15, '三つ', voice);
  return [{ja: '三つ', romaji: 'みっつ', icon: {node: threeCakes()}, at, until: at + 3.2, pulses: []}];
}
const toScreen = (wx: number, wy: number, cam: {x: number; y: number; zoom: number}): [number, number] => [WIDTH / 2 + (wx - cam.x) * cam.zoom, HEIGHT / 2 + (wy - cam.y) * cam.zoom];
export function overlay(t: number, voice?: Voice): SvgNode[] {
  const cam = camera(t), n: SvgNode[] = [];
  n.push(...titleBanner(t, 0.3, 4.1, 'どこが いたいですか？', 'Where Does It Hurt?', 'Episode 5'));
  for (const w of SOUND_WORDS) { const [sx, sy] = toScreen(w.world[0], w.world[1], cam); n.push(...soundWord(w.ja, sx, sy, t, w.at, w.until, w.color, w.rot)); }
  const [fx, fy] = toScreen(STOOL_X + 60, -400, cam);
  n.push(...focusLines(fx, fy, t, 83.8, 85.4));
  for (const c of wordCards(voice)) n.push(...wordCard(c, t));
  const fade = fadeAt(t);
  if (fade > 0) n.push(h('rect', {x: 0, y: 0, width: WIDTH, height: HEIGHT, fill: '#FFFFFF', opacity: fade.toFixed(3)}));
  return n;
}

// ---------- the frame ----------
/** Three empty cake plates on Haru's desk: the clue for 三つ. */
function emptyPlates(): SvgNode {
  return g([0, 1, 2].map(i => g([h('ellipse', {cx: 0, cy: 0, rx: 48, ry: 11, fill: '#FFFFFF'}), h('ellipse', {cx: 0, cy: -2, rx: 30, ry: 6, fill: '#EEF2F4'}),
    h('circle', {cx: -12, cy: -4, r: 4, fill: '#FFF3D6'}), h('circle', {cx: 10, cy: -3, r: 3, fill: '#F27A8A'})], {transform: `translate(0 ${-i * 12})`})),
  {transform: `translate(${DESK.x + 110} ${DESK.top - 12})`});
}
function person(A: Actor, key: 'yui' | 'doctor', held: {left?: SvgNode[]; right?: SvgNode[]} = {}): SvgNode[] {
  return A.visible ? [g([drawHuman(key, {...A.o, held})], {transform: `translate(${A.x.toFixed(1)} ${A.y.toFixed(1)})${A.scale !== 1 ? ` scale(${A.scale.toFixed(3)})` : ''}`})] : [];
}
function roomScene(t: number, voice?: Voice): SvgNode[] {
  const H = haru(t, voice), Y = yui(t, voice);
  const doorOpen = k(t, [[2.2, 0], [2.8, 1], [3.8, 1], [4.4, 0], [26.4, 0], [26.9, 1]]);
  const yuiInDoor = Y.y < -5;
  return [
    drawRoom([]), drawDoor(doorOpen), ...(yuiInDoor ? person(Y, 'yui') : []),
    drawDesk(), emptyPlates(), drawChair('all'), drawBlanket(),
    ...(Y.visible && !yuiInDoor ? [contactShadow(Y.x, 80)] : []), ...(H.visible ? [contactShadow(H.x, 86)] : []),
    // at home Haru has no bag on (owner, 2026-12-13); he wears it, smaller, at the clinic
    ...(H.visible ? [g([drawHuman('haru', H.o)], {transform: `translate(${H.x.toFixed(1)} 0)`})] : []),
    ...(yuiInDoor ? [] : person(Y, 'yui')),
    ...marks(t, H, Y),
  ];
}
function clinicScene(t: number, voice?: Voice): SvgNode[] {
  const H = haru(t, voice), Y = yui(t, voice), D = doctor(t, voice), hl = (target: string) => highlight(t, target, voice);
  const therm = outlined([drawThermometer(t > 62.6 && t < 64.6 ? 1 : 0)], hl('thermometer'));
  const medicine = outlined([drawMedicineBag()], hl('medicine'));
  const docHeld = t > 43.6 && t < 51.0 ? [drawPenLight(t > 44.4 && t < 50.8 ? 1 : 0)] : (t > 57.4 && t < 60.6) || (t > 63.6 && t < 68.6) ? therm : t > 91.3 && t < 93.2 ? medicine : undefined;
  const haruHeld = t > 60.6 && t < 63.6 ? therm : t > 93.2 ? medicine : undefined;
  const cat = [drawCat(momo(t))];
  return [
    drawClinic(0.35), drawExamBed(), drawMedicineShelf(), drawClinicDesk(), drawDoctorChair('back', D.x),
    contactShadow(D.x, 96), contactShadow(STOOL_X, 90), contactShadow(Y.x, 80),
    ...person(D, 'doctor', {right: docHeld}), drawDoctorChair('front', D.x),
    drawStool(),
    drawHaruWithBag(H, {left: haruHeld}, bagWiggle(t), momoOut(t), 0, cat, BAG_SCALE),
    ...person(Y, 'yui'),
    ...marks(t, H, Y),
  ];
}
export function sceneAt(t: number, voice?: Voice): SvgNode {
  const cam = camera(t);
  const world = sceneOf(t) === 'room' ? roomScene(t, voice) : clinicScene(t, voice);
  return g(world, {transform: `translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${cam.zoom.toFixed(4)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`});
}
export function frameSvg(t: number, voice?: Voice, width = WIDTH, height = HEIGHT): string {
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: `0 0 ${WIDTH} ${HEIGHT}`}, [h('defs', {}, [highlightFilter()]), sceneAt(t, voice), ...overlay(t, voice)]));
}

/** Sound effects (original, engine/scripts/make-sfx.py), each about 6 dB under the dialogue. */
export const SFX = [
  {file: 'sfx/door-open.wav', at: 2.2, volume: 0.14}, {file: 'sfx/door-open.wav', at: 26.4, volume: 0.12},
  {file: 'sfx/thermometer.wav', at: 62.6, volume: 0.12}, {file: 'sfx/rustle.wav', at: 105.6, volume: 0.16},
];
export {wordTime};
