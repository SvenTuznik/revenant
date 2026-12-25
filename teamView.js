import {plan,basePlan,ITEMS} from './engine.js';
import {battlePlan} from './strategy.js';
import {matchups} from './benchmarks.js';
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
function sample(s){
 const id=s.draft[6],slug=id==='MonkeyKing'?'wukong':id?.toLowerCase(),r=matchups[slug];
 if(!r)return 'This opposing jungler has no matchup row in the saved sample. The draft read uses champion tools.';
 const [lo,hi]=interval(r.wr,r.total);
 return 'Mordekaiser jungle won '+r.wr.toFixed(1)+'% of '+r.total.toLocaleString('en-US')+' games in this jungle pairing. Approximate 95% range '+lo.toFixed(1)+'–'+hi.toFixed(1)+'%. This pools every other lane and build. '+link('https://lolalytics.com/lol/mordekaiser/vs/'+slug+'/build/?lane=jungle&tier=all&vslane=jungle','Lolalytics · all ranks');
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
 const mode=s.phase==='live'?'<p class="paceLive">The comparison assumes equal gold. '+(p.a.fed?'You flagged '+p.a.fed.name+' as the biggest threat. ':'')+(p.a.gold<0?'You are behind. Take a smaller fight or trade sides.':p.a.gold>0?'Convert your lead into vision and objectives.':'The item order below also uses your live settings.')+'</p>':'';
 return top+'<div class="verdict '+color(edge)+'"><b>'+summary+'</b><p>'+a.urgency+'</p></div>'+mode+faces+
 '<div class="teamKeys"><div><b>Your win condition</b><p>'+a.plan+'</p></div><div><b>What can go wrong</b><p>'+a.danger+'</p></div></div>'+
 '<h3 class="windowTitle">When to fight</h3><div class="stages">'+stage('Early','First clears',early,lead,a.opening)+stage('Mid','Level 6 onward',mid,team,a.middle)+stage('Late','Several items',late,clock,a.finish)+'</div>'+
 '<div class="teamImpact">'+influence(s,button,itemImg)+'</div>'+
 '<div class="recover"><b>Using Realm of Death</b><p>'+a.ult+' Avoid taking yourself out when your team needs Smite in the pit.</p><b>If you fall behind</b><p>'+a.recovery+'</p></div>'+
 '<details class="teamSources"><summary>Compare both teams’ tools</summary><table><thead><tr><th>Your team</th><th>Strength</th><th>Enemies</th></tr></thead><tbody>'+compare+'</tbody></table><small>Up to three examples per row. A dash means no clear specialist.</small></details>'+
 '<details class="teamSources"><summary>Match data and reasoning</summary><p>'+sample(s)+'</p><p><b>Longer games</b> · '+who(us.long,'No clear trend')+' vs '+who(them.long,'no clear trend')+'.</p><p><b>Shorter games</b> · '+who(us.short,'No clear trend')+' vs '+who(them.short,'no clear trend')+'.</p>'+
 '<p>Patch 26.24 · The draft read weighs engage, follow-up, range, protection and carry scaling. The early read uses kit pressure. The timing labels are coaching judgments, not a prediction for these ten players.</p>'+
 '<p>'+link('https://winrate.lol/en/scaling','Winrate.lol')+' estimates change per ten minutes in Emerald+. '+link('https://metabot.gg/en/league/champions/late-game-win-rate','MetaBot')+' splits ranked games near 29 minutes. A small late-game adjustment applies only when the direction agrees and both measures reach 1.25 percentage points in magnitude. We require 500 games in the first source and skip off-role picks and custom paths. Stronger signals require 2.5 and 3 points respectively.</p>'+
 '<p>The datasets may overlap. Game length depends on who was winning. A good record in short games cannot tell us who wins lane or whether delaying a match helps. The planner never adds champion win rates together.</p>'+
 '<p>Further reading · '+link('https://mobalytics.gg/lol/guides/how-to-play-the-poke-team-comp','Poke')+' · '+link('https://mobalytics.gg/lol/guides/how-to-dive-team-composition','Dive')+' · '+link('https://mobalytics.gg/lol/champions/mordekaiser/guide/jungle','Mordekaiser jungle')+' · '+link('https://sal.aalto.fi/publications/pdf-files/theses/mas/tjal24a_public.pdf','Jalovaara, 2024, §§4–5')+'</p></details>';
}
