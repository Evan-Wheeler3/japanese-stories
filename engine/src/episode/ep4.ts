// Episode 4: かさは ありますか？ (Do You Have an Umbrella?) — timeline as pure functions of time.
// Built straight through like Episode 3 (owner, 2026-12-10). Set: Haru's room (Episode 1).
// Story: off to the konbini, it rains; Haru's umbrella is not in the stand, not under the desk, not on the chair:
// Momo is asleep in it, upside down in her corner. Yui has one. Shot notes: episodes/004-umbrella/SHOT-PLAN.md.
import {h, g, toSvg, type SvgNode} from '../rig/svg.ts';
import type {P} from '../rig/geometry.ts';
import {drawHuman, type HumanOptions} from '../rig/body.ts';
import {drawCat, type CatOptions} from '../rig/cat.ts';
import {drawBlanket, drawChair, drawDesk, drawUmbrella, drawUmbrellaStand, highlightFilter, outlined, umbrellaBowlParts, CHAIR, UMBRELLA} from '../rig/props.ts';
import {drawRoom, drawDoor, drawDoorbell, drawRainWindow, contactShadow, DOOR, WINDOW} from '../rig/set.ts';
import {drawHaruWithBag, type Actor} from '../rig/haruBag.ts';
import type {Expression} from '../rig/head.ts';
import {exclaim, focusLines, positionIcon, questions, soundWord, sparkles, sweat, titleBanner, wordCard, backOut, type WordCard} from '../fx/manga.ts';
import {plainText, readingText} from '../kanjiPolicy.ts';
import {spokenSeconds} from '../visemes.ts';
import {k, step, walking, blinkAt, wordTime, highlight as hlFor, type Keys, type Cue, type Keyword, type Voice} from '../sequence/catClue.ts';
import {armTrack, osc, doorDepth, mouthFor as mouthFrom, walkPhase, type Ctx} from '../sequence/staging.ts';

export const FPS = 30, WIDTH = 1920, HEIGHT = 1080;
export const STORY_END = 110.0;

// ---------- script (text identical to dialogue.kana-draft.json; tests check this) ----------
const cue = (id: number, speaker: Cue['speaker'], jaRuby: string, en: string, start: number, end: number, keywords: Keyword[] = []): Cue =>
  ({id, speaker, jaRuby, ja: plainText(jaRuby), en, start, end, speech: Math.round((start + 0.6) * 10) / 10, keywords});
export const CUES: Cue[] = [
  cue(1, 'Yui', 'ハルさん、コンビニに いきましょう！', "Haru, let's go to the konbini!", 5.0, 10.5, [{ja: 'コンビニ', en: 'konbini'}, {ja: 'いきましょう', en: "let's go"}]),
  cue(2, 'Haru', 'はい、いきましょう！', "Sure, let's go!", 11.0, 15.0, [{ja: 'いきましょう', en: "let's go"}]),
  cue(3, 'Yui', 'あれ？ あめですよ。', "Huh? It's raining.", 16.5, 20.5, [{ja: 'あめ', en: 'raining'}]),
  cue(4, 'Haru', 'あ、ほんとうですね。', 'Oh, it really is.', 21.0, 24.5, [{ja: 'ほんとう', en: 'really'}]),
  cue(5, 'Yui', 'ハルさん、かさは ありますか？', 'Haru, do you have an umbrella?', 25.0, 30.0, [{ja: 'かさ', en: 'umbrella'}, {ja: 'ありますか', en: 'do you have'}]),
  cue(6, 'Haru', 'はい、あります。', 'Yes, I do.', 30.5, 34.0, [{ja: 'あります', en: 'I do'}]),
  cue(7, 'Yui', 'どこですか？', 'Where is it?', 34.5, 38.0, [{ja: 'どこ', en: 'Where'}]),
  cue(8, 'Haru', 'あそこです。', "It's over there.", 38.5, 41.5, [{ja: 'あそこ', en: 'over there', target: 'stand'}]),
  cue(9, 'Haru', 'あれ？ かさが ありません！', "Huh? My umbrella isn't here!", 44.0, 48.0, [{ja: 'かさ', en: 'umbrella'}, {ja: 'ありません', en: "isn't here", target: 'stand'}]),
  cue(10, 'Yui', 'つくえの {下|した}は？', 'Under the desk?', 48.5, 52.5, [{ja: 'つくえ', en: 'desk', target: 'desk'}, {ja: '下', en: 'Under', reading: 'した'}]),
  cue(11, 'Haru', 'ありません。', "It's not there.", 53.0, 56.0, [{ja: 'ありません', en: 'not there'}]),
  cue(12, 'Yui', 'いすの {上|うえ}は？', 'On the chair?', 56.5, 60.0, [{ja: 'いす', en: 'chair', target: 'chair'}, {ja: '上', en: 'On', reading: 'うえ'}]),
  cue(13, 'Haru', 'いすの {上|うえ}にも ありません。', "It's not on the chair either.", 60.5, 65.5, [{ja: 'いす', en: 'chair'}, {ja: '上', en: 'on', reading: 'うえ'}, {ja: 'ありません', en: "It's not"}]),
  cue(14, 'Yui', 'あ！ ハルさん、あそこを みて ください。', 'Oh! Haru, look over there.', 66.0, 72.5, [{ja: 'あそこ', en: 'over there'}, {ja: 'みて ください', en: 'look'}]),
  cue(15, 'Haru', 'モモ！ それは ぼくの かさです！', "Momo! That's my umbrella!", 73.0, 77.5, [{ja: 'ぼくの', en: 'my'}, {ja: 'かさ', en: 'umbrella', target: 'umbrella'}]),
  cue(16, 'Yui', 'モモちゃんの かさですね。', "Looks like it's Momo's umbrella now.", 78.0, 83.0, [{ja: 'モモちゃんの', en: "Momo's"}, {ja: 'かさ', en: 'umbrella', target: 'umbrella'}]),
  cue(17, 'Haru', 'じゃあ… ユイさん、かさは ありますか？', 'Well then… Yui, do you have an umbrella?', 83.5, 90.0, [{ja: 'じゃあ', en: 'Well then'}, {ja: 'かさ', en: 'umbrella'}, {ja: 'ありますか', en: 'do you have'}]),
  cue(18, 'Yui', 'はい、あります！', 'Yes, I do!', 90.5, 94.0, [{ja: 'あります', en: 'I do', target: 'yuiUmbrella'}]),
  cue(19, 'Yui', 'いっしょに いきましょう！', "Let's go together!", 96.5, 100.5, [{ja: 'いっしょに', en: 'together'}, {ja: 'いきましょう', en: "Let's go"}]),
  cue(20, 'Haru', 'モモ、いってきます！', "I'm off, Momo!", 101.0, 105.0, [{ja: 'いってきます', en: "I'm off"}]),
];
/** Draft synthesis lengths (public/audio/ep4/timing.json) used to plan caption holds without the audio present. */
export const PLANNED_SPEECH: Record<number, number> = {1: 2.99, 2: 1.75, 3: 2.11, 4: 1.66, 5: 2.99, 6: 1.5, 7: 1.22, 8: 0.83, 9: 2.17, 10: 1.77, 11: 0.81, 12: 1.64,
  13: 1.64, 14: 4.43, 15: 2.21, 16: 2.03, 17: 3.41, 18: 1.69, 19: 1.85, 20: 1.75};
export const speechEnd = (c: Cue, voice?: Voice) => c.speech + (voice?.[c.id]?.duration ?? PLANNED_SPEECH[c.id] ?? spokenSeconds(readingText(c.jaRuby)));
export const highlight = (t: number, target: string, voice?: Voice) => hlFor(t, target, voice, CUES);
const mouthFor = (speaker: Cue['speaker'], t: number, voice?: Voice) => mouthFrom(CUES, speechEnd, speaker, t, voice);
const kwTime = (id: number, ja: string, voice?: Voice) => { const c = CUES.find(c => c.id === id)!; return wordTime(c, c.keywords.find(kw => kw.ja === ja)!, voice); };

// ---------- places ----------
export const STAND_X = 1360, UMBRELLA_AT: P = [-730, 0], DOORWAY = DOOR.x, CHAIR_SEAT: P = [CHAIR.x, CHAIR.seat];
const WINDOW_MID: P = [WINDOW.x + WINDOW.w / 2, WINDOW.y + WINDOW.h / 2];
export const rainAmount = (t: number) => k(t, [[15.0, 0], [16.4, 1]]);

// ---------- Haru (wears his bag throughout) ----------
const HARU_X: Keys = [[0, 760], [38.8, 760], [41.4, 1200], [50.0, 1200], [51.4, 1010], [71.8, 1010], [74.6, -300], [94.4, -300],
  [97.6, 1150], [103.6, 1150], [104.2, DOORWAY - 40]];
export function haru(t: number, voice?: Voice): Actor {
  const X = HARU_X, x = k(t, X), walk = walking(t, X, 110);
  const sit = k(t, [[0, 1], [11.2, 1], [11.8, 0]]);
  const depth = k(t, [[104.2, 0], [104.8, 1]]);
  const turn = t < 15.6 ? -60 : t < 24.6 ? k(t, [[15.6, -60], [16.0, -30]]) : t < 38.8 ? -60 : t < 41.4 ? 90 : t < 48.2 ? 30 : t < 50.0 ? -60 : t < 51.4 ? -90
    : t < 56.8 ? -20 : t < 66.4 ? -40 : t < 69.8 ? -60 : t < 74.6 ? -90 : t < 83.6 ? -40 : t < 94.4 ? 70 : t < 97.6 ? 90 : t < 101.0 ? 60
    : t < 103.6 ? k(t, [[101.0, 60], [101.3, -80]]) : k(t, [[103.6, -80], [104.0, 90], [104.2, 170]]);
  const headTurn = t >= 74.6 && t < 83.4 ? k(t, [[74.6, turn], [75.0, -60]]) : undefined;               // looks down at Momo
  const headTilt = (t > 16.2 && t < 24.4 ? -10 : 0) + (t > 52.4 && t < 55.6 ? 14 : 0) + osc(t, 31.2, 32.4, 2, 7) + (t > 83.6 && t < 85.4 ? 10 : 0);
  const lean = k(t, [[57.4, 0], [57.8, 12], [65.4, 12], [65.8, 0], [74.6, 0], [75.0, 14], [77.0, 14], [77.4, 0]]);
  const crouch = k(t, [[51.8, 0], [52.3, 1], [55.6, 1], [56.1, 0]]);
  const expr = step<Expression>(t, [[0, 'happy'], [15.4, 'surprised'], [16.6, 'neutral'], [25.4, 'happy'], [43.2, 'surprised'], [44.6, 'worried'],
    [69.8, 'surprised'], [74.8, 'worried'], [78.6, 'happy'], [83.6, 'worried'], [91.4, 'happy'], [101.0, 'happy']]);
  const bob = walk > 0.1 || sit > 0.5 ? 0 : Math.sin(t * 2.1) * 2.5;
  const o: HumanOptions = {turn, headTurn, lean, sit, crouch, walk, walkPhase: walkPhase(x, turn), expr, mouth: mouthFor('Haru', t, voice), blink: blinkAt(t, 0.4), bob, headTilt};
  const ctxL: Ctx = {key: 'haru', side: 'left', x, o}, ctxR: Ctx = {key: 'haru', side: 'right', x, o};
  const right = armTrack(t, [[0, 'rest'], [11.6, 'cheer'], [13.4, 'rest'], [39.0, {reach: [STAND_X, -230], hand: 'point'}], [40.6, 'rest'], [44.4, 'ask'], [46.8, 'rest'],
    [84.0, 'ask'], [86.4, 'rest'], [101.4, 'wave'], [103.4, 'rest']], ctxR, 0.4);
  const left = armTrack(t, [[0, 'rest'], [44.4, 'ask'], [46.8, 'rest'], [61.0, {reach: [CHAIR_SEAT[0] + 20, CHAIR_SEAT[1] - 30], hand: 'open'}], [62.8, 'rest'],
    [73.8, {reach: [UMBRELLA_AT[0] + 120, -260], hand: 'point'}], [76.4, 'rest']], ctxL, 0.4);
  const wave = osc(t, 101.6, 103.2, 1.6, 20);
  o.pose = {left, right: {...right, fore: right.fore + wave}};
  const {y, scale} = doorDepth(depth);
  return {x, y, scale, o, visible: t < 105.0};
}

// ---------- Yui (her folded umbrella on her left hand throughout) ----------
const YUI_X: Keys = [[0, 420], [73.6, 420], [74.8, 150], [93.4, 150], [96.8, 1500], [103.2, 1500], [103.8, DOORWAY]];
export function yui(t: number, voice?: Voice): Actor {
  const X = YUI_X, x = k(t, X), walk = walking(t, X, 110);
  const depth = k(t, [[103.8, 0], [104.4, 1]]);
  const turn = t < 15.6 ? 60 : t < 20.4 ? k(t, [[15.6, 60], [16.0, -20]]) : t < 20.8 ? k(t, [[20.4, -20], [20.8, 60]]) : t < 66.4 ? 60 : t < 74.8 ? -60 : t < 93.4 ? -60 : t < 96.8 ? 90 : t < 103.2 ? -60 : k(t, [[103.2, -60], [103.6, 170]]);
  const headTurn = t >= 16.2 && t < 20.2 ? -30 : t >= 77.8 && t < 82.8 ? -80 : undefined;            // looks at the window; at Momo
  const headTilt = (t > 16.2 && t < 20.2 ? -12 : 0) + osc(t, 35.0, 36.4, 1.6, 6) + osc(t, 49.0, 50.4, 1.4, 5);
  const lean = k(t, [[66.2, 0], [66.6, -10], [69.6, -10], [70.0, 0], [77.8, 0], [78.2, 10], [82.4, 10], [82.8, 0]]);
  const expr = step<Expression>(t, [[0, 'happy'], [15.6, 'surprised'], [17.0, 'neutral'], [44.6, 'surprised'], [45.6, 'neutral'], [66.2, 'surprised'], [67.6, 'happy']]);
  const o: HumanOptions = {turn, headTurn, lean, walk, walkPhase: walkPhase(x, turn), expr, mouth: mouthFor('Yui', t, voice), blink: blinkAt(t, 1.9), bob: walk > 0.1 ? 0 : Math.sin(t * 2.1 + 1) * 2.5, headTilt};
  const ctxL: Ctx = {key: 'yui', side: 'left', x, o}, ctxR: Ctx = {key: 'yui', side: 'right', x, o};
  const right = armTrack(t, [[0, 'rest'], [5.6, 'ask'], [8.4, 'rest'], [17.0, {reach: [WINDOW_MID[0] - 60, -760], hand: 'point'}], [19.8, 'rest'], [25.6, 'ask'], [28.4, 'rest'],
    [35.0, 'ask'], [37.4, 'rest'], [49.0, {reach: [940, -200], hand: 'point'}], [51.6, 'rest'], [57.0, {reach: [CHAIR_SEAT[0], -230], hand: 'point'}], [59.6, 'rest']], ctxR, 0.4);
  const left = armTrack(t, [[0, 'rest'], [66.6, {reach: [x - 320, -380], hand: 'point'}], [69.8, 'rest'], [91.0, 'holdUp'], [93.4, 'rest'], [97.4, 'holdUp'], [99.8, 'rest']], ctxL, 0.4);
  o.pose = {left, right};
  const {y, scale} = doorDepth(depth);
  return {x, y, scale, o, visible: t < 104.6};
}

// ---------- Momo (asleep in Haru's open umbrella, upside down on her blanket) ----------
function momoInUmbrella(t: number): CatOptions {
  const awake = t > 74.0 && t < 81.0;
  return {pose: 'sit', turn: 20, headTurn: awake ? k(t, [[74.0, 0], [74.6, 50]]) : undefined, headTilt: awake ? 0 : 14, expr: awake && t < 75.4 ? 'surprised' : 'happy',
    blink: awake ? blinkAt(t, 2.7, 2.9) : 1};
}

// ---------- camera ----------
// [t, x, zoom, lift]: lift raises the view (the window is high on the back wall).
const CAM: [number, number, number, number][] = [
  [0, 640, 0.84, 0], [4.6, 640, 0.86, 0], [5.4, 590, 1.15, 0], [14.8, 590, 1.15, 0], [15.8, 560, 0.9, 140], [24.4, 560, 0.9, 140], [25.2, 590, 1.15, 0], [38.4, 590, 1.15, 0],
  [39.4, 1000, 0.9, 0], [41.8, 1200, 1.2, 0], [48.2, 1200, 1.2, 0], [49.0, 820, 0.95, 0], [52.2, 820, 0.95, 0], [52.8, 900, 1.25, 0], [56.2, 900, 1.25, 0],
  [56.8, 700, 1.1, 0], [65.8, 700, 1.1, 0], [66.4, 600, 1.0, 0], [68.8, 600, 1.0, 0], [69.8, -640, 1.3, 0], [71.4, -640, 1.3, 0], [72.6, -330, 0.85, 0],
  [89.8, -330, 0.85, 0], [90.6, -120, 1.05, 0], [93.4, -120, 1.05, 0], [94.4, 700, 0.85, 0], [97.4, 1150, 0.95, 0], [104.8, 1150, 0.95, 0],
  [106.0, -680, 1.4, 0], [STORY_END, -680, 1.4, 0],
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
  n.push(...exclaim(H.x - 130, HEAD_TOP + 230, popIn(t, 15.4, 16.6)));                      // rain!
  if (t > 44.4 && t < 47.8) n.push(...questions(H.x + 150, HEAD_TOP + 200, t, popIn(t, 44.4, 47.8)));  // not in the stand
  n.push(...sweat(H.x + 95, -560, popIn(t, 61.2, 65.2), t));                               // not on the chair either
  if (Y.visible) n.push(...exclaim(Y.x - 130, HEAD_TOP + 230, popIn(t, 66.2, 67.6), '#FF8C32')); // あ！
  n.push(...exclaim(H.x - 140, HEAD_TOP + 230, popIn(t, 73.4, 74.8)));                      // モモ！
  if (t > 91.0 && t < 93.4) n.push(...sparkles(Y.x - 90, -760, t, popIn(t, 91.2, 93.2)));     // her umbrella
  if (t > 97.6 && t < 99.8) n.push(...sparkles(Y.x - 90, Y.y - 760, t, popIn(t, 97.8, 99.6)));
  return n;
}
/** Sound words (katakana onomatopoeia, pending fluent review). */
export const SOUND_WORDS = [
  {ja: 'ザーザー', en: 'rain', at: 15.8, until: 19.4, world: [760, -760] as P, color: '#5B8DEF', rot: 8},
  {ja: 'ニャー', en: 'meow', at: 75.0, until: 76.8, world: [-1000, -420] as P, color: '#FF6F91', rot: -8},
  {ja: 'ザーザー', en: 'rain', at: 105.4, until: 109.6, world: [-1020, -480] as P, color: '#5B8DEF', rot: 8},
  {ja: 'スヤスヤ', en: 'sleeping', at: 106.4, until: 109.8, world: [-470, -420] as P, color: '#7A5AC8', rot: -6},
];
/** Position cards: when 下 and 上 are said, a picture of a ball under / on a table pops up. */
export function wordCards(voice?: Voice): WordCard[] {
  const card = (id: number, kw: string, ja: string, romaji: string, where: 'on' | 'under'): WordCard => { const at = kwTime(id, kw, voice); return {ja, romaji, icon: {node: positionIcon(where)}, at, until: at + 3.2, pulses: []}; };
  return [card(10, '下', '下', 'した', 'under'), card(12, '上', '上', 'うえ', 'on')];
}
const toScreen = (wx: number, wy: number, cam: {x: number; y: number; zoom: number}): [number, number] => [WIDTH / 2 + (wx - cam.x) * cam.zoom, HEIGHT / 2 + (wy - cam.y) * cam.zoom];
export function overlay(t: number, voice?: Voice): SvgNode[] {
  const cam = camera(t), n: SvgNode[] = [];
  n.push(...titleBanner(t, 0.3, 4.1, 'かさは ありますか？', 'Do You Have an Umbrella?', 'Episode 4'));
  for (const w of SOUND_WORDS) { const [sx, sy] = toScreen(w.world[0], w.world[1], cam); n.push(...soundWord(w.ja, sx, sy, t, w.at, w.until, w.color, w.rot)); }
  const [fx, fy] = toScreen(UMBRELLA_AT[0], -260, cam);
  n.push(...focusLines(fx, fy, t, 69.8, 71.2));
  for (const c of wordCards(voice)) n.push(...wordCard(c, t));
  return n;
}

// ---------- the frame ----------
export function sceneAt(t: number, voice?: Voice): SvgNode {
  const cam = camera(t), H = haru(t, voice), Y = yui(t, voice), hl = (target: string) => highlight(t, target, voice);
  const raised = (t > 91.2 && t < 93.4) || (t > 97.6 && t < 99.8);                       // held up, pointing to the sky
  const yuiUmbrella = outlined([g([drawUmbrella('closed', UMBRELLA.yui)], {transform: raised ? 'rotate(160) scale(0.62)' : 'scale(0.62)'})], hl('yuiUmbrella'));
  const heldY = {left: yuiUmbrella};
  const ring = 0, doorOpen = k(t, [[96.8, 0], [97.4, 1], [105.0, 1], [105.6, 0]]);
  const person = (A: Actor, key: 'haru' | 'yui') => !A.visible ? [] : key === 'haru'
    ? [drawHaruWithBag(A, {}, 0, 0, 0)]
    : [g([drawHuman('yui', {...A.o, held: heldY})], {transform: `translate(${A.x.toFixed(1)} ${A.y.toFixed(1)})${A.scale !== 1 ? ` scale(${A.scale.toFixed(3)})` : ''}`})];
  const yuiInDoor = Y.y < -5, haruInDoor = H.y < -5;
  // Momo in the upside-down umbrella: inside of the canopy, Momo, then the outer canopy in front
  const bowl = umbrellaBowlParts(UMBRELLA.haru), uhl = hl('umbrella');
  const bowlScale = (n: SvgNode[]) => [g(n, {transform: 'scale(0.78)'})];
  const umbrella = g([...outlined(bowlScale(bowl.back), uhl), g([drawCat(momoInUmbrella(t))], {transform: 'translate(0 -52)'}), ...outlined(bowlScale(bowl.front), uhl)],
    {transform: `translate(${UMBRELLA_AT[0]} ${UMBRELLA_AT[1]})`});
  const people = [...(yuiInDoor ? [] : person(Y, 'yui')), ...(haruInDoor ? [] : person(H, 'haru'))];
  const world: SvgNode[] = [
    drawRoom([drawRainWindow(t, rainAmount(t))]), drawDoor(doorOpen), drawDoorbell(ring),
    ...(yuiInDoor ? person(Y, 'yui') : []), ...(haruInDoor ? person(H, 'haru') : []),
    ...outlined([drawDesk()], hl('desk')), ...outlined([drawChair('all')], hl('chair')),
    g(outlined([drawUmbrellaStand([])], hl('stand')), {transform: `translate(${STAND_X} 0)`}),
    drawBlanket(), contactShadow(UMBRELLA_AT[0], 140, 4), umbrella,
    ...(Y.visible && !yuiInDoor ? [contactShadow(Y.x, 80)] : []), ...(H.visible && !haruInDoor ? [contactShadow(H.x, 86)] : []),
    ...people,
    ...marks(t, H, Y),
  ];
  return g(world, {transform: `translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${cam.zoom.toFixed(4)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`});
}
export function frameSvg(t: number, voice?: Voice, width = WIDTH, height = HEIGHT): string {
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: `0 0 ${WIDTH} ${HEIGHT}`}, [h('defs', {}, [highlightFilter()]), sceneAt(t, voice), ...overlay(t, voice)]));
}

/** Sound effects (original, engine/scripts/make-sfx.py), each about 6 dB under the dialogue. */
export const SFX = [{file: 'sfx/door-open.wav', at: 96.8, volume: 0.16}, {file: 'sfx/door-open.wav', at: 105.0, volume: 0.12}];
/** Rain under everything from when it starts (looped sfx/rain.wav), a little louder at the start and the end. */
export const RAIN = {file: 'sfx/rain.wav', from: 15.0, volume: (t: number) => k(t, [[15.0, 0], [16.0, 0.09], [19.0, 0.09], [21.0, 0.05], [104.8, 0.05], [106.0, 0.09], [STORY_END - 0.3, 0.09], [STORY_END + 0.7, 0]])};
export {wordTime};
