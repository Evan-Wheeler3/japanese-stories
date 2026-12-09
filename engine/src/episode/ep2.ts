// Episode 2: いくらですか？ (How Much Is It?) — timeline as pure functions of time.
// Shot plan: episodes/002-convenience-store/SHOT-PLAN.md. This file currently covers the Gate D sequence
// (outside, walking in, lines 1-6); the rest of the episode is added only after Gate D approval.
import {h, g, toSvg, type SvgNode} from '../rig/svg.ts';
import type {P} from '../rig/geometry.ts';
import {drawHuman, handPosition, solveReach, type ArmPose, type HumanOptions} from '../rig/body.ts';
import {drawCat} from '../rig/cat.ts';
import {drawShoulderBag, drawWallet, highlightFilter, outlined} from '../rig/props.ts';
import {contactShadow} from '../rig/set.ts';
import {CAT_SCALE, type HumanKey} from '../rig/style.ts';
import {STORE, drawCounterBack, drawCounterFront, drawFridge, drawRegister, drawShelf, drawStore, drawStoreExterior} from '../rig/store.ts';
import type {Expression, MouthShape} from '../rig/head.ts';
import {exclaim, focusLines, questions, soundWord, sparkles, sweat, titleBanner, wordCard, backOut, type WordCard} from './ep2fx.ts';
import {plainText, readingText} from '../kanjiPolicy.ts';
import {mouthAtLocal, spokenSeconds} from '../visemes.ts';
import {k, step, smoother, walking, blinkAt, arm, POSES, mixArm, wordTime, highlight as hlFor, type Keys, type Cue, type Keyword, type Voice} from '../sequence/catClue.ts';

export const FPS = 30, WIDTH = 1920, HEIGHT = 1080;
/** End of the Gate D sequence (a short hold after line 6). */
export const SEQUENCE_END = 35.5;
/** The cut from the street to inside the shop. */
export const INSIDE_AT = 5.0;
export const APRON = '#25A194';

// ---------- script (text identical to dialogue.kana-draft.json; tests check this) ----------
const cue = (id: number, speaker: Cue['speaker'], jaRuby: string, en: string, start: number, end: number, keywords: Keyword[] = []): Cue =>
  ({id, speaker, jaRuby, ja: plainText(jaRuby), en, start, end, speech: Math.round((start + 0.6) * 10) / 10, keywords});
export const CUES: Cue[] = [
  cue(1, 'Yui', 'いらっしゃいませ！', 'Welcome!', 5.2, 8.7, [{ja: 'いらっしゃいませ', en: 'welcome'}]),
  cue(2, 'Haru', 'あれ？ ユイさん！', 'Huh? Yui!', 9.0, 12.5, [{ja: 'あれ', en: 'huh'}]),
  cue(3, 'Yui', 'あ、ハルさん！ さいふは ありますか？', 'Oh, Haru! Have you got your wallet?', 13.5, 20.0, [{ja: 'さいふ', en: 'wallet'}, {ja: 'ありますか', en: 'have you got'}]),
  cue(4, 'Haru', 'はい、ここに あります！', "Yes, it's right here!", 20.5, 24.5, [{ja: 'ここ', en: 'right here', target: 'wallet'}]),
  cue(5, 'Haru', 'おにぎりは どこですか？', 'Where are the onigiri?', 25.0, 29.5, [{ja: 'おにぎり', en: 'onigiri'}, {ja: 'どこ', en: 'where'}]),
  cue(6, 'Yui', 'おにぎりは あそこです。', 'The onigiri are over there.', 30.0, 34.5, [{ja: 'おにぎり', en: 'onigiri', target: 'shelf'}, {ja: 'あそこ', en: 'over there', target: 'shelf'}]),
];
/** Draft synthesis lengths (public/audio/ep2/timing.json, 2026-12-09) used to plan caption holds without the audio present. */
export const PLANNED_SPEECH: Record<number, number> = {1: 1.28, 2: 1.67, 3: 4.44, 4: 1.94, 5: 1.62, 6: 2.04};

export const speechEnd = (c: Cue, voice?: Voice) => c.speech + (voice?.[c.id]?.duration ?? PLANNED_SPEECH[c.id] ?? spokenSeconds(readingText(c.jaRuby)));
export const highlight = (t: number, target: string, voice?: Voice) => hlFor(t, target, voice, CUES);
function mouthFor(speaker: Cue['speaker'], t: number, voice?: Voice): MouthShape | undefined {
  const c = CUES.find(c => c.speaker === speaker && t >= c.speech && t < speechEnd(c, voice) + 0.05);
  if (!c) return undefined;
  const v = voice?.[c.id], local = t - c.speech;
  if (!v) return mouthAtLocal(readingText(c.jaRuby), local);
  return v.mouth.find(m => local >= m.start && local < m.end)?.shape ?? 'closed';
}
export const isOutside = (t: number) => t < INSIDE_AT;

// ---------- arms ----------
type ArmSpec = keyof typeof POSES | 'pocket' | 'bow' | 'wave' | ArmPose | {reach: P; hand?: ArmPose['hand']; seed?: ArmPose};
const EXTRA: Record<string, ArmPose> = {
  pocket: arm(10, 0, -15, -10, 'open'),
  bow: arm(-4, 30, 20, 40, 'open'),
  wave: arm(60, 160, 10, 10, 'open'),
};
type Ctx = {key: HumanKey; side: 'left' | 'right'; x: number; o: HumanOptions};
function resolve(spec: ArmSpec, ctx: Ctx): ArmPose {
  if (typeof spec === 'string') return (POSES as Record<string, ArmPose>)[spec] ?? EXTRA[spec];
  if ('reach' in spec) return {...solveReach(ctx.key, ctx.side, ctx.o, [spec.reach[0] - ctx.x, spec.reach[1]], spec.seed), hand: spec.hand ?? 'grip'};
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

export type Actor = {x: number; y: number; scale: number; o: HumanOptions; visible: boolean};
const doorDepth = (d: number) => ({y: -110 * d, scale: 1 - 0.12 * d});

// ---------- Haru (with his shoulder bag; Momo is hiding in it) ----------
const STREET_DOOR = 300, SHOP_DOOR = STORE.door.x;
const HARU_X_OUT: Keys = [[0, -1500], [4.3, STREET_DOOR - 40], [4.9, STREET_DOOR]];
const HARU_X_IN: Keys = [[INSIDE_AT, SHOP_DOOR], [5.9, SHOP_DOOR + 180], [8.8, 350], [12.0, 350], [13.5, 950]];
export const COUNTER_SPOT = 950;

export function haru(t: number, voice?: Voice): Actor {
  const out = isOutside(t), X = out ? HARU_X_OUT : HARU_X_IN;
  const x = k(t, X), walk = walking(t, X, 110);
  const depth = out ? k(t, [[4.3, 0], [4.9, 1]]) : k(t, [[INSIDE_AT, 1], [5.9, 0]]);
  const turn = out ? (t < 4.3 ? 75 : k(t, [[4.3, 75], [4.6, 170]]))
    : t < 5.9 ? k(t, [[INSIDE_AT, 10], [5.9, 70]])
    : t < 30.8 ? (t < 9.2 ? 75 : t < 12 ? k(t, [[9.2, 75], [9.6, 45]]) : t < 13.6 ? 75 : 40)
    : k(t, [[30.8, 40], [31.3, -40]]);
  // looks around the new shop while walking; snaps toward Yui's voice; double take on line 2; scans the shop on line 5
  const headTurn = out ? undefined
    : t >= 6.0 && t < 8.6 ? k(t, [[6.0, turn], [6.5, 20], [7.0, 20], [7.4, 60]]) + osc(t, 6.0, 7.2, 0.8, 20)
    : t >= 9.4 && t < 10.6 ? k(t, [[9.4, 75], [9.65, 20], [9.9, 20], [10.15, 85], [10.6, 75]])
    : t >= 25.0 && t < 29.4 ? turn + osc(t, 25.0, 29.4, 0.45, 60)
    : undefined;
  const lean = k(t, [[9.9, 0], [10.2, -8], [10.8, -8], [11.2, 0], [21.6, 0], [21.9, 8], [23.8, 8], [24.2, 0]]);
  const expr = step<Expression>(t, [[0, 'happy'], [INSIDE_AT, 'neutral'], [6.4, 'happy'], [9.6, 'surprised'], [11.0, 'happy'], [14.4, 'neutral'], [17.4, 'worried'], [20.9, 'happy'], [24.8, 'neutral'], [25.6, 'neutral'], [31.2, 'happy']]);
  const headTilt = (t > 15.0 && t < 17.2 ? 6 : 0) + osc(t, 18.0, 19.2, 1.5, 6);
  const bob = walk > 0.1 ? 0 : Math.sin(t * 2.1) * 2.5;
  const phase = -x * Math.sign(Math.sin(turn * Math.PI / 180) || -1) * Math.PI / 70;
  const pocketOut = 0;
  const o: HumanOptions = {turn, headTurn, lean, walk, walkPhase: phase, expr, mouth: mouthFor('Haru', t, voice), blink: blinkAt(t, 0.4), bob, headTilt, pocketOut};
  const ctxL: Ctx = {key: 'haru', side: 'left', x, o}, ctxR: Ctx = {key: 'haru', side: 'right', x, o};
  const left = armTrack(t, [[0, 'rest'], [10.0, 'cheer'], [11.2, 'rest'], [17.6, 'pocket'], [19.6, 'rest']], ctxL);
  // line 4: hand to the pocket, out comes the wallet, held up proudly; tucked away again before line 5
  const right = armTrack(t, [[0, 'rest'], [20.4, 'pocket'], [21.0, {reach: [COUNTER_SPOT + 150, -250]}], [24.4, 'pocket'], [25.0, 'rest'], [26.0, 'ask'], [28.6, 'rest']], ctxR, 0.4);
  o.pose = {left, right};
  const {y, scale} = doorDepth(depth);
  return {x, y, scale, o, visible: true};
}
export const walletInHand = (t: number) => t >= 20.9 && t < 24.6;

// ---------- Yui (the clerk, behind the counter) ----------
export const YUI_SPOT = 1500;
export function yui(t: number, voice?: Voice): Actor {
  const x = YUI_SPOT;
  const turn = t < 5.0 ? -10 : t < 30.6 ? k(t, [[5.0, -10], [5.6, -30], [12.6, -30], [13.2, -45]]) : k(t, [[30.6, -45], [31.0, 15]]);
  // restocking, looking at the back shelf until the door chimes; on line 6 she faces out and looks toward the shelf she points at
  const headTurn = t < 5.0 ? -40 : t > 31.0 && t < 34.2 ? -45 : undefined;
  const lean = k(t, [[5.9, 0], [6.3, 24], [7.0, 24], [7.4, 0], [14.0, 0], [14.4, 10], [15.6, 10], [16.0, 0]]); // a small bow on いらっしゃいませ
  const expr = step<Expression>(t, [[0, 'neutral'], [5.6, 'happy'], [9.7, 'surprised'], [10.6, 'happy'], [16.3, 'happy'], [30.0, 'neutral'], [31.2, 'happy']]);
  const headTilt = t > 16.8 && t < 18.6 ? -8 : 0; // the teasing question
  const o: HumanOptions = {turn, headTurn, lean, expr, mouth: mouthFor('Yui', t, voice), blink: blinkAt(t, 1.9), bob: Math.sin(t * 2.1 + 1) * 2.5, headTilt, apron: APRON};
  const ctxL: Ctx = {key: 'yui', side: 'left', x, o}, ctxR: Ctx = {key: 'yui', side: 'right', x, o};
  const right = armTrack(t, [[0, {reach: [x + 120, -520], hand: 'grip'}], [5.0, 'rest'], [5.8, 'bow'], [7.4, 'rest'], [14.0, 'wave'], [15.8, 'rest'], [16.8, 'ask'], [19.0, 'rest'],
  ], ctxR);
  // line 6: points across the shop (screen left) toward the onigiri shelf
  const left = armTrack(t, [[0, 'rest'], [5.8, 'bow'], [7.4, 'rest'], [30.8, arm(125, 135, 10, 10, 'point')], [34.2, 'rest']], ctxL);
  const wave = t > 14.1 && t < 15.8 ? osc(t, 14.1, 15.8, 1.6, 20) : 0;
  o.pose = {left, right: {...right, fore: right.fore + wave}};
  return {x, y: -30, scale: 1, o, visible: true};
}

// ---------- camera ----------
// Outside: follow Haru along the pavement to the door. Inside: a wide establishing shot, a push-in to the counter,
// a closer shot on the wallet, then a pan left to the onigiri shelf on あそこ.
const CAM_OUT: [number, number, number][] = [[0, -650, 0.64], [3.6, 120, 0.7], [4.9, 280, 0.74]];
const CAM_IN: [number, number, number][] = [
  [INSIDE_AT, 150, 0.58], [8.6, 150, 0.6], [9.45, 330, 0.8], [9.7, 360, 1.25], [10.8, 360, 1.25], [11.7, 900, 0.95], [12.2, 920, 0.95], [13.8, 1225, 1.2], [20.6, 1225, 1.2], [21.6, 1180, 1.3], [24.4, 1180, 1.3],
  [25.6, 1225, 1.15], [30.6, 1225, 1.15], [32.0, 640, 0.78], [SEQUENCE_END, 640, 0.78],
];
export function camera(t: number): {x: number; y: number; zoom: number} {
  const keys = isOutside(t) ? CAM_OUT : CAM_IN;
  const x = k(t, keys.map(([tk, v]) => [tk, v])), zoom = k(t, keys.map(([tk, , z]) => [tk, z]));
  // closer shots aim a little higher so heads stay in frame above the caption
  return {x, y: 40 - 230 / zoom - 160 * Math.min(1, Math.max(0, (zoom - 0.8) / 0.5)), zoom};
}

// ---------- the frame ----------
/** Haru's shoulder bag on the side facing the viewer, with an optional wiggle (Momo inside) and Momo peeking. */
function haruAndBag(A: Actor, held: {left?: SvgNode[]; right?: SvgNode[]}, wiggle: number, momo = 0): SvgNode {
  // cross-body: strap from the far shoulder, across the chest, to a messenger bag resting against the near hip
  const side = Math.sin(A.o.turn! * Math.PI / 180) >= 0 ? 1 : -1, facing = Math.abs(Math.sin(A.o.turn! * Math.PI / 180));
  const bagX = side * (40 + 22 * facing), bagTop = -228, swing = A.o.walk ? Math.sin(A.o.walkPhase ?? 0) * 5 * A.o.walk : 0;
  const corner = bagX - side * 56;
  const cat = momo > 0 ? [g([drawCat({pose: 'sit', turn: 0, expr: 'happy'})], {transform: `translate(${bagX} ${bagTop + 10 - 70 * momo}) scale(${CAT_SCALE})`})] : [];
  return g([
    drawHuman('haru', {...A.o, held}),
    h('path', {d: `M${(-58 * side * (1 - 0.75 * facing)).toFixed(1)},${(-338 + 58 * facing).toFixed(1)} C${-40 * side * (1 - 0.75 * facing)},-280 ${corner - side * 20},${bagTop - 30} ${corner},${bagTop + 6}`, stroke: '#4F4380', 'stroke-width': 11, fill: 'none', 'stroke-linecap': 'round'}),
    ...cat, g([drawShoulderBag(momo > 0 ? 1 : 0)], {transform: `translate(${bagX.toFixed(1)} ${bagTop}) rotate(${(wiggle + swing).toFixed(1)} 0 0)`}),
  ], {transform: `translate(${A.x.toFixed(1)} ${A.y.toFixed(1)})${A.scale !== 1 ? ` scale(${A.scale.toFixed(3)})` : ''}`});
}
/** Foreshadowing: the bag twitches twice before Momo is revealed (line 19, later in the episode). */
const bagWiggle = (t: number) => osc(t, 2.4, 3.0, 4, 6) + osc(t, 26.6, 27.1, 4, 5);

export function sceneAt(t: number, voice?: Voice): SvgNode {
  const cam = camera(t), H = haru(t, voice), hl = (target: string) => highlight(t, target, voice);
  const heldH: {left?: SvgNode[]; right?: SvgNode[]} = {};
  if (walletInHand(t)) heldH.right = outlined([drawWallet()], hl('wallet'));
  let world: SvgNode[];
  if (isOutside(t)) {
    const doorOpen = k(t, [[3.4, 0], [4.0, 1]]);
    world = [drawStoreExterior(doorOpen), contactShadow(H.x, 86 * H.scale, H.y * 0.2), haruAndBag(H, heldH, bagWiggle(t))];
  } else {
    const Y = yui(t, voice), chime = t > INSIDE_AT && t < INSIDE_AT + 1.2 ? 1 - (t - INSIDE_AT) / 1.2 : 0;
    world = [
      drawStore(chime), ...outlined([drawShelf()], hl('shelf')), drawFridge(), drawCounterBack(),
      g([drawHuman('yui', Y.o)], {transform: `translate(${Y.x} ${Y.y})`}),
      drawCounterFront(), g([drawRegister()], {transform: `translate(${STORE.register.x} ${STORE.counter.top})`}),
      contactShadow(H.x, 86 * H.scale, H.y * 0.2), haruAndBag(H, heldH, bagWiggle(t)),
    ];
  }
  world.push(...marks(t, H, isOutside(t) ? null : yui(t, voice)));
  return g(world, {transform: `translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${cam.zoom.toFixed(4)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`});
}

// ---------- manga marks and the screen overlay (ep2fx.ts) ----------
const HEAD_TOP = {haru: -690, yui: -640};
const popIn = (t: number, a: number, b: number) => t < a || t > b ? 0 : backOut((t - a) / 0.3) * Math.min(1, (b - t) / 0.25);
function marks(t: number, H: Actor, Y: Actor | null): SvgNode[] {
  const n: SvgNode[] = [];
  n.push(...exclaim(H.x + 150, HEAD_TOP.haru + 230, popIn(t, 9.62, 10.9)));                            // line 2: the double take
  if (Y) n.push(...exclaim(Y.x + 130, Y.y + HEAD_TOP.yui + 150, 0.7 * popIn(t, 9.75, 10.7), '#FF8C32'));
  n.push(...sweat(H.x - 95, -560, popIn(t, 17.4, 20.0), t));                                       // line 3: teased about the wallet
  if (walletInHand(t)) { const [hx, hy] = handPosition('haru', 'right', H.o); n.push(...sparkles(H.x + hx, hy, t, popIn(t, 21.2, 24.2))); } // line 4
  n.push(...questions(H.x + 170, HEAD_TOP.haru + 170, t, popIn(t, 25.5, 29.2)));                       // line 5: where?
  return n;
}
const toScreen = (wx: number, wy: number, cam: {x: number; y: number; zoom: number}): [number, number] => [WIDTH / 2 + (wx - cam.x) * cam.zoom, HEIGHT / 2 + (wy - cam.y) * cam.zoom];
/** Picture cards for words kept in Japanese, timed to the spoken word. */
export function wordCards(voice?: Voice): WordCard[] {
  const kw = (id: number) => { const c = CUES.find(c => c.id === id)!; return wordTime(c, c.keywords.find(k => k.ja === 'おにぎり')!, voice); };
  return [{ja: 'おにぎり', romaji: 'onigiri', icon: 'onigiri', at: kw(5), until: CUES.find(c => c.id === 6)!.end, pulses: [kw(6)]}];
}
/** Sound words (katakana onomatopoeia, pending fluent review), shown on screen near their source. */
export const SOUND_WORDS = [
  {ja: 'ウィーン', en: 'automatic door', at: 3.4, until: 4.7, world: [300, -560] as P, color: '#5B8DEF', rot: -6},
  {ja: 'ピンポーン', en: 'shop chime', at: INSIDE_AT, until: 6.6, world: [STORE.door.x + 420, -690] as P, color: '#FF8C32', rot: 6},
];
export function overlay(t: number, voice?: Voice): SvgNode[] {
  const cam = camera(t), n: SvgNode[] = [];
  n.push(...titleBanner(t, 0.3, 4.1, 'いくらですか？', 'How Much Is It?', 'Episode 2'));
  for (const w of SOUND_WORDS) { const [sx, sy] = toScreen(w.world[0], w.world[1], cam); n.push(...soundWord(w.ja, sx, sy, t, w.at, w.until, w.color, w.rot)); }
  const [fx, fy] = toScreen(haru(t, voice).x, -480, cam);
  n.push(...focusLines(fx, fy, t, 9.55, 10.7));
  for (const c of wordCards(voice)) n.push(...wordCard(c, t));
  return n;
}

export function frameSvg(t: number, voice?: Voice, width = WIDTH, height = HEIGHT): string {
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: `0 0 ${WIDTH} ${HEIGHT}`}, [h('defs', {}, [highlightFilter()]), sceneAt(t, voice), ...overlay(t, voice)]));
}

/** Sound effects (original, engine/scripts/make-sfx.py), each about 6 dB under the dialogue. */
export const SFX = [{file: 'sfx/auto-door.wav', at: 3.4, volume: 0.12}, {file: 'sfx/store-chime.wav', at: INSIDE_AT, volume: 0.14}];
export {wordTime};
