// Shared "Japanese feel" layer for every episode (owner request during Episode 2, 2026-12-09): manga-style marks
// on the characters (!, ?, sweat, sparkles, hearts), on-screen katakana sound words, an episode title banner,
// focus lines for big reactions, and a word card that pops up with a picture when a word kept in Japanese
// (おにぎり = onigiri) is first spoken. New sound words are new on-screen Japanese: they need fluent review.
import {h, g, label, type SvgNode} from '../rig/svg.ts';
import {smoother} from '../sequence/catClue.ts';
import {drawClock} from '../rig/props.ts';

export const FX_FONT = "'Noto Sans CJK JP', 'Noto Sans JP', sans-serif";
const W = 1920, H = 1080;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Overshooting ease (0 -> 1 with a bounce past 1). */
export const backOut = (v: number) => { const x = clamp01(v), s = 2.2; return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2; };
/** 0 before a, pops in over `inT`, holds, fades out over `outT` before b. */
const window01 = (t: number, a: number, b: number, inT = 0.25, outT = 0.3) => t < a || t > b ? 0 : Math.min(clamp01((t - a) / inT), clamp01((b - t) / outT));
const pop = (t: number, a: number, b: number, inT = 0.3) => t < a || t > b ? 0 : backOut((t - a) / inT) * clamp01((b - t) / 0.25);

// ---------- world-space marks (drawn with the characters) ----------
const star = (r: number, fill: string) => h('path', {d: `M0,${-r} Q${r * 0.18},${-r * 0.18} ${r},0 Q${r * 0.18},${r * 0.18} 0,${r} Q${-r * 0.18},${r * 0.18} ${-r},0 Q${-r * 0.18},${-r * 0.18} 0,${-r} Z`, fill});
/** A big manga "!" above a head (x, y = top of the head). */
export function exclaim(x: number, y: number, s: number, color = '#FF5A4E'): SvgNode[] {
  if (s <= 0) return [];
  return [g([h('path', {d: 'M-14,-120 L14,-120 L8,-30 L-8,-30 Z', fill: color, stroke: '#FFFFFF', 'stroke-width': 6, 'paint-order': 'stroke'}), h('circle', {cx: 0, cy: -6, r: 12, fill: color, stroke: '#FFFFFF', 'stroke-width': 6, 'paint-order': 'stroke'}),
    ...[-1, 1].map(sx => h('path', {d: `M${sx * 34},-100 L${sx * 58},-124 M${sx * 40},-64 L${sx * 70},-70`, stroke: color, 'stroke-width': 7, 'stroke-linecap': 'round'}))],
  {transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`})];
}
/** Wobbling question marks above a head. */
export function questions(x: number, y: number, t: number, s: number): SvgNode[] {
  if (s <= 0) return [];
  return [[-50, 0, -14, 1], [40, -30, 12, 0.8]].map(([dx, dy, rot, k], i) => g([label('?', {x: 0, y: 0, 'text-anchor': 'middle', 'font-family': FX_FONT, 'font-weight': 900, 'font-size': 96, fill: '#5B8DEF', stroke: '#FFFFFF', 'stroke-width': 8, 'paint-order': 'stroke'})],
    {transform: `translate(${(x + dx).toFixed(1)} ${(y + dy - Math.sin(t * 5 + i * 2) * 10).toFixed(1)}) rotate(${(rot + Math.sin(t * 4 + i) * 8).toFixed(1)}) scale(${(s * k).toFixed(3)})`}));
}
/** Anime sweat drop by the side of the head. */
export function sweat(x: number, y: number, s: number, t: number): SvgNode[] {
  if (s <= 0) return [];
  const slide = (t * 18) % 30;
  return [g([h('path', {d: 'M0,-34 Q24,0 18,16 Q0,34 -18,16 Q-24,0 0,-34 Z', fill: '#9ED8F5', stroke: '#FFFFFF', 'stroke-width': 5, 'paint-order': 'stroke'}), h('ellipse', {cx: -6, cy: 6, rx: 4, ry: 8, fill: '#FFFFFF', opacity: 0.8})],
    {transform: `translate(${x.toFixed(1)} ${(y + slide).toFixed(1)}) scale(${s.toFixed(3)})`})];
}
/** Twinkling sparkles around a point (something shown off). */
export function sparkles(x: number, y: number, t: number, s: number, spread = 70): SvgNode[] {
  if (s <= 0) return [];
  return [[-1, -0.8, 0], [1, -1, 1.3], [1.1, 0.5, 2.1], [-0.9, 0.7, 3.4]].map(([dx, dy, ph]) => {
    const tw = 0.5 + 0.5 * Math.sin(t * 9 + ph * 1.7);
    return g([star(22, '#FFD23F')], {transform: `translate(${(x + dx * spread).toFixed(1)} ${(y + dy * spread).toFixed(1)}) scale(${(s * (0.5 + 0.7 * tw)).toFixed(3)})`, opacity: s.toFixed(2)});
  });
}

/** Little hearts floating up from a point (Momo, smitten with the tuna). */
export function hearts(x: number, y: number, t: number, s: number): SvgNode[] {
  if (s <= 0) return [];
  return [0, 1, 2].map(i => {
    const ph = ((t * 0.7 + i / 3) % 1), hx = x + (i - 1) * 40 + Math.sin(t * 3 + i) * 10, hy = y - ph * 120;
    return g([h('path', {d: 'M0,10 C-26,-8 -14,-30 0,-16 C14,-30 26,-8 0,10 Z', fill: '#FF6F91', stroke: '#FFFFFF', 'stroke-width': 4, 'paint-order': 'stroke'})],
      {transform: `translate(${hx.toFixed(1)} ${hy.toFixed(1)}) scale(${(s * (1.2 - 0.4 * ph)).toFixed(3)})`, opacity: (s * Math.min(1, (1 - ph) * 3)).toFixed(2)});
  });
}

// ---------- screen-space overlay ----------
/** A Japanese sound word (onomatopoeia) in bold outlined katakana, popping in at a screen point. */
export function soundWord(text: string, x: number, y: number, t: number, a: number, b: number, color: string, rot = -8): SvgNode[] {
  const s = pop(t, a, b);
  if (s <= 0) return [];
  const drift = (t - a) * 14;
  return [g([label(text, {x: 0, y: 0, 'text-anchor': 'middle', 'font-family': FX_FONT, 'font-weight': 900, 'font-size': 96, fill: color, stroke: '#FFFFFF', 'stroke-width': 14, 'stroke-linejoin': 'round', 'paint-order': 'stroke', 'letter-spacing': 4})],
    {transform: `translate(${x.toFixed(1)} ${(y - drift).toFixed(1)}) rotate(${rot}) scale(${s.toFixed(3)})`})];
}
/** Manga focus lines (集中線) converging on a screen point. */
export function focusLines(cx: number, cy: number, t: number, a: number, b: number): SvgNode[] {
  const o = window01(t, a, b, 0.08, 0.35);
  if (o <= 0) return [];
  const n: SvgNode[] = [], R = 1400;
  for (let i = 0; i < 64; i++) {
    const ang = (i / 64) * Math.PI * 2 + Math.sin(i * 12.9898) * 0.03, wid = 0.012 + 0.012 * Math.abs(Math.sin(i * 78.233 + Math.floor(t * 12)));
    const inner = 330 + 120 * Math.abs(Math.sin(i * 3.7 + Math.floor(t * 12) * 0.9));
    const p = (r: number, d: number) => `${(cx + Math.cos(ang + d) * r).toFixed(0)},${(cy + Math.sin(ang + d) * r).toFixed(0)}`;
    n.push(h('path', {d: `M${p(inner, 0)} L${p(R, wid)} L${p(R, -wid)} Z`, fill: '#2B2440'}));
  }
  return [g(n, {opacity: (o * 0.55).toFixed(2)})];
}
/** Episode title banner over the opening street shot. */
export function titleBanner(t: number, a: number, b: number, ja: string, en: string, episode: string): SvgNode[] {
  if (t < a || t > b) return [];
  const slide = 1 - smoother((t - a) / 0.5), out = smoother((t - (b - 0.5)) / 0.5), x = 120 - 900 * slide - 900 * out;
  return [g([
    h('path', {d: 'M-30,0 L760,0 L720,190 L-30,190 Z', fill: '#2EB5A5'}), h('path', {d: 'M-30,190 L720,190 L712,214 L-30,214 Z', fill: '#FF8C32'}),
    h('circle', {cx: 660, cy: 40, r: 26, fill: '#FF5A4E'}),
    label(episode, {x: 20, y: 50, 'font-family': FX_FONT, 'font-weight': 800, 'font-size': 30, fill: '#FFFFFF', opacity: 0.9}),
    label(ja, {x: 20, y: 124, 'font-family': FX_FONT, 'font-weight': 900, 'font-size': 76, fill: '#FFFFFF'}),
    label(en, {x: 22, y: 172, 'font-family': FX_FONT, 'font-weight': 800, 'font-size': 36, fill: '#FFF7D6'}),
  ], {transform: `translate(${x.toFixed(1)} 90)`})];
}
/** icon: a drawing, {clock: [hour, minute]} for a time card (Episode 3: the time as a clock face, digits and its reading),
 * or {node} for any drawing about 200 px across centred on the origin (Episode 4: positionIcon). */
export type WordCard = {ja: string; romaji: string; icon: 'onigiri' | {clock: [number, number]} | {node: SvgNode}; at: number; until: number; pulses: number[]};
/** Position picture (Episode 4): a small table with a red ball on it ('on', うえ) or under it ('under', した), and an arrow to the ball. */
export function positionIcon(where: 'on' | 'under'): SvgNode {
  const ballY = where === 'on' ? -62 : 62, arrowY = -150;
  return g([
    h('ellipse', {cx: 0, cy: 104, rx: 110, ry: 10, fill: '#000', opacity: 0.1}),
    h('rect', {x: -110, y: -30, width: 220, height: 24, rx: 8, fill: '#C98B55'}),
    h('rect', {x: -96, y: -8, width: 18, height: 110, rx: 6, fill: '#B07A4F'}), h('rect', {x: 78, y: -8, width: 18, height: 110, rx: 6, fill: '#B07A4F'}),
    h('circle', {cx: 0, cy: ballY + (where === 'under' ? 12 : 0), r: 32, fill: '#E26D5C'}), h('circle', {cx: -10, cy: ballY + (where === 'under' ? 2 : -10), r: 9, fill: '#FFFFFF', opacity: 0.7}),
    ...(where === 'on'
      ? [h('path', {d: `M70,${arrowY} L24,${ballY - 26}`, stroke: '#2EB5A5', 'stroke-width': 12, 'stroke-linecap': 'round'}), h('path', {d: `M20,${ballY - 22} l30,-4 l-14,-24 Z`, fill: '#2EB5A5'})]
      : [h('path', {d: `M170,${ballY + 12} L66,${ballY + 12}`, stroke: '#2EB5A5', 'stroke-width': 12, 'stroke-linecap': 'round'}), h('path', {d: `M42,${ballY + 12} l28,-18 l0,36 Z`, fill: '#2EB5A5'})]),
  ]);
}
/** Large, instantly readable onigiri for the word card (the classic shape: rounded rice triangle, nori wrap). ~200 px tall. */
export function onigiriIcon(): SvgNode {
  const tri = 'M0,-100 C18,-100 30,-88 44,-62 L96,34 C110,62 96,84 66,84 L-66,84 C-96,84 -110,62 -96,34 L-44,-62 C-30,-88 -18,-100 0,-100 Z';
  const grains: SvgNode[] = [];
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399, r = 18 + (i * 37) % 70, x = Math.cos(a) * r * 0.9, y = -20 + Math.sin(a) * r * 0.55 - 10;
    if (y > 20 && Math.abs(x) < 52) continue; // under the nori
    grains.push(h('ellipse', {cx: x.toFixed(1), cy: y.toFixed(1), rx: 7, ry: 4, fill: '#E8E4DA', transform: `rotate(${(i * 47) % 180} ${x.toFixed(1)} ${y.toFixed(1)})`}));
  }
  return g([
    h('ellipse', {cx: 0, cy: 92, rx: 100, ry: 12, fill: '#000', opacity: 0.12}),
    h('path', {d: tri, fill: '#FFFFFF', stroke: '#D9D3C7', 'stroke-width': 4}),
    h('path', {d: 'M-30,-80 C-50,-50 -70,-10 -84,30', stroke: '#FFFFFF', 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round', opacity: 0.9}),
    ...grains,
    h('path', {d: 'M-52,8 L52,8 L60,84 L-60,84 Z', fill: '#1E2A24'}),
    h('path', {d: 'M-52,8 L52,8 L54,22 L-54,22 Z', fill: '#2F4038'}),
    h('path', {d: 'M-30,30 L-34,76 M0,30 L0,78 M30,30 L34,76', stroke: '#2F4038', 'stroke-width': 3}),
  ]);
}
const ICONS = {onigiri: onigiriIcon};
const iconNode = (icon: WordCard['icon']): SvgNode => typeof icon === 'string' ? ICONS[icon]() : 'node' in icon ? icon.node : g([drawClock(icon.clock[0], icon.clock[1], 96)], {transform: 'translate(0 -6)'});
/** Picture card for a word kept in Japanese: bursts in at the top-left corner when the word is first spoken. */
export function wordCard(c: WordCard, t: number): SvgNode[] {
  if (t < c.at || t > c.until) return [];
  const s = backOut((t - c.at) / 0.45) * clamp01((c.until - t) / 0.3);
  const pulse = c.pulses.reduce((m, p) => Math.max(m, t > p && t < p + 0.5 ? Math.sin((t - p) / 0.5 * Math.PI) * 0.12 : 0), 0);
  const spin = (t - c.at) * 25, rays: SvgNode[] = [];
  for (let i = 0; i < 16; i++) { const a0 = (i / 16) * 360 + spin; rays.push(h('path', {d: 'M0,0 L-34,-260 L34,-260 Z', fill: i % 2 ? '#FFD23F' : '#FFE88A', transform: `rotate(${a0.toFixed(1)})`})); }
  const burst = clamp01((t - c.at) / 0.6);
  return [g([
    g(rays, {opacity: (0.85 * (1 - 0.5 * burst)).toFixed(2), transform: `scale(${(0.5 + 0.5 * burst).toFixed(3)})`}),
    h('rect', {x: -160, y: -175, width: 320, height: 390, rx: 28, fill: '#FFFFFF', stroke: '#2EB5A5', 'stroke-width': 10}),
    g([iconNode(c.icon)], {transform: 'translate(0 -62) scale(0.98)'}),
    label(c.ja, {x: 0, y: 122, 'text-anchor': 'middle', 'font-family': FX_FONT, 'font-weight': 900, 'font-size': 56, fill: '#2B2440'}),
    label(c.romaji, {x: 0, y: 176, 'text-anchor': 'middle', 'font-family': FX_FONT, 'font-weight': 800, 'font-size': Math.min(36, Math.floor(290 / [...c.romaji].length)), fill: '#2EB5A5'}),
    ...sparkles(0, -40, t, clamp01((t - c.at) / 0.3) * clamp01((c.at + 2.2 - t) / 0.4), 150),
  ], {transform: `translate(240 280) rotate(${((1 - clamp01((t - c.at) / 0.45)) * -18).toFixed(1)}) scale(${(s * (1 + pulse)).toFixed(3)})`})];
}
export const screen = {W, H};
