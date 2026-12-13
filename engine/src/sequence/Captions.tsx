import React from 'react';
import {rubySegments} from '../kanjiPolicy.ts';
import {HIGHLIGHT, PALETTE} from '../rig/style.ts';

/** A caption cue as the caption renderer needs it. */
export type CaptionKeyword = {ja: string; en: string; target?: string};
export type CaptionCue = {speaker: 'Haru' | 'Yui' | 'Doctor'; jaRuby: string; en: string; start: number; end: number; keywords: CaptionKeyword[]};
type Cue = CaptionCue; type Keyword = CaptionKeyword;

// Keyword colours: words with an outlined object use the outline colour, others warm yellow.
// Colour is never the only cue: keywords are also bold and underlined.
const kwColour = (kw: Keyword) => kw.target ? HIGHLIGHT : '#FFD23F';
const SPEAKER = {Haru: PALETTE.haru.shirt, Yui: '#E0901A', Doctor: '#1F8F86'} as const;
export const JA_FONT = '"Noto Sans CJK JP", "Noto Sans JP", sans-serif';

type Unit = {text: string; ruby?: string; kw?: Keyword};
/** Japanese units (characters or ruby groups) tagged with the keyword they belong to. */
function jaUnits(c: Cue): Unit[] {
  const units: Unit[] = [];
  for (const seg of rubySegments(c.jaRuby)) {
    if (seg.ruby) units.push({text: seg.text, ruby: seg.ruby});
    else for (const ch of seg.text) units.push({text: ch});
  }
  const plain = units.map(u => u.text).join('');
  for (const kw of c.keywords) {
    const at = plain.indexOf(kw.ja);
    if (at < 0) continue;
    let pos = 0;
    for (const u of units) {
      if (pos >= at && pos < at + kw.ja.length) u.kw = kw;
      pos += u.text.length;
    }
  }
  return units;
}
/** Groups that must not break across lines when a caption wraps (narrow vertical Shorts):
 * a keyword stays whole, and closing punctuation stays with the character before it. */
function groups(units: Unit[]): Unit[][] {
  const out: Unit[][] = [];
  for (const u of units) {
    const last = out[out.length - 1], prev = last?.[last.length - 1];
    const join = prev && ((u.kw && prev.kw === u.kw) || /^[、。！？…）」』,.!?]$/.test(u.text));
    if (join) last.push(u); else out.push([u]);
  }
  return out;
}
function enParts(c: Cue): {text: string; kw?: Keyword}[] {
  let parts: {text: string; kw?: Keyword}[] = [{text: c.en}];
  for (const kw of c.keywords) {
    const re = new RegExp(`\\b${kw.en}\\b`, 'i');
    parts = parts.flatMap(p => {
      if (p.kw) return [p];
      const m = re.exec(p.text);
      if (!m) return [p];
      return [{text: p.text.slice(0, m.index)}, {text: m[0], kw}, {text: p.text.slice(m.index + m[0].length)}];
    });
  }
  return parts.filter(p => p.text);
}
const emph = (kw?: Keyword): React.CSSProperties => kw ? {color: kwColour(kw), fontWeight: 900, textDecoration: 'underline', textDecorationThickness: '0.08em', textUnderlineOffset: '0.18em'} : {};

/** top: anchor the caption to the top of its container (vertical Shorts) instead of the bottom. */
export const Caption: React.FC<{cue: CaptionCue; t: number; top?: boolean}> = ({cue, t, top = false}) => {
  const fade = Math.min(1, (t - cue.start) / 0.2, (cue.end - t) / 0.2);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, ...(top ? {top: 30} : {bottom: 44}), display: 'flex', justifyContent: 'center', opacity: fade}}>
      <div style={{position: 'relative', background: 'rgba(30,26,46,0.86)', borderRadius: 28, padding: '22px 56px 24px', textAlign: 'center', minWidth: 900}}>
        <div style={{position: 'absolute', top: -30, left: 36, background: SPEAKER[cue.speaker], color: '#fff', fontFamily: JA_FONT, fontWeight: 700, fontSize: 32, padding: '6px 22px', borderRadius: 999}}>{cue.speaker}</div>
        <div lang="ja" style={{fontFamily: JA_FONT, fontWeight: 700, fontSize: 74, color: '#fff', lineHeight: 1.5, letterSpacing: '0.02em'}}>
          {groups(jaUnits(cue)).map((grp, gi) => (
            <span key={gi} style={{whiteSpace: 'nowrap'}}>{grp.map((u, i) => u.ruby
              ? <ruby key={i} style={emph(u.kw)}>{u.text}<rt style={{fontSize: 30, fontWeight: 700, color: '#FFF4E0', textDecoration: 'none'}}>{u.ruby}</rt></ruby>
              : <span key={i} style={emph(u.kw)}>{u.text}</span>)}</span>))}
        </div>
        <div style={{fontFamily: '"Noto Sans", "DejaVu Sans", sans-serif', fontWeight: 600, fontSize: 44, color: '#FFF4E0', marginTop: 4}}>
          {enParts(cue).map((p, i) => <span key={i} style={emph(p.kw)}>{p.text}</span>)}
        </div>
      </div>
    </div>
  );
};

