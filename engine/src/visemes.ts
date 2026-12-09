// Estimated lip sync from kana: one vowel shape per mora. Used until real
// VOICEVOX timings exist for the kana draft lines.
import type {MouthShape} from './rig/head.ts';

const ROWS: Record<Exclude<MouthShape, 'closed'>, string> = {
  a: 'あかさたなはまやらわがざだばぱぁゃアカサタナハマヤラワガザダバパァャ',
  i: 'いきしちにひみりぎじぢびぴぃイキシチニヒミリギジヂビピィ',
  u: 'うくすつぬふむゆるぐずづぶぷぅゅウクスツヌフムユルグズヅブプゥュヴ',
  e: 'えけせてねへめれげぜでべぺぇエケセテネヘメレゲゼデベペェ',
  o: 'おこそとのほもよろをごぞどぼぽぉょオコソトノホモヨロヲゴゾドボポォョ',
};
const SMALL = 'ゃゅょぁぃぅぇぉャュョァィゥェォ';
const PAUSE = '、。！？!?,.　 ';

export type Mora = {text: string; shape: MouthShape; pause: boolean};

/** Split kana into morae with a mouth shape each. Small ya/yu/yo merge into the previous mora. */
export function morae(kana: string): Mora[] {
  const out: Mora[] = [];
  for (const ch of kana) {
    if (SMALL.includes(ch) && out.length && !out[out.length - 1].pause) {
      const prev = out[out.length - 1];
      prev.text += ch;
      prev.shape = shapeOf(ch);
      continue;
    }
    if (PAUSE.includes(ch)) { out.push({text: ch, shape: 'closed', pause: true}); continue; }
    if (ch === 'ー') { out.push({text: ch, shape: out.length ? out[out.length - 1].shape : 'a', pause: false}); continue; }
    out.push({text: ch, shape: shapeOf(ch), pause: false});
  }
  return out;
}
function shapeOf(ch: string): MouthShape {
  if ('っッんン'.includes(ch)) return 'closed';
  for (const [shape, row] of Object.entries(ROWS)) if (row.includes(ch)) return shape as MouthShape;
  return 'closed';
}

export const MORA_SECONDS = 0.13, PAUSE_SECONDS = 0.22;

/** Duration of a spoken kana line under the estimate. */
export function spokenSeconds(kana: string): number {
  return morae(kana).reduce((a, m) => a + (m.pause ? PAUSE_SECONDS : MORA_SECONDS), 0);
}

/** Mouth shape at `local` seconds after speech start. Opens on the vowel and closes briefly between morae. */
export function mouthAtLocal(kana: string, local: number): MouthShape {
  if (local < 0) return 'closed';
  let t = 0;
  for (const m of morae(kana)) {
    const d = m.pause ? PAUSE_SECONDS : MORA_SECONDS;
    if (local < t + d) return m.pause || local > t + d * 0.8 ? 'closed' : m.shape;
    t += d;
  }
  return 'closed';
}

/** Seconds from speech start until the first occurrence of `word` in `kana` (plain text, kanji count as their reading length). */
export function wordOffset(plainWithReadings: string, word: string): number {
  const i = plainWithReadings.indexOf(word);
  if (i < 0) throw new Error(`"${word}" not in "${plainWithReadings}"`);
  return spokenSeconds(plainWithReadings.slice(0, i));
}
