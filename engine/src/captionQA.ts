import type {DialogueLine} from './dialogue';
export type Keyword={ja:string;en:string;reading?:string};
export type CaptionCue={id:number;start:number;end:number;ja:string;en:string;romaji?:string;keywords?:Keyword[]};
export type Finding={id:number;severity:'error'|'warning';code:string;message:string};
export type ReadingPolicy={minimumSeconds:number;jaCharsPerSecond:number;englishWordsPerSecond:number;romajiWordsPerSecond:number};
export const draftPolicy:ReadingPolicy={minimumSeconds:3,jaCharsPerSecond:5,englishWordsPerSecond:2.5,romajiWordsPerSecond:2.5};
const words=(s:string)=>s.trim().split(/\s+/).filter(Boolean).length;
const chars=(s:string)=>Array.from(s.replace(/[\s\p{P}]/gu,'')).length;
export function readingSeconds(c:CaptionCue,p=draftPolicy){
 return Math.max(p.minimumSeconds,chars(c.ja)/p.jaCharsPerSecond+words(c.en)/p.englishWordsPerSecond+words(c.romaji??'')/p.romajiWordsPerSecond);
}
export function auditCaptions(cues:CaptionCue[],lines:DialogueLine[],duration:number,p=draftPolicy):Finding[]{
 if(!Number.isFinite(duration)||duration<=0||Object.values(p).some(n=>!Number.isFinite(n)||n<=0))throw new Error('Invalid caption QA configuration');
 const out:Finding[]=[],seen=new Set<number>(),dialogueIds=new Set<number>();let last=0;
 const add=(id:number,severity:Finding['severity'],code:string,message:string)=>out.push({id,severity,code,message});
 for(const l of lines){if(dialogueIds.has(l.id))add(l.id,'error','duplicate-dialogue','Duplicate dialogue ID');dialogueIds.add(l.id);if(!Number.isFinite(l.start)||!Number.isFinite(l.end)||l.start<0||l.end<=l.start||l.end>duration)add(l.id,'error','dialogue-timing','Invalid dialogue window');}
 for(const c of cues){
 if(seen.has(c.id))add(c.id,'error','duplicate','Duplicate caption ID');seen.add(c.id);
 if(!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<last||c.end<=c.start||c.end>duration)add(c.id,'error','timing','Invalid or overlapping caption window');
 if(Number.isFinite(c.end))last=Math.max(last,c.end);
 if(!c.ja.trim()||!c.en.trim())add(c.id,'error','text','Missing Japanese or English text');
 const l=lines.find(l=>l.id===c.id);
 if(!l)add(c.id,'error','audio','No matching dialogue line');
 else {if(c.ja!==l.ja||c.en!==l.en)add(c.id,'error','transcript','Caption differs from dialogue transcript');if(c.start>l.start+.034||c.end<l.end-.034)add(c.id,'error','sync','Caption does not cover spoken line');}
 const need=readingSeconds(c,p);if(c.end-c.start<need)add(c.id,'warning','reading-time','Suggested hold '+need.toFixed(1)+'s; actual '+(c.end-c.start).toFixed(1)+'s');
 if(!c.keywords?.length)add(c.id,'warning','keyword-review','No keyword emphasis specified; confirm whether needed');
 for(const k of c.keywords??[])if(!k.ja.trim()||!k.en.trim()||!c.ja.includes(k.ja)||!c.en.toLocaleLowerCase('en').includes(k.en.toLocaleLowerCase('en')))add(c.id,'error','keyword','Keyword must match visible Japanese and English text');
 }
 for(const l of lines)if(!seen.has(l.id))add(l.id,'error','missing-caption','Dialogue has no caption');
 return out;
}
