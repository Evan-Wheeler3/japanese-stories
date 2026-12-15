import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ALLOWED_KANJI,checkKanji,plainText,readingText,rubySegments} from '../src/kanjiPolicy.ts';
assert.equal(ALLOWED_KANJI.size,39);
const codes=(m:string,p?:string)=>checkKanji(m,p).map(f=>f.code);
assert.deepEqual(codes('つくえの{上|うえ}にあります。','つくえの上にあります。'),[]);
assert.deepEqual(codes('{三|さん}{人|にん}'),[]);
assert.deepEqual(codes('さいふ'),[]);
assert(codes('財布').includes('disallowed-kanji'));
assert(codes('{財布|さいふ}').includes('disallowed-kanji'));
assert(codes('つくえの上').includes('missing-furigana'));
assert(codes('{上|上}').includes('bad-reading'));
assert(codes('{うえ|うえ}').includes('bad-reading'));
assert(codes('{上|うえ}','うえ').includes('mismatch'));
assert.equal(plainText('{上|うえ}と{下|した}'),'上と下');
assert.equal(readingText('{上|うえ}と{下|した}'),'うえとした');
assert.deepEqual(rubySegments('あ{中|なか}い'),[{text:'あ'},{text:'中',ruby:'なか'},{text:'い'}]);
// Every line of the kana draft script must satisfy the policy.
const script=JSON.parse(readFileSync(new URL('../../episodes/001-missing-wallet/dialogue.kana-draft.json',import.meta.url),'utf8'));
assert.equal(script.lines.length,33);
for(const l of script.lines)assert.deepEqual(checkKanji(l.jaRuby,l.ja),[],`line ${l.id}: ${l.jaRuby}`);
for(const w of script.targetVocabulary)assert.deepEqual(checkKanji(w),[],w);
// Episode 2 draft: same policy.
const ep2=JSON.parse(readFileSync(new URL('../../episodes/002-convenience-store/dialogue.kana-draft.json',import.meta.url),'utf8'));
for(const l of ep2.lines)assert.deepEqual(checkKanji(l.jaRuby,l.ja),[],`ep2 line ${l.id}: ${l.jaRuby}`);
for(const w of [...ep2.targetVocabulary,...ep2.review])assert.deepEqual(checkKanji(w),[],w);
// Episode 3 and later drafts and recaps: same policy.
for(const dir of ['003-what-time','004-umbrella','005-doctor','006-present','007-ramen','008-new-year','009-cold'])for(const f of ['dialogue.kana-draft.json','recap.kana-draft.json']){
  const ep3=JSON.parse(readFileSync(new URL(`../../episodes/${dir}/`+f,import.meta.url),'utf8'));
  for(const l of ep3.lines)assert.deepEqual(checkKanji(l.jaRuby,l.ja),[],`ep3 ${f} line ${l.id}: ${l.jaRuby}`);
  for(const w of [...(ep3.targetVocabulary??[]),...(ep3.review??[])])assert.deepEqual(checkKanji(w),[],w);
}
console.log('Kanji policy regression tests passed');
