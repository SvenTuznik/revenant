import {study} from './study.js?v=13';
import {ITEMS,bootKeys} from './engine.js';
import {CHAMPS} from './champions.js';
import {worldwide as world,matchups} from './benchmarks.js?v=12';
import {itemTable,firstKeys as openers} from './publicView.js?v=13';
import {specialists} from './specialists.js';
import {interval,analyze,validate} from './cohort.js';
import {studyKeys,test,lesson} from './learn.js';
const fmt=x=>x.toLocaleString('en-US'),pc=x=>x.toFixed(1)+'%',gold=x=>(x>0?'+':'')+fmt(x)+'g';
import {itemImg} from './itemGuide.js';
const name=k=>ITEMS[k][0],pic=k=>itemImg(k,33);
const ordinal=['First','Second','Third','Fourth','Fifth'];
const opt=(v,label,value)=>`<option value="${v}" ${v===value?'selected':''}>${label}</option>`;
const general=i=>world.slots[i===0?0:i+1];
const link=(u,t)=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const ot='https://www.onetricks.gg/champions/builds/Mordekaiser?role=jungle';
function alternate(i,k,pref){
 if(pref&&pref!==k&&general(i)[pref])return pref;
 return (i===0?(k==='ryl'?'dusk':'ryl'):Object.keys(general(i)).find(z=>z!==k&&studyKeys.includes(z)))||'rift';
}
export function context(s,p,focus,profile){
 const path=p.path.filter(k=>!bootKeys.includes(k));
 const item=path.includes(focus)?focus:path.find(k=>!p.owned.includes(k))||path[0];
 const slot=path.indexOf(item);
 const pref=profile.mode==='personalized'?(item!==profile.opener&&(slot===0||!p.owned.includes(profile.opener))?profile.opener:profile.watch.find(x=>studyKeys.includes(x)&&x!==item)):null;
 const alt=alternate(slot,item,s.force&&slot===0?p.nominal:pref);
 const id=s.draft[6],slug=id==='MonkeyKing'?'wukong':id?.toLowerCase(),match=matchups[slug];
 const local=slot===0&&!!match?.first?.[item]&&!!match.first[alt];
 return {item,slot,alt,slug,match,enemy:CHAMPS[id]?.name,local,gold:s.phase==='live'?s.gold:null};
}
function describe(a,b){
 if(!a||!b)return 'Missing rows do not mean zero wins. Try a different item or view all opponents.';
 const n=Math.min(a[0],b[0]);
 if(n<50)return 'One option has only '+fmt(n)+' games. A handful of results can change the comparison.';
 const [x,y]=[a,b].map(r=>interval(r[1],r[0]));
 return Math.max(x[0],y[0])<=Math.min(x[1],y[1])?'The ranges overlap. Choose the effect you can actually use in the next fight.':'The raw records differ. Earlier leads, team compositions and player experience could explain the gap.';
}
function micro(k,r){
 return `<div class="microScore">${pic(k)}<div><b>${name(k)}</b><small>${r?fmt(r[0])+' games · '+r[2]+' min':'No published row'}</small></div><strong>${r&&r[0]>=20?pc(r[1]):'—'}</strong></div>`;
}
export function evidenceSummary(s,p,focus,profile){
 const {item:k,slot:i,alt:o,local,enemy,match}=context(s,p,focus,profile);
 const first=i>0&&openers.includes(p.done[0])?p.done[0]:'';
 const data=local?match.first:itemTable(i,'all',first).charts;
 const other=first==='ryl'&&i===1&&profile.mode==='standard'&&['dusk','rift'].includes(k)?(k==='rift'?'dusk':'rift'):first&&o===first?Object.keys(data).find(x=>x!==k&&studyKeys.includes(x))||o:o;
 return `<div class="row"><h2>Match evidence</h2><button class="plain" data-action="evidence">Explore data</button></div>
 <div class="statSub">${ordinal[i]} legendary · ${local?'vs '+enemy:first?'After '+name(first):'All opponents'} · All ranks</div>
 <div class="statHead"><span>Games &amp; completion time</span><span>Win rate</span></div>
 ${micro(k,data[k])}${micro(other,data[other])}
 <p class="note">${!data[k]||!data[other]||Math.min(data[k][0],data[other][0])<50?describe(data[k],data[other]):'Check who was ahead before buying. These results include players who already had a lead.'} Enemy builds are pooled.</p>
 <div class="row evfoot"><small>Lolalytics · 26.24</small>${i<=2?'<button class="plain" data-action="beforeBuy">Before purchase</button>':''}</div>
 <button class="caseStudy" data-action="caseStudy">${pic('unend')}<span><b>Unending Despair</b><small>Why ${pc(general(2).unend[1])} can mislead</small></span><b>Study</b></button>`;
}
function card(k,r){
 if(!r)return micro(k,null);
 if(r[0]<20)return micro(k,r);
 const [n,p]=r,[lo,hi]=interval(p,n);
 return `<div class="statRange">${micro(k,r)}<div class="rangeTrack" aria-hidden="true"><i style="left:${lo}%;width:${Math.max(.5,hi-lo)}%"></i><b style="left:${p}%"></b></div>
 <small>Approx. 95% range ${pc(lo)} to ${pc(hi)}${n<50?' · Small sample':''}</small></div>`;
}
export function sameSlot(s,p,k,alt){
 if(bootKeys.includes(k))return '';
 const i=p.path.filter(x=>!bootKeys.includes(x)).indexOf(k);
 if(i<0)return '';
 const data=specialists.slots[i]?.items;
 const hint='The planner applies fight length, targets and survivability. Raw win rates never rank these items.';
 if(!data)return '<p class="note">No pre-purchase sample for this slot. '+hint+'</p>';
 const live=s.phase==='live',side=live?['Behind','Even','Ahead'][s.gold+1]:'All positions';
 const read=k=>live?data[k]?.states[s.gold+1]:data[k];
 const row=k=>{const src=read(k);return '<div><span>'+name(k)+'</span><b>'+(src?.n?src.n+' games · '+src.players+(src.players===1?' player':' players'):'No matches')+'</b></div>'};
 const a=read(k),b=read(alt),thin=[a,b].some(q=>!q||q.n<50||q.players<8||q.top*4>q.n);
 const msg=thin?'Too few comparable purchases or too much dependence on one player.':'These observations lack comparable team states after purchase.';
 return '<div class="sameSlot"><b>'+ordinal[i]+' legendary · '+side+'</b>'+row(k)+row(alt)+'<small>OneTricks sample · Before purchase · '+(live?'Even is within 300 gold of the other jungler. ':'')+msg+' '+hint+'</small><details><summary>Why compare this way?</summary><p>Jalovaara compares estimated win chances before and after an action in similar game states. Our 100-game sample can check gold and purchase order. It cannot establish how much an item changed the outcome. See '+link('https://sal.aalto.fi/publications/pdf-files/theses/mas/tjal24a_public.pdf','the thesis, chapters 4–5')+'.</p></details></div>';
}
// Aggregate peer checks only. Keep report text separate from plan scoring and from OneTricks.
const pairedResult='Across 696 peer games, Dusk led after adjustment. There was no clear lead among 144 newly seen players. In 70 pairs matched by region, rank band, time, level and gold, Dusk won 37 games and Riftmaker won 33. Either could be better.';
const burnResult='Across 805 peer games after Rylai’s, the adjusted win rates were within one percentage point. Check how often you hit a high-health target and whether you need sustain.';
const openerResult='Rylai’s finished 64 seconds earlier at the median. After accounting for the draft, timing and gold, neither opener had a clear win advantage.';
export function purchaseReason(p,k,o){
 const path=p.path.filter(x=>!bootKeys.includes(x));
 const pair=[k,o].sort().join('/');
 if(path[0]===k&&pair==='dusk/ryl'&&!p.done.length)return openerResult;
 if(path[0]==='ryl'&&path[1]===k&&pair==='dusk/rift')return pairedResult;
 if(path[0]==='ryl'&&path[1]===k&&pair==='liand/rift')return burnResult;
 if(bootKeys.includes(k)&&pair.includes('swift')&&['merc','steel'].includes(k==='swift'?o:k))
  return 'Swiftness buyers were often in a better position already. Look for slows that actually cost you a hit. Roots and stuns call for a different response.';
 return '';
}
// A group represents either a rank band or an opener. Never pool the two.
const scopeLabel=(key)=>({
 all:'All ranks',emerald:'Emerald+',lower:'Iron to Platinum',
 ryl:'After Rylai’s',dusk:'After Dusk and Dawn',liand:'After Liandry’s',rift:'After Riftmaker'
})[key];

function positionTable(slot,k,o,axis,scope){
 const names=['All','Behind','Even','Ahead'];
 const row=(key,n)=>slot.items[key]?.[axis]?.[n];
 const heading=key=>`<th scope="col">${pic(key)}<span>${name(key)}</span></th>`;
 const cell=(key,n)=>{
  const v=row(key,n);
  if(!v)return '<td><small>Fewer than 10 players</small></td>';
  const [games,players,rate]=v;
  return `<td><b>${rate===null?'—':pc(rate)}</b><small>${fmt(games)} games · ${fmt(players)} players</small></td>`;
 };
 const med=key=>row(key,0)?gold(row(key,0)[3]):'—';
 return `  <div class="evItem byPosition"><table aria-label="Win rates by ${axis} gold, ${scopeLabel(scope)}"><thead><tr><th scope="col">Position</th>${heading(k)}${heading(o)}</tr></thead>
  <tbody>${names.map((label,n)=>`<tr><th scope="row">${label}</th>${cell(k,n)}${cell(o,n)}</tr>`).join('')}
  <tr><th scope="row">Median gap</th><td>${med(k)}</td><td>${med(o)}</td></tr></tbody></table></div>`;
}
// Use the same purchase slot, opener and privacy thresholds in both comparison views.
export function goldComparison(p,k,o){
 const path=p.path.filter(x=>!bootKeys.includes(x)),i=path.indexOf(k);
 if(i<0||i>2||k===o||bootKeys.includes(o)||path.slice(0,i).includes(o))return '';
 const scope=i===0?'all':path[0];
 const slot=i===0?study[0]:study[i].groups[scope];
 if(!slot?.items[k]?.team?.[0]||!slot.items[o]?.team?.[0])return '';
 return `<details class="evidence goldComparison">
  <summary>Compare by team gold · ${i?scopeLabel(scope):'First legendary'}</summary>
  <p class="note">${ordinal[i]} legendary · All ranks · Win rate by team gold just before buying. ${i===2?'Second items may differ. ':''}Read across the same row. Each player counts once per cell.</p>
  ${positionTable(slot,k,o,'team',scope)}
  <p class="note">Even means within 1,000g. A dash hides rates below 25 players. A lead can explain a higher win rate. See Match evidence for jungle gold and rank filters.</p>
 </details>`;
}

export function studyPanel(i,k,o,axis='team',scope='all'){
 const base=study[i],groups=base.groups;
 if(!Object.hasOwn(groups,scope))scope='all';
 const slot=groups[scope]||base,team=axis==='team';
 const pair=[k,o].sort().join('/');
 const tip=scope==='ryl'&&i===1&&pair==='dusk/rift'
  ?'Use Dusk if you can keep attacking after spells. Keep Riftmaker for sustain. '+pairedResult
  :scope==='ryl'&&i===1&&pair==='liand/rift'
  ?'Take Liandry’s if you keep hitting high-health targets. Choose Riftmaker if you need healing to survive the trade. '+burnResult
  :i===0&&pair==='dusk/ryl'&&scope==='all'?openerResult
  :i===0&&pair==='dusk/ryl'&&scope==='lower'?'The Dusk lead was under one percentage point among newly seen players in this rank group. Check whether you can stay close enough to attack before committing to it.'
  :i===0&&pair==='dusk/ryl'&&scope==='emerald'?'Neither opener has a clear advantage in this rank group. Choose the slow for control or Dusk for repeated attacks.'
  :scope==='dusk'&&i===1&&pair==='rift/ryl'
  ?'Keep Riftmaker when you can stay in reach. Move Rylai’s up if the target escapes after your first hit.'
  :'Compare the same row. A lead before shopping can explain a higher win rate.';
 return `<div class="row evNav"><span>Revenant · Patch 26.24 · ${fmt(slot.n)} games · ${fmt(slot.players)} players</span></div>
  <div class="studyControls"><label>Compare games<span class="selectframe"><select id="evScope">
  ${['all',...Object.keys(groups)].map(x=>opt(x,scopeLabel(x),scope)).join('')}
  </select></span></label>
  <div class="segment wide" role="group" aria-label="Gold comparison"><button class="chip" id="byTeam" aria-pressed="${team}">Team gold</button><button class="chip" id="byJungle" aria-pressed="${!team}">Jungle gold</button></div></div>
  <small>This study uses one filter at a time. An opener includes all ranks. Each rank includes all openers.</small>
  <h3>Before the ${ordinal[i].toLowerCase()} legendary</h3>
  ${positionTable(slot,k,o,axis,scope)}
  <p class="note">${team?'Even means the two teams were within 1,000g.':'Even means both junglers were within 300g.'} Each player counts once per row. A dash hides rates below 25 players.</p>
  <p class="note">${tip}</p>
  <details><summary>How the comparison works</summary>
  <p>Ranked solo/duo in NA, EU West, Korea and Taiwan through Jan 1, 2027. We use the last reading before the item. Boots are separate. Sample totals include every item in this slot. Each rate and median gap gives every player equal weight within the group.</p>
  <p>Ranks are recorded at collection. All ranks includes unranked or unknown records. An “After” group covers all ranks with the same first legendary. The third slot can include different second items. Changing the group only affects this view.</p>
  <p>In 736 games from 558 previously unseen players, team gold at first completion reduced average squared prediction error by 20% compared with jungle gold alone. Adjusted comparisons, matched pairs and timing checks use the wider peer study and exclude the planner owner. A pair uses two different players, each matched once. These results cannot establish an item’s effect on wins. Rates never set build priority.</p></details>`;
}

function stateBlock(k,q,lead){
 if(!q)return '<div class="evItem">'+micro(k,null)+'<small>No eligible purchases here.</small></div>';
 const rows=q.states.map((s,i)=>`<tr class="${lead!==null&&i===lead+1?'yourBand':''}"><td>${['Behind','Even','Ahead'][i]}</td><td>${fmt(s.n)}</td><td>${s.players}</td><td>${s.n?s.w+'W · '+(s.n-s.w)+'L':'—'}</td></tr>`).join('');
 const note=q.expected==null?'No reliable item effect estimate.':'Gold-only baseline '+pc(q.expected*100)+'. Observed '+pc(q.w*100/q.n)+'. The gap is descriptive.';
 return `<div class="evItem"><div class="microScore">${pic(k)}<div><b>${name(k)}</b><small>${q.n} games · ${q.players} ${q.players===1?'player':'players'}</small></div><div><strong>${gold(q.gold)}</strong><small>Median lead</small></div></div>
 <table><thead><tr><th>Position</th><th>Games</th><th>Players</th><th>Record</th></tr></thead><tbody>${rows}</tbody></table>
 <p class="note">One player made ${q.top} of ${q.n} purchases. ${note}</p></div>`;
}
const readme=`<details><summary>Use your own Riot timelines</summary><p>Optional local analysis for PC ranked solo/duo. The public examples need no key.</p>
 <ol><li><a href="./RevenantCollector.py" download="RevenantCollector.py">Download the Python 3 collector</a>. It uses the standard library. Open a terminal in its folder.</li>
 <li>Put existing match and timeline JSON files together in a folder named <b>matches</b>. Run <code>python RevenantCollector.py --folder matches</code></li>
 <li>Alternatively, for a private test with a ${link('https://developer.riotgames.com/','Riot developer key')}, list Match-V5 IDs in <b>ids.txt</b>, one per line. Run <code>python RevenantCollector.py --ids ids.txt</code>Or screen a sample of ranked NA games with <code>python RevenantCollector.py --sample 10 --recent 20</code>Small samples may miss Mordekaiser jungle entirely. Enter your key only at the local prompt. Keep development keys and results private.</li>
 <li>Open <b>revenant-games.json</b> below. This tab analyzes your export separately. Refresh to clear it.</li></ol>
 <label class="importLabel">Load local analysis<input type="file" accept=".json,application/json" id="loadEvidence"></label><p id="evStatus" role="status"></p></details>`;
let imported=null;
export function explore(open,s,p,focus,profile,action){
 const c=context(s,p,focus,profile);
 let {item:k,alt:o,slot:i,local}=c;
 let before=action==='beforeBuy',early=false,custom=false,primary=true,axis='team',scope='all';
 // Keep the comparison separate from the recommended and owned items.
 function filterBy(value){
  scope=Object.hasOwn(study[i]?.groups||{},value)?value:'all';
  if(!openers.includes(scope)||scope!==k&&scope!==o)return;
  const choices=['rift','ryl','dusk','liand','vis'].filter(key=>key!==scope&&key!==k&&key!==o);
  if(scope===k)k=choices[0];
  else o=choices[0];
 }
 function fromBuild(){
  if(i!==1||!openers.includes(p.done[0]))return;
  const first=p.done[0];
  if(profile.mode==='standard'&&first==='ryl'&&(k==='rift'||k==='dusk'))o=k==='rift'?'dusk':'rift';
  if(profile.mode==='standard'&&first==='dusk'&&(k==='rift'||k==='ryl'))o=k==='rift'?'ryl':'rift';
  filterBy(first);
 }
 let rank='all',first=i>0&&openers.includes(p.done[0])?p.done[0]:'';
 if(before&&i===2&&first)filterBy(first);
 if(i===1&&first)fromBuild();
 if(action==='caseStudy'){k='unend';o='zhon';i=2;local=false;first='';scope='all'}
 function field(){
  const matchup=local&&c.match;
  const {charts,total,url}=itemTable(i,rank,first,matchup?c.slug:'');
  const example=i===2&&(k==='unend'||o==='unend');
  const shift=!matchup&&rank==='all'&&!first&&general(0)[o]&&general(i||2)[o]?`<p class="evidNote"><b>Why the slot matters</b> Across opponents, ${name(o)} shows ${pc(general(0)[o][1])} first and ${pc(general(i||2)[o][1])} as the ${ordinal[i||2].toLowerCase()} item. Games that reach that point are a different sample.</p>`:'';
  const exampleRow=charts.unend;
  const unending=exampleRow?.[0]>=20?'Unending Despair shows '+pc(exampleRow[1])+' in '+fmt(exampleRow[0])+' third-item games. ':'';
  const explanation=first&&i>2?'Only the first item is fixed. Intervening items vary. ':first&&i===2?'The second item can vary. ':'';
  return `<div class="studyControls">
  <label>Rank<span class="selectframe"><select id="evRank">${opt('all','All ranks',rank)}${opt('emerald','Emerald+',rank)}</select></span></label>
  ${i>0?'<label>Opened with<span class="selectframe"><select id="evFirst">'+opt('','Any first item',first)+openers.map(x=>opt(x,name(x),first)).join('')+'</select></span></label>':''}</div>
  <div class="row evNav"><span>${fmt(total)} games · Ranked solo/duo · 26.24</span>${c.match?'<button class="plain" id="toggleOpponent">'+(matchup?'All opponents':'Only vs '+c.enemy)+'</button>':''}</div>
  <h3>${ordinal[i]} legendary ${matchup?'vs '+c.enemy:first?'after '+name(first):'across opponents'}</h3>
  <small>${explanation}${matchup?'All ranks and openers. Changing either shows all opponents.':c.match?'Opponent filters use all ranks and all openers.':'Includes all enemy builds.'}</small>
  <div class="evItem">${card(k,charts[k])}${card(o,charts[o])}</div>
  <p class="evidNote">${describe(charts[k],charts[o])} ${[charts[k],charts[o]].some(v=>v&&v[0]<20)?'Rates below 20 games are hidden.':''}</p>
  ${example?`<div class="takeaway"><b>Check who bought it</b><p>${unending}In a separate OneTricks sample, one player made all three purchases in this slot. That player was ahead by 1,880 and 3,023 gold in the wins and behind by 289 in the loss.</p><small>These three games cannot tell us which item would have won. Did several enemies stay close long enough for two pulses?</small></div>`:shift}
  <details><summary>Source and uncertainty</summary><p>${link(url,'Lolalytics')} · Global, ${scopeLabel(rank)}, Mordekaiser jungle. Dec 30–31, 2026. Each page refreshes independently. Counts above the chart include the whole group. Rows show completed purchases in this slot, excluding boots. A missing row means the source did not list that item.</p><p>Approximate 95% Wilson intervals reflect sampling noise only. Players may repeat. Gold, enemies and fight length vary. Emerald+ overlaps all ranks.</p></details>`;
 }
 function timelines(){
  return `<div class="studySources"><button class="plain" id="useStudy" aria-pressed="${primary}">Revenant study</button>
   <button class="plain" id="usePro" aria-pressed="${!primary&&!custom}">OneTricks</button>
   ${imported?`<button class="plain" id="useImport" aria-pressed="${custom}">Local export</button>`:''}</div>`+
   (primary?studyPanel(i,k,o,axis,scope):timeline());
 }
 function timeline(){
  const d=custom&&imported?imported:specialists,q=early&&i===0?d.early:d.slots[i];
  const a=q.items[k],b=q.items[o],v=q.validation;
  return `<div class="row evNav"><span>${custom?'Local export · '+d.patch:'OneTricks · Masters+ · 26.23–26.24'} · ${q.all.n} games</span></div>
   <h3>${i===0&&early?'Gold at minute 6':'Gold before the '+ordinal[i].toLowerCase()+' legendary'}</h3>
   <p class="note">${i===0&&early?'Both groups are measured at minute six, before either first item.':'Compare gold with the enemy jungler at the last full reading before purchase.'} Even means within 300 gold. All opponents and builds are included.</p>
   ${i===0?'<button class="plain" id="anchor">'+(early?'Check just before buying':'Compare at minute 6')+'</button>':''}
   ${stateBlock(k,a,c.gold)}${stateBlock(o,b,c.gold)}
   ${a&&b?'<p class="evidNote">Median leads differ by '+fmt(Math.abs(a.gold-b.gold))+' gold. '+(a.players<3||b.players<3?'One or two players account for one side of the comparison. Treat these as examples.':'Similar gold still leaves differences in team strength and matchups.')+'</p>':''}
   <details><summary>How much can gold predict?</summary>
   <p>${q.all.players} players contributed ${q.all.n} eligible games. The two most frequent account for ${q.all.two}. ${v?'A logistic model used only the jungle gold difference. Each player was kept out of their own training set.':'There are too few independent records to test the model.'}</p>
   ${v?'<p>Mean squared prediction error (Brier score) was <b>'+v.brier.toFixed(4)+'</b> with gold and <b>'+v.baseline.toFixed(4)+'</b> using only training win rate. Lower is better. '+(Math.abs(v.brier-v.baseline)<.01?'The difference is small.':'')+'</p>':''}
   <p>Gold comparisons require 50 purchases, eight players, no one above 25% of purchases and better held-out predictions than the baseline. These checks do not prove causation. Results never change recommendations.</p>
   <p>${custom?'Private Match-V5 import.':link(ot,'OneTricks')+' · 100 recent ranked jungle games, Dec 5–24 UTC. Gold was read at the minute before the displayed purchase minute. Missing readings, other items and games ending early reduce coverage.'} ${link('https://sal.aalto.fi/publications/pdf-files/theses/mas/tjal24a_public.pdf','Research background')}</p></details>`;
 }
 const $=id=>document.getElementById(id);
 function draw(){
  const blocked=before?(primary?scope:''):first;
  const allowed=studyKeys.filter(key=>key!==blocked);
  if(!allowed.includes(k))k=Object.keys(itemTable(i,rank,first).charts).find(x=>allowed.includes(x)&&x!==o)||allowed.find(x=>x!==o);
  if(!allowed.includes(o)||k===o)o=Object.keys(itemTable(i,rank,first).charts).find(x=>allowed.includes(x)&&x!==k)||allowed.find(x=>x!==k);
  $('studyBody').innerHTML=`<div class="segment viewOptions"><button class="chip" id="fieldView" aria-pressed="${!before}">Item results</button><button class="chip" id="preView" aria-pressed="${before}">Before purchase</button></div>
  ${i>2?'<small>Before purchase covers slots 1–3. Opening it will show slot 3.</small>':''}
  <div class="evSelect"><label>Item number<span class="selectframe"><select id="evSlot">${ordinal.slice(0,before?3:5).map((t,n)=>opt(n,t,i)).join('')}</select></span></label>
  <label>Item A<span class="selectframe"><select id="evA">${allowed.map(x=>opt(x,name(x),k)).join('')}</select></span></label>
  <label>Item B<span class="selectframe"><select id="evB">${allowed.filter(x=>x!==k).map(x=>opt(x,name(x),o)).join('')}</select></span></label></div>
  ${before?timelines():field()}
  <div class="takeaway"><b>In this draft · ${name(k)}</b><p>${lesson(p,k)}</p><small>${test[k]}</small><b class="otherItem">${name(o)}</b><p>${lesson(p,o)}</p></div>
  ${readme}<div class="row modalfoot"><small>Comparing leaves the build unchanged.</small><button class="primaryBtn" data-action="close">Done</button></div>`;
  const bind=(id,fn,event='onclick')=>{const b=$(id);if(b)b[event]=()=>{fn(b.value);draw();$(id)?.focus({preventScroll:true})}};
  bind('toggleOpponent',()=>{local=!local;if(local){rank='all';first=''}});
  bind('evRank',v=>{rank=v;local=false},'onchange');
  bind('evFirst',v=>{first=v;local=false},'onchange');
  bind('useStudy',()=>{custom=false;primary=true;filterBy(scope)});
  bind('usePro',()=>{primary=false;custom=false});
  bind('useImport',()=>{primary=false;custom=true});
  bind('evScope',filterBy,'onchange');
  bind('byTeam',()=>axis='team');
  bind('byJungle',()=>axis='jungle');
  bind('anchor',()=>early=!early);
  bind('fieldView',()=>before=false);
  bind('preView',()=>{if(before)return;before=true;i=Math.min(2,i);if(primary)filterBy(first||rank)});
  bind('evSlot',v=>{i=+v;early=false;if(!i)first='';if(i===0&&openers.includes(scope))scope='all';if(before&&primary)filterBy(scope)},'onchange');
  bind('evA',v=>{if(v===o)o=k;k=v},'onchange');bind('evB',v=>o=v,'onchange');
  $('loadEvidence').onchange=async e=>{
   const file=e.target.files[0];if(!file)return;
   try{
    if(file.size>5000000)throw Error();
    const data=JSON.parse(await file.text());const rows=validate(data);
    imported={...analyze(rows),patch:data.patch};custom=before=true;primary=false;early=false;i=Math.min(2,i);draw();$('modal').scrollTop=0;
   }catch{$('evStatus').textContent='Use a valid collector export under 5 MB with 1 to 20,000 games.'}
  };
 }
 open('Match evidence','<div id="studyBody"></div>','evidenceDialog');draw();
}
