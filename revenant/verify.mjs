// Run from the repository with node revenant/verify.mjs. No production data.
import assert from 'node:assert/strict';
import {plan,fresh,example,blank,bootKeys,firstKeys,flags,ITEMS,incompat} from './engine.js';
import {toggleFlag,preview,watchEnemy,prioritize} from './options.js';
import {alternatives,signs} from './fightAdvice.js';
import {CHAMPS} from './champions.js';
const sample=(i,other={})=>({...fresh(),draft:example[i],phase:'live',...other});
// One draft that reproduces the Rylai's / Mercury's / Riftmaker build.
const flex=sample(0,{draft:['Yone','Mordekaiser','Syndra','Jinx','Thresh','Maokai','Nocturne','Azir','Twitch','Karma']});
const flexPlan=plan(flex);
assert.deepEqual(flexPlan.path,['ryl','merc','rift','force','liand','dead']);
const choices=alternatives(flex,flexPlan,'rift');
assert.deepEqual(choices.slice(0,3).map(r=>r.other),['blood','liand','force']);
assert(choices.some(r=>r.other==='rand'&&r.trigger.includes('Twitch')));
assert.equal(choices.find(r=>r.other==='liand').earlier,true);
assert.equal(choices.find(r=>r.other==='blood').earlier,false);
const long=sample(5,{owned:['ryl','steel']});
const p=plan(long);
assert.equal(p.next,'rift');
const scenarios=alternatives(long,p,'rift');
assert(scenarios.length>=4);
assert(scenarios.some(x=>x.other==='force'&&x.earlier&&x.trigger.includes('Azir')));
assert(scenarios.some(x=>x.other==='rand'&&x.trigger.includes('Ashe')));
assert(scenarios.some(x=>x.other==='zhon'&&x.trigger.includes('Nocturne')));
assert.equal(scenarios.find(x=>x.other==='force').delta,-300);
assert.deepEqual(preview(long,p,'rift','force').path.slice(0,4),['ryl','steel','force','rift']);
assert.equal(preview(long,p,'ryl','dusk'),null);
assert.equal(preview(long,p,'rift','steel'),null);
assert.equal(preview(long,p,'rift','ryl'),null);
assert.equal(alternatives(long,p,'ryl').length,0);
const watched=watchEnemy(long,'Azir');
assert.equal(watched.fed,'');
assert.deepEqual(plan(watched).path,p.path);
assert.equal(plan(watched).a.mag,p.a.mag);
const marked=prioritize(watched);
assert.equal(marked.fed,'Azir');
assert(plan(marked).a.mag>p.a.mag);
assert.equal(prioritize(marked).fed,'');
assert.deepEqual(plan(prioritize(marked)).path,p.path);
assert.equal(watchEnemy(marked,'Azir').watch,'');
assert.equal(watchEnemy(marked,'Gnar').watch,'Azir');
assert.deepEqual(toggleFlag(['kite','cc','gap'],'stick'),['cc','stick']);
assert.deepEqual(toggleFlag(['stick'],'kite'),['kite']);
assert.deepEqual(toggleFlag(['stick'],'gap'),['gap']);
assert.deepEqual(toggleFlag(['brawl','hp'],'short'),['hp','short']);
assert.deepEqual(toggleFlag(['heal'],'anti'),['anti']);
assert.deepEqual(toggleFlag(['mr'],'mr'),[]);
assert.deepEqual(toggleFlag(['safe'],'burst'),['burst']);
assert.equal(plan({...long,damage:'magic',flags:['burst']}).next,'kaenic');
assert.equal(plan({...long,flags:['crit']}).next,'rand');
assert.equal(plan(sample(0,{owned:['ryl','merc'],flags:['mr']})).next,'blood');
assert.equal(plan(sample(0,{owned:['ryl','merc'],flags:['mr','duel']})).next,'void');
assert.equal(plan(sample(0,{flags:['stick']})).first,'dusk');
assert.equal(plan(sample(0,{flags:['kite']})).first,'ryl');
assert.equal(plan(sample(0,{flags:['gap']})).first,'rocket');
assert.equal(plan(sample(2)).first,'liand');
assert.equal(plan(sample(4)).first,'rift');
assert.equal(plan(sample(4,{flags:['peel']})).first,'ryl');
assert.equal(plan(sample(4,{gold:-1})).first,'ryl');
const solo=sample(4,{draft:[...blank().slice(0,5),...example[4].slice(5)]});
assert.equal(plan(solo).first,'ryl');
for(const k in ITEMS)assert(signs[k]);
let count=0,swaps=0;
function check(s){
 const p=plan(s);
 const original=JSON.stringify([s,p.path,p.owned,p.next]);
 for(const k of p.path){
  count++;
  const rows=alternatives(s,p,k);
  if(p.owned.includes(k)){assert(!rows.length);continue}
  assert(rows.length>=3,JSON.stringify([s,k,rows]));
  assert.equal(rows.length,new Set(rows.map(r=>r.other)).size);
  for(const r of rows){
   const q=preview(s,p,k,r.other);
   assert(q&&r.trigger&&r.why);
   assert.doesNotMatch(JSON.stringify(r),/(undefined|NaN|\[object Object\])/);
   assert.equal(r.base,k);
   assert.equal(r.delta,ITEMS[r.other][1]-ITEMS[k][1]);
   assert(!p.owned.includes(r.other));
   assert(!p.path.includes(r.other)||p.path.indexOf(r.other)>p.path.indexOf(k));
   assert.equal(q.path[p.path.indexOf(k)],r.other);
   assert.equal(q.path.length,6);
   assert.equal(q.path.filter(x=>bootKeys.includes(x)).length,1);
   assert(q.path.every((v,i)=>q.path.slice(i+1).every(z=>!incompat(z,v))));
   assert(q.done.length||firstKeys.includes(q.first));
   assert.deepEqual(q.path.slice(0,s.owned.length),s.owned);
   assert.deepEqual(q.runes,p.runes);
   assert.equal(q.next,q.path[s.owned.length]||null);
   swaps++;
  }
 }
 assert.equal(original,JSON.stringify([s,p.path,p.owned,p.next]));
}
for(const [i,draft] of example.entries()){
 const base=plan(sample(i));
 for(let n=0;n<=6;n++)check(sample(i,{owned:base.path.slice(0,n)}));
 for(const key in flags)check(sample(i,{flags:[key]}));
 for(const id of draft.slice(5)){
  const watch=watchEnemy(sample(i),id);
  assert.deepEqual(plan(watch).path,base.path);
  check(prioritize(watch));
 }
}
const pool=Object.keys(CHAMPS).filter(k=>k!=='Mordekaiser');
let seed=453;
const random=a=>a[(seed=seed*16807%2147483647)%a.length];
for(let i=0;i<300;i++){
 const left=pool.slice();
 const draft=blank().map((x,j)=>j===1?x:left.splice(left.indexOf(random(left)),1)[0]);
 const settings=[random(Object.keys(flags)),random(Object.keys(flags))].reduce(toggleFlag,[]);
 const s={...sample(0),draft,flags:settings,gold:random([-1,0,1]),damage:random(['auto','physical','magic'])};
 const path=plan(s).path;
 check({...s,owned:path.slice(0,i%6)});
}
console.log(count,'item slots and',swaps,'scenario previews checked.');
