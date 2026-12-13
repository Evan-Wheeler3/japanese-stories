// Haru wearing his cross-body bag (Episode 2 on), with something (Momo) able to peek out of it. Shared by episodes.
import {h, g, type SvgNode} from './svg.ts';
import type {P} from './geometry.ts';
import {drawHuman, type HumanOptions} from './body.ts';
import {shoulderBagParts, outlined} from './props.ts';

export type Actor = {x: number; y: number; scale: number; o: HumanOptions; visible: boolean};
/** Haru with his shoulder bag on the side facing the viewer, with an optional wiggle (Momo inside) and Momo peeking. */
/** bagScale: size of the bag (and Momo inside it); 1 = the Episode 2-4 size. */
export function drawHaruWithBag(A: Actor, held: {left?: SvgNode[]; right?: SvgNode[]}, wiggle: number, momo = 0, bagHl = 0, cat: SvgNode[] = [], bagScale = 1): SvgNode {
  // cross-body: strap from the far shoulder, across the chest, to a messenger bag resting against the near hip
  const side = Math.sin(A.o.turn! * Math.PI / 180) >= 0 ? 1 : -1, facing = Math.abs(Math.sin(A.o.turn! * Math.PI / 180));
  const bagX = side * (40 + 22 * facing), bagTop = -228, swing = A.o.walk ? Math.sin(A.o.walkPhase ?? 0) * 5 * A.o.walk : 0;
  const corner = bagX - side * 56 * bagScale;
  // Momo sits inside the bag: drawn between the open flap and the front panel, clipped at the bag's bottom,
  // rising until her head and shoulders peek out over the opening
  const parts = shoulderBagParts(Math.min(1, momo * 1.6));
  const catNodes = momo > 0 ? [h('clipPath', {id: 'momo-in-bag'}, [h('rect', {x: -200, y: -400, width: 400, height: 500})]),
    g([g(cat, {transform: `translate(0 ${(150 - 135 * momo).toFixed(1)}) scale(0.62)`})], {'clip-path': 'url(#momo-in-bag)'})] : [];
  return g([
    drawHuman('haru', {...A.o, held}),
    h('path', {d: `M${(-58 * side * (1 - 0.75 * facing)).toFixed(1)},${(-338 + 58 * facing).toFixed(1)} C${-40 * side * (1 - 0.75 * facing)},-280 ${corner - side * 20},${bagTop - 30} ${corner},${bagTop + 6}`, stroke: '#4F4380', 'stroke-width': 11, fill: 'none', 'stroke-linecap': 'round'}),
    g([...outlined(parts.back, bagHl), ...catNodes, ...outlined(parts.front, bagHl)], {transform: `translate(${bagX.toFixed(1)} ${bagTop}) rotate(${(wiggle + swing).toFixed(1)} 0 0)${bagScale !== 1 ? ` scale(${bagScale})` : ''}`}),
  ], {transform: `translate(${A.x.toFixed(1)} ${A.y.toFixed(1)})${A.scale !== 1 ? ` scale(${A.scale.toFixed(3)})` : ''}`});
}
/** Where Momo appears: just above Haru's bag. */
export function bagPoint(H: Actor): P {
  const side = Math.sin((H.o.turn ?? 0) * Math.PI / 180) >= 0 ? 1 : -1, facing = Math.abs(Math.sin((H.o.turn ?? 0) * Math.PI / 180));
  return [H.x + side * (40 + 22 * facing), -228];
}
