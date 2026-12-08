export type MouthShape='a'|'i'|'u'|'e'|'o'|'closed';
export type MouthCue={start:number;end:number;shape:MouthShape};
export type DialogueLine={id:number;speaker:string;ja:string;en:string;start:number;end:number;audio:string;mouth:MouthCue[]};
export function activeLine(lines:DialogueLine[],t:number){return lines.find(l=>t>=l.start&&t<l.end);}
export function mouthAt(lines:DialogueLine[],speaker:string,t:number):MouthShape{
 const l=activeLine(lines,t);if(!l||l.speaker!==speaker)return 'closed';
 const local=t-l.start;return l.mouth.find(m=>local>=m.start&&local<m.end)?.shape??'closed';
}
export function validateDialogue(lines:DialogueLine[],duration:number){
 let previous=0;
 for(const l of lines){if(!Number.isFinite(l.start)||!Number.isFinite(l.end)||l.start<previous||l.end<=l.start||l.end>duration)throw new Error('Invalid dialogue timing: '+l.id);previous=l.end;for(const m of l.mouth){if(m.start<0||m.end<=m.start||m.end>l.end-l.start+.001)throw new Error('Invalid mouth timing: '+l.id);}}
}
