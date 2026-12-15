import React, {useMemo} from 'react';
import {AbsoluteFill, Freeze, Sequence, useCurrentFrame} from 'remotion';
import {Episode1, type Episode1Props} from '../episode/Episode1.tsx';
import {Episode2} from '../episode/Episode2.tsx';
import {Episode3} from '../episode/Episode3.tsx';
import {Episode4} from '../episode/Episode4.tsx';
import {CUES} from '../episode/ep1.ts';
import {CUES as CUES2} from '../episode/ep2.ts';
import {CUES as CUES3} from '../episode/ep3.ts';
import {CUES as CUES4} from '../episode/ep4.ts';
import type {CaptionCue as Cue} from '../sequence/Captions.tsx';
import {Caption, JA_FONT} from '../sequence/Captions.tsx';
import {voiceFromTiming} from '../sequence/catClue.ts';
import {OUTRO, SCALE, SERIES, SHORTS, SHORT_FPS, SHORT_W, VIDEO_H, VIDEO_TOP, coldSeconds, openOf, cropLeft, type Short as Clip} from './ep1Shorts.ts';
import {SERIES2, SHORTS2, cropLeft2} from './ep2Shorts.ts';
import {SERIES3, SHORTS3, cropLeft3} from './ep3Shorts.ts';
import {SERIES4, SHORTS4, cropLeft4} from './ep4Shorts.ts';
import {SERIES5, SHORTS5, cropLeft5} from './ep5Shorts.ts';
import {CUES as CUES5} from '../episode/ep5.ts';
import {Episode5} from '../episode/Episode5.tsx';
import {SERIES6, SHORTS6, cropLeft6} from './ep6Shorts.ts';
import {CUES as CUES6} from '../episode/ep6.ts';
import {Episode6} from '../episode/Episode6.tsx';
import {SERIES7, SHORTS7, cropLeft7} from './ep7Shorts.ts';
import {CUES as CUES7} from '../episode/ep7.ts';
import {Episode7} from '../episode/Episode7.tsx';
import {SERIES8, SHORTS8, cropLeft8} from './ep8Shorts.ts';
import {CUES as CUES8} from '../episode/ep8.ts';
import {Episode8} from '../episode/Episode8.tsx';
import {SERIES9, SHORTS9, cropLeft9} from './ep9Shorts.ts';
import {CUES as CUES9} from '../episode/ep9.ts';
import {Episode9} from '../episode/Episode9.tsx';
import type {Voice} from '../sequence/catClue.ts';

/** What a Short needs from its episode. */
type ShortKit = {shorts: Clip[]; series: typeof SERIES; cues: Cue[]; crop: (t: number, voice?: Voice) => number;
  Episode: React.FC<Episode1Props>};
const KITS: Record<number, ShortKit> = {
  1: {shorts: SHORTS, series: SERIES, cues: CUES, crop: cropLeft, Episode: Episode1},
  2: {shorts: SHORTS2, series: SERIES2, cues: CUES2, crop: cropLeft2, Episode: Episode2 as unknown as React.FC<Episode1Props>},
  3: {shorts: SHORTS3, series: SERIES3, cues: CUES3, crop: cropLeft3, Episode: Episode3 as unknown as React.FC<Episode1Props>},
  4: {shorts: SHORTS4, series: SERIES4, cues: CUES4, crop: cropLeft4, Episode: Episode4 as unknown as React.FC<Episode1Props>},
  5: {shorts: SHORTS5, series: SERIES5, cues: CUES5, crop: cropLeft5, Episode: Episode5 as unknown as React.FC<Episode1Props>},
  6: {shorts: SHORTS6, series: SERIES6, cues: CUES6, crop: cropLeft6, Episode: Episode6 as unknown as React.FC<Episode1Props>},
  7: {shorts: SHORTS7, series: SERIES7, cues: CUES7, crop: cropLeft7, Episode: Episode7 as unknown as React.FC<Episode1Props>},
  8: {shorts: SHORTS8, series: SERIES8, cues: CUES8, crop: cropLeft8, Episode: Episode8 as unknown as React.FC<Episode1Props>},
  9: {shorts: SHORTS9, series: SERIES9, cues: CUES9, crop: cropLeft9, Episode: Episode9 as unknown as React.FC<Episode1Props>},
};

/**
 * A vertical Short cut from an episode (Episodes 1-6 and on): series header and hook on top, the episode scene (cropped to follow the
 * characters), the episode's own bilingual captions below, then a short closing card over the frozen last frame.
 * Reuses the approved master's audio and visuals; it adds English-only text (header, hook, closing card).
 */
export type ShortProps = Episode1Props & {short: number; episode?: number};
const BLUE = '#3F7BEA', INK = '#2B2440', CREAM = '#FFF8EC';
const EN_FONT = '"Noto Sans", "DejaVu Sans", sans-serif';

export const Short: React.FC<ShortProps> = ({short, episode: epNo = 1, ...ep}) => {
  const {shorts, series, cues, crop, Episode} = KITS[epNo];
  const s = shorts.find(x => x.id === short);
  if (!s) throw new Error(`No Short ${short}`);
  const fps = SHORT_FPS, coldFrames = Math.round(coldSeconds(s) * fps), rawFrame = useCurrentFrame();
  const inCold = rawFrame < coldFrames, frame = rawFrame - coldFrames;  // the clip proper starts after the cold open
  const clipFrames = Math.round((s.to - s.from) * fps), fromFrame = Math.round(s.from * fps);
  const inClip = frame < clipFrames;
  const open = openOf(s);
  const t = inCold ? open![0] + rawFrame / fps : inClip ? s.from + frame / fps : s.poster;  // episode time (the poster frame in the outro)
  const voice = useMemo(() => ep.timing ? voiceFromTiming(ep.timing) : undefined, [ep.timing]);
  const left = crop(t, voice);
  const cue = inClip ? cues.find(c => t >= c.start && t < c.end) : undefined;
  const outro = inClip ? 0 : Math.min(1, (frame - clipFrames) / (0.35 * fps));
  const episode = <Episode {...ep} captions={false} musicWindow={[s.from, s.to]} />;
  return (
    <AbsoluteFill style={{background: CREAM}}>
      {/* the episode, scaled to VIDEO_H and cropped to the action */}
      <div style={{position: 'absolute', left: 0, top: VIDEO_TOP, width: SHORT_W, height: VIDEO_H, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left, top: 0, width: 1920, height: 1080, transform: `scale(${SCALE})`, transformOrigin: '0 0'}}>
          {inCold && open ? <Sequence from={-Math.round(open[0] * fps)} durationInFrames={Math.round(open[0] * fps) + coldFrames} layout="none">
            <Episode {...ep} captions={false} musicWindow={open} />
          </Sequence> : null}
          {inCold ? null : <Sequence from={coldFrames - fromFrame} durationInFrames={fromFrame + clipFrames} layout="none">{episode}</Sequence>}
          {inClip ? null : <Freeze frame={Math.round(s.poster * fps)}><Episode {...ep} captions={false} silent /></Freeze>}
        </div>
      </div>
      {/* header: series label and this Short's hook */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: VIDEO_TOP, background: `linear-gradient(180deg, #5B8DEF 0%, ${BLUE} 100%)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 34, boxSizing: 'border-box'}}>
        <div style={{fontFamily: EN_FONT, fontWeight: 800, fontSize: 34, letterSpacing: '0.12em', color: '#FFD84D'}}>{series.label} · {series.level.toUpperCase()}</div>
        <div style={{fontFamily: EN_FONT, fontWeight: 900, fontSize: 62, lineHeight: 1.15, color: '#fff', textAlign: 'center', marginTop: 14, padding: '0 40px', textShadow: `0 4px 0 ${INK}`}}>{s.hook}</div>
      </div>
      {/* captions under the scene (the episode's own bilingual cues) */}
      {cue ? <div style={{position: 'absolute', left: 0, right: 0, top: VIDEO_TOP + VIDEO_H + 44, display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', width: 1070, height: 480, flex: 'none', transform: 'scale(0.95)', transformOrigin: '50% 0'}}><Caption cue={cue} t={t} top /></div>
      </div> : null}
      {/* flash opening: a quick white flash where the payoff teaser joins the clip */}
      {s.flash && Math.abs(frame) < 5 ? <AbsoluteFill style={{background: '#FFFFFF', opacity: (1 - Math.abs(frame + 0.5) / 5) * 0.85}} /> : null}
      {/* closing card */}
      {inClip ? null : <AbsoluteFill style={{background: `rgba(43,36,64,${0.55 * outro})`, alignItems: 'center', justifyContent: 'center'}}>
        <div style={{opacity: outro, transform: `scale(${0.9 + 0.1 * outro})`, background: CREAM, borderRadius: 48, padding: '56px 70px', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.3)'}}>
          <div style={{fontFamily: EN_FONT, fontWeight: 900, fontSize: 64, color: INK, lineHeight: 1.15}}>{series.outro}</div>
          <div style={{fontFamily: EN_FONT, fontWeight: 800, fontSize: 44, color: BLUE, marginTop: 18}}>{series.story}</div>
          <div style={{fontFamily: JA_FONT, fontWeight: 700, fontSize: 34, color: '#8A8078', marginTop: 14}}>Part {s.id} of {shorts.length}</div>
        </div>
      </AbsoluteFill>}
    </AbsoluteFill>
  );
};
export const shortDuration = (id: number, episode = 1) => { const s = KITS[episode].shorts.find(x => x.id === id)!; return Math.round((coldSeconds(s) + s.to - s.from + OUTRO) * SHORT_FPS); };
