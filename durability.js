import {stats} from './statdata.js';
export const components=[['hp','Ruby Crystal',400,[150,0,0]],['ar','Cloth Armor',300,[0,15,0]],['mr','Null-Magic Mantle',400,[0,0,20]]];
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
export const sumStats=(v,items)=>items.reduce((a,k)=>a.map((n,i)=>n+(stats[k]?.[i]||0)),v);
export const baseStats=(level,items,shard)=>{
 const n=level-1,g=n*(.7025+.0175*n);
 return sumStats([645+104*g+(shard==='Flat'?65:shard==='Scaling'?10*level:0),37+4.2*g,32+2.05*g],items);
};
const normalized=values=>values.map(x=>x/(values.reduce((a,b)=>a+b,0)||1));
// A recap shows actual damage taken, after mitigation. Freeze the reconstructed
// pre-mitigation mix at the stats where the recap was entered.
export const undoRecap=([,a,m],split)=>normalized([split[0]*(1+a/100),split[1]*(1+m/100),split[2]]);
export const taken=([,a,m],raw)=>[raw[0]/(1+a/100),raw[1]/(1+m/100),raw[2]];
export const incoming=(s,mag)=>s.phase==='live'&&s.defense?.split?.length===3?s.defense.split:[1-mag,mag,0];
export function effective(v,raw,shield=0,vis=false){
 return v[0]*(1+shield*(vis?1.25:1))/taken(v,raw).reduce((p,q)=>p+q,0);
}
export function defense(s,mag,items,shard,config=s.phase==='live'?s.defense:s.forecast){
 const live=s.phase==='live',leg=items.filter(k=>!['merc','steel','swift','sorc'].includes(k)).length;
 const level=clamp(config?.level||(live?Math.min(18,Math.round(6+3*leg)):11),1,18);
 const estimate=baseStats(level,items,shard);
 const manual=live&&config?.current?.length===3;
 const oldBonuses=sumStats([0,0,0],config?.anchor||[]);
 const vector=manual?sumStats(config.current.map((v,i)=>v-oldBonuses[i]),items).map((v,i)=>Math.max(i?0:1,v)):estimate;
 const shield=config?.shield ? .3 : 0,vis=items.includes('vis');
 const raw=live&&config?.split?.length===3?config.split:[1-mag,mag,0];
 const recap=normalized(taken(vector,raw));
 const ehp=effective(vector,raw,shield,vis);
 const plus=(bonus,cost,extraVis)=>{const gain=effective(vector.map((n,i)=>n+bonus[i]),raw,shield,extraVis||vis)-ehp;return {gain,rate:gain*100/cost}};
 const comp=components.map(([id,name,gold,vec])=>({id,name,gold,...plus(vec,gold,false)})).sort((a,b)=>b.rate-a.rate);
 const bestRes=comp.find(x=>x.id!=='hp');
 const threshold=bestRes.rate>0?vector[0]*comp.find(x=>x.id==='hp').rate/bestRes.rate:null;
 const item=(k,cost)=>plus(stats[k],cost,k==='vis');
 return {item,comp,bestRes,threshold,level,vector,recap,raw,estimate,ehp,shield,manual,items,vis};
}
