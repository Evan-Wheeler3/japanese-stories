import type {Pose} from './Character';
import {ease} from './motion';
export const neutral:Pose={leftShoulder:10,leftElbow:0,rightShoulder:-10,rightElbow:0,head:0,blink:0,mouth:0,worry:0,breath:0};
export const gestures:Record<string,Partial<Pose>>={
 neutral:{},question:{leftShoulder:48,leftElbow:-65,head:8},point:{rightShoulder:-85,rightElbow:0},wave:{rightShoulder:-145,rightElbow:45},search:{head:-12,leftShoulder:25,rightShoulder:-25},surprise:{leftShoulder:45,rightShoulder:-45,leftElbow:-30,rightElbow:30,mouth:.8,worry:.4},worry:{head:8,worry:1},relief:{head:-5,mouth:.2,worry:0},bow:{head:22}
};
export function blend(a:Pose,b:Pose,t:number):Pose{
 const u=ease(t);return Object.fromEntries((Object.keys(a) as (keyof Pose)[]).map(k=>[k,a[k]+(b[k]-a[k])*u])) as Pose;
}
export function gesture(name:string,progress:number):Pose{
 if(!(name in gestures))throw new Error('Unknown gesture: '+name);
 return blend(neutral,{...neutral,...gestures[name]},progress);
}
export function idle(p:Pose,t:number,phase=0):Pose{
 const s=t+phase;return {...p,breath:Math.sin(s*2.5)*1.8,blink:Math.max(p.blink,Math.max(0,1-Math.abs(s%3.7-2.8)/.12))};
}
