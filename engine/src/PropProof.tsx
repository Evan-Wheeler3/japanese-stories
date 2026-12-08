import React from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {Apartment,apartmentAnchors as a} from './Apartment';
import {Prop} from './Props';
import {Momo} from './Momo';
import {track} from './motion';
export const PropProof:React.FC=()=>{
const frame=useCurrentFrame(),{fps}=useVideoConfig(),t=frame/fps;
const lift=track(t,[{t:0,v:0},{t:5,v:0},{t:7,v:1},{t:10,v:1}]);
const bag=track(t,[{t:0,v:0},{t:1,v:0},{t:3,v:1},{t:4,v:1},{t:5,v:0}]);
return <AbsoluteFill><svg viewBox="0 0 1920 1080" width="100%" height="100%"><Apartment/><Prop kind="keys" x={a.desk.x} y={a.desk.y} scale={.65}/><Prop kind="notebook" x={1500} y={565}/><Prop kind="pen" x={a.chairUnder.x} y={a.chairUnder.y}/><Prop kind="bag" {...a.bag} open={bag}/><Prop kind="wallet" x={a.blanket.x} y={a.blanket.y+5} visible={lift>.25}/><Prop kind="blanket" {...a.blanket} y={a.blanket.y-90*lift} open={lift}/><Momo x={track(t,[{t:0,v:850},{t:4,v:850},{t:6,v:480},{t:10,v:480}])} y={890} t={t}/></svg><div style={{position:'absolute',top:24,left:30,fontSize:24}}>PROP STATE PROOF · silent draft</div></AbsoluteFill>;
};
