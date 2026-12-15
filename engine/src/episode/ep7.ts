// Episode 7: ラーメンを ください (One Ramen, Please!) — timeline as pure functions of time. One set: a new ramen shop
// (rig/ramen.ts, original, no words on signs). Story: Haru walks into a ramen shop where Yui works; he orders one ramen and
// water, burns his tongue, loves it; Momo pops out of his bag and Yui gives her a fish. Brief: episodes/007-ramen/BRIEF.md.
import {h, g, toSvg, type SvgNode} from '../rig/svg.ts';
import type {P} from '../rig/geometry.ts';
import {drawHuman, type ArmPose, type HumanOptions} from '../rig/body.ts';
import {drawCat, type CatOptions} from '../rig/cat.ts';
import {highlightFilter, outlined} from '../rig/props.ts';
import {contactShadow} from '../rig/set.ts';
import {drawRamenShop, drawRamenCounter, drawRamenStool, drawRamenBowl, drawWaterGlass, drawChopsticks, drawFishPlate, RAMEN, RAMEN_BOUNDS} from '../rig/ramen.ts';
import {drawHaruWithBag, bagPoint, type Actor} from '../rig/haruBag.ts';
import type {Expression, MouthShape} from '../rig/head.ts';
import {exclaim, soundWord, sparkles, sweat, hearts, titleBanner, wordCard, backOut, type WordCard} from '../fx/manga.ts';
import {plainText, readingText} from '../kanjiPolicy.ts';
import {spokenSeconds} from '../visemes.ts';
import {k, step, walking, blinkAt, wordTime, highlight as hlFor, type Keys, type Cue, type Keyword, type Voice} from '../sequence/catClue.ts';
import {armTrack, osc, doorDepth, mouthFor as mouthFrom, walkPhase, type Ctx} from '../sequence/staging.ts';

export const FPS = 30, WIDTH = 1920, HEIGHT = 1080;
export const STORY_END = 97.0;
export const SCENE_BOUNDS = RAMEN_BOUNDS;

// ---------- script (text identical to dialogue.kana-draft.json; tests check this) ----------
const cue = (id: number, speaker: Cue['speaker'], jaRuby: string, en: string, start: number, end: number, keywords: Keyword[] = []): Cue =>
  ({id, speaker, jaRuby, ja: plainText(jaRuby), en, start, end, speech: Math.round((start + 0.6) * 10) / 10, keywords});
export const CUES: Cue[] = [
  cue(1, 'Yui', 'いらっしゃいませ！', 'Welcome!', 5.5, 8.7, [{ja: 'いらっしゃいませ', en: 'Welcome'}]),
  cue(2, 'Haru', 'あ、ユイさん！', 'Oh, Yui!', 9.3, 12.6),
  cue(3, 'Yui', 'ハルさん！ なにに しますか？', 'Haru! What would you like?', 13.2, 18.1, [{ja: 'なにに しますか', en: 'What would you like'}]),
  cue(4, 'Haru', 'ラーメンを ください。', 'Ramen, please.', 18.5, 21.8, [{ja: 'ラーメン', en: 'Ramen'}, {ja: 'ください', en: 'please'}]),
  cue(5, 'Yui', 'ひとつですか？', 'Just one?', 22.2, 25.5, [{ja: 'ひとつ', en: 'one'}]),
  cue(6, 'Haru', 'はい、ひとつ ください。', 'Yes, one, please.', 25.9, 29.8, [{ja: 'ひとつ', en: 'one'}, {ja: 'ください', en: 'please'}]),
  cue(7, 'Haru', 'あと、おみずを ください。', 'And some water, please.', 30.4, 34.4, [{ja: 'おみず', en: 'water', target: 'water'}, {ja: 'ください', en: 'please'}]),
  cue(8, 'Yui', 'はい、どうぞ。', 'Here you go.', 34.8, 38.4, [{ja: 'どうぞ', en: 'Here you go'}]),
  cue(9, 'Yui', 'ラーメンです。あついですよ。', "Here's your ramen. It's hot.", 42.4, 46.9, [{ja: 'ラーメン', en: 'ramen', target: 'ramen'}, {ja: 'あつい', en: 'hot'}]),
  cue(10, 'Haru', 'いただきます！', 'Itadakimasu! (Let\'s eat!)', 47.7, 50.8, [{ja: 'いただきます', en: 'Itadakimasu'}]),
  cue(11, 'Haru', 'あつい！', 'Hot!', 52.4, 55.5, [{ja: 'あつい', en: 'Hot'}]),
  cue(12, 'Haru', '…おいしい！', '...Delicious!', 56.1, 59.2, [{ja: 'おいしい', en: 'Delicious'}]),
  cue(13, 'Yui', 'よかった！', "I'm glad!", 59.6, 62.7, [{ja: 'よかった', en: "I'm glad"}]),
  cue(14, 'Yui', 'あ、モモちゃん！', 'Oh, Momo!', 65.1, 69.1, [{ja: 'モモちゃん', en: 'Momo'}]),
  cue(15, 'Haru', 'モモちゃんも おなかが すきましたか？', 'Momo, are you hungry too?', 69.5, 74.8, [{ja: 'おなか', en: 'hungry'}]),
  cue(16, 'Yui', 'モモちゃんには、さかなを どうぞ。', "Here's some fish for Momo.", 75.6, 80.5, [{ja: 'さかな', en: 'fish', target: 'fish'}, {ja: 'どうぞ', en: "Here's"}]),
  cue(17, 'Haru', 'ごちそうさまでした！', 'Gochisousama deshita! (Thank you for the meal!)', 83.5, 88.2, [{ja: 'ごちそうさまでした', en: 'Gochisousama deshita'}]),
  cue(18, 'Yui', 'ありがとうございました！', 'Thank you very much!', 88.8, 92.9, [{ja: 'ありがとうございました', en: 'Thank you very much'}]),
];
/** Draft synthesis lengths (public/audio/ep7/timing.json) used to plan caption holds without the audio present. */
export const PLANNED_SPEECH: Record<number, number> = {1: 1.28, 2: 1.31, 3: 2.9, 4: 1.3, 5: 1.32, 6: 1.93, 7: 2.02, 8: 1.66, 9: 2.34, 10: 0.97, 11: 0.63, 12: 0.71,
  13: 0.9, 14: 2.04, 15: 2.17, 16: 2.93, 17: 1.35, 18: 2.1};
export const speechEnd = (c: Cue, voice?: Voice) => c.speech + (voice?.[c.id]?.duration ?? PLANNED_SPEECH[c.id] ?? spokenSeconds(readingText(c.jaRuby)));
export const highlight = (t: number, target: string, voice?: Voice) => hlFor(t, target, voice, CUES);
const mouthFor = (speaker: Cue['speaker'], t: number, voice?: Voice) => mouthFrom(CUES, speechEnd, speaker, t, voice);
const kwTime = (id: number, ja: string, voice?: Voice) => { const c = CUES.find(c => c.id === id)!; return wordTime(c, c.keywords.find(kw => kw.ja === ja)!, voice); };

// ---------- places ----------
export const STOOL_X = RAMEN.stools[0], COUNTER_TOP = RAMEN.counter.top - 26;
export const BOWL_X = 560, GLASS_X = 690, PLATE_X = 470;
/** When things land on the counter, and how the bowl empties. */
export const GLASS_DOWN = 35.8, BOWL_DOWN = 43.6, PLATE_DOWN = 77.4;
export const eatenAt = (t: number) => k(t, [[50.8, 0], [52.0, 0.08], [56.0, 0.15], [62.0, 0.45], [82.0, 1]]);
/** Haru's bag (Momo inside), smaller than in Episodes 2-4 as in Episode 5. */
export const BAG_SCALE = 0.75;

// ---------- Haru (wears his bag; Momo is hiding in it) ----------
const HARU_X: Keys = [[0, RAMEN.door.x], [1.4, RAMEN.door.x], [4.4, -260], [12.4, -260], [14.4, STOOL_X]];
const ONE_FINGER: ArmPose = {upper: 70, fore: 150, swing: 20, foreSwing: 20, hand: 'point'};
export function haru(t: number, voice?: Voice): Actor {
  const x = k(t, HARU_X), walk = walking(t, HARU_X, 110);
  const depth = k(t, [[0, 1], [1.4, 1], [2.2, 0]]);
  const sit = k(t, [[14.4, 0], [15.0, 1]]);
  const turn = t < 1.4 ? 0 : 60;
  const headTurn = t > 65.4 && t < 75.0 ? 25 : t > 77.6 && t < 81.0 ? 25 : t > 92.4 ? 25 : undefined;
  const lean = k(t, [[50.6, 0], [51.0, 10], [52.4, 10], [52.8, 0], [61.6, 0], [62.0, 8], [81.6, 8], [82.0, 0]]) + osc(t, 62.0, 81.6, 0.9, 4);
  const headTilt = osc(t, 9.6, 11.6, 1.4, 6) + (t > 53.0 && t < 55.4 ? -10 : 0) + osc(t, 56.6, 58.6, 1.2, 8) + (t > 65.4 && t < 75.0 ? 14 : 0) + (t > 77.6 && t < 81.0 ? 14 : 0) + (t > 92.4 ? 12 : 0);
  const expr = step<Expression>(t, [[0, 'neutral'], [9.4, 'surprised'], [11.2, 'happy'], [19.0, 'neutral'], [26.0, 'happy'], [30.6, 'neutral'], [43.4, 'happy'],
    [53.0, 'surprised'], [55.0, 'worried'], [56.4, 'happy'], [64.6, 'surprised'], [66.4, 'happy'], [83.6, 'happy']]);
  const mouth: MouthShape | undefined = t > 51.2 && t < 52.6 ? 'u' : mouthFor('Haru', t, voice);
  const bob = walk > 0.1 ? 0 : Math.sin(t * 2.1) * 2;
  const o: HumanOptions = {turn, headTurn, lean, sit, walk, walkPhase: walkPhase(x, turn), expr, mouth, blink: blinkAt(t, 0.4), bob, headTilt, plantFeet: true};
  const ctxL: Ctx = {key: 'haru', side: 'left', x, o}, ctxR: Ctx = {key: 'haru', side: 'right', x, o};
  const mouthAt: P = [x + 80, -395], hands: P = [x + 70, -430], bowl: P = [BOWL_X - 30, COUNTER_TOP - 70];
  // facing right: the left arm is the near one (menu, finger, chopsticks); the right one claps and fans
  const left = armTrack(t, [[0, 'rest'], [9.6, 'cheer'], [11.4, 'rest'], [19.0, {reach: [760, -650], hand: 'point'}], [21.0, 'rest'], [26.4, ONE_FINGER], [29.0, 'rest'],
    [30.8, 'ask'], [33.0, 'rest'], [48.0, {reach: hands, hand: 'open'}], [49.6, {reach: bowl, hand: 'grip'}], [51.0, {reach: mouthAt, hand: 'grip'}], [52.6, {reach: bowl, hand: 'grip'}],
    [55.6, {reach: mouthAt, hand: 'grip'}], [56.4, {reach: bowl, hand: 'grip'}], [62.0, {reach: [BOWL_X - 40, COUNTER_TOP - 110], hand: 'grip'}], [64.4, 'rest'],
    [70.2, {reach: [x + 90, -300], hand: 'point'}], [72.4, 'rest'], [83.8, {reach: hands, hand: 'open'}], [86.4, 'rest'], [92.6, 'cheer'], [94.6, 'rest']], ctxL, 0.4);
  const right = armTrack(t, [[0, 'rest'], [48.0, {reach: [x + 66, -430], hand: 'open'}], [49.6, 'rest'], [53.0, {reach: [x + 20, -440], hand: 'open'}], [55.0, 'rest'],
    [83.8, {reach: [x + 66, -430], hand: 'open'}], [86.4, 'rest']], ctxR, 0.4);
  // fanning his mouth after あつい
  o.pose = {left, right: {...right, fore: right.fore + osc(t, 53.2, 54.8, 4, 18)}};
  const {y, scale} = doorDepth(depth);
  return {x, y, scale, o, visible: true};
}

// ---------- Yui (behind the counter in an apron) ----------
const YUI_X: Keys = [[0, 950], [33.0, 950], [33.8, 780], [36.6, 780], [37.6, 1120], [40.8, 1120], [41.8, 780], [44.4, 780], [45.0, 900],
  [74.8, 900], [75.6, 690], [78.4, 690], [79.2, 900]];
const APRON = '#2E3E6B';
export function yui(t: number, voice?: Voice): Actor {
  const x = k(t, YUI_X), walk = walking(t, YUI_X, 110);
  const cooking = t > 37.6 && t < 40.8;
  const turn = cooking ? 150 : walk > 0.3 && t > 37.0 && t < 38.0 ? 90 : -60;
  const headTurn = t > 64.8 && t < 75.0 ? -40 : t > 77.6 && t < 82.0 ? -40 : t > 92.6 ? -40 : undefined;
  const lean = k(t, [[88.9, 0], [89.5, 24], [91.2, 24], [91.8, 0]]) + (t > 43.0 && t < 44.2 ? 8 : 0);
  const headTilt = osc(t, 14.0, 16.0, 1.2, 6) + (t > 22.6 && t < 25.0 ? -8 : 0) + osc(t, 60.0, 62.0, 1.4, 6);
  const expr = step<Expression>(t, [[0, 'happy'], [6.4, 'happy'], [10.0, 'surprised'], [11.6, 'happy'], [38.0, 'neutral'], [42.0, 'happy'], [65.0, 'surprised'], [66.6, 'happy']]);
  const o: HumanOptions = {turn, headTurn, lean, walk, plantFeet: true, walkPhase: walkPhase(x, turn), expr, mouth: mouthFor('Yui', t, voice), blink: blinkAt(t, 1.9),
    bob: walk > 0.1 ? 0 : Math.sin(t * 2.1 + 1) * 2.5, headTilt, apron: APRON};
  const ctxL: Ctx = {key: 'yui', side: 'left', x, o}, ctxR: Ctx = {key: 'yui', side: 'right', x, o};
  const H = haru(t, voice), bag = bagPoint(H);
  // facing left: the right arm is the near one
  const right = armTrack(t, [[0, 'rest'], [5.8, 'wave'], [8.0, 'rest'], [13.8, {reach: [920, -640], hand: 'point'}], [16.6, 'rest'], [22.6, ONE_FINGER], [25.0, 'rest'],
    [33.2, {reach: [x - 40, -360], hand: 'grip'}], [34.4, {reach: [GLASS_X + 20, COUNTER_TOP - 60], hand: 'grip'}], [GLASS_DOWN + 0.4, 'rest'],
    [37.8, 'reach'], [40.6, 'lift'], [42.6, {reach: [BOWL_X + 40, COUNTER_TOP - 50], hand: 'grip'}], [BOWL_DOWN + 0.4, 'rest'], [60.0, 'cheer'], [62.0, 'rest'],
    [65.4, {reach: [bag[0] + 40, bag[1] - 60], hand: 'point'}], [67.6, 'rest'], [75.0, 'lift'], [76.4, {reach: [PLATE_X + 30, COUNTER_TOP - 20], hand: 'grip'}], [PLATE_DOWN + 0.4, 'rest'], [89.2, 'bow'], [91.6, 'rest']], ctxR, 0.4);
  const left = armTrack(t, [[0, 'rest'], [37.8, 'reach'], [40.6, 'rest'], [89.2, 'bow'], [91.6, 'rest']], ctxL, 0.4);
  o.pose = {left: {...left, fore: left.fore + (cooking ? osc(t, 37.8, 40.6, 2, 14) : 0)}, right: {...right, fore: right.fore + (cooking ? osc(t, 37.8, 40.6, 2.3, 12) : 0)}};
  return {x, y: 0, scale: 1, o, visible: true};
}

// ---------- Momo (in Haru's bag; pops out for the fish) ----------
export const momoOut = (t: number) => k(t, [[64.8, 0], [65.4, 1]]);
export const bagWiggle = (t: number) => osc(t, 62.8, 65.0, 3.2, 7);
export const fishEaten = (t: number) => k(t, [[78.4, 0], [82.4, 1]]);
function momo(t: number): CatOptions {
  const eating = t > 78.2 && t < 82.6, lick = t > 92.0 && t < 96.0;
  return {pose: 'sit', turn: 20, headTurn: eating ? 50 : t > 65.6 && t < 68.0 ? 40 : 10, headTilt: eating ? osc(t, 78.2, 82.6, 2.4, 10) + 14 : lick ? osc(t, 92.0, 96.0, 1.2, 8) : 0,
    expr: t < 66.0 ? 'surprised' : 'happy', blink: eating ? 1 : blinkAt(t, 2.7)};
}

// ---------- camera ----------
type CamKey = [number, number, number, number];
const CAM: CamKey[] = [
  [0, -560, 0.95, 0], [1.6, -560, 0.95, 0], [4.4, 300, 0.85, 0], [12.4, 300, 0.85, 0], [13.2, 640, 1.0, 120], [17.8, 640, 1.0, 120], [18.4, 520, 1.15, 0],
  [33.0, 520, 1.15, 0], [33.6, 600, 1.2, 0], [37.4, 600, 1.2, 0], [38.0, 880, 1.0, 0], [41.4, 880, 1.0, 0], [42.2, 560, 1.25, 0], [47.0, 560, 1.25, 0],
  [47.6, 470, 1.5, 30], [59.2, 470, 1.5, 30], [59.6, 620, 1.1, 0], [62.6, 620, 1.1, 0], [63.0, 450, 1.45, 0], [74.8, 450, 1.45, 0], [75.4, 560, 1.2, 0],
  [83.2, 560, 1.2, 0], [83.6, 640, 1.05, 0], [92.8, 640, 1.05, 0], [93.4, 470, 1.7, 20], [STORY_END, 470, 1.7, 20],
];
export function camera(t: number): {x: number; y: number; zoom: number} {
  const x = k(t, CAM.map(([tk, v]) => [tk, v])), zoom = k(t, CAM.map(([tk, , z]) => [tk, z])), lift = k(t, CAM.map(([tk, , , l]) => [tk, l]));
  return {x, y: 40 - 230 / zoom - 160 * Math.min(1, Math.max(0, (zoom - 0.8) / 0.5)) - lift, zoom};
}

// ---------- marks, sound words, cards ----------
const popIn = (t: number, a: number, b: number) => t < a || t > b ? 0 : backOut((t - a) / 0.3) * Math.min(1, (b - t) / 0.25);
function marks(t: number, H: Actor, Y: Actor): SvgNode[] {
  const n: SvgNode[] = [];
  n.push(...exclaim(H.x + 120, -560, popIn(t, 9.4, 11.0), '#FF8C32'));
  n.push(...sweat(H.x + 110, -560, popIn(t, 53.0, 55.4), t));
  if (t > 56.4 && t < 59.0) n.push(...sparkles(H.x + 60, -560, t, popIn(t, 56.4, 59.0)));
  n.push(...exclaim(Y.x - 100, -520, popIn(t, 65.2, 66.8), '#FF8C32'));
  const [bx, by] = bagPoint(H);
  if (t > 65.2 && t < 66.6) n.push(...sparkles(bx, by - 110, t, popIn(t, 65.2, 66.6)));
  if (t > 92.2 && t < 96.6) n.push(...hearts(bx + 70, by - 120, t, popIn(t, 92.2, 96.6)));
  return n;
}
/** Sound words (katakana onomatopoeia, pending fluent review). */
export const SOUND_WORDS = [
  {ja: 'グツグツ', en: 'simmer', at: 37.8, until: 40.8, world: [RAMEN.stove.x, -900] as P, color: '#E8505B', rot: -6},
  {ja: 'ズルズル', en: 'slurp', at: 51.0, until: 52.6, world: [STOOL_X + 200, -620] as P, color: '#7A5AC8', rot: 8},
  {ja: 'ゴソゴソ', en: 'rustle', at: 62.8, until: 64.8, world: [STOOL_X + 200, -140] as P, color: '#7A5AC8', rot: 8},
  {ja: 'パクパク', en: 'munch', at: 78.6, until: 81.6, world: [PLATE_X - 40, -560] as P, color: '#FF8C32', rot: -8},
];
/** One bowl on a card when ひとつ is said (line 6). */
export function wordCards(voice?: Voice): WordCard[] {
  const at = kwTime(6, 'ひとつ', voice);
  return [{ja: 'ひとつ', romaji: 'hitotsu', icon: {node: g([drawRamenBowl(0, 0)], {transform: 'translate(0 60) scale(1.2)'})}, at, until: at + 3.2, pulses: []}];
}
const toScreen = (wx: number, wy: number, cam: {x: number; y: number; zoom: number}): [number, number] => [WIDTH / 2 + (wx - cam.x) * cam.zoom, HEIGHT / 2 + (wy - cam.y) * cam.zoom];
export function overlay(t: number, voice?: Voice): SvgNode[] {
  const cam = camera(t), n: SvgNode[] = [];
  n.push(...titleBanner(t, 0.3, 4.1, 'ラーメンを ください', 'One Ramen, Please!', 'Episode 7'));
  for (const w of SOUND_WORDS) { const [sx, sy] = toScreen(w.world[0], w.world[1], cam); n.push(...soundWord(w.ja, sx, sy, t, w.at, w.until, w.color, w.rot)); }
  for (const c of wordCards(voice)) n.push(...wordCard(c, t));
  return n;
}

// ---------- the frame ----------
export function sceneAt(t: number, voice?: Voice): SvgNode {
  const cam = camera(t), H = haru(t, voice), Y = yui(t, voice), hl = (target: string) => highlight(t, target, voice);
  const glass = outlined([drawWaterGlass()], hl('water')), plate = outlined([drawFishPlate(fishEaten(t))], hl('fish'));
  const bowl = outlined([drawRamenBowl(eatenAt(t), t < 52 ? 1 : t < 62 ? 0.6 : 0.2, t)], hl('ramen'));
  const on = (x: number, nodes: SvgNode[]) => g(nodes, {transform: `translate(${x} ${COUNTER_TOP})`});
  const chop = t > 49.6 && t < 64.4 ? [g([drawChopsticks(t > 50.6 && t < 52.6 ? 1 : t > 55.2 && t < 56.4 ? 0.6 : 0)], {transform: 'rotate(-30)'})] : undefined;
  const yuiHeld = t > 33.6 && t < GLASS_DOWN ? [g([drawWaterGlass()], {transform: 'translate(0 40)'})] : t > 40.6 && t < BOWL_DOWN ? [g([drawRamenBowl(0, 1, t)], {transform: 'translate(0 40) scale(0.8)'})]
    : t > 75.0 && t < PLATE_DOWN ? [g([drawFishPlate()], {transform: 'translate(0 20)'})] : undefined;
  const inDoor = H.y < -5, sway = Math.max(0, 1 - Math.abs(H.x - RAMEN.door.x) / 300);
  const haruNode = drawHaruWithBag(H, {left: chop}, bagWiggle(t), momoOut(t), 0, [drawCat(momo(t))], BAG_SCALE);
  const world: SvgNode[] = [
    drawRamenShop(t > 1.2 && t < 4.0 ? sway : 0, t > 37.6 && t < 41.0 ? 1 : 0.3, t),
    ...(inDoor ? [haruNode] : []),
    contactShadow(Y.x, 80), g([drawHuman('yui', {...Y.o, held: {right: yuiHeld}})], {transform: `translate(${Y.x.toFixed(1)} 0)`}),
    drawRamenCounter(),
    ...(t >= GLASS_DOWN ? [on(GLASS_X, glass)] : []), ...(t >= BOWL_DOWN ? [on(BOWL_X, bowl)] : []), ...(t >= PLATE_DOWN ? [on(PLATE_X, plate)] : []),
    ...RAMEN.stools.map(drawRamenStool),
    ...(inDoor ? [] : [contactShadow(H.x, 86), haruNode]),
    ...marks(t, H, Y),
  ];
  return g(world, {transform: `translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${cam.zoom.toFixed(4)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`});
}
export function frameSvg(t: number, voice?: Voice, width = WIDTH, height = HEIGHT): string {
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: `0 0 ${WIDTH} ${HEIGHT}`}, [h('defs', {}, [highlightFilter()]), sceneAt(t, voice), ...overlay(t, voice)]));
}

/** Sound effects (original, engine/scripts/make-sfx.py), each about 6 dB under the dialogue. */
export const SFX = [
  {file: 'sfx/door-open.wav', at: 1.4, volume: 0.1}, {file: 'sfx/simmer.wav', at: 37.8, volume: 0.12},
  {file: 'sfx/rustle.wav', at: 62.8, volume: 0.16}, {file: 'sfx/twinkle.wav', at: 56.4, volume: 0.1},
];
export {wordTime};
