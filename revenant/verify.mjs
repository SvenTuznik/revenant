// Run from the repository with node revenant/verify.mjs. No production data.
import assert from 'node:assert/strict';
import {plan,fresh,example,blank,bootKeys,firstKeys,flags,ITEMS,incompat} from './engine.js';
import {toggleFlag,preview} from './options.js';
import {levels,readRatings,rateThreat,watchEnemy} from './threats.js';
import {gameView} from './gameView.js';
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
assert.deepEqual(watched.threats,{});
assert.deepEqual(plan(watched).path,p.path);
assert.equal(plan(watched).a.mag,p.a.mag);
const marked=rateThreat(watched,'Azir','big');
const both=rateThreat(marked,'Ashe','big');
const crowned=rateThreat(both,'Azir','carry');
const moved=rateThreat(crowned,'Ashe','carry');
assert.deepEqual(readRatings({...long,fed:'Azir'}),{Azir:'big'});
assert.deepEqual(readRatings({...long,threats:{Azir:'carry',Ashe:'carry',Gnar:'medium',Velkoz:'wrong'}}),{Azir:'carry',Ashe:'big'});
assert.deepEqual(readRatings({...marked,draft:example[0]}),{});
assert.equal(rateThreat(marked,'Gnar','big'),marked);
assert.equal(rateThreat(marked,'Azir','wrong'),marked);
assert.deepEqual(watchEnemy(marked,'Ashe').threats,marked.threats);
assert.equal(watchEnemy(marked,'Azir').watch,'');
assert.equal(watchEnemy(marked,'Gnar').watch,'Azir');
assert.deepEqual(plan(rateThreat(marked,'Azir','big')).path,p.path);
const effect=level=>plan(rateThreat(long,'Azir',level)).a.mag;
assert(effect('none')<p.a.mag&&p.a.mag<effect('medium')&&effect('medium')<effect('big')&&effect('big')<effect('carry'));
assert.equal(plan(rateThreat(long,'Azir','medium')).a.priority,false);
assert.deepEqual(plan(both).a.focus.map(x=>x.id),['Azir','Ashe']);
assert.deepEqual(plan(both).path.slice(2,4),['rand','force']);
assert.deepEqual(plan(rateThreat(rateThreat(long,'Ashe','big'),'Azir','big')).path,plan(both).path);
assert.equal(plan(crowned).next,'force');
assert.equal(plan(moved).next,'rand');
assert.deepEqual(moved.threats,{Azir:'big',Ashe:'carry'});
assert.deepEqual(rateThreat(moved,'Ashe','carry').threats,{Azir:'big'});
assert.deepEqual(plan({...crowned,phase:'draft'}).path,plan({...long,phase:'draft'}).path);
assert.equal(plan({...crowned,defense:{split:[.9,.1,0]}}).a.mag,.1);
assert.equal(plan({...moved,damage:'magic'}).a.damage,'magic');
assert.deepEqual(plan({...crowned,observed:{Azir:'ad'}}).owned,long.owned);
const markup=gameView(moved,plan(moved),'rift',{
 button:(type,html,cls,attributes)=>'<button data-action="'+type+'" '+attributes+'>'+html+'</button>',
 chips:()=>'',portrait:()=>'',selects:()=>'',nam:k=>CHAMPS[k].name
},false);
assert.equal(markup.match(/data-action="threat"/g).length,20);
assert.equal(markup.match(/role="toolbar"/g).length,5);
assert.equal(markup.match(/tabindex="0"/g).length,5);
for(const level in levels)assert.equal(markup.split('aria-label=').filter(s=>s.split('"')[1]?.endsWith(levels[level].label)).length,5);
assert.match(markup,/Ashe · Sole hypercarry" aria-pressed="true"/);
assert.match(markup,/Azir · Big threat" aria-pressed="true"/);
assert.doesNotMatch(markup,/data-action="priority"/);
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
  for(const level in levels)check(rateThreat(watch,id,level));
 }
}
// All five-opponent combinations of Auto and the four choices with at most one crown.
let lineups=0;
function verifyRatings(n,state){
 if(n<5){
  const id=state.draft[n+5];
  verifyRatings(n+1,state);
  for(const level in levels){
   if(level==='carry'&&Object.values(state.threats).includes('carry'))continue;
   verifyRatings(n+1,rateThreat(state,id,level));
  }
  return;
 }
 const q=plan(state);
 assert.deepEqual(q.path.slice(0,2),long.owned);
 assert.equal(new Set(q.path).size,6);
 assert.deepEqual(q.runes,p.runes);
 assert.equal(q.spell,p.spell);
 assert.equal(q.pet,p.pet);
 assert(q.a.mag>=0&&q.a.mag<=1);
 if(q.a.carry){
  assert.equal(q.a.focus.length,1);
  assert.equal(q.a.focus[0].id,q.a.carry.id);
  if(q.a.carry.dmg==='m')assert(q.a.mag>.79);
  if(q.a.carry.dmg==='p')assert(q.a.mag<.21);
 }
 lineups++;
}
verifyRatings(0,long);
assert.equal(lineups,2304);
console.log(lineups,'threat combinations passed.');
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
import {costToFinish,components,buildToward} from './engine.js';
import {studyPanel,purchaseReason,goldComparison} from './evidence.js';
import {study} from './study.js?v=13';
assert.deepEqual(study.map(x=>[x.n,x.players]),[[2993,2081],[2721,1912],[2103,1498]]);
for(const slot of study.flatMap(s=>[s,...Object.values(s.groups)]))for(const item of Object.values(slot.items))for(const rows of Object.values(item)){
 assert.equal(rows.length,4);
 for(const rec of rows)if(rec){
  const [games,players,wr,gold]=rec;
  assert(games>=players&&players>=10&&Number.isFinite(gold));
  assert(players>=25?Number.isFinite(wr)&&wr>=0&&wr<=100:wr===null);
 }
}
assert.match(studyPanel(0,'ryl','dusk'),/1,000g/);
assert.match(studyPanel(0,'ryl','dusk','jungle'),/300g/);
assert.match(studyPanel(0,'vis','thorn'),/Fewer than 10/);
const shopHtml=s=>gameView(s,plan(s),'ryl',{button:()=>'',chips:()=>'',portrait:()=>'',selects:x=>x.map(y=>y[1]).join(),nam:k=>CHAMPS[k].name},false);
assert.match(shopHtml(sample(0,{gold:1})),/Dark Seal/);
assert.doesNotMatch(shopHtml(sample(0,{gold:1,flags:['burst']})),/Dark Seal/);
assert.doesNotMatch(shopHtml(long),/firstComponent/);
assert.doesNotMatch(shopHtml(sample(0)),/Dark Seal/);
assert.match(shopHtml(sample(0,{component:'dusk'})),/2,200g left/);
for(const component in components){
 const s=sample(0,{component}),q=plan(s);
 assert.equal(q.first,component);assert.equal(costToFinish(q,component),ITEMS[component][1]-900);
 assert(!buildToward(q,component).includes(components[component].label));
 assert.equal(plan({...s,phase:'draft'}).component,'');
 assert.equal(plan({...s,owned:['merc']}).first,component);
 assert.equal(plan({...s,owned:['ryl']}).component,'');
 for(const flags of [['burst'],['kite'],['gap'],['stick'],['brawl'],['hp'],['peel'],['cc'],['slow']]){
  assert.equal(plan({...s,flags}).first,plan({...s,flags,component:''}).first);
 }
 assert.equal(plan({...s,gold:-1}).first,'ryl');
 assert.equal(plan({...s,force:'rift'}).first,'rift');
 for(const alt of alternatives(s,q,q.first)){
  assert.equal(alt.delta,ITEMS[alt.other][1]-costToFinish(q,q.first));
  assert.equal(preview(s,q,q.first,alt.other).first,alt.other);
 }
}
for(const bad of ['sheen','constructor','__proto__',null,[]])assert.equal(plan(sample(0,{component:bad})).component,'');
console.log('Component, pricing, evidence, privacy and live override checks passed.');
// Verify sample filters and preserve denominators in small groups.
assert.match(studyPanel(0,'ryl','dusk','team','emerald'),/1,067 games · 715 players/);
assert.match(studyPanel(0,'ryl','dusk','team','lower'),/1,862 games · 1,362 players/);
const after=studyPanel(1,'rift','dusk','team','ryl');
assert.match(after,/1,125 games · 864 players/);
assert.match(after,/23 games · 22 players/);
assert.match(after,/56\.2%/);
assert.equal(study[1].groups.ryl.items.dusk.team[2][2],null);
assert.match(studyPanel(2,'vis','rift','jungle','dusk'),/627 games · 423 players/);
assert.match(studyPanel(0,'ryl','dusk','team','not-a-group'),/2,993 games/);
const confirmed=sample(3,{owned:['ryl','steel'],flags:['stick']});
const confirmedPlan=plan(confirmed);
assert.equal(confirmedPlan.next,'dusk');
assert.match(confirmedPlan.notes.dusk,/Rylai’s/);
assert.equal(alternatives(confirmed,confirmedPlan,'dusk')[0].other,'rift');
for(const condition of ['burst','brawl','short','mr','hp','auto','cc','crit','kite','slow','gap','duel','heal','peel']){
 const trial=plan({...confirmed,flags:['stick',condition]});
 assert(!trial.notes.dusk.startsWith('Rylai’s keeps'),condition);
}
assert.equal(plan({...confirmed,flags:['stick','brawl']}).next,'rift');
assert.notEqual(plan({...confirmed,flags:['stick','heal']}).next,'dusk');
assert.notEqual(plan({...confirmed,gold:-1}).next,'dusk');
assert(!plan({...confirmed,owned:['ryl','steel','rift']}).notes.dusk.startsWith('Rylai’s keeps'));
assert.doesNotMatch(shopHtml(sample(0,{gold:1,flags:['crit']})),/Dark Seal/);
console.log('First-item groups, rank bands, Dusk follow-up and defensive overrides passed.');


assert.match(after,/70 pairs/);
assert.match(studyPanel(0,'dusk','ryl'),/64 seconds/);
assert.doesNotMatch(studyPanel(0,'dusk','ryl','team','emerald'),/64 seconds/);
assert.doesNotMatch(studyPanel(2,'dusk','rift','team','ryl'),/70 pairs/);
assert.match(shopHtml(sample(0,{gold:1})),/31 seconds.*25 seconds/);
assert.doesNotMatch(shopHtml(sample(0,{gold:1,owned:['ryl']})),/31 seconds/);
assert.match(shopHtml(sample(0,{gold:1,owned:['ryl']})),/first item is complete/);
assert.match(purchaseReason(confirmedPlan,'dusk','rift'),/37 games.*33/);
assert.equal(purchaseReason(confirmedPlan,'ryl','dusk'),'');
assert.match(purchaseReason({path:['ryl','merc','rift'],done:[]},'rift','dusk'),/70 pairs/);
assert.equal(purchaseReason({path:['dusk','merc','rift'],done:[]},'rift','dusk'),'');
assert.match(purchaseReason(confirmedPlan,'steel','swift'),/slows/);
assert.equal(purchaseReason(confirmedPlan,'merc','steel'),'');
console.log('Purchase order, paired evidence and Seal timing checks passed.');

assert.match(studyPanel(1,'rift','liand','team','ryl'),/805 peer games/);
assert.match(studyPanel(1,'liand','rift','jungle','ryl'),/805 peer games/);
assert.doesNotMatch(studyPanel(1,'rift','liand'),/805 peer games/);
assert.doesNotMatch(studyPanel(2,'rift','liand','team','ryl'),/805 peer games/);
assert.match(purchaseReason({path:['ryl','merc','liand'],done:['ryl']},'liand','rift'),/805 peer games/);
assert.equal(purchaseReason({path:['ryl','steel','dusk','liand'],done:['ryl']},'liand','rift'),'');

import {worldwide as publicAll,matchups as enemyItems} from './benchmarks.js?v=12';
import {emerald as publicHigh,after as pathsByFirst,early as lanesAt15,partners} from './publicData.js?v=12';
import {setupRead,earlyTip,allyRead,enemyRead,buildRead,itemTable,clearRead} from './publicView.js?v=13';
import {trees as runeChoices} from './engine.js';
import {explore as research} from './evidence.js';
for(const [k,byRank] of Object.entries(pathsByFirst)){
 for(const [rank,t] of Object.entries(byRank)){
  assert.equal(t.slots[0][k][0],t.total);
  for(let i=1;i<=4;i++){
   const group=itemTable(i,rank,k);
   assert(!group.charts[k]);assert(group.url.includes('item=1_'));
   assert.equal(group.total,t.total);
  }
 }
}
for(const table of [publicAll,publicHigh,...Object.values(pathsByFirst).flatMap(Object.values)]){
 const sum=rows=>Object.values(rows).reduce((n,r)=>n+r[0],0);
 assert(sum(table.pets)<=table.total&&sum(table.spells)<=table.total);
 for(const row of table.slots)assert(sum(row)<=table.total);
}
assert.equal(itemTable(1,'all','ryl').charts.dusk[0],3218);
assert.equal(itemTable(1,'emerald','ryl').charts.rift[0],2311);
assert.equal(itemTable(0,'emerald','ryl').total,13204);
assert.equal(Object.values(lanesAt15).reduce((s,x)=>s+x[0],0),4812);
assert.equal(Object.keys(lanesAt15).length,53);
assert.equal(Object.keys(enemyItems).length,76);
for(const [slug,m] of Object.entries(enemyItems)){
 assert.equal(m.later.length,4);
 for(let i=0;i<5;i++)assert.equal(itemTable(i,'all','',slug).total,m.total);
}
assert.match(earlyTip('LeeSin'),/trailed by 468g/);
assert.equal(earlyTip('Taliyah'),'');
assert.match(enemyRead('leesin'),/\+4\.8 CS/);
assert.match(clearRead(),/1,331 of 2,706/);
assert.match(allyRead([null,null,'Yasuo']),/9.2K/);
assert.equal(allyRead(['Yasuo']),'');
assert.equal(Object.keys(partners).length,24);
assert.match(buildRead(confirmedPlan,'dusk','rift'),/3,218.*17,070/s);
assert.match(buildRead(confirmedPlan,'steel','swift'),/4,955/);
for(const tree of Object.values(runeChoices))assert.doesNotMatch(setupRead(tree),/undefined|NaN/);
const controlRisk=plan(sample(0,{owned:['ryl','steel'],flags:['stick']}));
assert(controlRisk.a.strongCC);assert.notEqual(controlRisk.next,'dusk');
assert.equal(confirmedPlan.next,'dusk');
// Exercise the modal using the same callbacks as the live selects.
const nodes=new Map(),control=id=>{
 if(!nodes.has(id))nodes.set(id,{focus(){}});
 return nodes.get(id);
};
globalThis.document={getElementById:control};
try{
 const view=()=>control('studyBody').innerHTML;
 const pick=(id,v)=>{if(v!==undefined){control(id).value=v;control(id).onchange()}else control(id).onclick();assert.doesNotMatch(view(),/undefined|NaN/);};
 research(()=>{},confirmed,confirmedPlan,'dusk',{mode:'standard'},'evidence');
 assert.match(view(),/3,218.*17,070/s);pick('evRank','emerald');assert.match(view(),/2,311/);
 pick('preView');assert.match(view(),/70 pairs/);pick('fieldView');assert.match(view(),/2,311/);
 pick('toggleOpponent');assert.match(view(),/vs Shaco/);
 for(let i=0;i<5;i++)pick('evSlot',String(i));
 pick('toggleOpponent');for(const x of Object.keys(pathsByFirst))pick('evFirst',x);
 pick('evSlot','0');assert.doesNotMatch(view(),/id="evFirst"/);
 pick('evRank','all');assert.match(view(),/82,094/);
 pick('evSlot','1');pick('evFirst','ryl');pick('evA','rift');pick('evB','dusk');
 assert.match(view(),/17,070.*3,218/s);
}finally{delete globalThis.document}
console.log('Public rank and opener filters, jungle matchups, allies, setup rows and live purchase checks passed.');


const goldView=goldComparison(confirmedPlan,'dusk','rift');
assert.match(goldView,/Compare by team gold · After Rylai’s/);
assert.match(goldView,/118 games · 104 players/);
assert.match(goldView,/586 games · 468 players/);
assert.match(goldView,/—<\/b><small>23 games · 22 players/);
assert.match(goldView,/\+162g.*-470g/s);
assert.doesNotMatch(goldView,/id="evScope"|NaN|undefined|id="byTeam"/);
assert.match(goldComparison({path:['dusk','merc','rift','vis']},'dusk','ryl'),/First legendary/);
assert.match(goldComparison({path:['dusk','merc','rift','vis']},'vis','liand'),/Second items may differ/);
for(const other of ['ryl','steel','dusk','badkey'])assert.equal(goldComparison(confirmedPlan,'dusk',other),'');
assert.equal(goldComparison({path:['gun','merc','rift']},'rift','liand'),'');
assert.equal(goldComparison({path:['ryl','merc','rift','liand','vis']},'vis','thorn'),'');
assert.equal(goldComparison(confirmedPlan,'steel','merc'),'');
console.log('In-place team gold comparisons, matching openers and hidden groups passed.');
