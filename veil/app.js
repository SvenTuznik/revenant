import {C,paths,fresh,restore,plan,roles,items as I,styles,openers,shoes,finished,name,examples} from './planner.js?v=2';
import {matchups as stats,overall} from './results.js?v=2';
import {icon} from '../revenant/icons.js';

const $=id=>document.getElementById(id),modal=document.querySelector('dialog');
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('veil:26.24:'+k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem('veil:26.24:'+k,JSON.stringify(v))}catch{toast('Storage unavailable. Changes will last for this page only.')}};
let s=restore(read('draft',null)),p,tab=s.phase==='live'?'Build & runes':'Lane plan',stage='starts',reportMid='',slot,scope,compare='storm',sample=null,timer;
let log=read('games',[]),prefs=read('prefs',{});
if(!Array.isArray(log))log=[];
log=log.filter(g=>Object.hasOwn(C,g?.mid)&&finished.includes(g.first)&&!shoes.includes(g.first)&&typeof g.win==='boolean');
let personal=prefs?.mode===true,watch=openers.includes(prefs?.watch)?prefs.watch:'storm';
const fmt=n=>n.toLocaleString('en-US'),pct=n=>n.toFixed(1)+'%',title=k=>I[k]?.[0]||'Other';
const btn=(act,label,value='',cls='',attrs='')=>`<button data-act="${act}" data-v="${value}" class="${cls}" ${attrs}>${label}</button>`;
const opts=(a,v)=>a.map(([k,t])=>`<option value="${k}" ${String(v)===String(k)?'selected':''}>${t}</option>`).join('');
const sel=(id,ar,v,label)=>`<select aria-label="${label}" id="${id}">${opts(ar,v)}</select>`;
const pic=(id,n=34)=>id?`<img class="portrait" alt="" src="../revenant/portraits/${id}.webp" width="${n}" height="${n}">`:`<span class="empty">${icon('plus',16)}</span>`;
const field=(label,html)=>`<label class="field"><span>${label}</span>${html}</label>`;
const row=(l,r,cls='')=>`<div class="row ${cls}">${l}${r}</div>`;
const eyebrow=t=>`<div class="eyebrow">${t}</div>`;
const card=(t,b,extras='')=>`<section class="panel">${row('<h2>'+t+'</h2>',extras,'head')}${b}</section>`;
const note=t=>`<p class="note">${t}</p>`;
const status=t=>`<span class="badge">${t}</span>`;
const group=(label,txt)=>`<div class="line"><b>${label}</b><p>${txt}</p></div>`;
const link=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
function toast(t){$('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',3600)}
function show(t,h){
 const top=modal.open?modal.scrollTop:0;
 const open=[...modal.querySelectorAll('details[open]')].map(d=>d.id);
 hideTip();$('title').textContent=t;$('dialog').innerHTML=h;
 for(const id of open){const d=modal.querySelector('#'+id);if(d)d.open=true}
 if(!modal.open)modal.showModal();modal.scrollTop=top;
}

import {quote,recipe,buyItem,basket} from './planner.js?v=2';
import {flags,components,penetration,compareRows} from './decision.js';
import {laneData,laneUrl,pairs,pairUrl,options as runeRows,sources,names} from './evidence.js';
import {pairFor,changePath} from '../revenant/paths.js';
import {rateThreat,levels} from '../revenant/threats.js';

const localArt=['ring','shield','lich','shadow','storm','vamp','aether','electro','ignite','tp','pot','memento','second','sudden','overgrowth','rod','sword','seekers','jewel','guise','ashes','verdant','fiend','gem','mote','sixth','last'];
const runeArt=['Conqueror','Triumph','LegendHaste','BonePlating','ult','Adaptive','Scaling','Flat','Tenacity','Move'];
const art=(k,n=36)=>{
 const base=localArt.includes(k)?'art/':runeArt.includes(k)?'../revenant/runes/':k==='Flash'?'../revenant/spells/':'../revenant/items/';
 return `<img class="art" alt="" src="${base}${k==='ult'?'UltimateHunter':k}.png" width="${n}" height="${n}">`
};
const item=(k,n=36,txt=true)=>btn('item',art(k,n)+(txt?`<span>${title(k)}</span>`:''),k,'item',`aria-label="${title(k)}" data-tip="${k}"`);
const round=v=>Math.round(v*10)/10;
const signed=v=>(v>0?'+':'')+round(v).toLocaleString('en-US');
const tone=v=>v>0?'up':v<0?'down':'';
const metric=v=>`<b class="${tone(v)}">${signed(v)}</b>`;
const selected=(bool)=>`aria-pressed="${!!bool}"`;
const chips=(label,key,entries,active)=>`<div class="segment" role="group" aria-label="${label}">${entries.map(([v,t])=>btn('set',t,v,'',`data-key="${key}" ${selected(active===v)}`)).join('')}</div>`;
const detail=(key,label,h,open=false)=>`<details class="drawer" id="${key}" ${open?'open':''}><summary>${label}${icon('chev',15)}</summary><div>${h}</div></details>`;
const smallBtn=(k,label,val=0)=>btn(k,label,val,'link');
const abbreviate=k=>({sorc:'Sorc. Shoes',steel:'Steelcaps',merc:'Mercs',swift:'Swifties',liand:'Liandry’s',morello:'Morello',mejais:'Mejai’s',banshee:'Banshee’s',cap:'Deathcap'})[k]||title(k).replace('Hextech ','').replace('Zhonya’s ','');
const cost=k=>fmt(I[k][1])+'g';
const tag=(k,iconName)=>`<span class="tagLabel">${icon(iconName,14)} ${k}</span>`;
const flag=k=>k==='mr'&&p.mrValue!==null?btn('resistance','Target · '+p.mrValue+' MR',0,'flag',selected(true)):btn('flag',flags[k],k,'flag',selected(p.flags.has(k)));
let activeSlot=-1,preview='',undoPurchase=null,tipOff=null;
const focusSlot=()=>activeSlot>=0?activeSlot:Math.min(p.owned.length,5);
const getConditions=()=>[...$('content').querySelectorAll('details[open]'),...$('state').querySelectorAll('details[open]')].map(d=>d.id);
const phase=()=>`<div id="modebar">${chips('Game phase','phase',[['draft','Draft'],['live','In game']],s.phase)}
${btn('jump',p.live?'Build ↓':'Teams',0,'link menuJump')}</div>`;
function paint(){
 const opened=getConditions();hideTip();
 p=plan(s);write('draft',s);document.body.classList.toggle('playing',p.live);
 const mid=p.mid,record=stats[mid];
 $('hero').innerHTML=eyebrow(icon('mid',15)+' Mid lane <i></i> Patch 26.24')+`<h1>Akali <em>vs</em> ${btn('pick',name(mid)+icon('chev',22),7,'midPick')}</h1><p>${p.profile.title}</p>`;
 document.title=`Akali ${mid?'vs '+name(mid):'mid'} · Veil`;
 $('phase').innerHTML=phase();
 $('state').hidden=!p.live;$('state').innerHTML=p.live?inGame():'';
 $('draft').innerHTML=draftPanel();
 const n=sample?.states?.['*']?.find(r=>r[0]===6)?.[1]||sample?.n;
 $('local').innerHTML=row('<h3>'+(personal?'Personalized':'Standard')+'</h3>',smallBtn('prefs','Preferences'))+
 note(personal?'Your comparison choice is saved on this device.':'Matchup results and draft rules guide purchases.')+
 (sample?row(smallBtn('private',icon('book',16)+' Study · '+fmt(n)+' games'),smallBtn('study','Manage')):smallBtn('study',icon('book',16)+' Load private study'));
 $('tabs').innerHTML=['Lane plan','Build & runes','Team matchup','Item stats'].map(t=>btn('tab',t,t,t===tab?'selected':'',t===tab?'aria-current="page"':'')).join('');
 $('content').innerHTML=tab==='Lane plan'?lane(record):tab==='Build & runes'?build():tab==='Team matchup'?team():report();
 for(const key of opened){const d=$(key);if(d?.tagName==='DETAILS')d.open=true}
}
function draftPanel(){
 const header=row('<h2>Team draft</h2>',sel('example',[[-1,'Custom draft'],[0,'Ahri · Pick'],[1,'Zed · Dive'],[2,'Galio · Tanks'],[3,'Yasuo · Engage'],[4,'Empty draft']],s.example,'Example draft'),'head');
 const cell=n=>{
  const id=s.draft[n],r=roles[n%5],label=id?name(id):'Add '+r.toLowerCase(),f=n>4&&p.foes.find(x=>x.id===id);
  const path=f?`<label class="enemyPath"><select data-path="${id}" aria-label="${p.live?'Observed':'Expected'} build for ${label}">${opts([['auto','Auto'],...pairFor(f).map(k=>[k,paths[k]])],f.build)}${opts(Object.keys(paths).filter(k=>k!=='auto'&&!pairFor(f).includes(k)).map(k=>[k,paths[k]]),f.build)}</select></label>`:'';
  const shot=btn('pick',pic(id,38)+`<span>${label}</span>`+(n===2?icon('lock',13):''),n,'champ',n===2?'disabled':`aria-label="Choose ${n<5?'allied':'enemy'} ${r}, ${label}"`);
  return `<div class="draftCell">${shot}${path}</div>`
 };
 return header+'<div class="sides"><span>Your team</span><span>Enemy team</span></div>'+roles.map((r,i)=>`<div class="pair ${i===2?'focus':''}">${cell(i)}<span title="${r}" class="role">${icon(r.toLowerCase(),17)}</span>${cell(i+5)}</div>`).join('')+
 row(smallBtn('builds',icon('adjust')+' Enemy builds'),note(p.live?'Observed in game':'Expected paths'),'divider')
}
const marks={none:'M5 12h14',medium:'m5 15 7-7 7 7',big:'m5 11 7-6 7 6M5 19l7-6 7 6',carry:'M4 17 2 6l6 5 4-8 4 8 6-5-2 11zM5 21h14'};
const mark=k=>`<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5"><path d="${marks[k]}"/></svg>`;
function threatBoard(){
 if(!p.foes.length)return note('Choose an enemy to rate their threat.');
 const watch=p.foes.find(f=>f.id===s.watch),all=Object.entries(levels);
 return row('<h3>Enemy threats</h3>',Object.keys(s.threats).length?smallBtn('clearRatings','Clear ratings'):'')+
 `<div class="legend">${all.map(([k,v])=>`<span data-level="${k}">${mark(k)}${v.short}</span>`).join('')}</div>
 <div class="threats">${p.foes.map(f=>`<div>${btn('watchFoe',pic(f.id,36)+'<span>'+f.name+'</span>',f.id,'watchFoe',selected(watch===f)+` aria-label="Watch ${f.name}"`)}
 <div class="ratings" role="toolbar" aria-label="${f.name} threat" aria-orientation="horizontal">${all.map(([k,v],i)=>btn('rate',mark(k),f.id,'rating',`data-level="${k}" ${selected(f.level===k)} tabindex="${f.level===k||!f.level&&!i?0:-1}" title="${f.name} · ${v.label}" aria-label="${f.name} · ${v.label}"`)).join('')}</div></div>`).join('')}</div>`+
 note('Tap a portrait for tips. Tap a rating again to clear it.')+
 (watch?`<div class="watchTips">${row('<b>Watching '+watch.name+'</b>',smallBtn('watchFoe','Close',watch.id))}
 <p>Watch ${watch.threat}. Enter ${watch.when}.</p>
 ${watch.immune?note('Tenacity cannot shorten '+watch.immune+'.'):''}
 ${field('Observed build',`<select data-path="${watch.id}" aria-label="Watched build for ${watch.name}">${opts(Object.entries(paths),watch.build)}</select>`)}
 ${note(watch.level==='none'?'Damage priority is off. This champion can still disrupt a fight.':fightTip(watch))}</div>`:'')
}
function fightTip(f){
 if(f.build==='hp'||f.build==='tank')return 'Check whether you can bypass '+f.name+'. A health stacker rewards a burn, while resistance calls for percentage penetration.';
 if(f.build==='lethality')return 'Keep stasis for the physical combo. Attack reduction alone will not handle their spells.';
 if(f.dmg==='m')return 'Use spell protection for the opening catch. Stasis helps if multiple spells arrive together.';
 if(f.dmg==='p'&&p.autos.includes(f))return 'Steelcaps reduce attack pressure. Break vision with W between passive hits.';
 return 'Use a side angle after the opening spell. Keep an exit ready for the return damage.'
}
function inGame(){
 const next=p.next,q=next?recipe(next,[...s.parts,...(s.seal>=0?['seal']:[])]):null;
 const quick=['reach','burst','cc','auto','mr','heal','hp','brawl'];
 const extra=Object.keys(flags).filter(k=>!quick.includes(k));
 return `<div class="liveTop">${row(eyebrow(next?'Next buy':'Inventory'),smallBtn('inventory',icon('bag',15)+' Inventory'))}
 ${next?row(item(next,38)+`<small>${fmt(q.price)}g</small>`,btn('bought','Bought',next,'primary',`aria-label="Bought ${title(next)}"`),'buyNow'):note('Six purchases filled. Remove an item to reopen the plan.')}
 ${ownedList()}${undoPurchase?smallBtn('undoBuy','Undo purchase'):''}</div>`+
 row('<h3>Your gold and level</h3>',p.mid&&benchmarks().length?smallBtn('checkLane','Lane check'):'')+chips('Your gold and level','gap',[['behind','Behind'],['even','Even'],['ahead','Ahead']],s.gap)+
 `<div class="liveFlags">${row('<h3>Incoming damage</h3>',smallBtn('recap',s.recap?'Edit recap':'Death recap'))}
 ${chips('Incoming damage','damage',[['auto','Auto'],['physical','Physical'],['magic','Magic']],s.recap?'recap':s.damage)}
 ${s.recap?note('Using your recap. Auto clears it.'):''}</div>`+
 `<div class="liveFlags">${row('<h3>What’s happening?</h3>',(s.flags.length||p.mrValue!==null)?smallBtn('clearFlags','Clear · '+(s.flags.length+Number(p.mrValue!==null))):'')}
 <div class="quick">${quick.map(flag).join('')}</div>${detail('moreFlags','More fight details',`<div class="quick">${extra.map(flag).join('')}</div>`+field('Who can you reach?',chips('Target access','focus',[['auto','Auto'],['carry','Carries'],['front','Frontline']],s.focus))+(p.foes.some(x=>x.id==='Kayn')?field('Kayn’s form',chips('Kayn’s form','form',[['auto','Auto'],['red','Rhaast'],['blue','Assassin']],s.form)):'')+smallBtn('resistance','Set target magic resistance'),extra.some(k=>s.flags.includes(k)))}</div>`+
 `<div class="liveFlags">${threatBoard()}</div>`+row(smallBtn('inventory','Dark Seal'+(s.seal<0?' / stacks':' · '+s.seal)),smallBtn('resetFight',icon('refresh',14)+' Reset fight'),'divider')
}
function ownedList(){
 const ar=[...p.owned,...s.parts,...(s.seal>=0&&!p.owned.includes('mejais')?['seal']:[])];
 return ar.length?`<div class="held">${ar.map((k,i)=>btn('remove',art(k,28),i,'heldBtn',`aria-label="Remove ${title(k)}" data-tip="${k}"`)).join('')}</div>`:note('Already bought items? Add them in Inventory.')
}


function setup(){
 let spell=p.spell==='Ignite'?'ignite':'tp';
 return `<div class="setup">
 <div>${eyebrow('Starting items')}<div class="bundle">${item(p.start,38,false)}${art('pot',26)}<b>×${p.start==='ring'?2:1}</b></div><strong>${title(p.start)}</strong></div>
 <div>${eyebrow('Keystone')}${btn('runes',art(p.key,42),0,'','aria-label="Inspect rune page"')}<strong>${p.runes[0]}</strong></div>
 <div>${eyebrow('Spells')}<div class="bundle">${art('Flash',35)}${art(spell,35)}</div><strong>Flash + ${p.spell}</strong></div>
 <div>${eyebrow('Skill priority')}<div class="bundle"><kbd>Q</kbd>›<kbd>E</kbd>›<kbd>W</kbd></div><strong>Start Q → W → E</strong></div></div>`
}

function mini(r){
 return `<div class="mini">${['ring','shield'].map(k=>row(item(k,30),`<strong>${pct(r.starts[k][0])} <small>· ${fmt(r.starts[k][1])} games</small></strong>`)).join('')}</div>`+note('All ranks · 26.23–26.24 · Observed game wins, before adjustment for player or draft.')
}

function page(){
 return `<div class="page">${[[p.key==='electro'?'Domination':'Precision',p.runes,p.key==='electro'?['electro','sudden',p.vision,'ult']:['Conqueror','Triumph','LegendHaste','last']],['Resolve',[p.resolve,'Overgrowth'],[p.resolve==='Second Wind'?'second':'BonePlating','overgrowth']]].map(([label,run,icons])=>`<div>${eyebrow(label)}${run.map((t,i)=>`<div class="rune">${icons[i]?art(icons[i],31):'<kbd>LS</kbd>'} ${t}</div>`).join('')}</div>`).join('')}<div>${eyebrow('Shards')}${['Adaptive force',names[p.flex],names[p.shard]].map((r,i)=>`<div class="rune">${art(i===2?({flat:'Flat',scale:'Scaling',ten:'Tenacity'})[p.shard]:i===1&&p.flex==='move'?'Move':'Adaptive',28)} ${r}</div>`).join('')}</div></div>`;
}

function laneStats(mid,compact=false){
 const v=laneData[mid];if(!v)return '';
 const [wr,g,cs,xp,n]=v;
 const verdict=n<300?'Small lane sample':g<=-180?'Expect an early gold deficit':g>=180?'Look to build an early lead':'Gold is usually close at 15';
 return `<div class="laneStats">${row(eyebrow('At 15 minutes · Akali vs '+name(mid)),smallBtn('laneHelp',icon('info',16)+' '+fmt(n)+' games',mid))}
 <div class="laneNums">${[['Gold',g],['Lane CS',cs],['XP',xp],['Game wins',wr]].map(([k,t],i)=>`<div><small>${k}</small>${i===3?'<b>'+pct(t)+'</b>':metric(t)}</div>`).join('')}</div>
 ${compact?'':note(verdict+'. '+(n>=300&&g>=150&&wr<49?'An early lead often fades here. Crash the wave and use the reset to move first.':n>=300&&g< -150&&wr>=50?'The full game looks better than the lane. Preserve experience and look for a numbers advantage.':'Gold, CS and XP are average differences from Akali’s side.'))}
 ${link(laneUrl,'MetaBot · Emerald+ mid · 26.24')}</div>`
}
function dataPair(mid,a,b){
 const record=a==='shield'?stats[mid]?.starts:runeRows[mid],u=record?.[a],v=record?.[b],d=compareRows(u,v);
 if(!d)return '';
 const lead=d.gap>0?a:b;
 const signal=d.signal?names[lead]+' led by '+Math.abs(d.gap).toFixed(1)+' points.':d.enough?'Close or uncertain. Use the trade pattern.':'Small sample. Use the trade pattern.';
 return `<div class="pairData">${[a,b].map((k,i)=>row('<span>'+names[k]+'</span>',`<span><b>${pct(record[k][0])}</b> <small>${fmt(record[k][1])} games</small></span>`)).join('')}${note(signal)}</div>`
}
function reasonPage(){
 const mid=p.mid;
 return group('Starting item',p.startWhy)+
 (dataPair(mid,'shield','ring')||note('Using lane mechanics. No comparable starting pair available.'))+
 group('Trading pattern',p.key==='electro'?'Keep the trade short. Use a spell, passive attack and another hit to trigger Electrocute.':'Stay close enough for repeated passive hits and stagger your spells through the shroud.')+
 group('Lane defense',p.rune==='second'?'Recover between hits while last-hitting. This matters most against frequent poke.':'Take a committed trade while Bone Plating is ready. Avoid letting a single poke remove it.')+
 dataPair(mid,'second','bone')+group('Health shard',p.shard==='flat'?'Flat health gives you a buffer for the first all-in. Scaling health is stronger later.':p.shard==='ten'?'Tenacity and slow resist help against reducible effects. Knockups and suppression ignore tenacity.':'Scaling health rewards a lane you can survive until levels and items arrive.')+
 dataPair(mid,'flat','scale')+
 group('Flex shard',p.flex==='move'?'Move speed gives you more room to dodge and cross the passive ring. You give up early damage.':'Adaptive force adds damage to short trades. Try movement speed when dodging is the limiting factor.')+
 dataPair(mid,'move','adaptive')+(p.key==='electro'?group('Vision',p.vision==='sixth'?'Sixth Sense helps identify wards on your way out of mid. Check the route before roaming.':'Grisly Mementos rewards takedowns with more frequent trinket use.')+dataPair(mid,'sixth','memento'):'')+
 group('Summoners',p.spell==='Teleport'?'Protect a bad reset and recover the next wave. Ignite trades this safety for kill pressure.':'Ignite adds kill pressure and cuts healing on an all-in. Teleport is safer if you expect to lose a full wave on a reset.')+
 note('Percentages are full-game results, all ranks, 26.23–26.24. Every row has its own sample. Player skill and draft can influence these differences.')+
 (stats[mid]?link(stats[mid].link,'Starting items'):'')+' '+(sources[mid]?link(sources[mid],'Rune data'):'')
}
function pages(){
 const manual=(key,label,values)=>field(label,sel(key,[['auto','Automatic'],...values],s[key],label));
 const rows=[['secondary','Resolve',[['second','Second Wind'],['bone','Bone Plating']]],['starter','Starting item',[['shield','Shield'],['ring','Ring']]],['summoner','Summoner',[['Teleport','Teleport'],['Ignite','Ignite']]],['flex','Flex shard',[['adaptive','Adaptive force'],['move','Move speed']]],...(p.key==='electro'?[['vision','Vision',[['memento','Grisly Mementos'],['sixth','Sixth Sense']]]]:[]),['early','Defense shard',[['scale','Scaling health'],['flat','Health'],['ten','Tenacity & slow resist']]]];
 return page()+(p.live?note('Draft choices are locked. Return to Draft to edit this page.'):
 detail('runeOptions','Adjust runes & summoners','<div class="controls">'+field('Keystone',sel('keystone',[['','Automatic'],['electro','Electrocute'],['Conqueror','Conqueror']],s.keystone,'Rune preview'))+rows.map(row=>manual(...row)).join('')+'</div>'+smallBtn('autoPage','Restore automatic page')))+
 detail('runeWhy','Why this setup?',reasonPage())
}
function benchmarks(){
 const v=laneData[p.mid];
 const records=(sample?.states?.[p.mid]||[]).map(([min,n,,g,c,x])=>({min,n,g,c,x,source:sample.source==='archive'?'Mordekaiser archive':'Private study'}));
 if(v)records.push({min:15,n:v[4],g:v[1],c:v[2],x:v[3],source:'Emerald+ mid'});
 return records.sort((a,b)=>b.min-a.min)
}
function checkLane(){
 const options=benchmarks();
 if(!options.length)return show('Lane check',note('No benchmark for this opponent. Load a private study or choose another mid.'));
 show('Lane check vs '+name(p.mid),note('For a replay or postgame review, enter Akali’s totals minus the opposing mid’s at the same minute. Leave unknown values blank. Use total earned gold, separate from recall gold.')+
 field('Checkpoint',sel('minute',options.map(({min,source})=>[min,min+' min · '+source]),options[0].min,'Checkpoint'))+
 `<div class="recap">${[['G','Gold'],['C','CS'],['X','XP']].map(([id,t])=>field(t,`<input id="delta${id}" type="number" placeholder="±" step="1" min="-50000" max="50000">`)).join('')}</div>`+
 '<div id="laneCheck" aria-live="polite"></div>'+note('Each source is separate. These figures describe your lane and do not estimate your chance of winning. Entries disappear when you close this window.'));
 laneCompare()
}
function laneCompare(){
 const r=benchmarks().find(t=>t.min===+$('minute').value);if(!r)return;
 const rows=[['G','Gold',r.g],['C','CS',r.c],['X','XP',r.x]].map(([id,label,base])=>{
  const x=$('delta'+id),v=x.value!==''&&x.checkValidity()?+x.value:null;
  return [label,signed(base),v===null?'—':signed(v),v===null?'—':metric(v-base)]
 });
 $('laneCheck').innerHTML=table(['At '+r.min+' min',r.min===15?'Average':'Median','Your gap','vs usual'],rows)+
 note(r.source+' · '+fmt(r.n)+' '+(r.n===1?'game':'games')+'. '+(r.min===15?'Positive values favor Akali. The last column compares your gap with the matchup average.':'Private sample only. A few games can move this median substantially.'))
}
function nextPlay(){
 if(s.energy==='low')return ['Restore energy','Keep enough space to last-hit safely. Use W for energy only if the enemy jungler cannot punish the cooldown.'];
 if(s.wave==='in'&&s.river==='danger')return ['Protect the incoming wave','Expect a dive with '+(p.jg?.name||'the jungler')+' nearby. Thin the wave from range, ping for cover and keep W to disengage.'];
 if(s.wave==='in')return ['Collect the wave','Stay on your side and take the experience. Ping the roam and move after the wave is safe.'];
 if(s.river==='danger')return ['Stay on the warded side','Hold E to retreat from '+(p.jg?.name||'the jungler')+'. Avoid following a mark into fog.'];
 if(s.wave==='crash')return ['Use the reset window',s.river==='safe'?'Look for a short move with '+(name(s.draft[1])==='Choose mid'?'your jungler':name(s.draft[1]))+' or buy before the bounce.':'Spend your gold or place a shallow ward. Check the enemy jungler before moving further.'];
 if(s.window==='spent')return ['Trade before the spell returns',p.profile.trade+(s.wave==='out'?' Keep the trade short and finish your crash.':' Leave one dash for the way out.')];
 if(s.wave==='out')return ['Finish the crash','Stay behind your larger wave. Keep W ready for the gank and reset once the wave reaches the turret.'];
 return ['Wait for the opening',p.profile.wave];
}
function wavePlan(){
 const [t,b]=nextPlay();
 return detail('windowPlan','What should I do this wave?',
 field('Wave',chips('Wave direction','wave',[['neutral','Even'],['in','Coming in'],['out','Pushing'],['crash','Crashed']],s.wave))+
 field('River',chips('River information','river',[['unknown','Unknown'],['safe','Clear'],['danger','Threat']],s.river))+
 field(p.op?.threat||'Enemy response',chips('Enemy cooldown','window',[['ready','Ready'],['spent','Spent']],s.window))+
 field('Energy',chips('Akali energy','energy',[['high','Ready'],['low','Low']],s.energy))+
 `<div class="readout">${group(t,b)}</div>`+smallBtn('clearWave','Reset wave'),p.live)
}
function lane(record){
 const l=p.profile,mid=p.mid,sets=`<div class="setupBar">${setup()}</div>`+
 row('<span>'+p.resolve+' · Overgrowth</span>',smallBtn('runes','Full page & why '+icon('chev',14)),'divider');
 const jg=p.jg;
 const danger=jg?.immune?'Shroud cannot cancel '+jg.immune+' once it connects.':'Keep E for the exit once they approach.';
 const coach=card(mid?'Playing into '+name(mid):'Trading windows',
 `<div class="timeline">${[['01–02','First waves',l.wave],['03–05','Trade window',l.trade],['06+','All-in',l.six]].map(([lv,t,b])=>`<div><span>${lv}</span>${group(t,b)}</div>`).join('')}</div>`+
 (jg?`<div class="signal">${pic(jg.id,33)}<p><b>${jg.name} ganks</b> · Watch ${jg.threat}. ${danger} ${p.op?.cc?'Stay out of range of '+p.op.name+'’s '+p.op.cc+' while backing away.':''}</p></div>`:'')+wavePlan(),mid?smallBtn('pick',pic(mid,28)+'Change mid',7):'');
 return card('Lane setup',sets+laneStats(mid,true),status(styles[l.kind]))+
 (p.live?shopPanel()+routeCard():coach+routeCard()+shopPanel())+
 (p.live?coach:'')+
 (record?card('Starting item results',mini(record),smallBtn('tab','Item stats →','Item stats')):card('Matchup evidence',note('No verified item split for this matchup. The plan uses champion abilities and team composition.'),smallBtn('tab','Other matchups →','Item stats')))+localRead(mid)
}
function buy(){
 const q=quote(p,s.gold),key=q.id,next=p.next,alt=q.alt,trip=basket(p,s.gold);
 const route=trip.trail.length<2?'':`<div class="alternative">${row('<b>Buy together · '+fmt(trip.spent)+'g</b>',p.live?smallBtn('buyTrip','Bought all'):'')}<div class="optionLine">${trip.trail.map(k=>item(k,27)).join(' + ')}</div>${note(fmt(trip.left)+'g left. This bundle includes the first component above.')}</div>`;
 const buyAction=k=>p.live?smallBtn('bought','Bought',k):'';
 const product=(k,price)=>row('<div>'+item(k,34)+'<b class="price">'+fmt(price)+'g</b></div>',buyAction(k),'deal');
 return (key?product(key,q.price):'')+`<p>${q.note}</p>`+
 (next?note('Toward '+title(next)+' · '+fmt(q.tree.price)+'g remaining'+(q.tree.consumes.length?' after owned components.':'.')):'')+
 route+(alt?`<div class="alternative">${product(alt.id,alt.price)}${note(alt.note)}</div>`:'')+
 (p.anti&&!p.owned.includes('morello')&&!p.parts.includes('orb')&&alt?.id!=='orb'?note('Healing is uncovered. Consider Orb if a teammate cannot apply anti-heal.'): '')
}
function shopPanel(){
 return card(p.owned.length?'Next recall':'First recall','<div id="buy">'+buy()+'</div>'+
 row(note(p.live?'Uses your inventory. Update gold at each shop.':'Switch to In game to track components.'),smallBtn(p.live?'inventory':'live',p.live?'Inventory':'In game →'),'divider')+
 (p.live?sealAdvice():''),`<label class="money"><input aria-label="Recall gold" id="gold" type="number" min="0" max="10000" step="1" value="${s.gold}"> gold</label>`)
}
function sealAdvice(){
 if(s.seal<0)return '';
 const owned=p.owned.includes('mejais'),max=owned?25:10;
 const risk=p.flags.has('burst')||p.flags.has('dive')||p.behind||!!p.summary&&!p.flags.has('safe');
 const txt=owned?(s.seal>=10?'Movement bonus active. One death can cost 10 stacks.':'The movement bonus activates at 10 stacks. Look for low-risk assists.'):
 risk?'Keep the Seal unupgraded while you are vulnerable. Use your next gold for a safer rotation.':s.seal===10?'The 1,150g upgrade keeps all 10 stacks and turns on the movement bonus. Check your escape before upgrading.':s.seal>=8?'An upgrade needs more stacks to turn on the speed bonus. Keep your core timing unless the next fight looks safe.':'Hold the Seal while there is space. Finish a core item before risking an upgrade.';
 return `<div class="watchTips">${row(item(owned?'mejais':'seal',27),smallBtn('inventory',s.seal+'/'+max+' stacks'))}${note(txt)}</div>`
}
function localRead(mid){
 const lane=sample?.states?.[mid]||[],study=sample?.lanes?.[mid]||[];
 if(!lane.length&&!study.length)return '';
 return card('Your study vs '+name(mid),(lane.length?table(['Clock','Games','Gold','CS','XP'],lane.map(([m,n,w,g,c,x])=>[m+' min',n,metric(g),metric(c),metric(x)])):'')+
 note('Median differences. '+(sample.source==='archive'?'Every recovered game includes Mordekaiser jungle. The sample stays out of training.':'These first-item histories are descriptive only.')),smallBtn('private','Study →',mid))
}


function path(){
 const i=focusSlot();
 return `<div class="route">${p.build.map((k,j)=>btn('focusSlot',`<small>${p.owned.includes(k)?'Owned':p.next===k&&p.live?'Next':shoes.includes(k)?'Boots':String(j+1).padStart(2,'0')}</small>${art(k,47)}<span>${abbreviate(k)}</span>`,j,'slot',`data-tip="${k}" aria-label="Slot ${j+1} · ${title(k)}" ${selected(i===j)}`)).join('')}</div>`
}
function picks(i){
 const id=p.build[i],b=shoes.includes(id),owned=p.owned.includes(id);
 if(owned)return [];
 const list=b?shoes:finished.filter(k=>!shoes.includes(k));
 const first=p.owned.length===0&&p.build.findIndex(k=>!shoes.includes(k))===i;
 const score=k=>b?p.bootsScore[k]:first?(p.startsScore[k]??-5):p.rank[k]??0;
 const keys=list.filter(k=>k!==id&&!p.owned.includes(k));
 const priority=[p.recommended[i],first?(personal?watch:compare):null,first?'gun':p.defense];
 return [...new Set([...priority.filter(k=>keys.includes(k)),...keys.sort((a,b)=>score(b)-score(a))])];
}
function yourSplit(k,i){
 const position=p.build.slice(0,i).filter(x=>!shoes.includes(x)).length;
 const index=shoes.includes(k)?'boots':position===0?'first':position===1?'second':'';
 if(!index||!p.mid)return '';
 const recorded=log.filter(g=>g.mid===p.mid&&g[index]===k);
 const study=index==='first'?sample?.lanes?.[p.mid]?.find(row=>row[0]===k):null;
 const words=[];
 if(recorded.length)words.push('My games · '+recorded.filter(g=>g.win).length+' wins in '+recorded.length);
 if(study)words.push((sample.source==='archive'?'Mordekaiser archive':'Private study')+' · '+study[2]+' wins in '+study[1]);
 return words.length?note(words.join(' / ')+' vs '+name(p.mid)+'. Shown separately, without adjusting the public rate.'):''
}
function slotRead(k,i){
 const t=stats[p.mid]?.slots[k]?.[i];
 return t?note('Slot '+(i+1)+' vs '+name(p.mid)+' · '+pct(t[0])+' wins · '+t[1]+'% share · all ranks, boots included.'):''
}
function routeCard(full=false){
 const i=focusSlot(),k=p.build[i],bought=p.owned.includes(k),choices=picks(i);
 const alt=choices.includes(preview)?preview:choices[0];
 const next=p.next,changed=Object.keys(s.swaps).length>0||!!s.force;
 const action=bought?smallBtn('remove','Remove',i):p.live?smallBtn('bought','Bought',k):smallBtn('item',icon('info',16)+' Details',k);
 const selectedView=`<div class="picked">${row('<div>'+item(k,33)+'<small>'+cost(k)+'</small></div>',action)}<p>${p.explain[k]||I[k][2]}</p>${full?slotRead(k,i)+yourSplit(k,i):''}</div>`;
 const swap=alt?`<div class="swaps">${row(eyebrow('Compare this slot'),sel('alt',choices.map(a=>[a,title(a)]),alt,'Compare another item'))}
 <div class="optionLine">${choices.slice(0,4).map(a=>btn('preview',art(a,29)+'<span>'+abbreviate(a)+'</span>',a,'choice',selected(alt===a)+` data-tip="${a}"`)).join('')}</div>
 ${row(smallBtn('compareItems','Compare details',alt),btn('swap','Use '+abbreviate(alt),alt,'primary'))}</div>`:'';
 const noteSwap=changed?row(note('Manual item order'),smallBtn('autoItems','Restore automatic')):'';
 const summary=next&&p.mid?`<div class="driver">${p.drivers.slice(0,3).map(d=>'<span>'+d+'</span>').join('')}</div>`:'';
 return card(p.live?'Item path':'Build path',summary+path()+selectedView+noteSwap+(full||activeSlot>=0?swap:note('Select any slot to compare or swap items.'))+
 (full?detail('orderReasons','Why this order?',`<div class="reasons">${p.build.map(n=>row(item(n,27),`<p>${p.owned.includes(n)?'Purchased.':p.explain[n]||I[n][2]}</p>`)).join('')}</div>`):''),
 full?smallBtn('copy',icon('copy',14)+' Copy plan'):smallBtn('tab','Build & runes →','Build & runes'))
}
function compareItems(k){
 const i=focusSlot(),base=p.build[i],change=I[k][1]-I[base][1],exists=p.build.indexOf(k);
 const body=[base,k].map((key,j)=>`<div>${eyebrow(j?'Alternative':'Current slot')}${item(key,34)}
 <p class="price">${cost(key)}</p><p>${I[key][2]}</p><p>${p.explain[key]||''}</p>${slotRead(key,i)}${yourSplit(key,i)}</div>`).join('');
 show('Compare slot '+(i+1),`<div class="compare">${body}</div>`+
 note(title(k)+(change===0?' costs the same.':' costs '+fmt(Math.abs(change))+'g '+(change<0?'less.':'more.'))+(exists>=0?' Switching exchanges slots '+(i+1)+' and '+(exists+1)+'.':' Switching replaces '+title(base)+'.'))+
 note('Slot results include boots. Timing and game state can explain differences. No exact per-slot counts are available.')+
 btn('swap','Use '+title(k),k,'primary'))
}
function swapItem(k){
 const i=focusSlot();if(!picks(i).includes(k))return;
 const order=[...p.build],other=order.indexOf(k);
 if(other>=0)order[other]=order[i];order[i]=k;s.swaps={};
 order.forEach((x,j)=>{if(j>=p.owned.length&&x!==p.recommended[j])s.swaps[j]=x});
 preview='';undoPurchase=null
}
function defense(){
 const split=p.mix,manual=p.recap?'Last death':p.manual!=='auto'?'Manual focus':'Estimated pressure';
 const value=p.mrValue;
 const display=p.recap?split.map(v=>Math.round(v*100)+'%'):['Physical','Magic','True'];
 const description=p.recap?'One death can overrepresent a single enemy.':p.manual!=='auto'?'This is your defensive focus.':'Draft and threat weights estimate pressure. Use Death recap to enter actual damage.';
 return card('Defense check',
 row(eyebrow(manual),smallBtn('recap',icon('adjust',15)+' Death recap'))+
 `<div class="pressure" aria-hidden="true">${split.map(v=>`<i style="width:${100*v}%"></i>`).join('')}</div>`+
 `<div class="splitLabels">${['Physical','Magic','True'].map((t,i)=>`<span>${t} ${p.recap?display[i]:''}</span>`).join('')}</div>`+note(description)+
 group(title(p.boots),p.explain[p.boots])+
 (p.summary?note(p.summary):'')+
 (split[2]>.25?note('True damage bypasses armor and MR. Avoid the trigger, add health or time stasis before it hits.'):'')+
 detail('ccNotes','Control & recovery',
 group('Tenacity helps',p.cc.map(x=>x.name+' · '+x.cc).join(' / ')||'No flagged reducible control in this draft.')+
 group('Tenacity exceptions',p.foes.filter(x=>x.immune).map(x=>x.name+' · '+x.immune).join(' / ')||'Check for displacement, knockups and suppression.')+
 group('Healing',p.heal.map(f=>f.name+' · '+f.heal).join(' / ')||'No major healing flags. Check the actual build.')+
 note(p.anti?'Consider Oblivion Orb before completing Morellonomicon. Check who can apply it.':'Avoid duplicating reliable allied anti-heal.'))+
 detail('penRead','Magic penetration',note(value===null?'Compare penetration against the target you can actually reach. Enter the displayed MR to see the difference.':penText(value))+smallBtn('resistance','Set target magic resistance')),
 status(p.threat?'Watch '+p.threat.name:'Open draft'))
}
function penText(v){
 const calc=penStudy(v,s.quest),diff=Math.round(calc.void.damage-calc.shadow.damage);
 return 'At '+v+' MR, Void Staff passes '+(diff===0?'the same damage as':Math.abs(diff)+' '+(diff>0?'more':'less')+' damage than')+' Shadowflame per 1,000 raw magic damage, counting only penetration. '+(p.owned.includes('sorc')?(s.quest?'Includes Spellslinger’s Shoes.':'Includes Sorcerer’s Shoes.'):'No magic penetration from boots.') 
}
function penStudy(v,quest){
 return penetration(v,p.owned.includes('sorc')?(quest?'quest':'sorc'):'none',p.owned.includes('storm')?15:0);
}
function penTable(v,quest){
 const calc=penStudy(v,quest);
 return table(['Penetration','MR left','Damage'],[['Neither','base'],['Shadowflame','shadow'],['Void Staff','void'],['Both','both']].map(([k,id])=>[k,round(calc[id].effective),Math.round(calc[id].damage)]))+
 note('Against '+v+' MR for 1,000 raw magic damage. Includes '+(p.owned.includes('sorc')?(quest?'upgraded boots (8% and 20 flat)':'Sorcerer’s Shoes (12 flat)'):'no boot penetration')+(p.owned.includes('storm')?' and Stormsurge (15 flat)':'')+'. This isolates penetration. AP, Shadowflame’s low-health passive, other effects and resistance reductions can change the winner.')
}
function refreshPen(){
 const v=$('mrInput').value;
 $('calc').innerHTML=v!==''&&Number.isInteger(+v)&&+v>=0&&+v<=500?penTable(+v,$('quest').checked):''
}
function build(){
 return routeCard(true)+shopPanel()+defense()+card('Runes & summoners',setup()+pages(),p.live?status('Locked at draft'):smallBtn('runes','Adjust'))+
 card('Compare openers',openCompare())+localRead(p.mid)
}
function openCompare(){
 const pref=personal?watch:compare,first=p.build.find(k=>!shoes.includes(k));
 const other=pref===first?(first==='gun'?'storm':'gun'):pref;
 return `<div class="compare">${[first,other].map(k=>`<div>${item(k,31)}<p class="price">${cost(k)}</p><p>${I[k][2]}</p>${slotRead(k,0)}</div>`).join('')}</div>`+
 row(p.owned.some(k=>!shoes.includes(k))?note('First item purchased.'):field('Preview opener',sel('force',[['','Automatic'],...openers.map(k=>[k,title(k)])],s.force,'Preview opener')),field('Compare with',sel('compare',openers.filter(k=>k!==first).map(k=>[k,title(k)]),other,'Compare opener')),'controls')+
 note('Public slot one includes boots. Previewing an opener resets manual item swaps.')
}
function alliesRead(){
 const data=s.draft.slice(0,5).flatMap((k,j)=>pairs[j]?.[k]?[[k,...pairs[j][k]]]:[]);
 const notes=p.setup.length?'Chain your entry after '+p.setup.slice(0,2).map(name).join(' or ')+'. Keep shroud until the enemy turns.':'With limited setup, approach from fog. Wait for the first enemy cooldown and keep a dash for the way out.';
 return card('Allied setup',group('Who starts the fight?',notes)+
 (data.length?table(['Teammate','Wins','vs expected','Games'],data.map(([k,w,d,n])=>[pic(k,23)+' '+name(k),pct(w),delta(d),fmt(n)+(n<500?' *':'')]))+
 note('Selected role pairings only. Difference from the expected result based on each champion’s own win rate. * Under 500 games. These figures do not add together.')+link(pairUrl,'MetaBot · All tiers · 26.24'):'')+
 group('River timing',s.draft[1]?'Move with '+name(s.draft[1])+' after pushing the wave into tower. '+(p.jg?'Avoid '+p.jg.name+'’s '+p.jg.threat+' on the way.':'Check both river entrances.'):'Choose your jungler to see river timing.'))
}
function team(){
 const aim=p.target;
 return card('Team fight plan',group('First target',aim?(p.frontline?'Take the closest safe angle on ':'Approach from the side onto ')+aim.name+'. Enter '+aim.when+'. Watch '+aim.threat+'.':'Add an enemy or clear ratings to choose a target.')+
 group('Holding an exit',p.divers.length?'If '+p.divers.slice(0,2).map(f=>f.name).join(' or ')+' commits, threaten the follow-up carry. Keep one dash and W for the second wave.':'Do not show the flank before your team is close. Keep W for the first turn onto you.')+
 (p.priority?group('Highest threat',p.summary+fightTip(p.priority)):'')+
 (p.live?'':smallBtn('live','Rate enemy threats →')))+alliesRead()+defense()+
 card('Enemy matchups',p.ranked.map(f=>`<div class="foe">${pic(f.id,38)}<div><strong>${f.name} · ${paths[f.build]} ${f.level?' · '+levels[f.level].label:''}</strong><p>Watch ${f.threat}. Enter ${f.when}.</p>${note(fightTip(f))}</div></div>`).join('')||note('Choose an enemy to see a threat and an opening.'),smallBtn('builds','Edit builds'))
}


const metabot='https://metabot.gg/en/league/champion/Akali/build';
const table=(heads,lines)=>`<div class="scroll"><table><thead><tr>${heads.map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${lines.map(a=>'<tr>'+a.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
function report(){
 let mid=reportMid||p.mid,r=stats[mid],options=[...new Set([...Object.keys(stats),...Object.keys(laneData),...Object.keys(runeRows)])].sort((a,b)=>name(a).localeCompare(name(b))).map(k=>[k,name(k)]);
 if(sample)for(const k of Object.keys(sample.lanes))if(!options.some(a=>a[0]===k))options.push([k,name(k)+' · private']);
 if(!options.some(a=>a[0]===mid))options.unshift([mid,mid?name(mid):'Choose a lane']);
 const section=sel('reportMid',options,mid,'Statistics matchup');
 let body=note('No verified Akali item split here. Select a covered mid or use the separate overall table below.');
 if(r){
 const bySlot=!['boots','starts'].includes(stage);
 let lines=Object.entries(bySlot?r.slots:r[stage]).map(([k,v])=>[k,bySlot?v[Number(stage)-1]:v]).filter(([,v])=>v).sort((a,b)=>(parseFloat(b[1][1])||0)-(parseFloat(a[1][1])||0));
 body=`<div class="metrics">${[['Akali game wins',r.wr.toFixed(2)+'%'],['Matchup games',fmt(r.games)],['Opponent',name(mid)]].map(([t,v])=>'<div>'+eyebrow(t)+'<strong>'+v+'</strong></div>').join('')}</div>`+
 `<div class="pills">${[['starts','Starts'],['boots','Boots'],...[1,2,3,4,5,6].map(i=>[String(i),'Slot '+i])].map(([v,t])=>btn('stage',t,v,stage===v?'active':'')).join('')}</div>`+
 table(['Purchase','Win rate',bySlot?'Share':'Games','vs lane avg.'],lines.map(([k,[wr,n]])=>[item(k,28),pct(wr),bySlot?n+'%':fmt(n),delta(wr-r.wr)]))+
 note((bySlot?'Boots count as a slot. Shares are rounded by the source, so exact item counts are unavailable.':'Starts include Ring + 2 potions, Shield + 1 potion or Seal + Refillable. Boots cover any timing.')+' Differences use the matchup’s game win rate. Small groups and later completions can be highly selective.')+link(r.link,'Winrate.gg · All ranks · 26.23–26.24')
 }
 return card('Matchup results',body+evidence(mid),section)+directory()+
 card('Across mid matchups',note('Each row compares like slots. Ring and Shield include potions. Gunblade and Stormsurge are slot 1 including boots. Select a champion to see that split above.')+
 table(['Enemy mid','Games','Wins %','Ring','Shield','Gunblade','Stormsurge'],Object.entries(stats).sort((a,b)=>b[1].games-a[1].games).map(([k,x])=>[btn('report',pic(k,24)+name(k),k,'link'),fmt(x.games),pct(x.wr),...[x.starts.ring,x.starts.shield,x.slots.gun[0],x.slots.storm[0]].map(v=>pct(v[0]))])),btn('csv','Export CSV',0,'link'))+
 card('Overall item paths',note('73,904 Emerald+ games · Patch 26.24 · Boots excluded. Separate sample. Shares are relative to eligible paths at each depth.')+
 table(['Path','Games','Wins','Share','Median'],overall.map(([path,w,share,t,n])=>[path.split(' ').map(k=>item(k,30,false)).join(' › '),fmt(n),pct(w),pct(share),t]))+note('Completed builds select for players who could buy them. Mejai’s is a clear example of a purchase often made with an existing lead.')+link(metabot,'MetaBot · December 26, 2026'))+studyBlock(mid)
}
const delta=n=>{const d=Math.round(n*10)/10;return `<span class="${d>0?'up':d<0?'down':''}">${d>0?'+':''}${d.toFixed(1)} pp</span>`};
let studyMid='*';
function studyBlock(mid){
 if(!sample)return card('Private research',note('Import Veil-summary.json from your study or Veil-recovered.json from the archive. Player and match IDs stay off the site.'),btn('study','Load file',0,'link'));
 const arch=sample.source==='archive',snap=sample.states||{};
 const keys=[...new Set([...Object.keys(sample.lanes),...Object.keys(snap)])].filter(k=>k!=='*').sort((a,b)=>name(a).localeCompare(name(b)));
 const key=studyMid||(keys.includes(mid)?mid:'*');
 const selector=sel('privateMid',[['*','All lanes'],...keys.map(k=>[k,name(k)])],key,'Private study opponent');
 const intro=arch?'Recovered Mordekaiser jungle games · '+sample.n+' usable timelines on 26.24. Akali players cannot be grouped, so these rows are excluded from training.':sample.n+' role-verified games · '+sample.players+' players. The probability model is evaluated offline on unseen players.';
 let bucket=sample.lanes[key]||[];
 if(key==='*'){
  const combined=new Map();
  for(const [k,n,w] of Object.values(sample.lanes).flat()){
   const row=combined.get(k)||[k,0,0,null];row[1]+=n;row[2]+=w;combined.set(k,row)
  }
  bucket=[...combined.values()]
 }
 const perLane=key!=='*'&&!arch;
 const summary=sample.ten?.[key],points=snap[key]||[];
 const diff=v=>'<span class="'+(v>0?'up':v<0?'down':'')+'">'+(v>0?'+':'')+v+'</span>';
 const timing=points.length?group('Lane differences',arch?'Six minutes covers all ranked recoveries, including older patches and snapshots. Later readings require a complete 26.24 timeline. Values are medians versus the opposing mid.':'Median difference versus the opposing mid at each available minute. Wins refer to the full match.')+
  table(['Time','Games','Wins','Gold','CS','XP'],points.map(([m,n,w,g,c,x])=>[m+' min',n,w,diff(g),diff(c),diff(x)])):
  summary?group('Lane at 10 minutes','Median across '+summary[0]+' games · '+summary[1]+' gold · '+summary[2]+' CS · '+summary[3]+' XP relative to '+name(key)+'.'):'';
 const items=bucket.length?group('First non-boot item','Observed wins on 26.24 only. Small groups can be misleading.')+
  table(['Item','Wins','Games',...(perLane?['Players']:[])],[...bucket].sort((a,b)=>b[1]-a[1]).map(([k,n,w,u])=>[title(k),w,n,...(perLane?[u]:[])])):
  note('No complete first-item history for this selection.');
 return card(arch?'Recovered sample':'Private research',note(intro)+timing+items+btn('study','Change or unload file',0,'link'),selector)
}

function picker(i){
 slot=i;scope='role';
 show('Choose '+(i<5?'allied ':'enemy ')+roles[i%5].toLowerCase(),`<input id="find" type="search" placeholder="Search all 173 champions" aria-label="Search all champions" autocomplete="off">${row('<div id="filters"></div>',btn('pickId','Clear slot','','link'))}<div class="grid" id="choices"></div>`);
 $('find').focus();fill()
}
const clean=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'');
function fill(){
 const q=clean($('find').value);
 $('filters').innerHTML=['role','all'].map(v=>btn('scope',v==='role'?roles[slot%5]:'All',v,!q&&scope===v?'active':'')).join('');
 const aliases={TwistedFate:'tf',MonkeyKing:'wukong',JarvanIV:'j4',MissFortune:'mf',AurelionSol:'asol',LeeSin:'lee'};
 let ids=Object.keys(C).filter(id=>q?clean([id,name(id),aliases[id]||''].join(' ')).includes(q):scope==='all'||C[id].roles.includes('TJMBS'[slot%5]));
 ids.sort((a,b)=>Number(clean(name(b)).startsWith(q))-Number(clean(name(a)).startsWith(q))||name(a).localeCompare(name(b)));
 $('choices').innerHTML=ids.map(id=>btn('pickId',pic(id,38)+name(id),id,id===s.draft[slot]?'active':'',s.draft.includes(id)&&id!==s.draft[slot]?'disabled':'')).join('')||note('No champions found.')
}

function builds(){
 show('Enemy builds',note('Auto uses the champion’s default damage and threats. In-game changes keep the original rune page.')+
 p.foes.map(f=>row(`<span class="champ">${pic(f.id,30)}${f.name}</span>`,sel('b'+f.id,Object.entries(paths),f.build,'Path for '+f.name),'buildrow')).join('')+
 (p.foes.length?btn('saveBuilds','Apply paths',0,'primary'):note('Pick enemies first.')))
}
function journal(){
 const mid=p.mid,possibleFirst=finished.filter(k=>!shoes.includes(k)),actual=p.owned.filter(k=>!shoes.includes(k));
 let records=log.filter(g=>g.mid===mid);
 show('My games',note('Saved on this browser only. Your results do not train Standard.')+(mid?`<h3>Akali vs ${name(mid)}</h3>`+
 field('Actual first item',sel('first',possibleFirst.map(k=>[k,title(k)]),p.opener,'Actual opener'))+
 '<div class="controls">'+field('Starter',sel('recordStarter',[['','Unknown'],['shield','Shield'],['ring','Ring'],['seal','Dark Seal']],p.start,'Starter'))+
 field('Boots',sel('recordBoot',[['','Unknown'],...shoes.map(k=>[k,title(k)])],p.owned.find(k=>shoes.includes(k))||'','Actual boots'))+
 field('Second item',sel('recordSecond',[['','Not recorded'],...finished.filter(k=>!shoes.includes(k)).map(k=>[k,title(k)])],actual[1]||'','Second item'))+
 field('Lane at 10',sel('recordLane',[['','Unknown'],['ahead','Ahead'],['even','Even'],['behind','Behind']],'','Lane at ten'))+'</div>'+
 row(btn('record','Log a win','win','primary'),btn('record','Log a loss','loss','outline'),'logrow')+
 (records.length?table(['Opener','Wins','Losses'],possibleFirst.map(k=>[k,records.filter(r=>r.first===k)]).filter(([,a])=>a.length).map(([k,a])=>[title(k),a.filter(g=>g.win).length,a.filter(g=>!g.win).length])):note('No games in this matchup yet.'))+journalSummary(records):note('Choose an opposing mid to log a game.'))+
 (log.length?row(note(`${log.filter(x=>x.win).length} wins · ${log.length} games across all lanes`),btn('undo','Undo last · '+name(log.at(-1).mid),0,'link')):''))
}
function preferences(){
 show('Preferences',note('Personalized keeps the same recommendations and shows your preferred comparison first.')+field('Mode',sel('mode',[['standard','Standard'],['personal','Personalized']],personal?'personal':'standard','Mode'))+field('Favorite comparison',sel('watch',openers.map(k=>[k,title(k)]),watch,'Comparison'))+btn('savePrefs','Save preferences',0,'primary'))
}

function journalSummary(games){
 const lines=[];
 for(const [k,label] of [['starter','Start'],['boots','Boots'],['second','Second'],['laning','Lane at 10']]){
  for(const id of new Set(games.map(g=>g[k]).filter(z=>k==='laning'?['ahead','behind','even'].includes(z):typeof z==='string'&&Object.hasOwn(I,z)))){
   const gamesWith=games.filter(g=>g[k]===id);lines.push([label,k==='laning'?id:title(id),gamesWith.filter(g=>g.win).length,gamesWith.length])
  }
 }
 return lines.length?table(['Choice','Recorded','Wins','Games'],lines):''
}

function saveCSV(){
 const rows=[['opponent','patches','rank','matchup_games','overall_win_pct','group','item','win_pct','games','share_pct','source']];
 for(const [id,r] of Object.entries(stats))for(const group of ['starts','boots','slots'])for(const [k,a] of Object.entries(r[group])){
 (group==='slots'?a:[a]).forEach((v,i)=>{if(v)rows.push([name(id),'16.23-16.24','all',r.games,r.wr,group==='slots'?'slot '+(i+1):group,title(k),v[0],group==='slots'?'':v[1],group==='slots'?v[1]:'',r.link])})
 }
 const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download='Veil-matchups.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
async function loadStudy(file){
 if(!file)return;
 try{
 if(file.size>2000000)throw Error();let d=JSON.parse(await file.text());
 const int=n=>Number.isSafeInteger(n)&&n>=0&&n<10000000;
 if(!['dedicated','archive'].includes(d.source)||Array.isArray(d.lanes)||d.format!=='Veil/1'||d.patch!=='16.24'||!int(d.n)||!int(d.players)||d.players>d.n||!d.lanes||typeof d.lanes!=='object')throw Error();
 let total=0;
 for(const [k,rows] of Object.entries(d.lanes)){
 if(!Object.hasOwn(C,k)||!Array.isArray(rows)||rows.length>50)throw Error();
 for(const record of rows){if(!Array.isArray(record)||record.length!==4)throw Error();const [item,n,w,u]=record;if(!(finished.includes(item)||item==='other')||![n,w,u].every(int)||w>n||u>n||u>d.players)throw Error();total+=n}
 }
 if(total>d.n)throw Error();
 if(d.ten!=null){
  if(typeof d.ten!=='object')throw Error();
  for(const [id,row] of Object.entries(d.ten))if(!Object.hasOwn(C,id)||!Array.isArray(row)||row.length!==4||!row.every(x=>Number.isFinite(x)&&Math.abs(x)<10000000)||!int(row[0]))throw Error();
 }
 if(d.states!=null){
  if(typeof d.states!=='object'||Array.isArray(d.states))throw Error();
  for(const [id,rows] of Object.entries(d.states)){
   if((id!=='*'&&!Object.hasOwn(C,id))||!Array.isArray(rows)||rows.length>3)throw Error();
   for(const a of rows)if(!Array.isArray(a)||a.length!==6||![6,10,14].includes(a[0])||!int(a[1])||!int(a[2])||a[2]>a[1]||!a.slice(3).every(x=>Number.isFinite(x)&&Math.abs(x)<10000000))throw Error();
  }
 }
 studyMid='*';sample=d;modal.close();tab='Item stats';reportMid='';paint();$('content').lastElementChild.scrollIntoView({block:'center'});toast('Private summary loaded into memory.')
 }catch{$('fileWarn').textContent='Choose a valid Veil-summary.json or Veil-recovered.json for patch 16.24.'}
}

function inventory(){
 if(!p.live)return;
 const stacks=s.seal,limit=s.owned.includes('mejais')?25:10;
 const n=s.owned.length+s.parts.length+Number(stacks>=0&&!s.owned.includes('mejais'));
 const list=keys=>`<div class="invGrid">${keys.map(k=>btn('inventoryAdd',art(k,31)+`<span>${title(k)}</span>`,k,'invItem',`aria-label="Add ${title(k)}" ${p.owned.includes(k)||shoes.includes(k)&&s.owned.some(j=>shoes.includes(j))?'disabled':''}`)).join('')}</div>`;
 show('Inventory · '+n+'/6',ownedList()+note('Tap a purchase to remove it. Enter the gold you still hold in the recall box. Inventory edits leave that gold unchanged. Starter items and consumables are outside this tracker.')+
 row(item(s.owned.includes('mejais')?'mejais':'seal',30),sel('stacks',[...(limit===10?[['-1','Not owned']]:[]),...Array.from({length:limit+1},(_,i)=>[i,i+' stacks'])],stacks,'Glory stacks'))+
 '<p role="status" id="warn"></p>'+detail('invParts','Components',list(components),true)+'<h3>Finished items</h3>'+list(finished)+btn('close','Done',0,'primary'))
}
function clearBuy(index){
 if(index<s.owned.length){const [k]=s.owned.splice(index,1);if(k==='mejais')s.seal=-1}
 else if(index<s.owned.length+s.parts.length)s.parts.splice(index-s.owned.length,1);
 else s.seal=-1;
 undoPurchase=null;s.swaps={};activeSlot=-1
}
function shopEdit(fn){
 const top=modal.scrollTop,expanded=$('invParts')?.open;
 const success=fn();
 paint();inventory();$('invParts').open=expanded;modal.scrollTop=top;
 if(success===false)$('warn').textContent='Check available slots, existing boots and Seal ownership.';
}
function recap(){
 show('Death recap',note('Enter the three damage amounts or percentages from one fight. Veil converts them to a share of the total and updates your defensive priorities.')+
 `<div class="recap">${['Physical','Magic','True'].map((t,i)=>field(t,`<input type="number" min="0" max="100000" step="1" id="rec${i}" value="${s.recap?.[i]??''}" placeholder="0">`)).join('')}</div>`+
 '<p role="status" id="warn"></p>'+row(btn('saveRecap',p.live?'Apply recap':'Apply in game',0,'primary'),smallBtn('clearRecap','Use draft mix')))
}
function resistance(){
 show('Target magic resistance',note('Enter the target’s MR before penetration. A reading of 70 or higher brings Void Staff forward. This is a planning threshold.')+field('Target MR',`<input type="number" min="0" max="500" step="1" id="mrInput" value="${p.mrValue??80}">`)+
 `<label class="quest" ${p.owned.includes('sorc')?'':'hidden'}><input type="checkbox" id="quest" ${s.quest?'checked':''}> Mid quest complete · Spellslinger’s Shoes</label>`+
 '<div id="calc">'+penTable(p.mrValue??80,s.quest)+'</div><p role="status" id="warn"></p>'+
 row(btn('saveMR',p.live?'Use this MR':'Apply in game',0,'primary'),smallBtn('clearMR','Clear MR')))
}
function details(k){
 const slot=p.build.indexOf(k);
 const bill=recipe(k,[...p.parts,...(p.seal>=0&&!p.owned.includes('mejais')?['seal']:[])]);
 const mid=tab==='Item stats'&&reportMid?reportMid:p.mid;
 const r=stats[mid],obs=r?.slots[k],pick=r?.starts[k]||r?.boots[k];
 show(title(k),row(art(k,48),'<b>'+cost(k)+'</b>')+
 group('What it does',I[k][2])+(p.explain[k]&&mid===p.mid?group('In this draft',p.explain[k]):'')+
 (bill.needs.length?group('Recipe',bill.needs.map(t=>title(t.id)+(t.held?' (owned)':'')).join(' + ')+' + '+fmt(I[k][1]-bill.needs.reduce((n,t)=>n+I[t.id][1],0))+'g')+note('Remaining cost · '+fmt(bill.price)+'g'):'')+
 (pick?group('Observed vs '+name(mid),pct(pick[0])+' wins in '+fmt(pick[1])+' games · '+(r.starts[k]?'starting bundle':'boots at any timing')):'')+
 (obs?group('Observed vs '+name(mid),obs.map((t,i)=>t?'Slot '+(i+1)+' · '+pct(t[0])+' wins · '+t[1]+'% share':'').filter(Boolean).join('<br>'))+
 note('All ranks · 26.23–26.24 · Boots occupy a slot.')+link(r.link,'Matchup source'):'')+
 (slot>=p.owned.length&&mid===p.mid?btn('focusItem','Compare alternatives',slot,'primary'):p.live&&components.includes(k)?smallBtn('inventory','Edit components'):''))
}
function evidence(mid){
 const r=runeRows[mid];
 const subset=['electro','sudden','memento','sixth','ult','second','bone','growth','unflinch','adaptive','move','flat','scale','ten'];
 return laneStats(mid)+(r?detail('runeTable','Rune & shard results',
 table(['Choice','Game wins','Games'],subset.filter(k=>r[k]).map(k=>[k==='adaptive'?'Adaptive · flex':names[k],pct(r[k][0]),fmt(r[k][1])]))+
 note('Compare options within the same row of the rune page. The same games appear under multiple choices.')+link(sources[mid],'Winrate.gg · All ranks · 26.23–26.24')):'')
}
function directory(){
 return card('Lane matchups',note(Object.keys(laneData).length+' lanes · '+Object.keys(stats).length+' item matchups · '+Object.keys(runeRows).length+' rune matchups. Average differences at 15 minutes favor Akali when positive. * Under 300 games.')+
 `<div class="filterBar">${field('Find a mid',`<input id="laneFind" type="search" placeholder="Search opponents">`)}${field('Sort by',sel('laneSort',[['games','Games'],['gold','Gold deficit'],['wins','Game wins'],['cs','CS deficit'],['xp','XP deficit']],'games','Sort lanes'))}</div>
 <div id="laneTable">${laneTable('','games')}</div>`+link(laneUrl,'MetaBot · 54,228 Emerald+ games · 26.24'),smallBtn('evidenceCSV','Export CSV'))
}
function laneTable(q,order){
 const col=({wins:0,gold:1,cs:2,xp:3,games:4})[order];
 const rows=Object.entries(laneData).filter(([k])=>clean(name(k)+k).includes(clean(q))).sort((a,b)=>(a[1][col]-b[1][col])*(col===4?-1:1));
 if(!rows.length)return note('No opponent found.');
 return table(['Opponent','Games','Gold','CS','XP','Wins'],rows.map(([k,[w,g,c,x,n]])=>[smallBtn('report',name(k),k),fmt(n)+(n<300?' *':''),metric(g),metric(c),metric(x),pct(w)]))
}
function evidenceCSV(){
 const rows=[['opponent','source','rank','patch','measurement','value','games','url']];
 for(const [k,[w,g,c,x,n]]of Object.entries(laneData))for(const [col,v]of Object.entries({win_pct:w,gold15:g,cs15:c,xp15:x}))rows.push([name(k),'MetaBot','Emerald+','26.24',col,v,n,laneUrl]);
 for(const [k,r]of Object.entries(runeRows))for(const [id,[w,n]] of Object.entries(r))rows.push([name(k),'Winrate.gg','All','16.23-16.24',names[id],w,n,sources[k]]);
 const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download='Veil-lanes-and-runes.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function help(){
 show('How Veil works',
 group('Draft','Select the opposing mid first. Choose expected builds under enemy portraits. Select a slot for details, a side-by-side comparison or an item swap.')+
 group('In game','Your rune page and spells stay locked. Record purchases and gold, then enter actual paths and incoming damage. Clearing a rating restores its automatic weight. A sole carry takes priority. Disabling damage priority leaves crowd control visible.')+
 group('Lane check','In game, compare your gold, CS and XP differences with the public matchup at minute 15. A loaded study can add 6, 10 and 14 minute checkpoints where available.')+
 group('What changes a lane choice','Shield vs Ring and Second Wind vs Bone Plating use comparable same-opponent rows. Both need 1,000 games. The absolute gap must exceed 0.75 points and a rough 95% sampling margin plus 0.1 point for rounding. Otherwise the trade pattern decides. Early danger can favor flat health. The same evidence check can select move speed for dodging or kiting, or Sixth Sense for vision. Individual rune results do not measure a full page.')+
 group('How item order changes','Gunblade is the default based on usage and outcomes. Slot 1 Gunblade vs Stormsurge and slot 3 Shadowflame vs Stormsurge provide small adjustments when both shares reach 5%. Reach, target access, damage type and survivability change item priority. Tenacity excludes displacement and suppression. A manual purchase marks what you already bought. The bundle uses your available gold and removes consumed components. You can override any unowned slot. These choices are coaching rules.')+
 group('What the numbers mean','Full-game results are observational. Matchup, player skill, gold and survival affect what gets bought. Rounded shares cannot establish per-slot counts. Individual rune rows overlap. Samples across providers can overlap too. No live win odds are claimed.')+
 group('Data sources',link(laneUrl,'Gold, CS and XP at 15')+' · Dec 23, Emerald+. '+link(metabot,'Build paths')+' · Dec 26, Emerald+. '+link(pairUrl,'Role pairs')+' · Dec 18, all tiers. All three use patch 26.24. '+link(stats.Ahri.link,'Items')+' and '+link(sources.Ahri,'runes')+' · Ranked Solo/Duo, all ranks, 26.23–26.24. Each covered opponent links to its source. '+link('https://developer.riotgames.com/docs/lol#data-dragon','Riot Data Dragon')+' · Game assets and recipes. '+link('https://github.com/noxelisdev/LoL_DDragon','Data Dragon mirror')+' · 16.24.1. '+link('https://wiki.leagueoflegends.com/en-us/Magic_penetration','Penetration order')+'.')+
 group('Private studies','Use Load private study to open an aggregate. The historical data came from a Mordekaiser jungle sample. It informed the recall controls and lane checkpoints. Private results stay separate. The win model is evaluated offline against later games from unseen Akali players.')+
 group('Privacy','Draft, preferences and game history stay in this browser. Importing a study keeps its totals in tab memory until reload. No game client connection.'))
}
function hideTip(){ $('tip').hidden=true }
function tooltip(el){
 if(!el||el===tipOff||modal.open)return;
 const k=el.dataset.tip,b=el.getBoundingClientRect(),t=$('tip');if(!I[k])return;
 t.innerHTML=row('<b>'+title(k)+'</b>',cost(k))+note(I[k][2]);t.hidden=false;
 t.style.left=Math.max(10,Math.min(innerWidth-t.offsetWidth-10,b.left+b.width/2-t.offsetWidth/2))+'px';
 t.style.top=Math.max(8,b.top>t.offsetHeight+16?b.top-t.offsetHeight-10:b.bottom+10)+'px'
}
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){const el=e.target.closest('[data-tip]');if(el&&!el.contains(e.relatedTarget))tooltip(el)}});
document.addEventListener('pointerout',e=>{const el=e.target.closest('[data-tip]');if(el&&!el.contains(e.relatedTarget)){tipOff=null;hideTip()}});
document.addEventListener('focusin',e=>{if(e.target.matches('[data-tip]:focus-visible'))tooltip(e.target)});
document.addEventListener('focusout',hideTip);
document.addEventListener('scroll',hideTip,true);


for(const e of document.querySelectorAll('[data-icon]')){e.innerHTML=icon(e.dataset.icon);e.parentElement.setAttribute('aria-label',e.parentElement.textContent.trim())}
const adjustKeys=['keystone','starter','secondary','summoner','early','flex','vision'];
function resetFight(){
 Object.assign(s,{watch:'',phase:'live',flags:[],damage:'auto',recap:null,mrValue:null,gap:'even',focus:'auto',threats:{},priority:'',mr:false,heal:false,form:'auto',window:'ready',energy:'high',wave:'neutral',river:'unknown',swaps:{}});
 activeSlot=-1;preview=''
}
function changeMode(k){
 if(k===s.phase)return;
 s.phase=k;activeSlot=-1;preview='';undoPurchase=null;
 if(k==='live')tab='Build & runes';else tab='Lane plan'
}
function swapDraft(n,id){
 if(n===2||id&&(!Object.hasOwn(C,id)||s.draft.some((k,i)=>k===id&&i!==n)))return;
 const old=s.draft[n];
 if(old!==id){
  delete s.builds[old];delete s.observed[old];delete s.threats[old];
  if(old===s.watch)s.watch='';if(old==='Kayn')s.form='auto';
  s.swaps={};s.draft[n]=id;s.example=-1;reportMid='';activeSlot=-1;preview='';undoPurchase=null;
  if(n===7){s.window='ready';s.wave='neutral';s.river='unknown';s.energy='high';studyMid=''}
 }
}
function refreshLane(){ $('laneTable').innerHTML=laneTable($('laneFind').value,$('laneSort').value) }
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')hideTip();
 if(e.target.id==='find'&&e.key==='Enter')$('choices').querySelector('button:not(:disabled)')?.click();
 const el=e.target.closest('.ratings,.segment');
 if(!el||!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
 const buttons=[...el.querySelectorAll('button')];if(!buttons.includes(e.target))return;
 const i=buttons.indexOf(e.target);e.preventDefault();
 const n=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
 if(el.classList.contains('ratings'))buttons.forEach((b,j)=>b.tabIndex=j===n?0:-1);
 buttons[n].focus();
});
document.addEventListener('input',e=>{
 const {id,value:v}=e.target;
 if(id==='find')fill();
 if(id==='laneFind')refreshLane();
 if(['deltaG','deltaC','deltaX'].includes(id))laneCompare();
 if(id==='mrInput')refreshPen();
 if(id==='gold'){
  s.gold=Math.min(10000,Math.max(0,Math.round(+v||0)));$('buy').innerHTML=buy();write('draft',s)
 }
});
document.addEventListener('change',e=>{
 const {id,value:v}=e.target;
 if(['recordSecond','first'].includes(id))$('recordSecond').setCustomValidity('');
 if(id==='file')return loadStudy(e.target.files[0]);
 if(id==='laneSort')return refreshLane();
 if(id==='minute')return laneCompare();
 if(id==='quest')return refreshPen();
 if(id==='stacks')return shopEdit(()=>{
  if(+v>=0&&s.seal===-1&&s.owned.length+s.parts.length>=6)return false;
  s.seal=+v;undoPurchase=null
 });
 if(id==='example'&&+v<0){e.target.value=s.example;return}
 if(id==='example'&&+v>=0){s=fresh(+v);reportMid='';tab='Lane plan';activeSlot=-1;preview='';undoPurchase=null}
 else if(id==='compare'){compare=v;if(personal){watch=v;write('prefs',{mode:personal,watch})}}
 else if(id==='reportMid'){reportMid=v;studyMid=''}
 else if(id==='privateMid')studyMid=v;
 else if(id==='alt')preview=v;
 else if(e.target.dataset.path)s=changePath(s,e.target.dataset.path,v);
 else if(adjustKeys.includes(id)&&!p.live){s[id]=v;if(modal.open){paint();return show('Rune page',pages())}}
 else if(id==='force'){s.force=v;s.swaps={};activeSlot=-1}
 else if(id==='gold'){e.target.value=s.gold;return}
 else return;
 const label=e.target.getAttribute('aria-label');paint();const el=id?$(id):[...document.querySelectorAll('select[data-path]')].find(x=>x.getAttribute('aria-label')===label);el?.focus({preventScroll:true})
});
function afterTab(){if(innerWidth<900)$('tabs').scrollIntoView({block:'start'})}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
 const {act:a,v,key,level}=b.dataset;hideTip();
 const wasFocus=b.matches(':focus-visible');
 const oldY=b.getBoundingClientRect().top;
 let remember=false;
 switch(a){
 case 'close':return modal.close();
 case 'help':return help();
 case 'log':return journal();
 case 'record':if($('first').value===$('recordSecond').value){toast('Choose two different items.');$('recordSecond').setCustomValidity('Choose two different items.');$('recordSecond').reportValidity();return}log.push({mid:p.mid,first:$('first').value,win:v==='win',starter:$('recordStarter').value,boots:$('recordBoot').value,second:$('recordSecond').value,laning:$('recordLane').value});write('games',log);return journal();
 case 'undo':log.pop();write('games',log);return journal();
 case 'prefs':return preferences();
 case 'savePrefs':personal=$('mode').value==='personal';watch=$('watch').value;write('prefs',{mode:personal,watch});preview='';break;
 case 'tab':tab=v;reportMid='';studyMid='';break;
 case 'pick':return picker(+v);
 case 'scope':scope=v;$('find').value='';fill();$('find').focus();return;
 case 'pickId':swapDraft(slot,v);break;
 case 'jump':return $(p.live?'tabs':'draft').scrollIntoView({block:'start'});
 case 'new':s=fresh(4);tab='Lane plan';reportMid='';studyMid='';activeSlot=-1;preview='';undoPurchase=null;break;
 case 'live':changeMode('live');break;
 case 'set':if(key==='phase')changeMode(v);else {s[key]=v;if(key==='damage')s.recap=null;remember=true}break;
 case 'builds':return builds();
 case 'saveBuilds':for(const f of p.foes)s=changePath(s,f.id,$('b'+f.id).value);break;
 case 'flag':s.flags=s.flags.includes(v)?s.flags.filter(f=>f!==v):[...s.flags,v];remember=true;break;
 case 'rate':s=rateThreat(s,v,level);remember=true;break;
 case 'watchFoe':s.watch=s.watch===v?'':v;remember=true;break;
 case 'clearRatings':s.threats={};break;
 case 'clearFlags':s.flags=[];s.mrValue=null;break;
 case 'resetFight':resetFight();break;
 case 'clearWave':Object.assign(s,{wave:'neutral',river:'unknown',window:'ready',energy:'high'});break;
 case 'recap':return recap();
 case 'clearRecap':s.recap=null;s.damage='auto';break;
 case 'saveRecap':{
  const vals=[0,1,2].map(i=>+$('rec'+i).value);
  if(!vals.some(Boolean)||!vals.every(x=>Number.isInteger(x)&&x>=0&&x<=100000)){$('warn').textContent='Enter at least one positive whole number, up to 100,000 per type.';return}
  changeMode('live');s.recap=vals;s.damage='auto';break}
 case 'resistance':return resistance();
 case 'checkLane':return checkLane();
 case 'saveMR':{const input=$('mrInput'),x=+input.value;if(!input.value||x<0||x>500||!Number.isInteger(x)){$('warn').textContent='Enter a whole number from 0 to 500.';return}
  changeMode('live');s.quest=$('quest').checked;s.mrValue=x;s.flags=s.flags.filter(k=>k!=='mr');break}
 case 'clearMR':s.mrValue=null;s.flags=s.flags.filter(k=>k!=='mr');break;
 case 'inventory':return inventory();
 case 'inventoryAdd':return shopEdit(()=>{const gold=s.gold,ok=buyItem(s,v);s.gold=gold;undoPurchase=null;activeSlot=-1;return ok});
 case 'remove':if(modal.open)return shopEdit(()=>clearBuy(+v));clearBuy(+v);break;
 case 'buyTrip':case 'bought':{
  const history=structuredClone({parts:s.parts,owned:s.owned,gold:s.gold,seal:s.seal,force:s.force,swaps:s.swaps});
  const keys=a==='buyTrip'?basket(p,s.gold).trail:[v];
  if(!keys.length||!keys.every(k=>buyItem(s,k))){Object.assign(s,history);toast('Check your inventory and available slots.');return}
  undoPurchase=history;preview='';activeSlot=-1;toast((keys.length>1?'Components':title(v))+' added.');break}
 case 'undoBuy':if(undoPurchase)Object.assign(s,undoPurchase);undoPurchase=null;activeSlot=-1;break;
 case 'focusSlot':case 'focusItem':if(a==='focusItem'&&tab!=='Lane plan')tab='Build & runes';activeSlot=+v;preview='';remember=true;break;
 case 'preview':preview=v;remember=true;break;
 case 'compareItems':return compareItems(v);
 case 'swap':swapItem(v);remember=true;break;
 case 'autoItems':s.swaps={};s.force='';activeSlot=-1;preview='';break;
 case 'autoPage':if(!p.live){for(const k of adjustKeys)s[k]=k==='keystone'?'':'auto';paint();if(modal.open)return show('Rune page',pages())}break;
 case 'item':return details(v);
 case 'runes':if(tab==='Build & runes'){
  const panel=$(p.live?'runeWhy':'runeOptions');
  if(panel){panel.open=true;panel.scrollIntoView({block:'center'});return}
 }return show('Rune page',pages());
 case 'laneHelp':return show('Lane benchmarks',laneStats(v)+note('Positive values favor Akali. Gold, CS and XP are measured at 15 minutes. Game wins are final results. Do not add these to the all-rank item data.')+smallBtn('report','See matchup results',v));
 case 'stage':stage=v;remember=true;break;
 case 'report':if(modal.open)modal.close();tab='Item stats';studyMid='';reportMid=v;paint();$('tabs').scrollIntoView();return;
 case 'csv':return saveCSV();
 case 'evidenceCSV':return evidenceCSV();
 case 'private':tab='Item stats';studyMid=v==='0'?'*':v;paint();$('content').lastElementChild.scrollIntoView({block:'center'});return;
 case 'study':return show('Load a private study',note('Select Veil-summary.json from VeilReports or Veil-recovered.json from your archive. This file stays in browser memory. Never select a key or player history.')+'<input type="file" id="file" accept=".json"><p id="fileWarn"></p>'+(sample?smallBtn('forget','Unload summary'):''));
 case 'forget':sample=null;reportMid='';studyMid='';break;
 case 'copy':{
  const t=[p.mid?'Akali mid vs '+name(p.mid):'Akali mid',[...p.runes,p.resolve,'Overgrowth'].join(' · '),['Adaptive force',names[p.flex],names[p.shard]].join(' · '),'Flash + '+p.spell,title(p.start)+' → '+p.build.map(title).join(' → '),p.profile.title].join('\n');
  try{await navigator.clipboard.writeText(t);toast('Plan copied.')}catch{show('Copy plan','<textarea readonly></textarea>');modal.querySelector('textarea').value=t;modal.querySelector('textarea').select()}return}
 default:return
 }
 if(modal.open)modal.close();paint();
 if((a==='live'||key==='phase')&&innerWidth<900)$(p.live?'phase':'tabs').scrollIntoView({block:'start'});
 if(a==='tab'||a==='pickId'&&slot===7)afterTab();
 if(a==='focusItem')document.querySelector('.route')?.scrollIntoView({block:'center'});
 if(remember||wasFocus||a==='tab'){
  const el=[...document.querySelectorAll('[data-act]')].find(x=>x.dataset.act===a&&x.dataset.v===v&&x.dataset.key===key&&x.dataset.level===level);
  if(el&&remember&&a!=='swap'&&Math.abs(el.getBoundingClientRect().top-oldY)>4&&oldY>0)scrollBy(0,el.getBoundingClientRect().top-oldY);
  tipOff=el;
  if(el&&wasFocus)el.focus({preventScroll:true});
 }
});
paint();

