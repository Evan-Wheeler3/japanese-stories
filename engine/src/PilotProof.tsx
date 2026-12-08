import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {Character} from './Character';
import {track} from './motion';
const cues=[{a:0,b:4,ja:'お腹がすいたなあ。',en:"I'm hungry."},{a:4,b:8,ja:'コンビニに行こう。',en:"I'll go to the convenience store."},{a:8,b:11,ja:'携帯、鍵、財布……。',en:'Phone, keys, wallet…'},{a:11,b:15,ja:'あれ？ 財布がない！',en:'Huh? My wallet is missing!'}];
export const PilotProof:React.FC=()=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),t=frame/fps;
 const k=(values:[number,number][])=>track(t,values.map(([t,v])=>({t,v})));
 const cue=cues.find(c=>t>=c.a&&t<c.b);
 const blink=Math.max(0,1-Math.abs((t%3.7)-2.8)/.12);
 const pose={leftShoulder:k([[0,10],[1,-35],[3,-35],[5,10],[9,15],[12,48],[15,35]]),leftElbow:k([[0,0],[1,-75],[3,-75],[5,0],[12,-35],[15,-20]]),rightShoulder:k([[0,-10],[5,-10],[7,-65],[9,-65],[11,-10],[12,-48],[15,-35]]),rightElbow:k([[0,0],[7,45],[9,45],[11,0],[12,35],[15,20]]),head:k([[0,0],[2,8],[4,0],[9,-12],[11,0],[12,10],[15,-8]]),blink,mouth:0,worry:k([[0,0],[10.8,0],[12,1],[15,1]]),breath:Math.sin(t*2.5)*1.8};
 return <AbsoluteFill style={{backgroundColor:'#F6EDDE',fontFamily:'Hiragino Sans, Noto Sans CJK JP, sans-serif'}}><svg viewBox="0 0 1920 1080" width="100%" height="100%"><rect width="1920" height="760" fill="#E8E1D3"/><rect y="760" width="1920" height="320" fill="#C8B49B"/><rect x="130" y="100" width="410" height="330" rx="12" fill="#B5D6DF" stroke="#FAF5EA" strokeWidth="22"/><path d="M335 100 V430 M130 265 H540" stroke="#FAF5EA" strokeWidth="12"/><rect x="1160" y="590" width="490" height="40" rx="12" fill="#A47E59"/><path d="M1200 630 V890 M1610 630 V890" stroke="#806044" strokeWidth="30"/><rect x="1350" y="565" width="70" height="25" rx="6" fill="#49484A"/><Character x={k([[0,760],[4,760],[8,990],[15,990]])} y={890} scale={2} pose={pose}/></svg><div style={{position:'absolute',top:24,left:30,fontSize:24,color:'#393532'}}>SILENT MOTION PROOF · draft timing</div>{cue&&<div style={{position:'absolute',bottom:36,left:120,right:120,textAlign:'center',background:'rgba(255,250,240,.94)',borderRadius:20,padding:18,color:'#393532'}}><div style={{fontSize:54,fontWeight:700}}>{cue.ja}</div><div style={{fontSize:32}}>{cue.en}</div></div>}</AbsoluteFill>;
};