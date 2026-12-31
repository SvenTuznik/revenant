import assert from 'node:assert/strict';
import {CHAMPS as C} from '../revenant/champions.js';
import {paths} from '../revenant/paths.js';
import {fresh,example,blank,plan,restore,legal,ITEMS,bootKeys,firstKeys,flags} from './engine.js';
import {jungle,duos,builds,partners,duration} from './data.js';
import {op,lol,wr,difficult} from './public.js';
const opponents=new Set([...Object.keys(jungle),...Object.keys(lol),...Object.keys(op)]);
for(const id of [...Object.keys(duration),...opponents,...Object.keys(wr),...Object.keys({...partners,...duos}).map(x=>x.split(':')[1])])assert(C[id],id);
for(const [key,n,win,,w,g] of builds){
 assert(n>0&&win>0&&win<100&&(!g||w<=g));
 key.split(' ').forEach(k=>assert(ITEMS[k]));
}
let checked=0;
function check(s){
 const p=plan(s);
 assert.equal(p.path.length,6);
 assert.equal(p.path.filter(k=>bootKeys.includes(k)).length,1);
 for(let i=0;i<6;i++)assert(legal(p.path.slice(0,i),p.path[i]),p.path.join());
 assert.equal(p.next,p.path[p.owned.length]||'');
 assert.deepEqual(p.path.slice(0,p.owned.length),p.owned);
 assert(p.path.every(k=>p.notes[k]),p.path.join());
 assert(p.total>0&&Number.isFinite(p.a.mag));
 assert(p.runes.primary.length===4);
 checked++;return p;
}
const roster=Object.keys(C).filter(id=>id!=='Shyvana');
assert.equal(check(fresh()).first,'tri');
check({...fresh(),draft:blank()});
const solo=restore({...fresh(),phase:'live',gold:2,draft:example[2]});
assert(check(solo).soloLead);
assert.equal(check(solo).first,'tri');
assert.equal(check({...solo,phase:'draft'}).first,'kraken');
assert.equal(check({...solo,owned:['kraken']}).first,'kraken');
for(const draft of example)for(const force of firstKeys)check({...fresh(),draft,force});
for(const id of roster){
 const draft=[...example[0]],i=draft.indexOf(id);
 if(i>=0)draft[i]=draft[6];
 draft[6]=id;
 for(const x of Object.keys(paths)){
  const s={...fresh(),draft,builds:{[id]:x}};
  const p=check(s);
  if(difficult(id))assert.equal(p.first,'tri');
  check({...s,phase:'live',observed:{[id]:x},gold:-1,watch:id,threats:{[id]:'carry'},owned:[p.first]});
 }
}
let seed=71;
function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/2**32)}
const keys=Object.keys(ITEMS),ff=Object.keys(flags);
for(let i=0;i<5000;i++){
 const pool=roster.slice(),draft=blank(),owned=[];
 for(let j=0;j<10;j++)if(j!==1)draft[j]=pool.splice(rand(pool.length),1)[0];
 const qty=rand(7);
 while(owned.length<qty){const k=keys[rand(keys.length)];if(legal(owned,k))owned.push(k)}
 const s={...fresh(),draft,phase:'live',flags:[ff[rand(ff.length)],ff[rand(ff.length)]],owned,gold:rand(4)-1};
 check(restore(JSON.parse(JSON.stringify(s))));
}
console.log(checked+' valid plans covering '+roster.length+' opponents, '+opponents.size+' matchup rows and '+Object.keys(paths).length+' enemy paths.');
