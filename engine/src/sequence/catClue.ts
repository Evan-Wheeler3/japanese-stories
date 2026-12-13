// "The cat clue": representative ~33 s sequence for Gate D (motion and pacing).
// Plan: episodes/001-missing-wallet/SEQUENCE-30S.md. Script: kana draft lines 24-29
// (draft-needs-fluent-review). Pure functions of time so frames are reproducible and testable.
import {h, g, toSvg, type SvgNode} from '../rig/svg.ts';
import {lerp, pt, type P} from '../rig/geometry.ts';
import {drawHuman, handPosition, type ArmPose, type HumanOptions, type Pose, RELAXED} from '../rig/body.ts';
import {drawCat, type CatOptions} from '../rig/cat.ts';
import {drawBlanket, drawWallet, drawDesk, drawChair, highlightFilter, outlined, BLANKET} from '../rig/props.ts';
import {drawRoom, contactShadow} from '../rig/set.ts';
import {CAT_SCALE, type HumanKey} from '../rig/style.ts';
import type {Expression, MouthShape} from '../rig/head.ts';
import {morae, mouthAtLocal, spokenSeconds, wordOffset} from '../visemes.ts';
import {plainText, readingText} from '../kanjiPolicy.ts';

export const FPS = 30, DURATION = 33.5;

// ---------- timing helpers ----------
export const smoother = (v: number) => { const t = Math.min(1, Math.max(0, v)); return t * t * t * (t * (t * 6 - 15) + 10); };
export type Keys = [number, number][];
/** Eased keyframes: [time, value] pairs in time order. */
export function k(t: number, keys: Keys): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [ta, va] = keys[i - 1], [tb, vb] = keys[i];
    if (t <= tb) return va + (vb - va) * smoother((t - ta) / (tb - ta));
  }
  return keys[keys.length - 1][1];
}
/** Held values: the last key at or before t. */
export function step<T>(t: number, keys: [number, T][]): T {
  let v = keys[0][1];
  for (const [tk, val] of keys) if (t >= tk) v = val;
  return v;
}
/** Walk blend from horizontal speed, sampled from the position track. */
export function walking(t: number, keys: Keys, full = 90): number {
  const v = Math.abs(k(t + 0.05, keys) - k(t - 0.05, keys)) / 0.1;
  return Math.min(1, v / full);
}
export function blinkAt(t: number, offset: number, every = 3.3): number {
  const local = (t + offset) % every;
  return local < 0.16 ? 1 - Math.abs(local - 0.08) / 0.08 : 0;
}

// ---------- script ----------
export type Keyword = {ja: string; en: string; reading?: string; target?: string};
export type Cue = {id: number; speaker: 'Haru' | 'Yui' | 'Doctor'; jaRuby: string; ja: string; en: string; start: number; end: number; speech: number; keywords: Keyword[]};
const cue = (id: number, speaker: Cue['speaker'], jaRuby: string, en: string, start: number, end: number, speech: number, keywords: Keyword[]): Cue =>
  ({id, speaker, jaRuby, ja: plainText(jaRuby), en, start, end, speech, keywords});

export const CUES: Cue[] = [
  cue(24, 'Haru', 'モモ、さいふはどこ？', "Momo, where's my wallet?", 1.2, 5.7, 2.6, [{ja: 'さいふ', en: 'wallet'}, {ja: 'どこ', en: 'where'}]),
  cue(25, 'Yui', 'モモちゃん、どこにいくの？', 'Momo, where are you going?', 6.6, 11.1, 7.4, [{ja: 'どこ', en: 'where'}]),
  cue(26, 'Haru', 'あ、もうふの{上|うえ}にいる。', "Oh, she's on the blanket.", 12.0, 16.5, 12.8, [{ja: 'もうふ', en: 'blanket', target: 'blanket'}, {ja: '上', en: 'on', reading: 'うえ'}]),
  cue(27, 'Yui', 'ハルさん、もうふの{下|した}をみてください。', 'Haru, look under the blanket.', 17.2, 23.2, 18.4, [{ja: '下', en: 'under', reading: 'した'}, {ja: 'もうふ', en: 'blanket', target: 'blanket'}]),
  cue(28, 'Haru', 'あっ、さいふだ！', 'Oh, my wallet!', 23.6, 27.6, 24.6, [{ja: 'さいふ', en: 'wallet', target: 'wallet'}]),
  cue(29, 'Haru', 'もうふの{下|した}にありました！', 'It was under the blanket!', 28.3, 32.8, 29.2, [{ja: 'もうふ', en: 'blanket', target: 'blanket'}, {ja: '下', en: 'under', reading: 'した'}]),
];
/** Synthesised line timing (voices/build_episode.py timing.json); without it, timing is estimated from the kana. */
export type VoiceLine = {id: number; audio: string; duration: number; mouth: {start: number; end: number; shape: MouthShape}[]; moras: {text: string; start: number; end: number}[]};
export type Voice = Record<number, VoiceLine> | undefined;
export const voiceFromTiming = (timing: {lines: VoiceLine[]}): Voice => Object.fromEntries(timing.lines.map(l => [l.id, l]));

export const speechEnd = (c: Cue, voice?: Voice) => c.speech + (voice?.[c.id]?.duration ?? spokenSeconds(readingText(c.jaRuby)));
export const activeCue = (t: number) => CUES.find(c => t >= c.start && t < c.end);

/** When the word is spoken: from the synthesis morae when available, else estimated. */
export function wordTime(c: Cue, kw: Keyword, voice?: Voice): number {
  const reading = readingText(c.jaRuby), word = kw.reading ?? kw.ja, v = voice?.[c.id];
  if (v) {
    const i = reading.indexOf(word);
    if (i < 0) throw new Error(`"${word}" not in "${reading}"`);
    const index = morae(reading.slice(0, i)).filter(m => !m.pause).length;
    if (index < v.moras.length) return c.speech + v.moras[index].start;
  }
  return c.speech + wordOffset(reading, word);
}
/** Outline strength for an object: fades in when its word is spoken and out when the caption ends. */
export function highlight(t: number, target: string, voice?: Voice, cues: Cue[] = CUES): number {
  let v = 0;
  for (const c of cues) for (const kw of c.keywords) if (kw.target === target) {
    // on from the spoken word; off at the next outlined word in the same cue (one object at a time) or the caption's end
    const on = wordTime(c, kw, voice);
    const next = c.keywords.filter(o => o.target && o.target !== target).map(o => wordTime(c, o, voice)).filter(w => w > on).sort((a, b) => a - b)[0];
    const off = next ?? c.end + 0.3;
    if (t >= on - 0.05 && t <= off) v = Math.max(v, Math.min(1, (t - on + 0.05) / 0.25, (off - t) / 0.3));
  }
  return v;
}
function mouthFor(speaker: Cue['speaker'], t: number, voice?: Voice): MouthShape | undefined {
  const c = CUES.find(c => c.speaker === speaker && t >= c.speech && t < speechEnd(c, voice) + 0.05);
  if (!c) return undefined;
  const v = voice?.[c.id], local = t - c.speech;
  if (!v) return mouthAtLocal(readingText(c.jaRuby), local);
  return v.mouth.find(m => local >= m.start && local < m.end)?.shape ?? 'closed';
}

// ---------- poses ----------
export const arm = (upper: number, fore: number, swing = 0, foreSwing = swing, hand: ArmPose['hand'] = 'rest'): ArmPose => ({upper, fore, swing, foreSwing, hand});
export const REST = RELAXED.right;
export const POSES = {
  rest: REST,
  ask: arm(22, 40, 55, 95, 'open'),
  pointDown: arm(8, 6, 58, 62, 'point'),
  pointLow: arm(4, 2, 66, 72, 'point'),
  reach: arm(4, 2, 60, 40, 'grip'),
  lift: arm(4, 6, 80, 95, 'grip'),
  wallet: arm(4, 2, 60, 40, 'grip'),
  holdUp: arm(110, 150, 35, 35, 'grip'),
  cheer: arm(38, 150, 15, 15, 'open'),
  hip: arm(28, -30, -10, 40, 'fist'),
};
export type PoseName = keyof typeof POSES;
export function mixArm(a: ArmPose, b: ArmPose, m: number): ArmPose {
  return {upper: lerp(a.upper, b.upper, m), fore: lerp(a.fore, b.fore, m), swing: lerp(a.swing ?? 0, b.swing ?? 0, m), foreSwing: lerp(a.foreSwing ?? a.swing ?? 0, b.foreSwing ?? b.swing ?? 0, m), hand: m < 0.5 ? a.hand : b.hand};
}
/** Arm pose from a list of [time, pose] keys, blending over `blend` seconds after each key. */
export function armAt(t: number, keys: [number, PoseName][], blend = 0.45): ArmPose {
  let prev: ArmPose = POSES[keys[0][1]], cur = prev, since = Infinity;
  for (const [tk, name] of keys) if (t >= tk) { prev = cur; cur = POSES[name]; since = t - tk; }
  return since < blend ? mixArm(prev, cur, smoother(since / blend)) : cur;
}

// ---------- staging ----------
export const HARU_X: Keys = [[0, 720], [2.3, 340], [11.0, 340], [13.0, -250], [22.8, -250], [23.6, -420]];
export const YUI_X: Keys = [[6.0, 1350], [10.6, 20], [16.6, 20], [18.2, -400], [23.0, -400], [24.0, -120], [26.0, -120], [27.2, -10]];
const MOMO_X: Keys = [[0, 190], [6.4, 190], [10.0, -640], [10.6, -730], [24.4, -730], [25.0, -1010]];

export function haru(t: number, voice?: Voice, xKeys: Keys = HARU_X): {x: number; o: HumanOptions} {
  const walk = walking(t, xKeys), x = k(t, xKeys);
  const crouch = k(t, [[2.2, 0], [3.0, 1], [9.8, 1], [10.6, 0], [23.5, 0], [24.0, 1], [28.4, 1], [29.3, 0]]);
  const turn = t < 2.3 ? -90 : t < 11 ? k(t, [[2.3, -90], [2.9, -55]]) : t < 13.0 ? -90 : t < 22.6 ? k(t, [[13.0, -90], [13.5, -65]]) : t < 28.4 ? k(t, [[22.6, -65], [23.0, -90]]) : k(t, [[28.4, -90], [29.4, -35]]);
  const headTurn = t < 6.4 ? turn : t < 11 ? k(t, [[6.4, turn], [7.2, -88], [10.2, -88], [10.9, -90]])
    : t < 18 ? turn : t < 22.6 ? k(t, [[18.0, turn], [18.5, 20], [20.0, 20], [20.6, -80]]) : turn;
  const right = armAt(t, [[0, 'rest'], [2.6, 'ask'], [5.2, 'rest'], [13.5, 'pointDown'], [16.0, 'rest'], [23.7, 'reach'], [24.3, 'lift'], [26.5, 'reach'], [27.3, 'wallet'], [28.4, 'holdUp']], 0.5);
  const left = armAt(t, [[0, 'rest'], [29.6, 'hip']]);
  const expr = step<Expression>(t, [[0, 'neutral'], [4.6, 'worried'], [7.0, 'neutral'], [12.6, 'happy'], [16.6, 'neutral'], [21.4, 'worried'], [24.4, 'surprised'], [25.8, 'happy']]);
  const phase = -x * Math.sign(Math.sin(turn * Math.PI / 180) || -1) * Math.PI / 70;
  const lean = k(t, [[2.4, 0], [3.0, 14], [9.6, 14], [10.4, 0], [23.5, 0], [24.0, 30], [24.3, 30], [24.9, 4], [26.4, 4], [27.2, 32], [28.4, 32], [29.2, 0]]);
  return {x, o: {turn, headTurn, crouch, lean, walk, walkPhase: phase, pose: {left, right}, expr, mouth: mouthFor('Haru', t, voice), blink: blinkAt(t, 0.4), bob: walk > 0.1 ? 0 : Math.sin(t * 2.1) * 2.5, headTilt: t > 3 && t < 5.4 ? 6 : 0}};
}

export function yui(t: number, voice?: Voice, xKeys: Keys = YUI_X): {x: number; o: HumanOptions} {
  const walk = walking(t, xKeys), x = k(t, xKeys);
  const crouch = k(t, [[18.2, 0], [18.8, 1], [22.6, 1], [23.0, 0]]);
  const turn = t < 10.6 ? -90 : t < 16.6 ? k(t, [[10.6, -90], [11.1, -60]]) : t < 22.8 ? -90 : t < 24.0 ? k(t, [[22.8, -90], [23.1, 90]]) : k(t, [[24.0, 90], [24.5, -55], [29.3, -55], [29.9, -20]]);
  const right = armAt(t, [[0, 'rest'], [18.8, 'pointLow'], [22.4, 'rest'], [29.6, 'cheer']]);
  const left = armAt(t, [[0, 'rest'], [29.6, 'cheer']]);
  const expr = step<Expression>(t, [[0, 'neutral'], [9.4, 'happy'], [16.6, 'neutral'], [18.0, 'happy'], [24.4, 'surprised'], [25.6, 'happy']]);
  const phase = -x * Math.sign(Math.sin(turn * Math.PI / 180) || -1) * Math.PI / 70;
  const lean = k(t, [[18.2, 0], [18.8, 16], [22.4, 16], [22.9, 0]]);
  return {x, o: {turn, crouch, lean, walk, walkPhase: phase, pose: {left, right}, expr, mouth: mouthFor('Yui', t, voice), blink: blinkAt(t, 1.9), bob: walk > 0.1 ? 0 : Math.sin(t * 2.1 + 1) * 2.5}};
}

export function momo(t: number): {x: number; y: number; o: CatOptions} {
  const x = k(t, MOMO_X), walk = walking(t, MOMO_X, 70);
  // hop onto the blanket (10.0-10.6) and off it (24.4-25.0)
  const hop = (a: number, b: number, hgt: number) => t > a && t < b ? Math.sin(Math.PI * (t - a) / (b - a)) * hgt : 0;
  const y = -hop(10.0, 10.6, 70) - hop(24.4, 25.0, 90) + (t >= 10.3 && t < 24.7 ? 2 : 0);
  let o: CatOptions;
  if (t < 6.1) o = {pose: 'sit', turn: 0, headTurn: k(t, [[1.0, 0], [2.0, 40]]), headTilt: t > 3.4 && t < 5.2 ? -12 : 0, expr: 'neutral'};
  else if (t < 11.9) {
    const turn = t < 10.6 ? -90 : k(t, [[10.6, -90], [11.8, -450]]);
    o = {pose: 'stand', turn, walk: Math.max(walk, t > 10.6 ? 0.5 : 0), walkPhase: t < 10.6 ? x * -1 * Math.PI / 55 : t * 9, expr: 'neutral'};
  } else if (t < 24.4) o = {pose: 'sit', turn: 0, headTurn: t < 17 ? 0 : t < 24 ? k(t, [[17, 0], [17.6, 35]]) : 35, expr: t < 17 ? 'happy' : 'neutral'};
  else if (t < 25.2) o = {pose: 'stand', turn: -90, walk: 0.4, walkPhase: t * 10, expr: 'surprised'};
  else o = {pose: 'sit', turn: 50, headTurn: k(t, [[25.2, 50], [28.6, 50], [29.2, 70]]), expr: t > 28.6 ? 'happy' : 'neutral'};
  o.blink = o.expr === 'surprised' ? 0 : blinkAt(t, 2.7, 2.9);
  return {x, y, o};
}

/** Blanket fold and the wallet's place: under the blanket edge, then in Haru's hand. */
const WALLET_FLOOR: P = [-556, 8];
const FOLD_REST: P = [-920, -4];
export const WALLET_PICKED = 28.3;
/** The wallet slides from the floor into Haru's hand just before he picks it up. */
function walletSlide(t: number, hand: P): P {
  const m = smoother((t - 27.8) / (WALLET_PICKED - 27.8));
  return [lerp(WALLET_FLOOR[0], hand[0], m), lerp(WALLET_FLOOR[1], hand[1], m)];
}

// ---------- camera ----------
/** Camera centre x and zoom; y keeps the floor above the caption panel. */
export function camera(t: number): {x: number; y: number; zoom: number} {
  const x = k(t, [[0, 260], [6.0, 230], [11.4, -420], [16.8, -480], [22.8, -470], [25.2, -560], [28.0, -560], [31.0, -470]]);
  const zoom = k(t, [[0, 0.95], [6.0, 1.2], [11.4, 1.0], [16.8, 1.1], [22.8, 1.18], [25.2, 1.32], [28.0, 1.32], [31.0, 1.02]]);
  return {x, y: 40 - 230 / zoom, zoom};
}

export const WIDTH = 1920, HEIGHT = 1080;

/** The whole world at time t, already transformed by the camera. */
export function sceneAt(t: number, voice?: Voice): SvgNode {
  const cam = camera(t), H = haru(t, voice), Y = yui(t, voice), M = momo(t);
  const blanketHl = highlight(t, 'blanket', voice), walletHl = highlight(t, 'wallet', voice);

  const clue = clueProps(t, H, blanketHl, walletHl);
  const human = (key: HumanKey, x: number, o: HumanOptions) => g([drawHuman(key, o)], {transform: `translate(${x.toFixed(1)} 0)`});
  const haruOpts: HumanOptions = clue.held ? {...H.o, held: {right: [clue.held]}} : H.o;

  const world: SvgNode[] = [
    drawRoom(), drawDesk(), drawChair(),
    ...clue.floor,
    contactShadow(Y.x, 80 * (1 + Y.o.crouch! * 0.3)), contactShadow(H.x, 86 * (1 + H.o.crouch! * 0.3)), contactShadow(M.x, 100 * CAT_SCALE),
    human('yui', Y.x, Y.o),
    g([drawCat(M.o)], {transform: `translate(${M.x.toFixed(1)} ${M.y.toFixed(1)})`}),
    human('haru', H.x, haruOpts),
  ];
  return g(world, {transform: `translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${cam.zoom.toFixed(4)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`});
}

/** Blanket and wallet for the cat-clue block: what lies on the floor and what Haru holds. */
export function clueProps(t: number, H: {x: number; o: HumanOptions}, blanketHl: number, walletHl: number, haruX: Keys = HARU_X): {floor: SvgNode[]; held: SvgNode | null} {
  // blanket lift follows Haru's hand while he grips it
  const handH = handPosition('haru', 'right', H.o);
  const hand: P = [H.x + handH[0], handH[1]];
  const lift = k(t, [[24.3, 0], [24.9, 1]]);
  const at = haru(26.4, undefined, haruX), fall = Math.max(0, (t - 26.4) / 0.6), held = handPosition('haru', 'right', at.o);
  const from: P = [at.x + held[0], held[1]];
  const tip: P = t < 26.4 ? hand : [lerp(from[0], FOLD_REST[0], fall * fall), lerp(from[1], FOLD_REST[1], fall * fall)];
  const blanket = drawBlanket(lift, tip, fall >= 1);
  const walletInHand = t >= WALLET_PICKED;
  return {
    floor: [
      ...(walletInHand ? [] : [g(outlined([drawWallet()], t > 24.2 ? walletHl : 0), {transform: `translate(${pt(walletSlide(t, hand))})`})]),
      ...outlined([blanket], blanketHl),
    ],
    held: walletInHand ? g(outlined([drawWallet()], walletHl)) : null,
  };
}

/** Full SVG document for one frame (no captions; those are HTML in screen space). */
export function frameSvg(t: number, voice?: Voice, width = WIDTH, height = HEIGHT): string {
  return toSvgDoc([h('defs', {}, [highlightFilter()]), sceneAt(t, voice)], width, height);
}
function toSvgDoc(children: SvgNode[], width: number, height: number): string {
  return toSvg(h('svg', {xmlns: 'http://www.w3.org/2000/svg', width, height, viewBox: `0 0 ${WIDTH} ${HEIGHT}`}, children));
}

export {BLANKET};
