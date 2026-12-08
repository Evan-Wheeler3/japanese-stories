export const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export const ease=(v:number)=>{const t=clamp(v);return t*t*t*(t*(t*6-15)+10);};
export type Key={t:number;v:number};
export function track(t:number,keys:Key[]):number {
 if(!keys.length) throw new Error('Empty motion track');
 if(t<=keys[0].t)return keys[0].v;
 for(let i=1;i<keys.length;i++){const a=keys[i-1],b=keys[i];if(b.t<=a.t)throw new Error('Unordered keys');if(t<=b.t)return a.v+(b.v-a.v)*ease((t-a.t)/(b.t-a.t));}
 return keys[keys.length-1].v;
}
