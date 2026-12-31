import {plan,basePlan,ITEMS} from './engine.js';
import {profileFor} from './opponents.js';
import {battlePlan} from './strategy.js';
import {matchups} from './benchmarks.js?v=12';
import {clearRead,enemyRead,earlyTip,allyRead} from './publicView.js?v=12';
import {interval} from './cohort.js';
const title=k=>ITEMS[k][0];
const link=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+'</a>';
const who=(team,alt='No clear specialist')=>team.slice(0,3).map(x=>x.name).join(', ')||alt;
const color=q=>q>0?'ally':q<0?'foe':'even';
const stage=(label,phase,edge,why,text)=>'<div class="stage '+color(edge)+'"><div class="timeBand"><b>'+label+'</b><small>'+phase+'</small></div><div><b class="call">'+(edge>0?'Your team has the edge':edge<0?'Their team has the edge':'Playable for both')+'</b><p>'+text+'</p><small>'+why+'</small></div></div>';
const bio=(u,name,side,portrait)=>'<div class="lineup '+side+'"><div class="teamTitle">'+name+'</div><div class="faces">'+u.team.slice().sort((a,b)=>a.i-b.i).map(x=>'<span title="'+x.name+'" aria-label="'+x.name+'">'+portrait(x.id,34)+'</span>').join('')+'</div><b>'+u.plan+'</b></div>';
function influence(s,button,itemImg){
 const state={...s,force:''},p=plan(state),q=basePlan(state);
 const diff=p.path.findIndex((x,i)=>q.path[i]!==x),teams=p.teams;
 const choice=diff>=0?p.path[diff]:p.next;
 if(!choice)return '<h3>Full inventory</h3><p>Each completed purchase stays in place. Remove an item to review that slot.</p>';
 const reason=choice==='ryl'&&teams.keepUp&&!teams.exposed?'They have late threats at range. Your early slow costs 2,600 gold and helps turn one hit into a second before they pull ahead.':choice==='rift'&&teams.attrition?'Several opponents want to stay in melee. Let your damage ramp up as they commit.':p.notes[choice];
 return '<div class="fitTitle"><h3>How this affects your build</h3>'+button('toBuild','View build','plain','data-value="'+choice+'"')+'</div>'+
 '<div class="fitPath">'+(diff>=0?itemImg(q.path[diff],29)+'<span>'+title(q.path[diff])+'</span><span aria-hidden="true">→</span>':'')+itemImg(choice,32)+'<b>'+title(choice)+'</b></div>'+
 '<p>'+reason+'</p><small>'+(diff>=0?'Slot '+(diff+1)+' changes when both teams’ tools are considered together. The first item shown is the pick from the simpler matchup rules.':'The team comparison supports the existing order. No extra change to your next buy.')+' This compares automatic recommendations and keeps your purchases.</small>';
}
// Compare the two groups left outside R. No extra requests or re-scoring.
function realmView(s,t,portrait){
 const {us,them}=t;
 const lead=us.back.includes(us.star)?us.star:us.back[0]||us.team.find(x=>x.i===3);
 const cover=us.protect.find(x=>x.i===4&&x!==lead)||us.protect.find(x=>x!==lead);
 const front=us.front.find(x=>x.id!=='Mordekaiser'&&x!==lead);
 const valid=x=>x&&x.id!=='Yuumi';
 const initiators=[...them.dive,...them.engage,...them.front].filter(valid);
 const pressure=initiators[0]||them.protect.find(valid)||them.team.find(x=>x.i===1&&valid(x))||them.team.find(valid);
 const alternate=[...them.team.filter(x=>x.fed),them.star,...them.back,...them.poke,...them.team].find(x=>valid(x)&&x!==pressure);
 const more=them.dive.find(x=>x!==pressure&&x!==alternate);
 const ally=lead?.name||'your backline';
 const timing=x=>{
  if(x.id==='Shaco')return 'Identify the real Shaco before you commit.';
  if(x.id==='Sion')return 'Wait for his charge to end.';
  if(x.id==='Nocturne')return 'Wait for his spell shield to drop.';
  return 'Look for an opening '+profileFor(x,s).when+'.';
 };
 const card=(x,body)=>'<div><div class="fitPath">'+portrait(x.id,28)+'<b>R on '+x.name+'</b></div><p>'+timing(x)+' '+body+'</p></div>';
 const danger=them.dive.includes(pressure);
 const relief=danger?'If '+pressure.name+' dives, R gives '+ally+' room to reposition.':
  them.engage.includes(pressure)?'Isolating '+pressure.name+' can break up the engage before the follow-up lands.':
  them.protect.includes(pressure)?'Isolating '+pressure.name+' cuts off their help for '+alternate.name+'.':
  'Take '+pressure.name+' out if that gives '+ally+' room to fight.';
 const remaining=more&&cover?cover.name+' can help if '+more.name+' follows.':
  alternate.name+' is still outside with '+profileFor(alternate,s).threat+'.';
 const risk=danger?pressure.name+' can still get to '+ally+'. ':
  them.engage.includes(pressure)?pressure.name+' can still engage on '+ally+'. ':
  pressure.name+' stays outside with '+profileFor(pressure,s).threat+'. ';
 const response=cover?'Check that '+cover.name+' can cover '+ally+' first.':
  front?'Check that '+front.name+' can hold the front line first.':
  'If '+ally+' needs you nearby, stay and save E for the approach.';
 const shield=them.team.some(x=>x.id==='Morgana')?'Wait out Black Shield on your target. ':'';
 return '<div class="teamImpact realm"><h3>The 4v4 during Realm of Death</h3><div class="teamKeys">'+
  card(pressure,relief+' '+remaining)+card(alternate,risk+response)+
  '</div><p class="paceLive">'+shield+'If your team needs Smite to secure the objective, stay in the pit and hold R.</p></div>';
}
function sample(s){
 const id=s.draft[6],slug=id==='MonkeyKing'?'wukong':id?.toLowerCase(),r=matchups[slug];
 if(!r)return 'This opposing jungler has no item row in the saved sample. The draft read uses champion tools.'+enemyRead(slug);
 if(r.total<20)return 'Only '+r.total+' games in this pairing. The sample is too small to show a rate.'+enemyRead(slug);
 const [lo,hi]=interval(r.wr,r.total);
 return 'Mordekaiser jungle won '+r.wr.toFixed(1)+'% of '+r.total.toLocaleString('en-US')+' games in this jungle pairing. Approximate 95% range '+lo.toFixed(1)+'–'+hi.toFixed(1)+'%. This pools every other lane and build. '+link('https://lolalytics.com/lol/mordekaiser/vs/'+slug+'/build/?lane=jungle&tier=all&vslane=jungle','Lolalytics · all ranks')+enemyRead(slug);
}
export function teamView(s,p,button,portrait,itemImg){
 const t=p.teams,{us,them,edge,early,mid,lateEdge:late}=t;
 const top='<div class="row teamHeading"><h2>Team matchup</h2><span class="statSub">'+(s.phase==='live'?'Current builds':'Even gold · Draft')+'</span></div>';
 const faces='<div class="lineups">'+bio(us,'Your team','ally',portrait)+bio(them,'Enemy team','foe',portrait)+'</div>';
 if(!t.full)return top+'<div class="missingTeam"><b>'+ (us.team.length+them.team.length)+' of 10 champions selected</b><p>Complete both teams to compare early pressure, teamfights and scaling. One missing carry or support can change the answer.</p>'+button('nextMissing','Choose next champion','primaryBtn')+'</div>';
 const a=battlePlan(t);
 const summary=edge>0?'Your team has the easier setup':edge<0?'Their team has the easier setup':'Both teams have a path to win';
 const rows=[['Early pressure','pressurePicks'],['Engage','engage'],['Protection','protect'],['Poke','poke'],['Late threats','carries'],['Side lanes','split']];
 const compare=rows.map(([label,k])=>'<tr><td>'+who(us[k],'—')+'</td><th scope="row">'+label+'</th><td>'+who(them[k],'—')+'</td></tr>').join('');
 const lead=early===0?'Check who can leave lane first before every river fight.':'Early pressure from '+who((early>0?us:them).pressurePicks,'the stronger lanes')+' matters only if the wave allows a move.';
 const team=mid===0?'Watch key ultimates before committing.':'Watch for combinations from '+who((mid>0?us:them).engage,'the stronger team')+'.';
 const clock='Late threats · '+who(us.carries,'No standout')+' vs '+who(them.carries,'no standout')+'.';
 const mode=s.phase==='live'?'<p class="paceLive">The comparison assumes equal gold. '+p.a.summary+(p.a.gold<0?'You are behind. Take a smaller fight or trade sides.':p.a.gold>0?'Convert your lead into vision and objectives.':'The item order below also uses your live settings.')+'</p>':'';
 return top+'<div class="verdict '+color(edge)+'"><b>'+summary+'</b><p>'+a.urgency+'</p></div>'+mode+faces+
 '<div class="teamKeys"><div><b>Your win condition</b><p>'+a.plan+'</p></div><div><b>What can go wrong</b><p>'+a.danger+'</p></div></div>'+
 '<h3 class="windowTitle">When to fight</h3><div class="stages">'+stage('Early','First clears',early,lead+earlyTip(s.draft[6]),a.opening)+stage('Mid','Level 6 onward',mid,team,a.middle)+stage('Late','Several items',late,clock,a.finish)+'</div>'+
 clearRead()+
 '<div class="teamImpact">'+influence(s,button,itemImg)+'</div>'+
 realmView(s,t,portrait)+
 '<div class="recover"><b>If you fall behind</b><p>'+a.recovery+'</p></div>'+
 '<details class="teamSources"><summary>Compare both teams’ tools</summary><table><thead><tr><th>Your team</th><th>Strength</th><th>Enemies</th></tr></thead><tbody>'+compare+'</tbody></table><small>Up to three examples per row. A dash means no clear specialist.</small></details>'+
 '<details class="teamSources"><summary>Match data and reasoning</summary><p>'+sample(s)+'</p>'+allyRead(s.draft)+'<p><b>Longer games</b> · '+who(us.long,'No clear trend')+' vs '+who(them.long,'no clear trend')+'.</p><p><b>Shorter games</b> · '+who(us.short,'No clear trend')+' vs '+who(them.short,'no clear trend')+'.</p>'+
 '<p>Patch 26.24 · The draft read weighs engage, follow-up, range, protection and carry scaling. The early read uses kit pressure. The timing labels and 4v4 examples are coaching judgments about champion abilities. Both assume even gold.</p>'+
 '<p>'+link('https://winrate.lol/en/scaling','Winrate.lol')+' estimates change per ten minutes in Emerald+. '+link('https://metabot.gg/en/league/champions/late-game-win-rate','MetaBot')+' splits ranked games near 29 minutes. A small late-game adjustment applies only when the direction agrees and both measures reach 1.25 percentage points in magnitude. We require 500 games in the first source and skip off-role picks and custom paths. Stronger signals require 2.5 and 3 points respectively.</p>'+
 '<p>The datasets may overlap. Game length depends on who was winning. A good record in short games cannot tell us who wins lane or whether delaying a match helps. The planner never adds champion win rates together.</p>'+
 '<p>Further reading · '+link('https://mobalytics.gg/lol/guides/how-to-play-the-poke-team-comp','Poke')+' · '+link('https://mobalytics.gg/lol/guides/how-to-dive-team-composition','Dive')+' · '+link('https://mobalytics.gg/lol/champions/mordekaiser/guide/jungle','Mordekaiser jungle')+' · '+link('https://sal.aalto.fi/publications/pdf-files/theses/mas/tjal24a_public.pdf','Jalovaara, 2024, §§4–5')+'</p></details>';
}
