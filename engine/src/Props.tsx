import React from 'react';
export type PropKind='wallet'|'keys'|'phone'|'bag'|'blanket'|'pen'|'notebook'|'sock'|'plate';
export type PropState={kind:PropKind;x:number;y:number;scale?:number;rotation?:number;open?:number;visible?:boolean};
export const Prop:React.FC<PropState>=({kind,x,y,scale=1,rotation=0,open=0,visible=true})=>{
 if(!visible)return null;
 const u=Math.max(0,Math.min(1,open));
 const art:Record<PropKind,React.ReactNode>={
 wallet:<><rect x="-43" y="-27" width="86" height="54" rx="8" fill="#80583F"/><path d="M-35 -19 H35 V19 H-35 Z" fill="none" stroke="#B98B63" strokeWidth="2"/><rect x="18" y="-8" width="29" height="16" rx="5" fill="#A47E59"/><circle cx="30" r="3" fill="#E6BA69"/></>,
 keys:<><circle cx="-19" cy="-8" r="12" fill="none" stroke="#858B8D" strokeWidth="6"/><path d="M-7 -8 L33 14 L29 22 L19 17 L15 23 L-12 5" fill="#AAB0B2"/><rect x="-34" y="-22" width="25" height="22" rx="7" fill="#49484A"/></>,
 phone:<><rect x="-25" y="-43" width="50" height="86" rx="9" fill="#393532"/><rect x="-20" y="-36" width="40" height="68" rx="4" fill="#7895B2"/></>,
 bag:<><path d="M-22 -63 Q0 -84 22 -63" fill="none" stroke="#536B58" strokeWidth="10"/><rect x="-54" y="-60" width="108" height="120" rx="25" fill="#94AE8D"/><rect x="-42" y="15" width="84" height="35" rx="10" fill="#718E77"/><ellipse cy="-35" rx="45" ry={5+20*u} fill="#393532"/><path d={`M-48 -35 Q0 ${-60-30*u} 48 -35`} stroke="#536B58" strokeWidth="8" fill="none"/></>,
 blanket:<><path d={`M-100 15 Q-65 ${-20-65*u} 0 ${-8-90*u} Q60 -25 100 15 L85 43 H-90 Z`} fill="#B4A0C9"/><path d={`M-80 18 Q-20 ${-10-60*u} 60 18`} stroke="#9983B1" strokeWidth="5" fill="none"/></>,
 pen:<><rect x="-40" y="-5" width="70" height="10" rx="3" fill="#7895B2"/><path d="M30 -5 L44 0 L30 5 Z" fill="#393532"/></>,
 notebook:<><rect x="-45" y="-34" width="90" height="68" rx="4" fill="#E6BA69"/><path d="M-34 -34 V34" stroke="#80583F" strokeWidth="5"/><rect x="-15" y="-18" width="43" height="17" rx="3" fill="#F6EDDE"/></>,
 sock:<path d="M-20 -42 H15 V10 Q45 8 45 28 Q45 44 20 44 H-10 Q-25 44 -25 25 Z" fill="#7895B2"/>,
 plate:<><ellipse rx="64" ry="25" fill="#FAF5EA" stroke="#C8B49B" strokeWidth="4"/><ellipse rx="44" ry="16" fill="none" stroke="#E8E1D3" strokeWidth="3"/></>
 };
 return <g transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}>{art[kind]}</g>;
};
