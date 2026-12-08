export type HumanDesign={id:string;name:string;shirt:string;hair:string;skin:string;trousers:string;hairStyle:'short'|'bob'|'cap'|'bun';scale:number};
export const cast:Record<string,HumanDesign>={
 haru:{id:'haru',name:'Haru',shirt:'#7895B2',hair:'#393532',skin:'#EBC2A0',trousers:'#49484A',hairStyle:'short',scale:1},
 yui:{id:'yui',name:'Yui',shirt:'#E6BA69',hair:'#684B39',skin:'#F0C9AA',trousers:'#66584E',hairStyle:'bob',scale:.95},
 ken:{id:'ken',name:'Ken',shirt:'#94AE8D',hair:'#393532',skin:'#DDB18D',trousers:'#49484A',hairStyle:'cap',scale:1.04},
 hana:{id:'hana',name:'Hana',shirt:'#B4A0C9',hair:'#A6A1A0',skin:'#EBC2A0',trousers:'#66584E',hairStyle:'bun',scale:.9}
};
export const momo={id:'momo',name:'Momo',fur:'#D99A65',cream:'#F6EDDE'};
