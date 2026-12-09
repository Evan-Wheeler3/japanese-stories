// Episode 2: いくらですか？ (How Much Is It?) — timeline as pure functions of time.
// Shot plan: episodes/002-convenience-store/SHOT-PLAN.md. Lines 1-6 (0 to GATE_D_END) are the owner-approved
// Gate D sequence; lines 7-24 follow in the same style (late* functions), then the recap (recap2.ts).
import {h, g, toSvg, type SvgNode} from '../rig/svg.ts';
import type {P} from '../rig/geometry.ts';
import {drawHuman, handPosition, solveReach, type ArmPose, type HumanOptions} from '../rig/body.ts';
import {drawCat} from '../rig/cat.ts';
import {shoulderBagParts, drawWallet, highlightFilter, outlined} from '../rig/props.ts';
import {contactShadow} from '../rig/set.ts';
import type {HumanKey} from '../rig/style.ts';
import {STORE, TUNA, drawCoin, drawCounterBack, drawCounterFront, drawFridge, drawOnigiri, drawPriceTag, drawRegister, drawShelf, drawShopBag, drawStore, drawStoreExterior, drawTea} from '../rig/store.ts';
import type {Expression, MouthShape} from '../rig/head.ts';
import {exclaim, focusLines, hearts, questions, soundWord, sparkles, sweat, titleBanner, wordCard, backOut, type WordCard} from '../fx/manga.ts';
import {plainText, readingText} from '../kanjiPolicy.ts';
import {mouthAtLocal, spokenSeconds} from '../visemes.ts';
import {k, step, smoother, walking, blinkAt, arm, POSES, mixArm, wordTime, highlight as hlFor, type Keys, type Cue, type Keyword, type Voice} from '../sequence/catClue.ts';

export const FPS = 30, WIDTH = 1920, HEIGHT = 1080;
/** End of the approved Gate D part (line 6's caption) and of the whole story (2 s after line 24's caption). */
export const GATE_D_END = 34.5, STORY_END = 129.0;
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
  cue(7, 'Haru', 'ありがとうございます。', 'Thank you.', 35.0, 38.5, [{ja: 'ありがとうございます', en: 'thank you'}]),
  cue(8, 'Haru', 'ユイさん、これは なんですか？', "Yui, what's this?", 41.5, 46.0, [{ja: 'これ', en: 'this', target: 'onigiri'}, {ja: 'なん', en: 'what'}]),
  cue(9, 'Yui', 'それは ツナの おにぎりです。', "That's a tuna onigiri.", 46.5, 51.0, [{ja: 'それ', en: 'that', target: 'onigiri'}, {ja: 'ツナ', en: 'tuna'}, {ja: 'おにぎり', en: 'onigiri', target: 'onigiri'}]),
  cue(10, 'Haru', 'いくらですか？', 'How much is it?', 51.5, 54.5, [{ja: 'いくら', en: 'how much'}]),
  cue(11, 'Yui', '{百|ひゃく}{円|えん}です。', "It's 100 yen.", 55.0, 58.0, [{ja: '百円', en: '100 yen', reading: 'ひゃくえん', target: 'tag'}]),
  cue(12, 'Haru', 'おちゃは いくらですか？', 'How much is the tea?', 61.0, 65.0, [{ja: 'おちゃ', en: 'tea', target: 'tea'}, {ja: 'いくら', en: 'how much'}]),
  cue(13, 'Yui', 'おちゃも {百|ひゃく}{円|えん}です。', 'The tea is 100 yen too.', 65.5, 69.5, [{ja: 'おちゃ', en: 'tea', target: 'tea'}, {ja: 'も', en: 'too'}, {ja: '百円', en: '100 yen', reading: 'ひゃくえん'}]),
  cue(14, 'Haru', 'これと これを ください。', 'This and this, please.', 72.5, 76.5, [{ja: 'これ', en: 'this', target: 'onigiri'}, {ja: 'これを', en: 'this', target: 'tea'}, {ja: 'ください', en: 'please'}]),
  cue(15, 'Yui', 'はい。{二百|にひゃく}{円|えん}です。', "Sure. That's 200 yen.", 77.0, 81.5, [{ja: '二百円', en: '200 yen', reading: 'にひゃくえん', target: 'register'}]),
  cue(16, 'Haru', 'はい、どうぞ。', 'Here you go.', 82.0, 85.5, [{ja: 'どうぞ', en: 'here you go', target: 'coins'}]),
  cue(17, 'Yui', 'ありがとうございます。ふくろは いりますか？', 'Thank you. Do you need a bag?', 86.0, 93.0, [{ja: 'ふくろ', en: 'bag', target: 'shopbag'}, {ja: 'いります', en: 'need'}]),
  cue(18, 'Haru', 'いいえ、かばんが あります。', 'No, I have my bag.', 93.5, 98.0, [{ja: 'かばん', en: 'bag', target: 'haruBag'}, {ja: 'あります', en: 'have'}]),
  cue(19, 'Yui', 'あれ？ かばんの {中|なか}に なにか いますよ。', "Huh? There's something in your bag.", 98.5, 105.0, [{ja: 'かばん', en: 'bag', target: 'haruBag'}, {ja: '中', en: 'in', reading: 'なか'}, {ja: 'なにか', en: 'something'}]),
  cue(20, 'Haru', 'え？', 'Huh?', 105.5, 108.5),
  cue(21, 'Haru', 'モモ！', 'Momo!', 109.0, 112.0),
  cue(22, 'Yui', 'モモちゃん、ツナが すきですね。', "Momo likes tuna, doesn't she?", 112.5, 117.5, [{ja: 'ツナ', en: 'tuna', target: 'onigiri'}, {ja: 'すき', en: 'likes'}]),
  cue(23, 'Haru', 'おにぎりを もう {一|ひと}つ ください。', 'One more onigiri, please.', 118.0, 122.5, [{ja: 'おにぎり', en: 'onigiri'}, {ja: 'もう 一つ', en: 'one more', reading: 'もう ひとつ'}, {ja: 'ください', en: 'please'}]),
  cue(24, 'Yui', 'はい、{百|ひゃく}{円|えん}です！', "Sure, that's 100 yen!", 123.0, 127.0, [{ja: '百円', en: '100 yen', reading: 'ひゃくえん'}]),
];
/** Draft synthesis lengths (public/audio/ep2/timing.json, 2026-12-09) used to plan caption holds without the audio present. */
export const PLANNED_SPEECH: Record<number, number> = {1: 1.28, 2: 1.67, 3: 4.44, 4: 1.94, 5: 1.62, 6: 2.04, 7: 1.44, 8: 2.4, 9: 2.58, 10: 1.13, 11: 1.15, 12: 1.54,
  13: 1.86, 14: 1.43, 15: 2.22, 16: 1.56, 17: 4.12, 18: 2.24, 19: 4.53, 20: 0.52, 21: 0.55, 22: 2.86, 23: 1.87, 24: 2.18};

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
  if (t >= GATE_D_END) return lateHaru(t, voice);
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
  if (t >= GATE_D_END) return lateYui(t, voice);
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
  [25.6, 1225, 1.15], [30.6, 1225, 1.15], [32.0, 640, 0.78], [GATE_D_END, 640, 0.78],
  // lines 7-24: follow Haru to the chiller, the fridge and the counter; push in on the item named, punch in on Momo
  [38.4, 640, 0.78], [40.8, 140, 1.12], [41.9, 90, 1.32], [45.8, 90, 1.32], [46.8, 160, 1.15], [54.8, 160, 1.15], [55.6, 60, 1.25], [57.8, 60, 1.25],
  [59.8, 470, 1.12], [61.6, 540, 1.3], [64.8, 540, 1.3], [65.8, 470, 1.12], [69.4, 470, 1.12], [72.0, 1420, 1.22], [77.3, 1420, 1.22], [78.0, 1560, 1.32],
  [81.2, 1560, 1.32], [82.0, 1420, 1.22], [98.2, 1420, 1.22], [99.4, 1340, 1.34], [108.6, 1340, 1.34], [109.3, 1320, 1.48], [111.6, 1320, 1.48],
  [112.6, 1420, 1.22], [123.6, 1420, 1.22], [127.0, 1300, 1.0], [STORY_END, 1300, 1.0],
];
export function camera(t: number): {x: number; y: number; zoom: number} {
  const keys = isOutside(t) ? CAM_OUT : CAM_IN;
  const x = k(t, keys.map(([tk, v]) => [tk, v])), zoom = k(t, keys.map(([tk, , z]) => [tk, z]));
  // closer shots aim a little higher so heads stay in frame above the caption
  return {x, y: 40 - 230 / zoom - 160 * Math.min(1, Math.max(0, (zoom - 0.8) / 0.5)), zoom};
}

// ---------- the frame ----------
/** Haru's shoulder bag on the side facing the viewer, with an optional wiggle (Momo inside) and Momo peeking. */
function haruAndBag(A: Actor, held: {left?: SvgNode[]; right?: SvgNode[]}, wiggle: number, momo = 0, bagHl = 0, cat: SvgNode[] = []): SvgNode {
  // cross-body: strap from the far shoulder, across the chest, to a messenger bag resting against the near hip
  const side = Math.sin(A.o.turn! * Math.PI / 180) >= 0 ? 1 : -1, facing = Math.abs(Math.sin(A.o.turn! * Math.PI / 180));
  const bagX = side * (40 + 22 * facing), bagTop = -228, swing = A.o.walk ? Math.sin(A.o.walkPhase ?? 0) * 5 * A.o.walk : 0;
  const corner = bagX - side * 56;
  // Momo sits inside the bag: drawn between the open flap and the front panel, clipped at the bag's bottom,
  // rising until her head and shoulders peek out over the opening
  const parts = shoulderBagParts(Math.min(1, momo * 1.6));
  const catNodes = momo > 0 ? [h('clipPath', {id: 'momo-in-bag'}, [h('rect', {x: -200, y: -400, width: 400, height: 500})]),
    g([g(cat, {transform: `translate(0 ${(150 - 135 * momo).toFixed(1)}) scale(0.62)`})], {'clip-path': 'url(#momo-in-bag)'})] : [];
  return g([
    drawHuman('haru', {...A.o, held}),
    h('path', {d: `M${(-58 * side * (1 - 0.75 * facing)).toFixed(1)},${(-338 + 58 * facing).toFixed(1)} C${-40 * side * (1 - 0.75 * facing)},-280 ${corner - side * 20},${bagTop - 30} ${corner},${bagTop + 6}`, stroke: '#4F4380', 'stroke-width': 11, fill: 'none', 'stroke-linecap': 'round'}),
    g([...outlined(parts.back, bagHl), ...catNodes, ...outlined(parts.front, bagHl)], {transform: `translate(${bagX.toFixed(1)} ${bagTop}) rotate(${(wiggle + swing).toFixed(1)} 0 0)`}),
  ], {transform: `translate(${A.x.toFixed(1)} ${A.y.toFixed(1)})${A.scale !== 1 ? ` scale(${A.scale.toFixed(3)})` : ''}`});
}
/** Foreshadowing: the bag twitches twice before Momo is revealed (line 19, later in the episode). */
const bagWiggle = (t: number) => osc(t, 2.4, 3.0, 4, 6) + osc(t, 26.6, 27.1, 4, 5) + osc(t, 96.6, 97.2, 4, 5) + osc(t, 98.2, 99.4, 4.5, 9) + osc(t, 100.4, 101.4, 5, 11) + osc(t, 102.6, 104.4, 5, 12) + osc(t, 107.2, 108.4, 6, 14);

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
    const P = props(t, voice), heldY: {left?: SvgNode[]; right?: SvgNode[]} = P.heldY;
    if (P.heldH.left) heldH.left = P.heldH.left;
    if (P.heldH.right) heldH.right = P.heldH.right;
    const yuiOnFloor = Y.y > -5;
    world = [
      drawStore(chime), ...outlined([drawShelf(P.shelfTaken, 3)], hl('shelf')), ...P.tag, drawFridge(P.fridgeOpen, P.teaTaken), drawCounterBack(),
      ...(yuiOnFloor ? [] : [g([drawHuman('yui', {...Y.o, held: heldY})], {transform: `translate(${Y.x.toFixed(1)} ${Y.y.toFixed(1)})`})]),
      drawCounterFront(), ...P.onCounter, g(outlined([drawRegister(P.total, P.beep)], hl('register')), {transform: `translate(${STORE.register.x} ${STORE.counter.top})`}),
      ...(yuiOnFloor ? [contactShadow(Y.x, 80), g([drawHuman('yui', {...Y.o, held: heldY})], {transform: `translate(${Y.x.toFixed(1)} 0)`})] : []),
      contactShadow(H.x, 86 * H.scale, H.y * 0.2), haruAndBag(H, heldH, bagWiggle(t), momoOut(t), hl('haruBag'), [drawCat(momoPose(t))]),
    ];
  }
  world.push(...marks(t, H, isOutside(t) ? null : yui(t, voice)));
  return g(world, {transform: `translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${cam.zoom.toFixed(4)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`});
}

// ---------- manga marks and the screen overlay (src/fx/manga.ts) ----------
const HEAD_TOP = {haru: -690, yui: -640};
const popIn = (t: number, a: number, b: number) => t < a || t > b ? 0 : backOut((t - a) / 0.3) * Math.min(1, (b - t) / 0.25);
function marks(t: number, H: Actor, Y: Actor | null): SvgNode[] {
  const n: SvgNode[] = [];
  n.push(...exclaim(H.x + 150, HEAD_TOP.haru + 230, popIn(t, 9.62, 10.9)));                            // line 2: the double take
  if (Y) n.push(...exclaim(Y.x + 130, Y.y + HEAD_TOP.yui + 150, 0.7 * popIn(t, 9.75, 10.7), '#FF8C32'));
  n.push(...sweat(H.x - 95, -560, popIn(t, 17.4, 20.0), t));                                       // line 3: teased about the wallet
  if (walletInHand(t)) { const [hx, hy] = handPosition('haru', 'right', H.o); n.push(...sparkles(H.x + hx, hy, t, popIn(t, 21.2, 24.2))); } // line 4
  n.push(...questions(H.x + 170, HEAD_TOP.haru + 170, t, popIn(t, 25.5, 29.2)));                       // line 5: where?
  n.push(...questions(H.x + 160, HEAD_TOP.haru + 170, t, popIn(t, 42.4, 45.6)));                       // line 8: what's this?
  n.push(...questions(H.x + 160, HEAD_TOP.haru + 170, t, 0.8 * popIn(t, 51.9, 54.4)));                 // line 10: how much?
  if (Y) n.push(...exclaim(Y.x - 120, Y.y + HEAD_TOP.yui + 150, 0.7 * popIn(t, 98.9, 100.4), '#FF8C32')); // line 19: something moved
  n.push(...questions(H.x + 160, HEAD_TOP.haru + 170, t, 0.8 * popIn(t, 105.9, 108.6)));               // line 20: え？
  const bag = bagPoint(H);
  n.push(...hearts(bag[0], bag[1] - 190, t, popIn(t, 113.4, 117.6)));                                // line 22: Momo and the tuna
  n.push(...sweat(H.x - 95, -560, popIn(t, 118.0, 121.4), t));                                        // line 23: sigh
  return n;
}
const toScreen = (wx: number, wy: number, cam: {x: number; y: number; zoom: number}): [number, number] => [WIDTH / 2 + (wx - cam.x) * cam.zoom, HEIGHT / 2 + (wy - cam.y) * cam.zoom];
/** Picture cards for words kept in Japanese, timed to the spoken word. */
export function wordCards(voice?: Voice): WordCard[] {
  const kw = (id: number) => { const c = CUES.find(c => c.id === id)!; return wordTime(c, c.keywords.find(k => k.ja === 'おにぎり')!, voice); };
  // first mention only, about 3 s (owner: it need not stay up long)
  return [{ja: 'おにぎり', romaji: 'onigiri', icon: 'onigiri', at: kw(5), until: kw(5) + 3.2, pulses: []}];
}
/** Sound words (katakana onomatopoeia, pending fluent review), shown on screen near their source. */
export const SOUND_WORDS = [
  {ja: 'ウィーン', en: 'automatic door', at: 3.4, until: 4.7, world: [300, -560] as P, color: '#5B8DEF', rot: -6},
  {ja: 'ピンポーン', en: 'shop chime', at: INSIDE_AT, until: 6.6, world: [STORE.door.x + 420, -690] as P, color: '#FF8C32', rot: 6},
  {ja: 'ピッ', en: 'scanner beep', at: 78.0, until: 79.4, world: [1560, -420] as P, color: '#E26D5C', rot: -8},
  {ja: 'ゴソゴソ', en: 'rustling in the bag', at: 98.2, until: 100.6, world: [1080, -150] as P, color: '#7A5AC8', rot: -10},
  {ja: 'ニャー', en: 'meow', at: 109.4, until: 111.2, world: [1110, -260] as P, color: '#FF6F91', rot: -8},
  {ja: 'ゴロゴロ', en: 'purring', at: 123.8, until: 126.8, world: [1150, -470] as P, color: '#7A5AC8', rot: -6},
];
export function overlay(t: number, voice?: Voice): SvgNode[] {
  const cam = camera(t), n: SvgNode[] = [];
  n.push(...titleBanner(t, 0.3, 4.1, 'いくらですか？', 'How Much Is It?', 'Episode 2'));
  for (const w of SOUND_WORDS) { const [sx, sy] = toScreen(w.world[0], w.world[1], cam); n.push(...soundWord(w.ja, sx, sy, t, w.at, w.until, w.color, w.rot)); }
  const [fx, fy] = toScreen(haru(t, voice).x, -480, cam);
  n.push(...focusLines(fx, fy, t, 9.55, 10.7));
  const [mx, my] = toScreen(...bagPoint(haru(t, voice)), cam);
  n.push(...focusLines(mx, my - 80, t, 109.2, 110.6));
  for (const c of wordCards(voice)) n.push(...wordCard(c, t));
  return n;
}

export function frameSvg(t: number, voice?: Voice, width = WIDTH, height = HEIGHT): string {
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: `0 0 ${WIDTH} ${HEIGHT}`}, [h('defs', {}, [highlightFilter()]), sceneAt(t, voice), ...overlay(t, voice)]));
}

/** Sound effects (original, engine/scripts/make-sfx.py), each about 6 dB under the dialogue. */
export const SFX = [{file: 'sfx/auto-door.wav', at: 3.4, volume: 0.12}, {file: 'sfx/store-chime.wav', at: INSIDE_AT, volume: 0.14},
  {file: 'sfx/register-beep.wav', at: 78.0, volume: 0.1}, {file: 'sfx/register-beep.wav', at: 78.7, volume: 0.1}, {file: 'sfx/coins.wav', at: 83.6, volume: 0.14}];

// ---------- lines 7-24 ----------
const SHELF_SPOT = -60, FRIDGE_SPOT = 560, TILL_SPOT = 1260, YUI_TILL = 1600;
const ONIGIRI_ON_SHELF: P = [-460 + 60 + 3 * 84, -384], TEA_IN_FRIDGE: P = [380 + 44 + 3 * 84, -440];
const ONIGIRI_ON_COUNTER: P = [1440, STORE.counter.top - 34], TEA_ON_COUNTER: P = [1520, STORE.counter.top - 56], COINS_ON_COUNTER: P = [1420, STORE.counter.top - 8];
const TAG_AT: P = [-80, -335];
const LATE_HARU_X: Keys = [[GATE_D_END, COUNTER_SPOT], [38.6, COUNTER_SPOT], [40.6, SHELF_SPOT], [58.2, SHELF_SPOT], [59.8, FRIDGE_SPOT], [69.6, FRIDGE_SPOT], [71.6, TILL_SPOT]];
const LATE_YUI_X: Keys = [[GATE_D_END, YUI_SPOT], [36.6, YUI_SPOT], [37.6, 1130], [40.8, 300], [58.4, 300], [60.0, 300], [69.4, 300], [71.6, 1130], [72.6, YUI_TILL]];
const momoOut = (t: number) => k(t, [[108.7, 0], [109.25, 1]]);
function momoPose(t: number) {
  // in the bag: peeks out, eyes the tuna onigiri on the counter, smitten, then content and purring
  return {pose: 'sit' as const, turn: t < 112.6 ? 0 : 35, headTurn: t < 110.4 ? osc(t, 109.3, 110.4, 1.4, 30) : t < 112.6 ? 20 : 55, headTilt: t > 113.4 && t < 117.6 ? -10 : 0,
    expr: (t < 110.4 ? 'surprised' : 'happy') as Expression, blink: t > 123.6 ? 1 : blinkAt(t, 2.7, 2.9)};
}
/** Where Momo appears: just above Haru's bag. */
function bagPoint(H: Actor): P {
  const side = Math.sin((H.o.turn ?? 0) * Math.PI / 180) >= 0 ? 1 : -1, facing = Math.abs(Math.sin((H.o.turn ?? 0) * Math.PI / 180));
  return [H.x + side * (40 + 22 * facing), -228];
}

function lateHaru(t: number, voice?: Voice): Actor {
  const X = LATE_HARU_X, x = k(t, X), walk = walking(t, X, 110);
  const turn = t < 35.0 ? k(t, [[GATE_D_END, -40], [34.9, 40]]) : t < 38.6 ? 40 : t < 40.6 ? -75 : t < 41.5 ? k(t, [[40.6, -75], [40.9, -30]]) : t < 58.2 ? k(t, [[41.5, -30], [41.9, 35]])
    : t < 59.8 ? 75 : t < 61.1 ? k(t, [[59.8, 75], [60.1, 150]]) : t < 69.6 ? k(t, [[61.1, 150], [61.5, -30]]) : t < 71.6 ? 75 : 40;
  const headTurn = t >= 51.8 && t < 54.2 ? turn - 25 + osc(t, 51.8, 54.2, 0.8, 20)             // line 10: turns the onigiri over
    : t >= 105.7 && t < 108.6 ? 80                                                               // line 20: looks down at the bag
    : t >= 109.2 && t < 112.0 ? k(t, [[109.2, 80], [109.6, 60]]) : undefined;
  const headTilt = (t > 51.8 && t < 54.2 ? 10 : 0) + (t > 105.7 && t < 108.6 ? 12 : 0) + osc(t, 118.2, 119.4, 1.2, 6);
  const lean = k(t, [[35.4, 0], [35.8, 18], [36.6, 18], [37.0, 0], [105.7, 0], [106.0, 10], [108.6, 10], [109.0, 0], [109.2, -10], [109.8, -10], [110.3, 0]]);
  const expr = step<Expression>(t, [[GATE_D_END, 'happy'], [38.6, 'neutral'], [42.2, 'neutral'], [47.2, 'happy'], [51.9, 'neutral'], [55.7, 'happy'], [61.7, 'neutral'], [66.2, 'happy'],
    [73.2, 'happy'], [77.6, 'neutral'], [82.6, 'happy'], [94.1, 'happy'], [99.2, 'surprised'], [101.0, 'worried'], [106.0, 'surprised'], [109.3, 'surprised'], [110.6, 'happy'],
    [113.1, 'neutral'], [118.1, 'worried'], [120.4, 'happy']]);
  const bob = walk > 0.1 ? 0 : Math.sin(t * 2.1) * 2.5;
  const phase = -x * Math.sign(Math.sin(turn * Math.PI / 180) || -1) * Math.PI / 70;
  const o: HumanOptions = {turn, headTurn, lean, walk, walkPhase: phase, expr, mouth: mouthFor('Haru', t, voice), blink: blinkAt(t, 0.4), bob, headTilt};
  const ctxL: Ctx = {key: 'haru', side: 'left', x, o}, ctxR: Ctx = {key: 'haru', side: 'right', x, o};
  // left hand: takes the onigiri from the chiller, shows it, sets it on the counter
  const left = armTrack(t, [[0, 'rest'], [40.7, {reach: ONIGIRI_ON_SHELF}], [41.3, {reach: [x + 70, -330]}], [42.1, {reach: [x + 140, -280]}], [45.8, {reach: [x + 70, -330]}],
    [51.8, {reach: [x + 130, -330]}], [54.4, {reach: [x + 70, -330]}], [58.0, 'rest'], [72.6, {reach: ONIGIRI_ON_COUNTER}], [73.4, 'rest']], ctxL);
  // right hand: opens the fridge and takes the tea, shows it, sets it down; wallet and coins; pats the bag; one finger up
  const bag = bagPoint({x, y: 0, scale: 1, o, visible: true});
  const right = armTrack(t, [[0, 'rest'], [60.1, {reach: TEA_IN_FRIDGE}], [60.8, {reach: [x + 80, -340]}], [61.8, {reach: [x - 150, -250]}], [65.4, {reach: [x + 80, -340]}],
    [69.4, 'rest'], [73.4, {reach: TEA_ON_COUNTER}], [74.2, 'rest'], [81.2, 'pocket'], [81.7, {reach: [x + 110, -320]}], [83.0, {reach: COINS_ON_COUNTER}], [83.8, 'rest'],
    [94.6, {reach: [bag[0] + 10, -200], hand: 'open'}], [96.6, 'rest'], [118.8, arm(30, 170, 20, 20, 'point')], [121.8, 'rest']], ctxR, 0.4);
  const pat = osc(t, 94.8, 96.4, 2.2, 10);
  o.pose = {left, right: {...right, fore: right.fore + pat}};
  return {x, y: 0, scale: 1, o, visible: true};
}

function lateYui(t: number, voice?: Voice): Actor {
  const X = LATE_YUI_X, x = k(t, X), walk = walking(t, X, 110);
  const y = k(t, [[36.6, -30], [37.6, 0], [71.6, 0], [72.6, -30]]);
  const turn = t < 36.6 ? 15 : t < 40.8 ? -75 : t < 58.4 ? -40 : t < 60.0 ? 75 : t < 69.4 ? -45 : t < 72.6 ? 75 : -30;
  const headTurn = t >= 55.2 && t < 57.6 ? -70 : t >= 98.8 && t < 104.6 ? -60 : undefined;
  const lean = k(t, [[86.6, 0], [87.0, 14], [87.8, 14], [88.2, 0], [99.0, 0], [99.6, -18], [104.6, -18], [105.2, 0]]);
  const headTilt = osc(t, 66.3, 67.6, 1.6, 8) + (t > 113.2 && t < 117.2 ? -8 : 0);
  const expr = step<Expression>(t, [[GATE_D_END, 'happy'], [47.2, 'happy'], [55.6, 'happy'], [77.6, 'happy'], [86.6, 'happy'], [99.1, 'surprised'], [101.4, 'neutral'],
    [109.3, 'surprised'], [110.4, 'happy'], [118.6, 'happy'], [123.6, 'happy']]);
  const phase = -x * Math.sign(Math.sin(turn * Math.PI / 180) || -1) * Math.PI / 70;
  const o: HumanOptions = {turn, headTurn, lean, walk, walkPhase: phase, expr, mouth: mouthFor('Yui', t, voice), blink: blinkAt(t, 1.9), bob: walk > 0.1 ? 0 : Math.sin(t * 2.1 + 1) * 2.5, headTilt, apron: APRON};
  const ctxL: Ctx = {key: 'yui', side: 'left', x, o}, ctxR: Ctx = {key: 'yui', side: 'right', x, o};
  const hx = haru(t, voice).x;
  // left (screen-left) arm: points at the onigiri in Haru's hand, points to the price tag, gestures at the tea, scans, takes the coins
  const left = armTrack(t, [[0, 'rest'], [47.2, {reach: [hx + 100, -390], hand: 'point', seed: arm(10, 10, 80, 80)}], [50.0, 'rest'],
    [55.4, arm(110, 120, 10, 10, 'point')], [57.6, 'rest'], [66.2, {reach: [hx + 110, -400], hand: 'open', seed: arm(10, 10, 80, 80)}], [68.6, 'rest'],
    [77.9, {reach: ONIGIRI_ON_COUNTER}], [78.4, {reach: TEA_ON_COUNTER}], [79.1, 'rest'], [84.4, {reach: COINS_ON_COUNTER}], [85.0, 'rest'],
    [99.4, {reach: [hx + 80, -300], hand: 'point', seed: arm(10, 10, 80, 80)}], [102.6, 'rest']], ctxL, 0.4);
  // right arm: holds up the shop bag; a second onigiri at the end
  const right = armTrack(t, [[0, 'rest'], [87.6, arm(70, 150, 30, 30, 'grip')], [92.4, 'rest'], [123.4, arm(70, 150, 30, 30, 'grip')], [127.6, 'rest']], ctxR, 0.4);
  o.pose = {left, right};
  return {x, y, scale: 1, o, visible: true};
}

/** Props for lines 7-24: what is where, what is held, and the register. */
function props(t: number, voice?: Voice) {
  const hl = (target: string) => highlight(t, target, voice), at = (p: P, nodes: SvgNode[]) => g(nodes, {transform: `translate(${p[0]} ${p[1]})`});
  const onigiri = () => outlined([drawOnigiri(TUNA)], hl('onigiri')), tea = () => outlined([drawTea()], hl('tea'));
  const heldH: {left?: SvgNode[]; right?: SvgNode[]} = {}, heldY: {left?: SvgNode[]; right?: SvgNode[]} = {}, onCounter: SvgNode[] = [];
  const turning = t > 51.8 && t < 54.2 ? Math.sin((t - 51.8) * 4) * 40 : 0;
  if (t >= 41.0 && t < 72.95) heldH.left = [g(onigiri(), {transform: `rotate(${turning.toFixed(1)})`})];
  if (t >= 60.7 && t < 73.75) heldH.right = tea();
  if (t >= 81.9 && t < 82.95) heldH.right = [drawWallet()];
  if (t >= 82.95 && t < 83.6) heldH.right = outlined([g([drawCoin()], {transform: 'translate(-10 0)'}), g([drawCoin()], {transform: 'translate(12 4)'})], hl('coins'));
  if (t >= 72.95) onCounter.push(at(ONIGIRI_ON_COUNTER, onigiri()));
  if (t >= 73.75) onCounter.push(at(TEA_ON_COUNTER, tea()));
  if (t >= 83.6 && t < 84.7) onCounter.push(at(COINS_ON_COUNTER, outlined([g([drawCoin()], {transform: 'translate(-12 0)'}), g([drawCoin()], {transform: 'translate(12 2)'})], hl('coins'))));
  if (t >= 84.7 && t < 85.2) heldY.left = [drawCoin()];
  if (t >= 87.9 && t < 92.2) heldY.right = [g(outlined([drawShopBag()], hl('shopbag')), {transform: 'translate(0 70) scale(0.9)'})];
  if (t >= 123.7 && t < 127.4) heldY.right = [g([drawOnigiri(TUNA)], {transform: 'scale(1.1)'})];
  const tagHl = hl('tag');
  const tag = tagHl > 0 ? [at(TAG_AT, outlined([g([drawPriceTag(100)], {transform: `scale(${(0.7 + 0.5 * tagHl).toFixed(3)})`})], tagHl))] : [];
  const total = t < 78.1 ? null : t < 78.8 ? 100 : t < 85.4 ? 200 : null;
  const beep = (t > 78.0 && t < 78.25) || (t > 78.7 && t < 78.95) ? 1 : 0;
  return {heldH, heldY, onCounter, tag, total, beep, shelfTaken: t >= 41.0 ? 1 : 0, teaTaken: t >= 60.7, fridgeOpen: k(t, [[59.9, 0], [60.3, 1], [61.2, 1], [61.6, 0]])};
}
export {wordTime};
