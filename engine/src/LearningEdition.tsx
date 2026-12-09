import React from 'react';
import {AbsoluteFill,Sequence,useCurrentFrame,useVideoConfig} from 'remotion';
import {FullPilot,type PilotProps} from './FullPilot';

export type Segment={kind:'story';mode:'ja'|'bilingual'|'none'}|{kind:'recall';seconds:number;prompt:string;answer:string;revealSeconds:number};
export type LearningProps=PilotProps & {segments:Segment[]};
export const defaultSegments:Segment[]=[{kind:'story',mode:'bilingual'}];
export function segmentFrames(s:Segment,fps:number){
 if(s.kind==='story')return 300*fps;
 if(s.kind!=='recall'||!Number.isFinite(s.seconds)||!Number.isFinite(s.revealSeconds)||s.seconds<=0||s.revealSeconds<=0||s.revealSeconds>=s.seconds||!s.prompt.trim()||!s.answer.trim())throw new Error('Invalid recall segment');
 const total=Math.round(s.seconds*fps),reveal=Math.round(s.revealSeconds*fps);
 if(reveal<1||reveal>=total)throw new Error('Recall must have distinct question and answer frames');
 return total;
}
export function editionFrames(segments:Segment[],fps:number){
 if(!segments.length)throw new Error('At least one lesson segment required');
 return segments.reduce((n,s)=>n+segmentFrames(s,fps),0);
}
const Recall:React.FC<{segment:Extract<Segment,{kind:'recall'}>}>=({segment})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 return <AbsoluteFill style={{background:'#F6EDDE',color:'#393532',alignItems:'center',justifyContent:'center',fontFamily:'Noto Sans CJK JP, sans-serif',padding:120,textAlign:'center',gap:40}}><div style={{fontSize:36}}>RECALL</div><div style={{fontSize:64}}>{segment.prompt}</div>{f>=Math.round(segment.revealSeconds*fps)&&<div style={{fontSize:72,fontWeight:700}}>{segment.answer}</div>}</AbsoluteFill>;
};
export const LearningEdition:React.FC<LearningProps>=({segments,...pilot})=>{
 const {fps}=useVideoConfig();editionFrames(segments,fps);let offset=0;
 return <AbsoluteFill>{segments.map((s,i)=>{const duration=segmentFrames(s,fps),from=offset;offset+=duration;return <Sequence key={i} from={from} durationInFrames={duration}>{s.kind==='story'?<FullPilot {...pilot} mode={s.mode}/>:<Recall segment={s}/>}</Sequence>;})}</AbsoluteFill>;
};
