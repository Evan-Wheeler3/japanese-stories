import React from 'react';
import {momo} from './cast';
export const Momo:React.FC<{x:number;y:number;scale?:number;t:number;alert?:number}>=({x,y,scale=1,t,alert=0})=><g transform={`translate(${x} ${y}) scale(${scale})`}>
<ellipse cy="3" rx="70" ry="10" fill="#393532" opacity=".12"/>
<g transform={`translate(48 -35) rotate(${Math.sin(t*2)*12})`}><path d="M0 0 Q65 5 52 -58" fill="none" stroke={momo.fur} strokeWidth="18" strokeLinecap="round"/></g>
<ellipse cx="15" cy="-37" rx="56" ry="36" fill={momo.fur}/><ellipse cx="5" cy="-22" rx="34" ry="18" fill={momo.cream}/>
<g transform={`translate(-42 -62) rotate(${-alert*8})`}><path d="M-37 -12 L-35 -54 L-8 -31 M12 -31 L38 -54 L39 -9" fill={momo.fur}/><ellipse rx="43" ry="35" fill={momo.fur}/><ellipse cy="13" rx="25" ry="17" fill={momo.cream}/>{[-1,1].map(s=><ellipse key={s} cx={s*16} cy="-3" rx="3.5" ry={Math.max(.7,5*(1-Math.max(0,1-Math.abs(t%4-3)/.12)))} fill="#393532"/>)}<path d="M-4 8 H4 L0 12 Z" fill="#805B55"/></g>
{[-25,38].map(v=><rect key={v} x={v-12} y="-17" width="24" height="17" rx="8" fill={momo.fur}/>)}</g>;
