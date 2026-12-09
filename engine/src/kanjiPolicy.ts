// Owner decision (2026-12-09): on-screen Japanese uses kana, except for a
// small allowlist of very basic kanji. Every allowed kanji must carry furigana.
// Furigana markup in scripts: {漢字|よみ}, e.g. つくえの{上|うえ}.

export const ALLOWED_KANJI = new Set(Array.from(
  // numbers and money
  '一二三四五六七八九十百千万円' +
  // dates and time
  '日月年時分' +
  // position and size
  '上下中大小' +
  // people
  '人子女男' +
  // body
  '口目手' +
  // nature and weekdays
  '山川木水火金土' +
  // books
  '本'
));

const KANJI = /\p{Script=Han}/u;
const RUBY = /\{([^{}|]+)\|([^{}|]+)\}/g;

export type KanjiFinding = {code: 'disallowed-kanji' | 'missing-furigana' | 'bad-reading' | 'mismatch'; text: string};

/** Remove furigana markup, leaving the base text: つくえの{上|うえ} -> つくえの上 */
export function plainText(markup: string): string {
  return markup.replace(RUBY, (_, base) => base);
}

/** Kana reading of a markup string: つくえの{上|うえ} -> つくえのうえ */
export function readingText(markup: string): string {
  return markup.replace(RUBY, (_, _base, reading) => reading);
}

/** Split markup into segments for rendering ruby. */
export function rubySegments(markup: string): {text: string; ruby?: string}[] {
  const out: {text: string; ruby?: string}[] = [];
  let last = 0;
  for (const m of markup.matchAll(RUBY)) {
    if (m.index! > last) out.push({text: markup.slice(last, m.index)});
    out.push({text: m[1], ruby: m[2]});
    last = m.index! + m[0].length;
  }
  if (last < markup.length) out.push({text: markup.slice(last)});
  return out;
}

/**
 * Check one line. `markup` is the furigana version; `plain`, if given, must
 * equal the markup with furigana removed.
 */
export function checkKanji(markup: string, plain?: string): KanjiFinding[] {
  const findings: KanjiFinding[] = [];
  if (plain !== undefined && plainText(markup) !== plain) findings.push({code: 'mismatch', text: plain});
  for (const seg of rubySegments(markup)) {
    for (const ch of Array.from(seg.text)) {
      if (!KANJI.test(ch)) continue;
      if (!ALLOWED_KANJI.has(ch)) findings.push({code: 'disallowed-kanji', text: ch});
      else if (!seg.ruby) findings.push({code: 'missing-furigana', text: ch});
    }
    if (seg.ruby !== undefined && (!Array.from(seg.text).some(c => KANJI.test(c)) || /[\p{Script=Han}\s]/u.test(seg.ruby))) {
      findings.push({code: 'bad-reading', text: `${seg.text}|${seg.ruby}`});
    }
  }
  return findings;
}
