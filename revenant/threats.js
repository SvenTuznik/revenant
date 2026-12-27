// Levels are coaching rules for the current match, never a win probability.
// An unmarked opponent retains the original estimate for their role and items.
export const levels={
 none:{label:'No threat',short:'No threat',rank:0,weight:0},
 medium:{label:'Medium threat',short:'Medium',rank:2,weight:1.6},
 big:{label:'Big threat',short:'Big',rank:3,weight:3.2},
 carry:{label:'Sole hypercarry',short:'Sole carry',rank:4,weight:1}
};
export const automatic={label:'Auto',rank:1,weight:1};
export function readRatings(s){
 const clean={};
 let carry=false;
 for(const id of s.draft.slice(5)){
  if(!id)continue;
  const level=s.threats?.[id];
  if(typeof level!=='string'||!Object.hasOwn(levels,level))continue;
  clean[id]=level==='carry'&&carry?'big':level;
  if(level==='carry')carry=true;
 }
 // Import saved drafts from the single-priority version of the planner.
 if(!Object.keys(clean).length&&s.fed&&s.draft.slice(5).includes(s.fed))clean[s.fed]='big';
 return clean;
}
export function rateThreat(s,id,level){
 if(!id||!s.draft.slice(5).includes(id)||!Object.hasOwn(levels,level))return s;
 const threats=readRatings(s);
 if(threats[id]===level)delete threats[id];
 else{
  if(level==='carry')for(const key of Object.keys(threats))if(threats[key]==='carry')threats[key]='big';
  threats[id]=level;
 }
 const state={...s,threats};
 delete state.fed;
 return state;
}
export function watchEnemy(s,id){
 if(id&&!s.draft.slice(5).includes(id))return s;
 return {...s,watch:id===s.watch?'':id};
}
// Keep every enemy's kit available for teamplay and CC. Only weight damage
// and defensive priorities. A sole carry gets at least four times the rest
// of the team's combined damage weight, even if queued as support.
export function threatProfile(foes){
 const carry=foes.find(x=>x.level==='carry');
 const big=foes.filter(x=>x.level==='big');
 if(carry){
  const rest=foes.reduce((sum,x)=>sum+(x===carry?0:x.weight),0);
  carry.weight=Math.max(4*rest,1);
 }
 const focus=carry?[carry]:big;
 const summary=carry?carry.name+' is the sole hypercarry. ':
  big.length===1?big[0].name+' is a big threat. ':
  big.length>1?big.slice(0,-1).map(x=>x.name).join(', ')+' and '+big.at(-1).name+' are big threats. ':'';
 return {carry,focus,summary};
}
