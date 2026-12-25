import {stats} from './statdata.js';
export function interval(p,n){
 const z=1.96,x=p/100,a=1+z*z/n,b=x+z*z/(2*n),c=z*Math.sqrt((x*(1-x)+z*z/(4*n))/n);
 return [Math.max(0,100*(b-c)/a),Math.min(100,100*(b+c)/a)];
}
export const band=g=>g< -300?0:g>300?2:1;
export function validate(d){
 if(d?.version!==1||!['16.23','16.24'].includes(d.patch)||!Array.isArray(d.rows)||d.rows.length===0||d.rows.length>20000)throw Error('Expected a nonempty collector export of up to 20,000 games.');
 const gold=g=>Number.isInteger(g)&&Math.abs(g)<100000;
 for(const r of d.rows){
  if(!Array.isArray(r)||r.length<4||r.length>6||!Number.isInteger(r[0])||r[0]<0||![0,1].includes(r[1])||!gold(r[2]))throw Error('Invalid observation.');
  let prev=6;
  for(const v of r.slice(3)){
   if(!Array.isArray(v)||v.length!==3||!(v[0]==='other'||Object.hasOwn(stats,v[0]))||!Number.isInteger(v[1])||v[1]<prev||v[1]>200||v[2]!=null&&!gold(v[2]))throw Error('Invalid item row.');
   prev=v[1];
  }
 }
 return d.rows;
}
const mean=a=>a.reduce((p,q)=>p+q,0)/a.length;
const logistic=x=>1/(1+Math.exp(-x));
const center=g=>Math.min(6,Math.max(-6,g/1000));
function fit(rows){
 let a=0,b=0;
 // Regularized logistic regression restricted to one pre-purchase predictor.
 for(let k=0;k<15;k++){
  let ga=-.1*a,gb=-2*b,aa=.1,ab=0,bb=2;
  for(const {w,g} of rows){
   const x=center(g),p=logistic(a+b*x),v=p*(1-p);
   ga+=w-p;gb+=(w-p)*x;aa+=v;ab+=x*v;bb+=v*x*x;
  }
  const det=aa*bb-ab*ab;
  a+=(bb*ga-ab*gb)/det;b+=(aa*gb-ab*ga)/det;
 }
 return g=>logistic(a+b*center(g));
}
export function heldOut(rows){
 const ids=[...new Set(rows.map(r=>r.p))];
 if(ids.length<4||rows.length<30)return null;
 const groups=Math.min(20,ids.length),fold=new Map(ids.map((k,i)=>[k,i%groups]));
 let err=0,base=0;
 for(let i=0;i<groups;i++){
  const train=rows.filter(x=>fold.get(x.p)!==i);
  const predict=fit(train),constant=mean(train.map(x=>x.w));
  for(const row of rows)if(fold.get(row.p)===i){
   row.est=predict(row.g);err+=(row.w-row.est)**2;base+=(row.w-constant)**2;
  }
 }
 return {n:rows.length,brier:err/rows.length,baseline:base/rows.length};
}
function info(a){
 const players=new Map;
 for(const v of a)players.set(v.p,1+(players.get(v.p)||0));
 const counts=[...players.values()].sort((a,b)=>b-a);
 return {n:a.length,w:a.reduce((s,x)=>s+x.w,0),players:players.size,top:counts[0]||0,two:counts.slice(0,2).reduce((s,x)=>s+x,0)};
}
function sample(data,slot,early=false){
 const rows=data.filter(r=>r[slot+3]&&(early||r[slot+3][0]!=='other'&&r[slot+3][2]!=null)).map(r=>({p:r[0],w:r[1],k:r[slot+3][0],g:early?r[2]:r[slot+3][2]}));
 const validation=heldOut(rows),items={};
 for(const k of new Set(rows.map(r=>r.k))){
  const set=rows.filter(r=>r.k===k).sort((a,b)=>a.g-b.g),q=info(set);
  const n=q.n;
  q.gold=(set[Math.floor((n-1)/2)].g+set[Math.floor(n/2)].g)/2;
  q.states=[0,1,2].map(i=>info(set.filter(x=>band(x.g)===i)));
  if(n>=50&&q.players>=8&&q.top*4<=n&&validation&&validation.brier<validation.baseline)q.expected=mean(set.map(x=>x.est));
  items[k]=q;
 }
 return {items,validation,all:info(rows)};
}
export function analyze(rows){
 return {games:rows.length,players:info(rows.map(r=>({p:r[0],w:r[1]}))).players,early:sample(rows,0,true),slots:[0,1,2].map(i=>sample(rows,i))};
}
