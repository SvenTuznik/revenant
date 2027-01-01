import {CHAMPS} from './champions.js';
import {ITEMS,bootKeys} from './engine.js';
import {worldwide as world,matchups} from './benchmarks.js?v=12';
import {partners,sources,emerald,after,counters,early,route,cores,twoPatch} from './publicData.js?v=12';
const fmt=x=>x.toLocaleString('en-US'),pc=x=>x.toFixed(1)+'%';
const signed=x=>(x>0?'+':'')+fmt(x);
const link=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const label=k=>ITEMS[k][0],display=v=>v&&v[0]>=20?pc(v[1])+' · '+fmt(v[0]):v?'Only '+fmt(v[0]):'—';
export const enemyCount=Object.keys(matchups).length;
export const firstKeys=Object.keys(after);
export const globalTable=(rank,first)=>after[first]?.[rank]||(rank==='emerald'?emerald:world);
export const buildLink=(rank,first)=>sources.build+(rank==='emerald'?'':sources.all)+(after[first]?'&item=1_'+sources.itemIds[first]:'');
const source=(rank,first)=>link(buildLink(rank,first),rank==='emerald'?'Emerald+':'All ranks');
export function itemTable(i,rank,first,slug){
 const match=matchups[slug];
 if(match)return {charts:i===0?match.first:match.later[i-1],total:match.total,url:sources.match.replace('{slug}',slug)};
 const opener=i>0?first:'',v=globalTable(rank,opener);
 return {charts:v.slots[i===0?0:i+1],total:v.total,url:buildLink(rank,opener)};
}
function rows(lines,heading){
 return `<div class="evItem byPosition publicRows"><table aria-label="${heading}"><thead><tr><th scope="col">${heading}</th><th scope="col">All ranks</th><th scope="col">Emerald+</th></tr></thead><tbody>${lines.map(([k,a,b])=>`<tr><th scope="row">${k}</th><td>${display(a)}</td><td>${display(b)}</td></tr>`).join('')}</tbody></table></div>`;
}
export function buildRead(p,k,o){
 const boots=bootKeys.includes(k),path=p.path.filter(x=>!bootKeys.includes(x)),i=path.indexOf(k);
 if(!boots&&i===-1||boots!==bootKeys.includes(o))return '';
 const first=!boots&&i>0&&after[path[0]]?path[0]:'';
 const title=boots?'Boots':['First','Second','Third','Fourth','Fifth'][i]+' legendary';
 const slot=boots?1:i===0?0:i+1;
 const lines=[k,o].map(x=>[label(x),...['all','emerald'].map(t=>globalTable(t,first).slots[slot][x])]);
 if(!lines.some(r=>r[1]||r[2]))return '';
 const order=first?' after '+label(first):' · All openers';
 const caution=first&&i>1?'Only the opener is fixed. Intermediate purchases vary. ':'';
 const faster=boots&&[k,o].includes('swift')?'Speed helps against repeated slows. If attacks or hard control stop you first, keep defensive boots. '+link(sources.twoPatch,'Two-patch check')+' shows '+display(twoPatch.swift)+' games for Swiftness. ':'';
 const exact=x=>i===2?cores.core[[...path.slice(0,2),x].join(' ')]:null;
 const examples=[k,o].filter(x=>exact(x)?.[0]>=20);
 const core=examples.length?`<p class="note">${link(sources.cores,'OP.GG')} · Emerald+ after ${label(path[0])} → ${label(path[1])} · ${examples.map(x=>label(x)+' '+display(exact(x))).join(' / ')}. Only completed builds appear here.</p>`:'';
 return `<details class="evidence"><summary>${title}${order}</summary>${rows(lines,'Win % · games')}<p class="note">${caution}${faster}Emerald+ is part of all ranks. Gold and fight length vary. A dash means the source has no row. Lolalytics · ${source('all',first)} · ${source('emerald',first)}</p>${core}</details>`;
}
export function setupRead(tree){
 const r=(name,key,field)=>[name,world[field][key],emerald[field][key]];
 const data=[r('Flash + Smite','Flash','spells'),r('Ghost + Smite','Ghost','spells'),r('Blue','gust','pets'),r('Green','mos','pets'),r('Red','red','pets'),r('Blue + potion','gustPot','pets'),r('Green + potion','mosPot','pets'),r('Red + potion','redPot','pets'),...tree.slice(1,3).map(x=>r(x,x,'runes'))];
 return `<details class="evidence"><summary>Compare spells, pets and your secondary runes</summary>${rows(data,'Win % · games')}
 <p class="note">Each rune is counted separately. Green led in both public samples, with and without a potion. Across 2,936 peer games, the adjusted difference for green versus other starts was −0.1 points (95% interval −4.9 to +4.7). Pick the shield for burst or blue for brush access.</p>
 <p class="note">Lolalytics · ${source('all')} · ${source('emerald')} · 26.24. Starting items and spells reflect different drafts. Move speed combinations are too rare in the peer study to judge.</p></details>`;
}
export const sealRead=()=>`${link(buildLink('all'),'Lolalytics')} shows ${pc(world.seal[1])} wins in ${fmt(world.seal[0])} games with Seal by minute 10. Players can already be ahead. Only 17 peer games included a later Seal purchase after Rylai’s. `;
export function enemyRead(slug){
 const e=early[slug],r=counters.emerald[slug],a=counters.all[slug];
 const norm=(v,rank)=>v?`${link(sources.counter+(rank==='all'?sources.all:''),rank==='all'?'All ranks':'Emerald+')} · ${pc(v[1])} over ${fmt(v[0])} games · Δ2 ${signed(v[2])} points`:'';
 const gaps=[norm(a,'all'),norm(r,'emerald')].filter(Boolean);
 let content=gaps.length?`</p><p><b>Jungle matchup</b><br>${gaps.join('<br>')}<br><small>Δ2 is Lolalytics’ matchup adjustment. Positive values favor Mordekaiser relative to expectations. These pages refresh separately from the item tables.</small>`:'';
 if(!e)return content;
 const [n,,g,cs,xp]=e;
 const tip=n<75?'Small sample. Check the scoreboard before drawing a conclusion.':
 g<=-250&&cs>=0?'A farm lead can hide a gold deficit. Track successful ganks and check both lanes before contesting.':
 g<=-250?'Plan vision before crossing the river. Trade camps if your lanes cannot move.':
 g>=250?'Check lane priority before spending a possible lead on an invade.':
 'Use the actual team gold gap and lane priority before contesting.';
 const group=n>=75&&g<=-250?' In the 15 matchups with at least 75 games and a 250g average deficit or worse, peers fell 338g further behind than in the other 14 matchups. This pattern also held in 512 games from newly seen players. Each player counts once per group.':'';
 return content+`</p><p><b>Mordekaiser at 15 minutes</b> · ${signed(g)} gold · ${signed(cs)} CS · ${signed(xp)} XP relative to the other jungler. ${tip} <small>${link(sources.early,'MetaBot')} · Emerald+ · ${fmt(n)} games. Averages do not set threat ratings.${group}</small>`;
}
export function clearRead(){
 return `<details class="teamSources"><summary>First clear and first dragon</summary><p>${route.order.join(' → ')} was the most common route. Blue starts made up ${route.blueStart}%. Start on the other side if you want to finish near a lane that can move first.</p>
 <p>Allow about three minutes for a clear. ${route.all[2]}% finished six camps by 4:00. ${route.all[3]}% got a kill, assist or death before then. ${link(sources.path,'MetaBot')} reconstructed routes from ${fmt(route.all[0])} ranked games.</p>
 <p><b>Check R before you commit.</b> First dragon died before Mordekaiser learned R in 1,331 of 2,706 peer games. Without R, check Smite and who can reach the pit. If you are outnumbered, trade across the map.</p></details>`;
}

// Role-specific teammate summaries. A highlighted pair is never a draft score.
export function allyRead(draft){
 const found=draft.slice(0,5).flatMap((id,i)=>{
  const a=partners[i+':'+id];
  return a?[`${CHAMPS[id].name} (${['top','','mid','bot','support'][i]}) · ${a[1]}% in about ${a[0]} games`]:[];
 });
 if(!found.length)return '';
 return `<p><b>Allies in this draft</b><br>${found.join('<br>')}<br><small>${link(sources.partner,'METAsrc')} highlights 24 pairings across all ranks. Rounded results can overlap. Missing pairs are unlisted. None changes your draft score.</small></p>`;
}
export function earlyTip(id){
 const row=early[id==='MonkeyKing'?'wukong':id?.toLowerCase()];
 if(!row||row[0]<75||row[2]>-250)return '';
 const check=row[3]>=0?'Check gold even with a CS lead.':'Check lane priority before crossing the river.';
 return ` Against ${CHAMPS[id].name}, Mordekaiser trailed by ${fmt(-row[2])}g on average at 15 minutes in ${fmt(row[0])} Emerald+ games. ${check}`;
}
