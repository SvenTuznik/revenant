import {C,paths,fresh,restore,plan,recall,roles,items as I,styles,openers,shoes,finished,name,examples} from './planner.js';
import {stats,overall} from './results.js';
import {icon} from '../revenant/icons.js';

const $=id=>document.getElementById(id),modal=document.querySelector('dialog');
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('veil:26.24:'+k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem('veil:26.24:'+k,JSON.stringify(v))}catch{toast('Storage unavailable. Changes will last for this page only.')}};
let s=restore(read('draft',null)),p,tab='Lane plan',stage='starts',reportMid='',slot,scope,compare='storm',sample=null,timer;
let log=read('games',[]),prefs=read('prefs',{});
if(!Array.isArray(log))log=[];
log=log.filter(g=>Object.hasOwn(C,g?.mid)&&openers.includes(g.first)&&typeof g.win==='boolean');
let personal=prefs?.mode===true,watch=openers.includes(prefs?.watch)?prefs.watch:'storm';
const fmt=n=>n.toLocaleString('en-US'),pct=n=>n.toFixed(1)+'%',title=k=>I[k]?.[0]||'Other';
const btn=(act,label,value='',cls='',attrs='')=>`<button data-act="${act}" data-v="${value}" class="${cls}" ${attrs}>${label}</button>`;
const opts=(a,v)=>a.map(([k,t])=>`<option value="${k}" ${String(v)===String(k)?'selected':''}>${t}</option>`).join('');
const sel=(id,ar,v,label)=>`<select aria-label="${label}" id="${id}">${opts(ar,v)}</select>`;
const pic=(id,n=34)=>id?`<img class="portrait" alt="" src="../revenant/portraits/${id}.webp" width="${n}" height="${n}">`:`<span class="empty">${icon('plus',16)}</span>`;
const art=(k,n=36)=>{
 let base=['ring','shield','lich','shadow','storm','vamp','aether','electro','ignite','tp','pot','memento','second','sudden','overgrowth'].includes(k)?'art/':['Conqueror','Triumph','LegendHaste','BonePlating','ult','Adaptive','Scaling'].includes(k)?'../revenant/runes/':k==='Flash'?'../revenant/spells/':'../revenant/items/';
 return `<img class="art" alt="" src="${base}${k==='ult'?'UltimateHunter':k}.png" width="${n}" height="${n}">`
};
const item=(k,n=36,txt=true)=>btn('item',art(k,n)+(txt?`<span>${title(k)}</span>`:''),k,'item',`aria-label="${title(k)}" title="${I[k][2]}"`);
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
 $('title').textContent=t;$('dialog').innerHTML=h;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function paint(){
 p=plan(s);write('draft',s);
 const mid=p.mid,record=stats[mid];
 $('hero').innerHTML=eyebrow(icon('mid',15)+' Mid lane <i></i> Patch 26.24')+`<h1>Akali <em>vs</em> ${btn('pick',name(mid)+icon('chev',22),7,'midPick')}</h1><p>${p.profile.title}</p>${btn('jump','Edit teams ↓',0,'mobileJump')}`;
 document.title=`Akali ${mid?'vs '+name(mid):'mid'} · Veil`;
 $('draft').innerHTML=row('<h2>Team draft</h2>',sel('example',[[-1,'Custom draft'],[0,'Ahri · Pick'],[1,'Zed · Dive'],[2,'Galio · Tanks'],[3,'Yasuo · Engage'],[4,'Empty draft']],s.example,'Example draft'),'head')+
 '<div class="sides"><span>Allies</span><span>Enemies</span></div>'+
 roles.map((r,i)=>{const cell=n=>{let id=s.draft[n],label=id?name(id):'Add '+r.toLowerCase();
 return btn('pick',pic(id,34)+`<span>${label}</span>`+(n===2?icon('lock',12):''),n,'champ',n===2?'disabled':`aria-label="Choose ${n<5?'allied':'enemy'} ${r}, ${label}"`)};
 return `<div class="pair ${i===2?'focus':''}">${cell(i)}<span title="${r}" class="role">${icon(r.toLowerCase(),17)}</span>${cell(i+5)}</div>`}).join('')+
 row(btn('builds',icon('adjust')+'Enemy builds','','link'),note(Object.keys(s.builds).length+(p.live?Object.keys(s.observed).length:0)?'Custom paths':'Auto'),'divider');
 $('state').innerHTML=row('<h3>Game state</h3>',btn('state',p.live?'Edit inputs':'Adjust',0,'link'))+
 (p.live?note(`${s.gap==='even'?'Even lane':s.gap==='ahead'?'Ahead':'Behind'} · ${s.owned.length} items owned${s.priority?' · Watch '+name(s.priority):''}`)+btn('resetState','Back to draft',0,'link'):note('Optional adjustments for gold, enemy threats and items you own.'));
 $('local').innerHTML=row('<h3>'+ (personal?'Personalized':'Standard')+'</h3>',btn('prefs','Preferences',0,'link'))+note(personal?`Comparing ${title(watch)} alongside the standard plan.`:'Recommendations use draft and matchup rules.')+
 btn('study',sample?`Study · ${fmt(sample.states?.["*"]?.find(r=>r[0]===6)?.[1]||sample.n)} games`:'Load private study',0,'link');
 $('tabs').innerHTML=['Lane plan','Build & runes','Team matchup','Item stats'].map(t=>btn('tab',t,t,t===tab?'selected':'',t===tab?'aria-current="page"':'')).join('');
 $('content').innerHTML=tab==='Lane plan'?lane(record):tab==='Build & runes'?build():tab==='Team matchup'?team():report();
}
function setup(){
 let spell=p.spell==='Ignite'?'ignite':'tp';
 return `<div class="setup">
 <div>${eyebrow('Starting items')}<div class="bundle">${item(p.start,38,false)}${art('pot',26)}<b>×${p.start==='ring'?2:1}</b></div><strong>${title(p.start)}</strong></div>
 <div>${eyebrow('Keystone')}${btn('runes',art(p.key,42),0,'','aria-label="Inspect rune page"')}<strong>${p.runes[0]}</strong></div>
 <div>${eyebrow('Spells')}<div class="bundle">${art('Flash',35)}${art(spell,35)}</div><strong>Flash + ${p.spell}</strong></div>
 <div>${eyebrow('Skill priority')}<div class="bundle"><kbd>Q</kbd>›<kbd>E</kbd>›<kbd>W</kbd></div><strong>Start Q → W → E</strong></div></div>`
}
function path(){
 return `<div class="path">${p.build.map((k,i)=>`<div>${item(k,47,false)}<small>${p.owned.includes(k)?'Owned':title(k).replace('Hextech ','').replace('Rabadon’s ','').replace('Zhonya’s ','').replace('Sorcerer’s Shoes','Sorc. Shoes').replace('Mercury’s Treads','Mercs')}</small></div>`).join('')}</div>`
}
function lane(record){
 const l=p.profile,mid=p.mid;
 const recallBody=`<div id="buy">${buy()}</div>`;
 return card('Lane setup',setup()+row(`<span>${p.resolve} · Overgrowth</span>`,btn('tab','Full build & runes →','Build & runes','link'),'divider'),status(styles[l.kind]))+
 card(mid?`Playing into ${name(mid)}`:'Trading windows',
 `<div class="timeline">${[['01–02','First waves',l.wave],['03–05','Trade window',l.trade],['06+','All-in',l.six]].map(([lv,t,b])=>`<div><span>${lv}</span>${group(t,b)}</div>`).join('')}</div>`+
 (p.jg?`<div class="signal">${pic(p.jg.id,33)}<p><b>${p.jg.name} ganks</b> · Ward one river entrance and play toward it. Keep E to escape ${p.jg.threat}${p.op?.cc?' after '+p.op.name+'’s '+p.op.cc:''}.</p></div>`:''),
 mid?btn('pick',pic(mid,28)+'Change mid',7,'link'):'')+
 card('First recall',recallBody,`<label class="money"><input aria-label="Recall gold" id="gold" type="number" min="0" max="10000" step="50" value="${s.gold}"> gold</label>`)+
 card('Item order',path(),btn('tab','Compare paths →','Build & runes','link'))+
 (record?card('Starting item results',mini(record),btn('tab','Item stats →','Item stats','link')):card('Matchup evidence',note('No verified item split for this matchup. The planner can still use champion abilities and team composition.'),btn('tab','Other matchups →','Item stats','link')))
}
function buy(){
 const [k,t]=recall(p,s.gold);
 const flex=p.op?.dmg==='p'?'cloth':p.op?.dmg==='m'?'nullm':'boot';
 const alternative=p.op&&k&&k!==flex&&s.gold>=I[flex][1]&&!p.owned.length?`<div class="alternative">${item(flex,24)}<span>${fmt(I[flex][1])}g · If ${p.op.name}’s ${p.op.threat} is forcing you out, compare this defensive buy.</span></div>`:'';
 return (k?item(k,32)+'<b class="price">'+fmt(I[k][1])+'g</b>':'')+`<p>${t}</p>`+note('Assumes no loose components. Adjust the gold amount to compare buys.')+alternative
}
function mini(r){
 return `<div class="mini">${['ring','shield'].map(k=>row(item(k,30),`<strong>${pct(r.starts[k][0])} <small>· ${fmt(r.starts[k][1])} games</small></strong>`)).join('')}</div>`+note('All ranks · 26.23–26.24 · Observed game wins, before adjustment for player or draft.')
}
function page(){
 return `<div class="page">${[[p.key==='electro'?'Domination':'Precision',p.runes,p.key==='electro'?['electro','sudden','memento','ult']:['Conqueror','Triumph','LegendHaste',null]],['Resolve',[p.resolve,'Overgrowth'],[p.resolve==='Second Wind'?'second':'BonePlating','overgrowth']]].map(([label,run,icons])=>`<div>${eyebrow(label)}${run.map((t,i)=>`<div class="rune">${icons[i]?art(icons[i],31):'<kbd>LS</kbd>'} ${t}</div>`).join('')}</div>`).join('')}<div>${eyebrow('Shards')}${['Adaptive force','Adaptive force','Scaling health'].map((r,i)=>`<div class="rune">${art(i===2?'Scaling':'Adaptive',28)} ${r}</div>`).join('')}</div></div>`+
 group('Trade pattern',p.key==='electro'?'Electrocute rewards a short three-hit exchange. Consider Conqueror if durable targets force repeated rotations.':'Stack Conqueror through spells and passive attacks. Choose Electrocute for shorter windows against carries.')+
 group('Lane defense',p.resolve==='Second Wind'?'Second Wind and early sustain cover repeated poke. Bone Plating can be stronger against a single committed combo.':'Bone Plating softens a committed combo. Swap to Second Wind if a ranged opponent consistently removes it with poke.')+
 group('Summoner choice',p.spell==='Teleport'?'Teleport protects a difficult reset or an expensive wave. Ignite offers more kill pressure if you can reliably get in.':'Ignite adds kill pressure and cuts healing on an all-in. Teleport is the alternative if losing a wave is the bigger risk.')
}
function build(){
 const preferred=personal?watch:compare;
 const chosen=preferred===p.opener?(p.opener==='gun'?'storm':'gun'):preferred;
 return card('Item order',path()+`<div class="reasons">${p.build.map(k=>row(item(k,31),`<p>${p.owned.includes(k)?'Already purchased.':p.explain[k]||I[k][2]}</p>`)).join('')}</div>`+
 (p.anti?group('Healing check','Consider Oblivion Orb if no teammate can apply Grievous Wounds reliably. Do not duplicate coverage.'):''),btn('state','Mark purchases',0,'link'))+
 card('Compare openers',`<div class="compare">${[p.opener,chosen].map(k=>{
 let pair=stats[p.mid]?.slots[k]?.[0];return `<div>${item(k)}<b class="price">${fmt(I[k][1])}g</b><p>${I[k][2]}</p>${note(pair?`vs ${name(p.mid)} · Slot 1 · ${pct(pair[0])} wins · ${pair[1]}% share`:'No matchup slot-one split')}</div>`}).join('')}</div>`+
 row(field('Preview opener',sel('force',[['','Automatic'],...openers.map(k=>[k,title(k)])],s.force,'Preview opener')),field('Compare with',sel('compare',openers.filter(k=>k!==p.opener).map(k=>[k,title(k)]),chosen,'Compare opener')),'controls')+note('Slot 1 includes boots. Previewing changes the item path until you return to Automatic.'),
 btn('copy',icon('copy',15)+'Copy plan',0,'link'))+
 card('Runes & summoners',setup()+page(),sel('keystone',[['','Automatic'],['electro','Electrocute'],['Conqueror','Conqueror']],s.keystone,'Rune preview'))
}
function team(){
 let aim=p.target;
 const list=a=>a.map(x=>x.name).join(', ')||'None selected';
 return card('Team fight plan',group('First target',aim?`${p.frontline?'If you cannot reach '+aim.name+', hit the front line until space opens.':'Look for a side angle onto '+aim.name+'.'} Try to enter ${aim.when}. Respect ${aim.threat}.`:'Add an enemy to identify an opening.')+
 group('Your setup',p.setup.length?`Let ${p.setup.map(name).join(' or ')} start or hold a target. Keep shroud for the return damage and avoid using both dashes to get in.`:'With limited setup selected, wait in fog for a committed enemy spell. Save one dash for the route back.')+
 group('If you need to peel',p.divers.length?`When ${list(p.divers.slice(0,2))} dive, pressure their follow-up or slow a diver with Gunblade. Akali has no hard crowd control. Stay close enough to punish the entry.`:'Play off your team’s first contact. Avoid showing on a deep flank before your allies are close.')+
 group('Wave and roam',p.jg?`Crash before moving with your jungler. Watch for ${p.jg.name}’s ${p.jg.threat} at the river entrance. If the wave is pushing toward you, ping instead of following blind.`:'Push a full wave into tower before leaving. If you lack river vision, move on the side of your jungler.'))+
 card('Defense check',group('Boots',p.explain[p.boots])+
 group('Damage profiles',`Physical · ${list(p.physicalThreats)}. Magic · ${list(p.ap)}. Mixed · ${list(p.foes.filter(f=>f.dmg==='x'))}.`)+
 group('Tenacity exceptions',p.foes.filter(x=>x.immune).map(x=>x.name+' · '+x.immune).join(' / ')||'Check for knockups, displacement and suppression. Tenacity does not shorten them.')+
 group('Healing',p.heal.length?p.heal.map(f=>f.name+' · '+f.heal).join(' / ')+'. Check allied coverage before buying anti-heal.':'No major healing flag in this draft. Check enemy purchases.'))+
 card('Enemy threats',p.foes.map(f=>`<div class="foe">${pic(f.id,38)}<div><strong>${f.name} · ${paths[f.build]}</strong><p>Watch ${f.threat}. Look for an opening ${f.when}.</p></div></div>`).join('')||note('Pick an enemy to see their threat and a trading window.'),btn('builds','Change builds',0,'link'))
}
const metabot='https://metabot.gg/en/league/champion/Akali/build';
const table=(heads,lines)=>`<div class="scroll"><table><thead><tr>${heads.map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${lines.map(a=>'<tr>'+a.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
function report(){
 let mid=reportMid||p.mid,r=stats[mid],options=Object.keys(stats).map(k=>[k,name(k)]);
 if(sample)for(const k of Object.keys(sample.lanes))if(!stats[k])options.push([k,name(k)+' · private']);
 if(!r&&!sample?.lanes?.[mid])options.unshift([mid,mid?name(mid):'Choose a lane']);
 const section=sel('reportMid',options,mid,'Statistics matchup');
 let body=note('No verified Akali item split here. Select a covered mid or use the separate overall table below.');
 if(r){
 const bySlot=!['boots','starts'].includes(stage);
 let lines=Object.entries(bySlot?r.slots:r[stage]).map(([k,v])=>[k,bySlot?v[Number(stage)-1]:v]).filter(([,v])=>v).sort((a,b)=>parseFloat(b[1][1])-parseFloat(a[1][1]));
 body=`<div class="metrics">${[['Akali game wins',r.wr.toFixed(2)+'%'],['Matchup games',fmt(r.games)],['Opponent',name(mid)]].map(([t,v])=>'<div>'+eyebrow(t)+'<strong>'+v+'</strong></div>').join('')}</div>`+
 `<div class="pills">${[['starts','Starts'],['boots','Boots'],...[1,2,3,4,5,6].map(i=>[String(i),'Slot '+i])].map(([v,t])=>btn('stage',t,v,stage===v?'active':'')).join('')}</div>`+
 table(['Purchase','Win rate',bySlot?'Share':'Games','vs lane avg.'],lines.map(([k,[wr,n]])=>[item(k,28),pct(wr),bySlot?n+'%':fmt(n),delta(wr-r.wr)]))+
 note((bySlot?'Boots count as a slot. Shares are rounded by the source, so exact item counts are unavailable.':'Starts include Ring + 2 potions, Shield + 1 potion or Seal + Refillable. Boots cover any timing.')+' Differences use the matchup’s game win rate. Small groups and later completions can be highly selective.')+link(r.link,'Winrate.gg · All ranks · 26.23–26.24')
 }
 return card('Matchup results',body,section)+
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
function adjust(){
 show('Game state',note('Optional observations update the item plan. Draft runes and spells stay locked.')+
 `<div class="controls">${field('Lane position',sel('gap',[['even','Even'],['ahead','Ahead'],['behind','Behind']],s.gap,'Lane position'))}
 ${field('Main threat',sel('priority',[['','Automatic'],...p.foes.map(f=>[f.id,f.name])],s.priority,'Main threat'))}
 ${field('Who can you hit?',sel('focus',[['auto','Automatic'],['carry','Carries'],['front','Frontline']],s.focus,'Target access'))}</div>`+
 ['mr','heal'].map((k,i)=>`<label class="check"><input type="checkbox" id="${k}" ${s[k]?'checked':''}>${i?'Uncovered enemy healing':'My target bought magic resistance'}</label>`).join('')+
 '<h3>Completed items</h3>'+note('Choose up to six, including at most one pair of boots.')+
 `<div class="checks">${finished.map(k=>`<label><input type="checkbox" name="inventory" value="${k}" ${s.owned.includes(k)?'checked':''}>${art(k,25)}${title(k)}</label>`).join('')}</div><p id="warn"></p>`+btn('saveState','Update plan',0,'primary'))
}
function builds(){
 show('Enemy builds',note('Auto uses the champion’s default damage and threats. In-game changes keep the original rune page.')+
 p.foes.map(f=>row(`<span class="champ">${pic(f.id,30)}${f.name}</span>`,sel('b'+f.id,Object.entries(paths),f.build,'Path for '+f.name),'buildrow')).join('')+
 (p.foes.length?btn('saveBuilds','Apply paths',0,'primary'):note('Pick enemies first.')))
}
function journal(){
 const mid=p.mid;
 let records=log.filter(g=>g.mid===mid);
 show('My games',note('Saved on this browser only. Your results do not train Standard.')+(mid?`<h3>Akali vs ${name(mid)}</h3>`+
 field('Actual first item',sel('first',openers.map(k=>[k,title(k)]),p.opener,'Actual opener'))+
 row(btn('record','Log a win','win','primary'),btn('record','Log a loss','loss','outline'),'logrow')+
 (records.length?table(['Opener','Wins','Losses'],openers.map(k=>[k,records.filter(r=>r.first===k)]).filter(([,a])=>a.length).map(([k,a])=>[title(k),a.filter(g=>g.win).length,a.filter(g=>!g.win).length])):note('No games in this matchup yet.')):note('Choose an opposing mid to log a game.'))+
 (log.length?row(note(`${log.filter(x=>x.win).length} wins · ${log.length} games across all lanes`),btn('undo','Undo last · '+name(log.at(-1).mid),0,'link')):''))
}
function preferences(){
 show('Preferences',note('Personalized keeps the same recommendations and shows your preferred comparison first.')+field('Mode',sel('mode',[['standard','Standard'],['personal','Personalized']],personal?'personal':'standard','Mode'))+field('Favorite comparison',sel('watch',openers.map(k=>[k,title(k)]),watch,'Comparison'))+btn('savePrefs','Save preferences',0,'primary'))
}
function help(){
 show('How Veil works',group('Pick the lane first','Click the enemy mid in the banner or the team draft. Fill either team in any order. The lane plan works with a single opponent. Choose New draft to start with only Akali.')+group('Compare options','Build & runes explains all six slots. Preview another opener, inspect any item or adjust enemy builds. Game state updates purchases while preserving your draft choices.')+
 group('What the numbers mean','These are observed game results. They cannot tell you whether another purchase would have changed the same match. The win-probability model stays offline until it can be validated on independent Akali players.')+
 group('Sources',link(metabot,'MetaBot')+' · Emerald+ mid, 26.24. '+link(stats.Ahri.link,'Winrate.gg')+' · All ranks, patches 16.23–16.24. Each matchup links to its own table. Snapshot checked December 27, 2026. '+link('https://developer.riotgames.com/docs/lol#data-dragon','Riot Data Dragon')+' provides art and game data. Champion profiles and build rules are editorial.')+
 group('Privacy','Draft, preferences and log stay in this browser. Imported study totals stay in memory until reload. There is no connection to the game client.'))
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
 if(d.format!=='Veil/1'||d.patch!=='16.24'||!int(d.n)||!int(d.players)||d.players>d.n||!d.lanes||typeof d.lanes!=='object')throw Error();
 let total=0;
 for(const [k,rows] of Object.entries(d.lanes)){
 if(!Object.hasOwn(C,k)||!Array.isArray(rows)||rows.length>50)throw Error();
 for(const [item,n,w,u] of rows){if(!(finished.includes(item)||item==='other')||![n,w,u].every(int)||w>n||u>n||u>d.players)throw Error();total+=n}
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
for(const e of document.querySelectorAll('[data-icon]')){e.innerHTML=icon(e.dataset.icon);e.parentElement.setAttribute('aria-label',e.parentElement.textContent.trim())}
$('dialog').addEventListener('input',e=>{if(e.target.id==='find')fill()});
document.addEventListener('keydown',e=>{if(e.target.id==='find'&&e.key==='Enter')$('choices').querySelector('button:not(:disabled)')?.click()});
document.addEventListener('input',e=>{if(e.target.id==='gold'){s.gold=Math.min(10000,Math.max(0,Math.round(+e.target.value||0)));$('buy').innerHTML=buy();write('draft',s)}});
document.addEventListener('change',e=>{
 const {value:v,id}=e.target;
 if(id==='file')return loadStudy(e.target.files[0]);
 if(id==='example'&&+v>=0){s=fresh(+v);reportMid='';tab='Lane plan'}
 else if(id==='compare'){compare=v;if(personal){watch=v;write('prefs',{mode:personal,watch})}}
 else if(id==='reportMid'){reportMid=v;studyMid=''}
 else if(id==='privateMid')studyMid=v;
 else if(['keystone','force'].includes(id))s[id]=v;
 else if(id==='gold'){e.target.value=s.gold;return}
 else return;
 paint();$(id)?.focus({preventScroll:true})
});
function afterTab(){if(innerWidth<900)$('tabs').scrollIntoView({block:'start'})}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
 const {act:a,v}=b.dataset;
 switch(a){
 case 'close':return modal.close();
 case 'help':return help();
 case 'log':return journal();
 case 'record':log.push({mid:p.mid,first:$('first').value,win:v==='win'});write('games',log);return journal();
 case 'undo':log.pop();write('games',log);return journal();
 case 'prefs':return preferences();
 case 'savePrefs':personal=$('mode').value==='personal';watch=$('watch').value;write('prefs',{mode:personal,watch});break;
 case 'tab':tab=v;reportMid='';break;
 case 'pick':return picker(+v);
 case 'scope':scope=v;$('find').value='';fill();return;
 case 'pickId':{
  if(slot===2||v&&s.draft.some((k,i)=>k===v&&i!==slot))return;
  const old=s.draft[slot];if(old!==v){delete s.builds[old];delete s.observed[old];if(old===s.priority)s.priority=''}
  s.draft[slot]=v;s.example=-1;reportMid='';break}
 case 'jump':break;
 case 'new':s=fresh(4);tab='Lane plan';reportMid='';break;
 case 'state':return adjust();
 case 'saveState':{
  const owned=Array.from(modal.querySelectorAll('input[name=inventory]:checked'),e=>e.value);
  if(owned.length>6||owned.filter(k=>shoes.includes(k)).length>1){$('warn').textContent='Select up to six items and one pair of boots.';return}
  Object.assign(s,{phase:'live',owned,priority:$('priority').value,focus:$('focus').value,gap:$('gap').value,mr:$('mr').checked,heal:$('heal').checked});tab='Build & runes';break}
 case 'resetState':{const {draft,builds,example}=s;s={...fresh(4),draft,builds,example};break}
 case 'builds':return builds();
 case 'saveBuilds':for(const f of p.foes){let val=$('b'+f.id).value;if(p.live){if(val===(s.builds[f.id]||'auto'))delete s.observed[f.id];else s.observed[f.id]=val}else if(val==='auto')delete s.builds[f.id];else s.builds[f.id]=val}break;
 case 'item':return show(title(v),row(art(v,52),I[v][1]?'<strong>'+fmt(I[v][1])+' gold</strong>':'')+group('What it does',I[v][2])+(p.explain[v]?group('In your draft',p.explain[v]):'')+(stats[p.mid]?.slots[v]?group('Observed vs '+name(p.mid),stats[p.mid].slots[v].map((x,i)=>x?`Slot ${i+1} · ${pct(x[0])} wins · ${x[1]}% share`:'').filter(Boolean).join('<br>'))+note('Winrate.gg · 26.23–26.24 · All ranks. Slots include boots.'):''));
 case 'runes':return show('Rune page',page());
 case 'stage':stage=v;break;
 case 'report':studyMid='';reportMid=v;paint();$('tabs').scrollIntoView();return;
 case 'csv':return saveCSV();
 case 'study':return show('Load a private study',note('Select Veil-summary.json from VeilReports or Veil-recovered.json from the private archive. This file stays in browser memory. Never select a key or player history.')+'<input type="file" id="file" accept=".json"><p id="fileWarn"></p>'+(sample?btn('forget','Unload summary',0,'link'):''));
 case 'forget':sample=null;break;
 case 'copy':{
 const t=[`Akali mid vs ${name(p.mid)}`,[...p.runes,p.resolve,'Overgrowth'].join(' · '),'Adaptive force ×2 · Scaling health','Flash + '+p.spell,title(p.start)+' → '+p.build.map(title).join(' → '),p.profile.title].join('\n');
 try{await navigator.clipboard.writeText(t);toast('Plan copied.')}catch{show('Copy plan','<textarea readonly></textarea>');modal.querySelector('textarea').value=t;modal.querySelector('textarea').select()}return}
 default:return
 }
 if(modal.open)modal.close();paint();
 if(a==='jump')$('draft').scrollIntoView();
 if(a==='tab'||a==='saveState'||a==='pickId'&&slot===7)afterTab();
 if(a==='tab'||a==='stage')document.querySelector('[data-act="'+a+'"][data-v="'+v+'"]')?.focus({preventScroll:true})
});
paint();
