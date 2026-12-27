import {plan,bootKeys,firstKeys,ITEMS,incompat} from './engine.js';
export function preview(s,p,base,k){
 const index=p.path.indexOf(base);
 if(!ITEMS[k]||index<0||p.owned.includes(base)||p.owned.includes(k)||base===k||bootKeys.includes(base)!==bootKeys.includes(k))return null;
 if(base===p.first&&firstKeys.includes(k)&&!p.done.length)return {...plan({...s,force:k}),trial:{base,k,index}};
 const path=[...p.path];
 const other=path.indexOf(k);
 if(other!==-1)path[other]=base;
 path[index]=k;
 if(path.some((x,i)=>path.slice(i+1).some(y=>incompat(x,y))))return null;
 const first=path.find(x=>!bootKeys.includes(x)),boot=path.find(x=>bootKeys.includes(x));
 if(!p.done.length&&!firstKeys.includes(first))return null;
 const next=path.find(x=>!p.owned.includes(x))||null;
 return {...p,trial:{base,k,index},path,next,first,boot,swaps:[],tiebreak:null,total:path.reduce((n,x)=>n+ITEMS[x][1],0)};
}
// Register each incompatibility once so the most recent observation wins.
const conflicts=[['brawl','short'],['hp','lowhp'],['anti','heal'],
 ...['peel','gap','kite','burst','cc','slow','brawl'].map(k=>['safe',k]),
 ...['kite','gap'].map(k=>['stick',k])];
export function toggleFlag(active,key){
 if(active.includes(key))return active.filter(k=>k!==key);
 return [...active.filter(k=>!conflicts.some(pair=>pair.includes(key)&&pair.includes(k))),key];
}
// Watching is informational. Only a confirmed priority receives extra weight.
export function watchEnemy(s,id){
 if(id&&!s.draft.slice(5).includes(id))return s;
 return {...s,watch:id===s.watch?'':id,fed:''};
}
export function prioritize(s){
 if(!s.watch||!s.draft.slice(5).includes(s.watch))return s;
 return {...s,fed:s.fed===s.watch?'':s.watch};
}
const choices={
 ryl:['dusk','rift','rocket'],rift:['dusk','liand','ryl'],liand:['rift','dusk','ryl'],dusk:['ryl','rift','gun'],gun:['ryl','dusk','rift'],rocket:['ryl','dusk','rift'],
 force:['vis','kaenic','jak'],vis:['force','kaenic','jak'],kaenic:['force','vis','banshee'],jak:['vis','zhon','force'],unend:['zhon','dead','rand'],
 dead:['zhon','rand','jak'],rand:['zhon','dead','jak'],zhon:['rand','dead','jak'],thorn:['morello','zhon','rand'],morello:['thorn','blood','rift'],blood:['void','rift','liand'],void:['blood','cap','rift']
};
export function suggested(p,k,pref){
 const seen=new Set([k,...p.owned]);
 const options=bootKeys.includes(k)?bootKeys:[pref,...(k===p.first?p.alt.slice(0,2):[]),...(choices[k]||[]),...(p.burn.later?['liand']:[]),...(p.gunLater?['gun']:[]),'rift','dusk','ryl','jak','zhon','force'];
 return [...new Set(options.filter(x=>x&&!seen.has(x)))].slice(0,3);
}
export function burnDamage(hp,mr,duration=3){
 return hp>0&&mr>=0&&duration>0&&[hp,mr,duration].every(Number.isFinite) ? .02*hp*duration*100/(100+mr):null;
}
function getTime(v){
 const m=String(v).trim().match(/^(\d{1,3})(?::([0-5]\d))?$/);
 return m?Number(m[1])+Number(m[2]||0)/60:null;
}
export function review(d,total,start,finish){
 const number=x=>Number(String(x).replace(/,/g,'').toLowerCase().replace(/^(\d+(?:\.\d+)?)k$/,(_,k)=>String(+k*1000)));
 const dealt=number(d),all=number(total),from=getTime(start),to=getTime(finish);
 if(!String(d).trim()||!Number.isFinite(dealt)||dealt<0)return {};
 const share=all>0&&Number.isFinite(all)&&dealt<=all?100*dealt/all:null;
 const minutes=from!==null&&to!==null&&to>from?to-from:null;
 return {share,minutes,rate:minutes?dealt/minutes:null,invalidTime:!!(start&&finish&&!minutes),invalidTotal:!!(total&&share===null)};
}
