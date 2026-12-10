import React, {useMemo} from 'react';
import {Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import * as E1 from './ep1.ts';
import * as R1 from './recap.ts';
import type {Cue, Voice} from '../sequence/catClue.ts';
import {rubySegments} from '../kanjiPolicy.ts';
import {Caption, JA_FONT} from '../sequence/Captions.tsx';
import {HIGHLIGHT} from '../rig/style.ts';

const INK = '#3A3532', CREAM = '#FFF8EC', BLUE = '#5B8DEF';
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const k = clamp01(x); return k * k * (3 - 2 * k); };

/** Japanese with furigana, from {kanji|reading} markup. */
const Ruby: React.FC<{jaRuby: string; size: number; color?: string}> = ({jaRuby, size, color = INK}) => (
  <span lang="ja" style={{fontFamily: JA_FONT, fontWeight: 800, fontSize: size, color, lineHeight: 1.4}}>
    {rubySegments(jaRuby).map((s, i) => s.ruby
      ? <ruby key={i}>{s.text}<rt style={{fontSize: size * 0.36, fontWeight: 700}}>{s.ruby}</rt></ruby>
      : <span key={i}>{s.text}</span>)}
  </span>
);

/** "Your turn" prompt with a bar that empties over the repeat pause. */
const YourTurn: React.FC<{from: number; to: number; local: number}> = ({from, to, local}) => {
  const on = local >= from && local < to, k = clamp01((local - from) / (to - from));
  return (
    <div style={{opacity: on ? Math.min(1, (local - from) / 0.2) : 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
      <div style={{fontFamily: JA_FONT, fontWeight: 800, fontSize: 40, color: BLUE}}>Your turn! Say it.</div>
      <div style={{width: 360, height: 12, borderRadius: 6, background: 'rgba(91,141,239,0.2)'}}><div style={{width: `${(1 - k) * 100}%`, height: '100%', borderRadius: 6, background: BLUE}} /></div>
    </div>
  );
};

const Panel: React.FC<{children: React.ReactNode; local: number; len: number}> = ({children, local, len}) => {
  const k = Math.min(ease(local / 0.3), ease((len - local) / 0.25));
  return (
    <div style={{position: 'absolute', left: 160, right: 160, top: 110, bottom: 110, background: CREAM, borderRadius: 40, boxShadow: '0 18px 50px rgba(58,53,50,0.25)',
      opacity: k, transform: `translateY(${(1 - k) * 30}px) scale(${0.97 + 0.03 * k})`, display: 'flex', alignItems: 'center', padding: '0 70px', gap: 60}}>{children}</div>
  );
};

/** What a recap needs from its episode: the story (for replayed phrases) and the recap module (recap.ts, recap2.ts). */
type RecapModule = {WORDS: {id: number; jaRuby: string; en: string; illus: string}[]; RECAP_TITLE: {ja: string; en: string}; PHRASE_IDS: number[];
  QUIZ: {prompt: string; illus: string; choices: number[]; answer: number}[]; CARD_LEN: number; CARDS_AT: number; PHRASE_LEN: number; PHRASE_VOICE_AT: number;
  PHRASES_AT: number; QUIZ_AT: number; QUIZ_LEN: number; QUIZ_THINK: number; WORD_VOICE_AT: number;
  illustrationSvg: (name: never, w: number, h: number) => string; recapState: (r: number) => R1.RecapState | {kind: string; local: number; [k: string]: unknown}; wordSeconds: (id: number, v?: Voice) => number};
export type RecapKit = {story: {CUES: Cue[]; STORY_END: number; frameSvg: (t: number, v?: Voice) => string; speechEnd: (c: Cue, v?: Voice) => number}; recap: RecapModule};
export const EP1_RECAP: RecapKit = {story: {CUES: E1.CUES, STORY_END: E1.DURATION, frameSvg: E1.frameSvg, speechEnd: E1.speechEnd}, recap: R1 as unknown as RecapModule};

/** Word-card text size: 190 px, smaller for words over 4 characters so they stay on one line (Episodes 1-2 unchanged). */
const cardSize = (jaRuby: string) => { const n = [...jaRuby.replace(/\{([^{}|]+)\|[^{}|]+\}/g, '$1').replace(/\s/g, '')].length; return n > 4 ? Math.floor(760 / n) : 190; };

export type RecapProps = {r: number; voice?: Voice; recapVoice?: Voice; audioDir: string; recapAudioDir: string; startFrame: number; kit?: RecapKit};

/** Everything shown and heard after the story. r = seconds since the story ended. */
export const RecapLayer: React.FC<RecapProps> = ({r, voice, recapVoice, kit = EP1_RECAP}) => {
  const {CUES, STORY_END, frameSvg, speechEnd} = kit.story;
  const {CARD_LEN, CARDS_AT, PHRASE_IDS, PHRASE_LEN, PHRASE_VOICE_AT, QUIZ, QUIZ_LEN, QUIZ_THINK, RECAP_TITLE, WORD_VOICE_AT, WORDS, wordSeconds} = kit.recap;
  const illustrationSvg = kit.recap.illustrationSvg as (name: string, w: number, h: number) => string;
  const st = kit.recap.recapState(r) as R1.RecapState;
  const endFrame = useMemo(() => frameSvg(STORY_END - 0.01, voice), [voice, frameSvg, STORY_END]);
  const storyDur = (id: number) => { const c = CUES.find(x => x.id === id)!; return speechEnd(c, voice) - c.speech; };
  let background = endFrame, overlay: React.ReactNode = null, dim = 0.55;
  if (st.kind === 'title' || st.kind === 'end') {
    const k = st.kind === 'title' ? Math.min(ease(st.local / 0.4), ease((CARDS_AT - st.local) / 0.3)) : 0;
    dim = st.kind === 'title' ? 0.55 * ease(st.local / 0.4) : 0.55 * (1 - ease(st.local / 0.8));
    overlay = <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: k}}>
      <div style={{background: CREAM, borderRadius: 40, padding: '40px 110px', textAlign: 'center', boxShadow: '0 18px 50px rgba(58,53,50,0.25)'}}>
        <Ruby jaRuby={RECAP_TITLE.ja} size={130} />
        <div style={{fontFamily: JA_FONT, fontWeight: 700, fontSize: 52, color: INK, opacity: 0.8}}>{RECAP_TITLE.en}</div>
      </div>
    </div>;
  } else if (st.kind === 'card') {
    const w = st.word, said = WORD_VOICE_AT + wordSeconds(w.id, recapVoice);
    overlay = <Panel local={st.local} len={CARD_LEN}>
      <div style={{flex: '0 0 620px', height: 620, display: 'flex', alignItems: 'center', justifyContent: 'center'}} dangerouslySetInnerHTML={{__html: illustrationSvg(w.illus, 600, 560)}} />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
        <div style={{fontFamily: JA_FONT, fontSize: 30, color: INK, opacity: 0.55}}>{st.index + 1} / {WORDS.length}</div>
        <Ruby jaRuby={w.jaRuby} size={cardSize(w.jaRuby)} color={st.local >= WORD_VOICE_AT && st.local < said + 0.2 ? BLUE : INK} />
        <div style={{fontFamily: JA_FONT, fontWeight: 700, fontSize: 60, color: INK}}>{w.en}</div>
        <div style={{height: 90}}><YourTurn from={said + 0.25} to={CARD_LEN - 0.2} local={st.local} /></div>
      </div>
    </Panel>;
  } else if (st.kind === 'phrase') {
    const c = CUES.find(x => x.id === st.id)!, dur = storyDur(c.id);
    background = frameSvg(c.speech - PHRASE_VOICE_AT + Math.min(st.local, PHRASE_VOICE_AT + dur + 0.3), voice);
    dim = 0;
    const said = PHRASE_VOICE_AT + dur;
    const cue = {...c, start: st.slotStart + 0.15, end: st.slotStart + PHRASE_LEN - 0.15};
    overlay = <>
      <div style={{position: 'absolute', top: 36, left: 40, background: 'rgba(255,248,236,0.94)', borderRadius: 24, padding: '12px 32px', fontFamily: JA_FONT, fontWeight: 800, fontSize: 34, color: INK}}>
        Phrase {st.index + 1} / {PHRASE_IDS.length}{st.local < said + 0.4 ? ' · Listen' : ''}
      </div>
      <div style={{position: 'absolute', top: 150, left: 40, width: 420, background: 'rgba(255,248,236,0.94)', borderRadius: 24, padding: '14px 0', opacity: st.local >= said + 0.4 ? 1 : 0}}>
        <YourTurn from={said + 0.4} to={PHRASE_LEN - 0.2} local={st.local} />
      </div>
      <Caption cue={cue} t={r} />
    </>;
  } else if (st.kind === 'quiz') {
    const q = st.q, reveal = st.local >= QUIZ_THINK, k = clamp01((QUIZ_THINK - st.local) / QUIZ_THINK);
    overlay = <Panel local={st.local} len={QUIZ_LEN}>
      <div style={{flex: '0 0 560px', height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center'}} dangerouslySetInnerHTML={{__html: illustrationSvg(q.illus, 540, 500)}} />
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34}}>
        <div style={{fontFamily: JA_FONT, fontSize: 30, color: INK, opacity: 0.55}}>Quiz {st.index + 1} / {QUIZ.length}</div>
        <div style={{fontFamily: JA_FONT, fontWeight: 800, fontSize: 62, color: INK}}>{q.prompt}</div>
        <div style={{display: 'flex', gap: 40}}>
          {q.choices.map(id => {
            const w = WORDS.find(x => x.id === id)!, right = id === q.answer;
            return <div key={id} style={{minWidth: 230, whiteSpace: 'nowrap', textAlign: 'center', padding: '16px 34px', borderRadius: 30, border: `6px solid ${reveal && right ? HIGHLIGHT : 'rgba(58,53,50,0.2)'}`,
              background: reveal && right ? 'rgba(142,216,255,0.35)' : '#fff', opacity: reveal && !right ? 0.35 : 1}}>
              <Ruby jaRuby={w.jaRuby} size={96} />{reveal && right ? <span style={{fontSize: 60, marginLeft: 14}}>✓</span> : null}
            </div>;
          })}
        </div>
        <div style={{height: 50, fontFamily: JA_FONT, fontWeight: 800, fontSize: 40, color: BLUE}}>
          {reveal ? WORDS.find(x => x.id === q.answer)!.en : <span>Think… {Math.ceil(k * QUIZ_THINK)}</span>}
        </div>
      </div>
    </Panel>;
  }
  return <>
    <div style={{position: 'absolute', inset: 0}} dangerouslySetInnerHTML={{__html: background}} />
    <div style={{position: 'absolute', inset: 0, background: `rgba(252,235,210,${dim})`}} />
    {overlay}
  </>;
};

/** The recap's audio, placed on the episode timeline (frames). */
export const RecapAudio: React.FC<{startFrame: number; voice?: Voice; recapVoice?: Voice; audioDir: string; recapAudioDir: string; kit?: RecapKit}> = ({startFrame, voice, recapVoice, audioDir, recapAudioDir, kit = EP1_RECAP}) => {
  const {fps} = useVideoConfig();
  const {CARD_LEN, CARDS_AT, PHRASE_IDS, PHRASE_LEN, PHRASE_VOICE_AT, PHRASES_AT, QUIZ, QUIZ_AT, QUIZ_LEN, QUIZ_THINK, WORD_VOICE_AT, WORDS} = kit.recap;
  const at = (r: number) => startFrame + Math.round(r * fps);
  const clip = (key: string, from: number, src: string, dur: number) =>
    <Sequence key={key} from={from} durationInFrames={Math.ceil(dur * fps) + 2}><Audio src={staticFile(src)} /></Sequence>;
  const out: React.ReactNode[] = [];
  if (recapVoice) {
    WORDS.forEach((w, i) => recapVoice[w.id] && out.push(clip(`w${w.id}`, at(CARDS_AT + i * CARD_LEN + WORD_VOICE_AT), `${recapAudioDir}/${recapVoice[w.id].audio}`, recapVoice[w.id].duration)));
    QUIZ.forEach((q, i) => recapVoice[q.answer] && out.push(clip(`q${i}`, at(QUIZ_AT + i * QUIZ_LEN + QUIZ_THINK + 0.1), `${recapAudioDir}/${recapVoice[q.answer].audio}`, recapVoice[q.answer].duration)));
  }
  if (voice) PHRASE_IDS.forEach((id, i) => voice[id] && out.push(clip(`p${id}`, at(PHRASES_AT + i * PHRASE_LEN + PHRASE_VOICE_AT), `${audioDir}/${voice[id].audio}`, voice[id].duration)));
  return <>{out}</>;
};
