// Run with node veil/verify.mjs and node verify.mjs from the project root.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {plan,restore,fresh,recipe,quote,basket,buyItem,items,shoes,C,finished} from './planner.js';
import {flags,compareRows,penetration,components,recipes} from './decision.js';
import {matchups,overall} from './results.js';
import {lanes} from './lanes.js';
import {laneData,options,sources,pairs} from './evidence.js';
import {rateThreat} from '../revenant/threats.js';
const len=o=>Object.keys(o).length;
const live=(patch={},i=0)=>({...fresh(i),phase:'live',...patch});
const state=p=>[p.start,p.spell,p.key,p.rune,p.shard,p.vision,p.flex,p.runes];
assert.equal(len(lanes),98);
assert.equal(len(laneData),97);
assert.equal(Object.values(laneData).reduce((n,r)=>n+r[4],0),54228);
assert.equal(len(matchups),50);
assert.equal(len(options),41);
assert.equal(Object.values(pairs).reduce((a,r)=>a+len(r),0),36);
for(const [id,[wr,g,cs,xp,n]] of Object.entries(laneData)){
 assert(C[id]&&lanes[id]?.wave&&lanes[id].trade&&lanes[id].six,id);
 assert(wr>=0&&wr<=100&&Number.isInteger(n)&&n>0&&[g,cs,xp].every(Number.isFinite));
}
for(const [id,row] of Object.entries(matchups)){
 const url=new URL(row.link);
 assert(C[id]&&url.pathname.split('/')[4].replaceAll('-','')===id.toLowerCase(),id);
 assert.equal(url.searchParams.get('position')??'MIDDLE','MIDDLE');
 assert(row.starts.shield&&row.starts.ring&&row.slots.storm[0]&&row.slots.gun[0],id);
 for(const [k,[w,n]] of Object.entries({...row.boots,...row.starts}))assert(items[k]&&w>=0&&w<=100&&n>0&&n<=row.games);
 for(const [k,record] of Object.entries(row.slots)){
  assert(items[k]&&record.length===6);
  for(const [w,share] of record.filter(Boolean))assert(w>=0&&w<=100&&(share==='<0.1'||share>=0&&share<=100));
 }
}
for(const [id,row] of Object.entries(options)){
 assert(C[id]&&/\/runes(?:\?position=MIDDLE)?$/.test(sources[id]));
 for(const [w,n] of Object.values(row))assert(w<=100&&w>=0&&Number.isInteger(n)&&n>0);
}
for(const [path] of overall)for(const k of path.split(' '))assert(items[k]);
for(const [id,input] of Object.entries(recipes)){
 assert(items[id]);assert(input.every(k=>items[k]));
 assert(recipe(id,input).price>=0,id);
}
for(const k of ['last','sixth',...components,...finished]){
 const path=new URL('./art/'+k+'.png',import.meta.url);
 if(existsSync(path))continue;
 assert(existsSync(new URL('../revenant/items/'+k+'.png',import.meta.url)),k);
}
assert.equal(compareRows([99,999],[45,95000]).signal,0);
assert.equal(compareRows([50.4,200000],[50,200000]).signal,0);
assert.equal(compareRows([51,1050],[49,1050]).signal,0);
assert.equal(compareRows([52,20000],[49,18000]).signal,1);
assert.equal(compareRows(undefined,[50,1000]),null);
assert.equal(plan(fresh(0)).start,'shield');
assert.equal(plan(fresh(0)).resolve,'Second Wind');
const zed=plan(fresh(1));
assert.equal(zed.start,'ring');
assert.equal(zed.resolve,'Bone Plating');
assert.equal(zed.shard,'flat');
assert.equal(zed.flex,'move');
assert.equal(zed.build[2],'zhon');
assert.equal(plan(fresh(2)).key,'Conqueror');
assert.equal(plan(fresh(3)).vision,'sixth');
assert.equal(plan(live({flex:'adaptive',vision:'memento'},3)).vision,'memento');
assert(!plan(fresh(4)).op);
let threats=rateThreat(live(),'Ahri','carry');
threats=rateThreat(threats,'Ashe','carry');
assert.equal(threats.threats.Ahri,'big');
assert.equal(plan(threats).priority.id,'Ashe');
assert(plan(threats).mix[0]>=.8);
assert.equal(plan(threats).boots,'steel');
assert.deepEqual(state(plan(threats)),state(plan(fresh())));
const calm=plan(rateThreat(live(),'Ahri','none'));
assert(calm.cc.some(f=>f.id==='Ahri'));assert.equal(calm.op.weight,0);
assert.equal(plan(live({recap:[5,85,10]})).boots,'merc');
assert.equal(plan(live({flags:['slow']})).boots,'swift');
assert.equal(plan(live({flags:['heal','anti']})).anti,false);
assert.equal(plan(live({flags:['hp','brawl']})).opener,'liand');
assert.equal(plan(live({flags:['reach']})).opener,'rocket');
assert.equal(plan(live({flags:['mr']})).build[2],'void');
assert(!plan(live({seal:10,flags:['dive','safe']})).safe);
assert(!plan(live({seal:10,gap:'behind',flags:['safe']})).safe);
assert(plan(live({seal:10,gap:'ahead'})).build.includes('mejais'));
assert.equal(recipe('gun',['alt','tome']).price,1500);
assert.equal(recipe('gun',['alt','vamp','tome']).price,600);
assert.equal(recipe('cap',['rod']).price,2300);
assert.equal(recipe('cap',['rod','rod']).price,1100);
assert.equal(recipe('mejais',['seal']).price,1150);
const upgraded=live({seal:10,gold:1150});
assert(buyItem(upgraded,'mejais'));assert.equal(upgraded.gold,0);assert.equal(upgraded.seal,10);
assert(!buyItem(upgraded,'seal'));
assert(Math.abs(penetration(100,'quest').both.effective-20.2)<1e-8);
assert.equal(penetration(100).base.damage,500);
assert.equal(penetration(10,'sorc').shadow.damage,1000);
assert.deepEqual(basket(plan(fresh()),900).trail,['tome','tome']);
assert.equal(quote(plan(live({flags:['poke']})),900).id,'vamp');
let swap=live({swaps:{1:'merc',2:'cap',4:'shadow'}});
assert.equal(plan(swap).boots,'merc');assert.equal(plan(swap).build[2],'cap');
assert(buyItem(swap,'gun'));assert.equal(plan(swap).next,'merc');
assert(buyItem(swap,'merc'));assert.equal(plan(swap).next,'cap');
assert(!buyItem(swap,'sorc'));assert.deepEqual(plan(restore(swap)).build,plan(swap).build);
const full=live({parts:['tome','tome','tome','sword','ruby','cloth'],gold:600});
assert(!buyItem(full,'rod'));assert(buyItem(full,'alt'));
assert.deepEqual(full.parts,['tome','sword','ruby','cloth','alt']);
assert.equal(full.gold,300);
assert.equal(restore(live({owned:['steel','merc'],parts:['boot','boot']})).parts.length,0);
let checks=0;
for(const mid of Object.keys(C).filter(k=>k!=='Akali')){
 const s=fresh(4);s.draft[7]=mid;
 const locked=state(plan(s));
 for(const flag of Object.keys(flags)){
  const next={...s,phase:'live',observed:{[mid]:'tank'},flags:[flag],threats:{[mid]:'big'}};
  const p=plan(next);
  assert.deepEqual(state(p),locked,mid);
  assert.equal(new Set(p.build).size,6);
  assert.equal(p.build.filter(k=>shoes.includes(k)).length,1);
  assert(p.build.every(k=>finished.includes(k)&&p.explain[k]&&!p.explain[k].includes('undefined')));
  assert.deepEqual(plan(restore(next)).build,p.build);
  checks++;
 }
}
let shops=0;
for(const key of finished)for(const gold of [0,249,300,349,400,699,750,800,900,1100,1200,1400,2000,2400,2800,3000,3500]){
 const s=live({gold});
 const p={...plan(s),next:key};
 const q=quote(p,gold),trip=basket(p,gold);
 assert(q.price<=gold&&trip.left>=0);
 for(const k of trip.trail)assert(buyItem(s,k));
 assert.equal(s.gold,trip.left);assert(s.parts.length<=6);
 assert.equal(recipe(key,[...s.parts,...(s.seal>=0?["seal"]:[])]).price+trip.spent,items[key][1],key);
 shops++;
}
console.log('Passed',checks,'live matchup scenarios and',shops,'shop tests.',len(lanes),'guides,',len(matchups),'item tables,',len(options),'rune tables.');

