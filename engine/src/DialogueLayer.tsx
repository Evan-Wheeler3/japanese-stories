import React from 'react';
import {Audio,Sequence,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {activeLine,type DialogueLine} from './dialogue';
export const DialogueLayer:React.FC<{lines:DialogueLine[];folder:string;mode?:'ja'|'bilingual'|'none'}>=({lines,folder,mode='bilingual'})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig(),line=activeLine(lines,f/fps);
 return <>{lines.map(l=><Sequence key={l.id} from={Math.round(l.start*fps)} durationInFrames={Math.max(1,Math.ceil((l.end-l.start)*fps))}><Audio src={staticFile(folder+'/'+l.audio)}/></Sequence>)}{line&&mode!=='none'&&<div style={{position:'absolute',bottom:36,left:120,right:120,textAlign:'center',background:'rgba(255,250,240,.94)',borderRadius:20,padding:18,color:'#393532',fontFamily:'Hiragino Sans, Noto Sans CJK JP, sans-serif'}}><div style={{fontSize:54,fontWeight:700}}>{line.ja}</div>{mode==='bilingual'&&<div style={{fontSize:32}}>{line.en}</div>}</div>}</>;
};
