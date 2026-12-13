// Owner-selected look (2026-12-09): option C bodies and colours, option D heads,
// no outlines (mockup variant F2). See docs/CHARACTER-STYLE.md.
export const INK = '#2E2522';
export const MOUTH_DARK = '#8A3A3A';
export const TONGUE = '#E8857F';
export const BLUSH = '#F29C8F';
export const HIGHLIGHT = '#8ED8FF';

export const HEAD = {rx: 116, ry: 106};
export const FACE = {eyeSize: 21, eyeGap: 44, eyeY: 30, mouthW: 14, mouthY: 70, browW: 8};
export const BODY = {w: 126, h: 180, depth: 84, legH: 128, legW: 40, neck: 14, arm: {w: 30, upper: 86, fore: 78, hand: 17}};

export type HumanKey = 'haru' | 'yui' | 'doctor';
export type HumanPalette = {skin: string; shade: string; hair: string; eye: string; shirt: string; dark: string; pants: string; shoe: string; skirt?: string; accent?: string};
export type CatPalette = {fur: string; stripe: string; belly: string; nose: string; eye: string};

export const PALETTE: {haru: HumanPalette; yui: HumanPalette; doctor: HumanPalette; momo: CatPalette} = {
  haru: {skin: '#FFDCC5', shade: '#F1BFA4', hair: '#2C2A4A', eye: '#4A3A6B', shirt: '#1F7AE0', dark: '#1765BD', pants: '#22335C', shoe: '#FF5A4E'},
  yui: {skin: '#FCD5BD', shade: '#EDB99D', hair: '#7A3E2E', eye: '#6B3A2A', shirt: '#FFB627', dark: '#E59E12', pants: '#22335C', shoe: '#2E1F1A', skirt: '#C2452D', accent: '#2EC4B6'},
  // Episode 5 clinic doctor: white coat (shirt), teal top under it (accent), grey-streaked hair
  doctor: {skin: '#F7D2B6', shade: '#E6B496', hair: '#4A4552', eye: '#3D3A4F', shirt: '#F7F9FB', dark: '#D3DCE6', pants: '#3E4C63', shoe: '#5B4434', accent: '#2BA59A'},
  momo: {fur: '#FF8C32', stripe: '#D9611A', belly: '#FFF4E6', nose: '#F07A7A', eye: '#3E5C3A'},
};

/** Momo's size relative to the humans: about 40% of Haru's height when sitting. */
export const CAT_SCALE = 0.6;

export type HairStyle = 'spiky' | 'bob' | 'neat';
/** `coat`: a knee-length white coat with lapels and a stethoscope. `glasses`: round glasses. */
export const LOOK: Record<HumanKey, {hair: HairStyle; skirt: boolean; detail: 'pocket' | 'collar' | 'coat'; height: number; glasses?: boolean}> = {
  haru: {hair: 'spiky', skirt: false, detail: 'pocket', height: 1},
  yui: {hair: 'bob', skirt: true, detail: 'collar', height: 0.93},
  doctor: {hair: 'neat', skirt: false, detail: 'coat', height: 1.03, glasses: true},
};
