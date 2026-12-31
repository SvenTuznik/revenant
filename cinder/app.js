import {lol,op,wr,difficult,repeatEdge,bootLean} from './public.js';
import {CHAMPS as C} from '../revenant/champions.js';
import {icon} from '../revenant/icons.js';
import {levels,watchEnemy,rateThreat,readRatings} from '../revenant/threats.js';
import {paths,getPath,changePath} from '../revenant/paths.js';
import {groupGames} from '../revenant/profile.js';
import {costToFinish,buildToward,components,roles,example,fresh,blank,ITEMS as I,bootKeys,firstKeys,flags,trees,runeLabel,defaults,incompat,plan,restore,list} from './engine.js';
import {itemImg,itemEffect,itemGuide,installItemTips,focusSelection,enemyPick,gameView,pathHelp} from './interface.js';
import {matchups,alternatives,pathInsights,preview,toggleFlag,strategy} from './choices.js';
import {sources,builds,jungle,duos,partners,duration} from './data.js';
const $=id=>document.getElementById(id);
const SLOT='cinder:26.24:1',profileKey='cinder:prefs:1',journalKey='cinder:results:1';
const studyKeys=Object.keys(I).filter(k=>!bootKeys.includes(k)).sort((a,b)=>I[a][0].localeCompare(I[b][0]));
const test=Object.fromEntries(studyKeys.map(k=>[k,I[k][8]]));
const baseline=()=>({mode:'standard',opener:'kraken',pair:'scale',watch:['sterak','dd']});
function normalize(q){
 if(!q)return baseline();
 return {mode:q.mode==='personalized'?'personalized':'standard',opener:firstKeys.includes(q.opener)?q.opener:'kraken',pair:Object.hasOwn(trees,q.pair)?q.pair:'auto',watch:studyKeys.filter(k=>Array.isArray(q.watch)&&q.watch.includes(k))};
}
let s=fresh();
try{s=restore(JSON.parse(localStorage.getItem(SLOT)))}catch{}
let compareFoe=s.phase==='live'?s.watch:'',p,detail='',compare=false,altOpen=false,pickSlot=0,roleFilter='',timer,rapid=s.draft.filter(Boolean).length===1;
const modal=$('modal'),db=$('dialogBody');
const line=x=>x.replace(/\s+/g,' ').trim();
const price=n=>n.toLocaleString('en-US')+'g';
const heading=i=>(i<5?'Your ':'Enemy ')+roles[i%5].toLowerCase();
const nam=k=>C[k]?.name||'';
const title=k=>I[k][0];

const localRune={'Press the Attack':'pta','Magical Footwear':'feet',Overgrowth:'over',Conditioning:'cond','Bone Plating':'bone',Revitalize:'rev'};
const runImg=(k,d=34)=>'<span class="runImg" style="--s:'+d+'px">'+(k==='Speed'?icon('sword',d):'<img src="'+(localRune[k]?'art/'+localRune[k]:'../revenant/runes/'+k.replaceAll(' ','').replaceAll(':',''))+'.png" alt="" width="'+d+'" height="'+d+'">')+'</span>';
const portrait=(k,d=42)=>`<img class="portrait" src="../revenant/portraits/${k}.webp" alt="" width="${d}" height="${d}">`;
const treeName=(k)=>trees[k][0];
const button=(act,html,cls='quiet',data='')=>`<button type="button" class="${cls}" data-action="${act}" ${data}>${html}</button>`;
const chips=(act,values,chosen)=>values.map(([v,txt])=>button(act,txt,'chip',`data-value="${v}" aria-pressed="${chosen===v}"`)).join('');
const selects=(arr,value)=>arr.map(([v,label])=>`<option value="${v}"${String(value)===String(v)?' selected':''}>${label}</option>`).join('');
const fmt=ar=>ar.map(o=>o.name).join(', ');
const keys=Object.keys(I);
let profile=baseline(),journal=[];
try {
 profile=normalize(JSON.parse(localStorage.getItem(profileKey)),keys);
 const saved=JSON.parse(localStorage.getItem(journalKey));
 if(Array.isArray(saved))journal=saved.filter(x=>x&&studyKeys.includes(x.first)&&[1,2,3,4,5].includes(x.slot??1)&&[-1,0,1].includes(x.state)&&typeof x.won==='boolean');
}catch{}
function saveProfile(){
 try{
  localStorage.setItem(profileKey,JSON.stringify(profile));
  localStorage.setItem(journalKey,JSON.stringify(journal));
 }catch{toast('Storage unavailable. Changes last for this tab only.')}
}
function modePanel(){
 const learning=profile.mode==='personalized';
 const why=learning?'Same build and runes. Your profile selects the comparisons below.':'';
 return `<div class="modeBox"><div class="row modebar"><div role="group" aria-label="Recommendation mode" class="segment">${chips('mode',[['standard','Standard'],['personalized','Personalized']],profile.mode)}</div><div class="tools">${button('profile',icon('adjust',16)+'My profile','quiet')}${button('journal',icon('book',16)+'Game log','quiet')}</div></div>${why?'<p class="modewhy">'+why+'</p>':''}</div>`;
}
function focusKey(){
 return detail&&p.path.includes(detail)?detail:p.next||p.first;
}
const shopPrice=k=>price(costToFinish(p,k))+(p.component===k?' left':'');
const deltaPrice=n=>n===0?'Same cost':(n>0?'+':'−')+price(Math.abs(n));
function coachCard(focus){
 if(p.owned.includes(focus))return '';
 const rows=contextOptions(focus);
 const option=r=>{
  const k=r.other, action=r.earlier?'Move up':'Swap';
  const tag=r.favorite?'<em>My list</em>':'';
  const text=`<span class="scenarioBody"><strong>${title(k)}${tag}</strong><span>${r.trigger}</span></span>`;
  const cost=`<span class="scenarioCost">${deltaPrice(r.delta)}<small>${action}</small></span>`;
  return button('compareItems',itemImg(k,36)+text+cost+icon('chev',16),'scenario',
   `data-value="${focus}" data-other="${k}" aria-label="Compare ${title(k)} with ${title(focus)}. ${r.trigger}. ${action}. ${deltaPrice(r.delta)}"`);
 };
 const more=rows.length>3?`<details class="moreIdeas"><summary><span>${rows.length-3} more scenario${rows.length===4?'':'s'}</span><span>Fewer scenarios</span>${icon('chev',15)}</summary>${rows.slice(3).map(option).join('')}</details>`:'';
 const pref=rows.find(r=>r.favorite);
 const saved=profile.mode==='personalized'&&profile.watch.includes(focus);
 const openLabel=button('compareItems','All options '+icon('chev',15),'plain allOptions',`data-value="${focus}" data-other="${rows[0]?.other||''}"`);
 return `<section class="alternatives" aria-label="Compare alternatives for ${title(focus)}">
 <div class="row"><h3>Compare alternatives</h3>${openLabel}</div>
 ${rows.slice(0,3).map(option).join('')}${more}
 ${saved?'<small class="savedOption">'+shortName(focus)+' is on your review list.</small>':''}
 ${pref?'<p class="note"><b>'+shortName(pref.other)+'</b> · '+lesson(p,pref.other)+'</p>':''}
 </section>`;
}
const profileControl=(id,label,options,val)=>`<label class="field"><span class="label">${label}</span><span class="selectframe"><select id="${id}">${selects(options,val)}</select></span></label>`;
function profileDialog(){
 const model=profile;
 const options=studyKeys.map(k=>`<label class="excludeItem">${itemImg(k,30)}<span>${title(k)}</span><input type="checkbox" value="${k}" ${model.watch.includes(k)?'checked':''}></label>`).join('');
 openBox('My profile',`<div class="prefs">
 <p class="note">Personalized adds coaching on choices you’re curious about. Both modes recommend the same items, runes, spells and jungle companion.</p>
 ${profileControl('myOpener','Preferred item to compare',firstKeys.map(k=>[k,title(k)]),model.opener)}
 ${profileControl('myPair','Secondary runes to compare',[['auto','No extra comparison'],...Object.keys(trees).map(k=>[k,trees[k].slice(1,3).join(' + ')])],model.pair)}
 <details class="excluded"><summary>Items to review <span id="nWatch">${model.watch.length}</span></summary>
 <p class="note">Choose items you’re unsure about. After the first legendary, the planner explains them beside your build. They stay eligible when the matchup calls for them.</p>

 <div class="noList">${options}</div></details>
 
 <p role="status" id="prefWarning"></p>
 <div class="row prefFoot">${button('resetPrefs','Reset choices','quiet')}${button('applyPrefs','Use Personalized','primaryBtn')}</div></div>`,'preferences');
 db.querySelector('.noList').addEventListener('change',()=>{$('nWatch').textContent=readWatch().length;$('prefWarning').textContent=''});
}
const readWatch=()=>Array.from(db.querySelectorAll('.excludeItem input:checked'),x=>x.value);
function applyPrefs(){
 profile={...profile,watch:readWatch(),mode:'personalized',opener:$('myOpener').value,pair:$('myPair').value};
 detail='';modal.close();render();toast('Coaching preferences saved');
}
function journalDialog(slot=1){
 const states=[[-1,'Behind'],[0,'Even'],[1,'Ahead']];
 const slots=['First','Second','Third','Fourth','Fifth'];
 const count=journal.filter(x=>(x.slot||1)===slot).length;
 const selected=p.done[slot-1]||(slot===1?p.first:'');
 const report=states.map(([state,label])=>{
    const rows=groupGames(journal,state,slot);
    return !rows.length?'':`<div class="minihead">${label} before buying</div>`+rows.map(r=>`<div class="statrow">${itemImg(r.first,28)}<span>${title(r.first)}${r.rated?'<small>Helped in '+r.helped+' of '+r.rated+' reviews</small>':''}</span><b>${r.wins}W · ${r.losses}L</b></div>`).join('');
 }).join('');
 openBox('Game log',`<div class="prefs"><p class="note">Compare the same purchase slot from a similar position. Skip boots when counting items. Log each slot once per game.</p>
 ${profileControl('loggedSlot','Legendary item number',slots.map((x,i)=>[i+1,x]),slot)}
 ${profileControl('loggedItem','Item completed',[['','Select an item'],...studyKeys.map(k=>[k,title(k)])],selected)}
 ${profileControl('loggedState','Gold and level vs. enemy jungle just before buying',[['','Select your position'],...states],'')}
 <div class="field" id="reflection"></div>
 <div class="logbtns">${button('recordWin','Log win','primaryBtn')}${button('recordLoss','Log loss','ghost')}</div>
 <div id="logAlert" role="status"></div>
 <div class="loghead row"><h3>${slots[slot-1]} item · ${count} ${count===1?'entry':'entries'}</h3>${journal.length?button('undo','Undo last entry','plain'):''}</div>
 ${report||'<p class="note">Results for this slot will appear here. Change the item number to review another slot.</p>'}
 <p class="note">Your notes stay in this browser. The log never changes the recommendations.</p>
 <div class="modalfoot row"><a href="https://coachless.gg/wpa" rel="noopener noreferrer" target="_blank">Why starting position matters</a>${button('close','Done','primaryBtn')}</div></div>`,'preferences');
 const reflect=()=>{const item=$('loggedItem').value;$('reflection').innerHTML=item?'<p class="note">'+test[item]+'</p>'+profileControl('loggedFit','Did the item solve your problem?',[['','Unsure / skip'],['yes','Yes'],['no','No']],''):''};
 $('loggedSlot').addEventListener('change',e=>journalDialog(+e.target.value));
 $('loggedItem').addEventListener('change',reflect);reflect();
}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),2400)}
function openBox(title,content,cl=''){
 modal.className=cl;
 db.innerHTML=`<div class="modalhead"><h2 id="dialog-title">${title}</h2>${button('close',icon('close',22),'close','aria-label="Close"')}</div>${content}`;
 if(!modal.open)modal.showModal();
}
function setDraft(d){
 compareFoe='';s={...fresh(),draft:[...d]};rapid=d.filter(Boolean).length===1;detail='';compare=false;altOpen=false;render();
}
function changePick(i,id){
 if(i===1||id&&s.draft.includes(id)&&s.draft[i]!==id)return;
 if(s.draft[i]===id)return;
 if(i>=5){if(compareFoe===s.draft[i])compareFoe='';delete s.builds[s.draft[i]];delete s.observed[s.draft[i]]}
 s.draft[i]=id;
 s.threats=readRatings(s);
 if(s.watch&&!s.draft.slice(5).includes(s.watch))s.watch='';
 if(!s.draft.includes('Kayn'))s.form='auto';
 s.force='';s.rune='';detail='';compare=false;
 render();
}
function draftSlot(i){
 let id=s.draft[i],role=roles[i%5],name=nam(id);
 if(i>=5&&id)return enemyPick(s,i,id,name,heading(i),portrait,button,selects);
 const inside=`${id?portrait(id,44):'<span class="emptyFace">'+icon('plus',21)+'</span>'}<span class="champText">${id?name:'Pick '+role.toLowerCase()}</span>${i===1?icon('lock',15):icon('edit',15)}`;
 if(i===1)return `<div class="slot locked" aria-label="Shyvana, jungle, locked">${inside}</div>`;
 return button('pick',inside,'slot'+(!id?' empty':''),`data-index="${i}" aria-label="${heading(i)} · ${name||'Pick champion'}"`);
}
function draft(){
 const which=s.draft.filter(Boolean).length===1?example.length:example.findIndex(x=>x.every((n,i)=>n===s.draft[i]));
 $('preset').innerHTML=selects([...(which===-1?[[-1,'Custom draft']]:[]),[0,'Mordekaiser draft'],[1,'Kayn draft'],[2,'Tank draft'],[3,'Shaco draft'],[4,'Flex draft'],[5,'Nocturne & Azir'],[6,'Crit draft'],[7,'Magic draft'],[example.length,'Empty draft']],which);
 $('draft').innerHTML=roles.map((r,i)=>`<div class="slotrow">${draftSlot(i)}<span class="lane" title="${r}" aria-label="${r}">${icon(r.toLowerCase(),19)}</span>${draftSlot(i+5)}</div>`).join('');
}
function status(){
 const live=s.phase==='live';
 document.body.classList.toggle('inGame',live);
 const switcher=chips('phase',[['draft','Draft'],['live','In game']],s.phase);
 $('phase').innerHTML=`<div role="group" aria-label="Game phase" class="segment">${switcher}</div>
 ${button('jumpBuild',icon('bag',15)+'Build','plain jumpBuild')}
 ${button('jumpState',live?'Adjust':'Teams','plain jumpState')}`;
 const expanded=$('fightFlags')?.open;
 $('state').hidden=!live;
 $('state').innerHTML=live?gameView(s,p,focusKey(),{button,chips,portrait,selects,nam},expanded):'';
}
function preservePanel(id,title,contents,subtitle='',symbol='book'){
 const expanded=$(id)?.open;
 return `<details class="morePanel" id="${id}"${expanded?' open':''}><summary>${icon(symbol,17)}<span>${title}</span>${subtitle?'<small>'+subtitle+'</small>':''}${icon('chev',16)}</summary>${contents}</details>`;
}
function pathButton(k,i,focus){
 const targets=matchups(k,s,p).foes.filter(x=>!x.small).slice(0,2);
 const owned=p.owned.includes(k),name=title(k),gold=shopPrice(k);
 const vs=targets.length?' · vs '+targets.map(x=>x.name).join(' and '):'';
 const faces=targets.length?'<span class="pathTargets" aria-hidden="true">'+targets.map(x=>portrait(x.id,22)).join('')+'</span>':'';
 const art='<span class="square">'+itemImg(k,62)+(owned?'<b>'+icon('check',14)+'</b>':'')+'</span>';
 return button('detail',art+'<span class="itemName">'+name+'</span>'+faces,'pathitem'+(owned?' complete':''),
  'data-value="'+k+'" aria-label="'+(i+1)+'. '+name+', '+gold+(owned?', purchased':'')+vs+'" aria-pressed="'+(focus===k)+'"');
}
function drawBuild(){
 const expanded=!!$('build').querySelector('.whyMore[open]');
 const focus=focusKey(),has=p.owned.includes(focus),item=I[focus];
 const watch=compareFoe||(s.phase==='live'?s.watch:'');
 $('evidence').innerHTML=preservePanel('evidenceRead','Match evidence',evidenceSummary(s,p,focus,profile),'Study results','book');
 $('defense').innerHTML=preservePanel('defenseRead','Defense check',defenseSummary(s,p),'Stats & damage split','shield');
 const actions=button('copy',icon('copy',16)+'Copy build','quiet');
 const live=s.phase==='live',switchable=p.done.length===0;
 const choices=[p.nominal,...p.alt].filter((k,i,arr)=>k!==p.first&&arr.indexOf(k)===i);
 const options=compare?firstKeys:choices.slice(0,2);
 const label=has?'Purchased':focus===p.next&&live?'Next buy':focus===p.first?'First item':bootKeys.includes(focus)?'Boots':'Item '+(p.path.indexOf(focus)+1);
 const upcoming=p.path.find(k=>k!==focus&&!p.owned.includes(k));
 const setup=live?preservePanel('liveRunes','Runes, spells & pet',loadoutStrip(),p.spell+' · '+p.petColor,'lock'):loadoutStrip();
 const buy=live?button(has?'remove':'add',icon(has?'close':'check',15)+(has?'Remove':'Bought'),'plain',`data-value="${focus}" aria-label="${has?'Remove purchase':'Mark as bought'} · ${title(focus)}"`):'';
 const more=button('iteminfo',icon('info',18),'iconOnly',`data-value="${focus}" aria-label="Item details" data-guide="${focus}"`);
 const reason=lesson(p,focus);
 const matchNotes=explainItem(focus,s,p,watch);
 const read=matchNotes;
 const faces=matchups(focus,s,p,watch).foes.slice(0,3).map(x=>portrait(x.id,22)).join('');
 let html=`<div class="row"><h2>${p.trial||s.force&&!p.done.length?'Preview build':'Recommended build'}</h2>${actions}</div>
 ${modePanel()}${setup}
 ${s.draft.some(i=>!i)?'<p class="partial">Provisional build · '+s.draft.filter(Boolean).length+' of 10 picked. Fill more slots to refine it.</p>':''}
 <div class="path">${p.path.map((k,i)=>pathButton(k,i,focus)).join('')}</div>
 ${p.trial||s.force&&!p.done.length?'<div class="trialMessage"><span>Preview · '+title(p.trial?.k||s.force)+' instead of '+title(p.trial?.base||p.nominal)+'</span>'+button('auto','Use recommended build','plain')+'</div>':''}
 <div class="focusitem" id="selectedItem">
 <div class="row"><div class="focusname"><span class="focuslabel">${label}</span><strong data-guide="${focus}">${title(focus)}</strong><span class="gold">${icon('coin',16)}${shopPrice(focus)}</span></div>
 <div class="itemActions">${buy}${more}</div></div>
 <p class="focusReason">${reason}</p>
 <details class="shopTouch"><summary>Item effect</summary>${itemEffect(focus)}</details>
 ${has||!p.a.foes.length?matchNotes:''}
 ${has&&upcoming?button('detail','Next · '+title(upcoming),'plain',`data-value="${upcoming}"`):''}
 ${coachCard(focus)}
 ${!has&&p.a.foes.length?preservePanel('focusMatch','Champion matchups',read,'<span class="faces">'+faces+'</span>','sword'):''}
 </div>`;
 if(p.warning)html+='<div class="heal">'+icon('info',18)+'<span>'+p.warning+'</span></div>';
 if(!switchable&&p.next)html+='<div class="remaining">Remaining purchases · '+price(p.path.filter(k=>!p.owned.includes(k)).reduce((acc,k)=>acc+costToFinish(p,k),0))+'</div>';
 if(!p.next)html+='<p class="note">Full build. Consider Elixir of Iron for frontline duty or Elixir of Wrath for physical damage.</p>';
 const insights=pathInsights(s,p,button,itemImg,compareFoe,portrait);
 if(insights)html+=preservePanel('buildPaths','Compare enemy builds',insights,'Test item paths','adjust');
 if(switchable&&(options.length||s.force)){
  const openers=`<div class="otherhead row"><h3>Choose an opener</h3>${button('compare',(compare?'Show less':'Compare all')+icon('chev',15),'plain'+(compare?' expanded':''))}</div>
  <div class="altgrid">${options.map(k=>button('force',itemImg(k,40)+`<span><b>${title(k)}${k===p.nominal?' · Auto':''}</b><small>${p.short[k]}</small></span>`,'alternative',`data-value="${k}" aria-pressed="${k===p.first}"`)).join('')}</div>`;
  html+=preservePanel('openers','First item options',openers,'5 openers','bag');
 }

 html+='<div class="itemCheck"><div class="row"><h3>'+icon('jungle',19)+' Jungle plan</h3>'+button('plan','Clear &amp; objectives','plain')+'</div><p>Start Q → E → W · Max Q → W → E · Take R when available.</p></div>';
 $('build').innerHTML=html;
}
const spellImg=(name,size=27)=>`<img class="spellArt" src="../revenant/spells/${name}.png" width="${size}" height="${size}" alt="">`;
const shards={Speed:'+10% attack speed',Flat:'+65 health',Scaling:'+10–180 health',Adaptive:'+9 adaptive force',Tenacity:'+15% tenacity & slow resist',Move:'+2.5% move speed'};
function loadoutStrip(){
 const r=p.runes,[tree,one,two]=trees[r.chosen],custom=r.key!==r.chosen;
 const compactRune=k=>`<div class="setupPick">${runImg(k,27)}<b>${runeLabel(k)}</b></div>`;
 const edit=button('runeopts','Change','plain setupChange','aria-label="Change secondary" title="Change secondary runes"');
 const why=button('setupWhy',icon('info',16)+'Why these picks?','plain setupWhy','aria-haspopup="dialog"');
 return `<section id="runes" aria-label="Rune page, summoner spells and jungle pet">
  <div class="setupGrid">
   <div class="setupRunes ${tree}">
    <div class="setupHead"><h3>${runImg(tree,18)} ${tree} runes</h3>${edit}</div>
    <div class="pickedPair">${compactRune(one)}${compactRune(two)}</div>
   </div>
   <div class="setupSpells">
    <div class="setupHead"><h3>Summoner spells</h3></div>
    <div class="setupPick">${spellImg(p.spell)}<b>${p.spell}</b></div>
    <div class="setupPick fixedSmite">${spellImg('Smite')}<b>Smite</b></div>
   </div>
   <div class="setupPet ${p.pet}">
    <div class="setupHead"><h3>Jungle pet</h3></div>
    <div class="petChoice">${itemImg(p.pet,43)}<div><b>${p.petColor}</b><span>${p.petName}</span></div></div>
   </div>
  </div>
  <div class="setupShards" aria-label="Rune shards">
   <span class="shardLabel">Shards</span>${r.shards.map((k,i)=>`<span class="setupShard${i===2?' finalShard':''}">${runImg(k,19)}${shards[k]}</span>`).join('')}
  </div>
  <div class="setupBottom">
   <div class="setupPrimary" aria-label="Draft Precision runes">${runImg('Precision',17)}${icon('lock',13)} <span>${r.primary.map(runeLabel).join(' · ')}</span></div>
   ${why}
  </div>
  ${custom?`<div class="setupOverride">Custom pair · ${button('runereset','Restore '+trees[r.key].slice(1,3).map(runeLabel).join(' + '),'plain')}</div>`:''}
 </section>`;
}
let screen='build';
function showView(which){
 screen=which;
 const team=screen==='team';
 for(const name of ['build','analysis','defense'])$(name).hidden=team;
 $('team').hidden=!team;
 for(const tab of document.querySelectorAll('#viewNav [role="tab"]')){
  const active=tab.dataset.value===screen;
  tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;
 }
 if(team)$('team').innerHTML=teamView(s,p,button,portrait,itemImg);
}
$('viewNav').addEventListener('keydown',event=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
 event.preventDefault();
 showView(event.key==='Home'?'build':event.key==='End'?'team':screen==='build'?'team':'build');
 $('viewNav').querySelector('[aria-selected="true"]').focus();
});
function render(trial=null){
 p=trial?.trial?trial:plan(s);saveProfile();draft();status();drawBuild();drawAnalysis();showView(screen);
 $('announce').textContent='First item '+title(p.first)+'. '+(p.next?'Next purchase '+title(p.next):'Full build')+'. '+treeName(p.runes.chosen)+' with '+trees[p.runes.chosen].slice(1,3).map(runeLabel).join(' and ')+'. '+shards[p.runes.shards[2]]+'. '+p.spell+' and Smite. '+p.petColor+' '+p.petName+'.';
 try{localStorage.setItem(SLOT,JSON.stringify({...s,force:''}))}catch{}
}
const alias={MonkeyKing:'monkey',TwistedFate:'tf',DrMundo:'mundo',JarvanIV:'j4 jarvan4',Nunu:'willump nunu',MissFortune:'mf',TahmKench:'tk',AurelionSol:'asol',Renata:'renata',Leblanc:'lb',LeeSin:'lee',KSante:'ksante',XinZhao:'xin',Gangplank:'gp',MasterYi:'yi',Warwick:'ww',Blitzcrank:'blitz',KogMaw:'kog',RekSai:'reksai',Khazix:'khazix',Chogath:'cho'};
const clean=v=>v.toLowerCase().replace(/[^a-z0-9]/g,'');
function picker(i){
 pickSlot=i;roleFilter='';
 const choose=i<5?'Your team':'Enemy team';
 openBox(choose+' · '+roles[i%5],`<div class="searchbox">${icon('search',21)}<input id="query" autocomplete="off" spellcheck="false" aria-label="Search all champions" placeholder="Search all champions…" autofocus></div>
 <div class="filters">${[['','All'],...roles.map((n,i)=>['TJMBS'[i],n])].map(([k,n])=>button('filter',n,'filter',`data-value="${k}" aria-pressed="${!k}"`)).join('')}</div>
 <div id="options" class="options"></div>
 <div class="row modalfoot"><span id="count" role="status"></span>${!s.draft[i]&&s.draft.filter(v=>!v).length>1?'<label class="rapid"><input type="checkbox" id="rapid" '+(rapid?'checked':'')+'>Pick next empty slot</label>':''}${s.draft[i]?button('unpick','Clear '+nam(s.draft[i]),'plain'):''}</div>`,'picker');
 $('query').addEventListener('input',fill);fill();$('query').focus();
}
function fill(){
 const search=clean($('query').value);
 const score=([k,o])=>{let n=clean(o.name);return n===search?0:n.startsWith(search)?1:2};
 const entries=Object.entries(C).filter(([k,o])=>(!roleFilter||o.roles.includes(roleFilter))&&(!search||clean(o.name).includes(search)||clean(k).includes(search)||(alias[k]||'').split(' ').some(a=>a.startsWith(search)))).sort((a,b)=>score(a)-score(b)||a[1].name.localeCompare(b[1].name));
 const grid=$('options');
 grid.innerHTML=entries.map(([k,o])=>{
  const used=s.draft.indexOf(k),off=used!==-1&&used!==pickSlot;
  return button('champ',portrait(k,49)+'<span>'+o.name+'</span>'+(used!==-1?'<em>'+icon('check',13)+'</em>':''),'champ',`data-value="${k}" title="${o.name}${off?' · '+heading(used):''}" ${off?'disabled':''} aria-pressed="${used===pickSlot}"`);
 }).join('')||'<p class="emptyresults">No matching champions. Try another name or choose All.</p>';
 grid.scrollTop=0;
 $('count').textContent=entries.length+' of '+Object.keys(C).length+' champions';
}
function runeMenu(){
 const r=p.runes;
 openBox('Secondary runes',`<p class="note">Your Precision page stays fixed. Choose a secondary pair for the draft.</p>
 <div class="menuList">${r.opts.map(k=>{const [tree,x,y,tag,text]=trees[k];
 return button('setrune',`<span class="pair">${runImg(x,35)}${runImg(y,35)}</span><span><b>${runeLabel(x)} + ${runeLabel(y)}</b><small class="category">${tree} · ${tag}${k===r.key?' · Recommended':''}</small><small>${text}</small></span>`,'menuItem',`data-value="${k}" aria-pressed="${k===r.chosen}"`)}).join('')}</div>`);
}
function inventory(){
 const owned=s.owned;
 openBox('Completed items',`<p class="note">Select completed items in purchase order. Your next recommendation fills the remaining slots.</p>
 <div class="minihead">Boots</div><div class="inv"><!--boots--></div><div class="minihead">Legendary items · ${p.done.length}/5</div><div class="inv"><!--items--></div>
 <div class="row modalfoot">${button('dropall','Clear inventory','plain')}${button('close','Done','primaryBtn')}</div>`,'inventory');
 const list=(items)=>items.map(k=>{
   const has=owned.includes(k),off=!has&&(owned.some(i=>incompat(i,k))||(!bootKeys.includes(k)&&p.done.length>=5));
   return button('inv',itemImg(k,36)+'<span>'+title(k)+'</span>','invitem',`aria-pressed="${has}" data-value="${k}" ${off?'disabled':''}`);
 }).join('');
 const boxes=modal.querySelectorAll('.inv');boxes[0].innerHTML=list(bootKeys);boxes[1].innerHTML=list(Object.keys(I).filter(k=>!bootKeys.includes(k)).sort((a,b)=>title(a).localeCompare(title(b))));
}
function info(k){
 const it=I[k];
 openBox('Item details',`<div class="itemview">${itemImg(k,64)}<div><h3>${it[0]}</h3><span class="gold">${price(it[1])}</span></div></div>
 <p class="itemstats">${itemGuide(k).stats}</p>${itemEffect(k)}<p>${p.notes[k]}</p>
 <div class="minihead">Build toward</div><p>${buildToward(p,k)}</p>
 ${p.a.foes.length?'<div class="minihead">This matchup</div>'+explainItem(k,s,p,compareFoe,portrait):''}
 <div class="row modalfoot">${button('close','Done','primaryBtn')}</div>`,'smallModal');
}

function contextOptions(k){return alternatives(s,p,k,profile)}
function shortName(k){return title(k)}
function tipOptions(k){return p?.notes[k]?'<p class="shopHint">'+p.notes[k]+'</p>':''}
function lesson(view,k){
 const n=view.notes[k];
 return (view.component===k?'Already holding '+components[k].label.split(' → ')[0]+'. ':'')+n;
}
function explainItem(k,state,view,watch){
 const rows=matchups(k,state,view,watch).foes;
 return rows.length?'<div class="cnotes">'+rows.map(x=>'<div class="crow">'+portrait(x.id,36)+'<div><b>'+x.name+' · '+x.kit.threat+(x.small?' · Lower priority':'')+'</b>'+x.detail+'</div></div>').join('')+'</div>':'';
}
function compareDialog(base,k){
 const opts=contextOptions(base);
 if(!opts.some(x=>x.other===k))k=opts[0]?.other;
 if(!k)return info(base);
 const q=preview(s,p,base,k);
 const card=x=>'<div><div class="crow">'+itemImg(x,35)+'<div><b>'+title(x)+'</b>'+shopPrice(x)+'</div></div><p>'+I[x][2]+'</p><p>'+p.notes[x]+'</p><small>'+I[x][3]+'</small></div>';
 openBox('Compare alternatives','<div class="cnotes">'+profileControl('otherItem','Compare with '+title(base),opts.map(o=>[o.other,title(o.other)]),k)+
 '<div class="ccards">'+card(base)+card(k)+'</div><p class="callout"><b>'+deltaPrice(costToFinish(p,k)-costToFinish(p,base))+'</b> · '+q.path.map(title).join(' → ')+'</p>'+
 '<p>'+test[k]+'</p>'+pathStats(q,k)+'<div class="row modalfoot">'+button('close','Keep current','quiet')+button('trial','Preview '+title(k),'primaryBtn','data-base="'+base+'" data-value="'+k+'"')+'</div></div>');
 $('otherItem').onchange=e=>compareDialog(base,e.target.value);
}
const num=x=>x.toLocaleString('en-US'),sign=x=>x==null?'—':(x>0?'+':'')+num(x);
const link=(label,key)=>'<a href="'+sources[key]+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
const links=()=>'<div class="clinks">'+[['MetaBot orders','build'],['LoLalytics','lol'],['OP.GG opponents','op'],['OP.GG items','opi'],['Mobalytics','mob'],['Winrate.gg items','win'],['Jungler.gg','jgg'],['Jungle matchups','jungle'],['Ally pairs','ally'],['First clear','clear'],['Mordekaiser matchup','mord'],['Riot champion guide','riot']].map(x=>link(...x)).join('')+'</div>';
const table=(head,rows)=>'<div class="cscroll"><table class="ctable"><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const scoutIds=[...new Set([...Object.keys(lol),...Object.keys(op),...Object.keys(jungle)])].sort((a,b)=>nam(a).localeCompare(nam(b)));
const wrCell=x=>x?x[0].toFixed(2)+'% · '+num(x[1]):'—';
function online(id){
 if(!id)return '';
 const q=wr[id],l=lol[id],o=op[id],rows=[];
 if(l)rows.push(['LoLalytics',num(l[1]),l[0]+'%',sign(l[2])+' pp']);
 if(o)rows.push(['OP.GG',num(o[1]),o[0]+'%','—']);
 if(q)rows.push(['Winrate.gg',num(q.n),q.w+'%','—']);
 if(!rows.length&&!duration[id])return '';
 const d=duration[id];
 const byTime=d?'<p><b>Games against '+nam(id)+' by length</b><br>'+d[4].toFixed(1)+'% wins through 25 minutes · '+d[5].toFixed(1)+'% in longer games.</p><small>MetaBot · '+num(d[1])+' games · all ranks · 26.23–24. The opponent is in their most common role, which may differ from jungle. Game length is an outcome, so this cannot tell you whether to stall.</small>':'';
 const path=q?'<details><summary>First purchases against '+nam(id)+'</summary>'+table(['Opening','Wins','Pick rate'],Object.entries(q.slots).map(([k,[w,p]])=>[title(k),w+'%',p+'%']))+
 table(['Boots','Wins','Games'],Object.entries(q.boots).map(([k,[w,n]])=>[title(k),w+'%',num(n)]))+
 table(['Pet without potion','Wins','Games'],Object.entries(q.pets).map(([k,[w,n]])=>[({red:'Scorchclaw',green:'Mosstomper',blue:'Gustwalker'})[k],w+'%',num(n)]))+
 '<p>Winrate.gg · All ranks · 16.23–24. Only available rows are shown. Players choose gear in response to the rest of the draft and their lead. '+(repeatEdge(id)?'Kraken has a small observed edge. Consider it when your team can hold opponents in place. ':'')+(bootLean(id)?'In close mixed drafts, '+title(bootLean(id))+' gets the tie-break. ':'')+'</p><a target="_blank" rel="noopener noreferrer" href="https://winrate.gg/champion/shyvana/vs/'+id.toLowerCase()+'/items?position=JUNGLE">View item breakdown ↗</a></details>':'';
 return (difficult(id)?'<div class="callout"><b>Protect your first clear.</b> Two large samples flag this opponent. Start with Trinity’s health unless you have a specific reason to change.</div>':'')+
 table(['Other sources','Games','Shyvana wins','Adjusted gap'],rows)+'<small>LoLalytics and OP.GG use Emerald+ on 16.24. The gap adjusts for both champions’ win rates. Winrate.gg includes all ranks across 16.23–24. Samples overlap.</small>'+path+byTime;
}
function crosscheck(){
 const allyRows=(data)=>Object.entries(data).map(([key,[v,n,g]])=>{const [pos,id]=key.split(':');return [nam(id),roles[pos],num(n),v.toFixed(1)+'%',sign(g)+' pp']}).sort((a,b)=>a[0].localeCompare(b[0]));
 const allyHead=['Ally','Role','Games','Pair wins','Gap'];
 const timing='<details><summary>Game length against 40 opponents</summary><p>MetaBot · all ranks · 26.23–24. The opponent is in their most played role, which can differ from jungle. Games that end early can reflect large leads or early surrenders. Rates are from Shyvana’s side.</p>'+table(['Opponent','Games','Wins','≤ 25 min','> 25 min','Dmg/min','Gold/game'],Object.entries(duration).map(([id,[v,n,d,g,e,l]])=>[nam(id),num(n),v+'%',e+'%',l+'%',num(d),num(g)]))+'</details>';
 return timing+'<details><summary>Allied lane partners · two samples</summary><p>All ranks · Dec 30 · Selected from MetaBot’s 123,382-game synergy table. The gap compares a pair with its expected win rate.</p>'+table(allyHead,allyRows(partners))+'<p>Emerald+ · Dec 23. These rows overlap with the all-rank table.</p>'+table(allyHead,allyRows(duos))+'</details>'+
 '<details><summary>Compare all '+scoutIds.length+' jungle opponents</summary><p>Shyvana wins · games, Emerald+ on 26.24 / 16.24. LoLalytics adjusts the gap for both champions. A dash means no captured row.</p>'+table(['Opponent','MetaBot','LoLalytics','OP.GG','Adjusted gap'],scoutIds.map(id=>[nam(id),wrCell(jungle[id]),wrCell(lol[id]),wrCell(op[id]),lol[id]?sign(lol[id][2])+' pp':'—']))+
 '<p>With at least 400 games at each of LoLalytics and OP.GG, an adjusted gap of −1.5 points or worse and an OP.GG result below 49% favor a safer start. This rule applies to '+scoutIds.filter(difficult).map(nam).join(', ')+'.</p></details>'+
 '<details><summary>Check the build against other sources</summary><p>Mobalytics reports 51.3% over 125,732 Emerald+ games. Its standard route also starts Trinity into Shojin. OP.GG shows the third-item split below.</p>'+table(['OP.GG · Emerald+','Games','Wins'],[['Trinity → Shojin → Dance','8,128','57.94%'],['Kraken → Dusk → Dance','2,269','55.62%'],['Trinity → Shojin → Jak’Sho','1,003','54.74%'],['Trinity → Shojin → Sterak’s','733','59.89%']])+
 '<p>Winrate.gg covers 1,452,403 all-rank games across 16.23–24. Its first-slot results are 52.9% Trinity and 53.4% Kraken. For '+Object.keys(wr).length+' jungle opponents, see Team matchup for item, boot and pet splits.</p><p>If contact and allied setup are strong, a Kraken gap of at least 1.5 points with 10% pick rate in at least 2,000 matchup games can break a tie. In mixed damage drafts, defensive boots need 300 games per option and a two-point gap for a tie-break. Direct threats take priority.</p></details>';
}
function pathStats(view,k){
 if(bootKeys.includes(k))return '<p>'+({steel:'Steelcaps appeared in 18 archive games with 10 wins.',merc:'Mercs appeared in 32 archive games with 16 wins.',glut:'Only two completed pairs in this sample.',swift:'No completed pair in this sample.'})[k]+' Choose by damage and control.</p>';
 const seq=view.path.filter(x=>!bootKeys.includes(x));const key=seq.slice(0,seq.indexOf(k)+1).join(' ');
 const z=builds.find(x=>x[0]===key);
 return z?'<p><b>'+key.split(' ').map(title).join(' → ')+'</b></p><p>'+num(z[1])+' Emerald+ games · '+z[2].toFixed(1)+'% wins · '+z[3]+' median completion.</p>'+(z[5]?'<p>Against Mordekaiser in the archive, Shyvana won '+z[4]+' of '+z[5]+' games with this sequence.</p>':''):'<p>No reliable entry for this exact order. The recommendation uses the item effect and your draft.</p>';
}
function evidenceSummary(s,p,k){
 const match=wr[s.draft[6]],b=match?.boots[k],f=k===p.first?match?.slots[k]:null;
 const note=b||f?'<p>Against '+nam(s.draft[6])+' · '+title(k)+' · '+(b?b[0]+'% wins in '+num(b[1])+' games':f[0]+'% wins at '+f[1]+'% opening share')+' on Winrate.gg, all ranks 16.23–24.</p>':'';
 return '<div class="cnotes">'+pathStats(p,k)+note+'<p>Completed purchases depend on gold and game length. These are observed results among buyers.</p>'+
 (s.draft[6]==='Mordekaiser'?'<div class="callout"><b>36 wins in 65 local games</b><br>All 65 were against Mordekaiser. In 12 comparable pairs, Trinity won 8 and Kraken won 6. Four pairs had different winners.</div>':'<p>The local sample covers Mordekaiser jungle only. Public tables supply broader comparisons.</p>')+
 button('evidence',icon('book',16)+'Full statistical report','plain')+'</div>';
}
function explore(){
 const buildRows=n=>builds.filter(x=>x[0].split(' ').length===n).map(([order,count,wr,time,w,g])=>[order.split(' ').map(x=>itemImg(x,25)).join('')+'<small style="display:block">'+order.split(' ').map(title).join(' → ')+'</small>',num(count),wr.toFixed(1)+'%',time,g?w+'/'+g:'—']);
 const sections=[1,2,3].map(n=>'<h3>'+['','Opening item','First two items','Three-item core'][n]+'</h3>'+table(['Order','Public n','Wins','Median','Local W/n'],buildRows(n))).join('');
 const entries=Object.entries(jungle).sort((a,b)=>a[1][0]-b[1][0]);
 openBox('Shyvana jungle study','<div class="cnotes"><p class="minihead">26.24 · Summoner’s Rift</p><div class="ccards"><div><strong>53,988</strong>Emerald+ build sample</div><div><strong>65</strong>Local games vs Mordekaiser</div></div><p>Ordered builds exclude boots. Public rows use MetaBot’s Dec 30 snapshot. Local rows give Shyvana wins over completed sequences. The two groups may overlap and are kept separate.</p>'+sections+
 '<h3>Why Trinity stays first</h3><p>The public gap is 0.6 percentage points. Kraken buyers in the archive had a median team lead of 177g at six minutes, against a 36g deficit for Trinity buyers. After matching on six-minute gold gaps and completion time, the comparison is too small to rank the two confidently.</p>'+
 '<h3>Archive · 61 timelines</h3>'+table(['Choice','Wins','Games'],[['First dragon secured',24,33],['First dragon conceded',10,28],['Press the Attack',28,47],['Conqueror',6,13],['Scorchclaw',24,46],['Mosstomper',7,10],['Gustwalker',3,5],['Mercury’s Treads',16,32],['Plated Steelcaps',10,18]])+
 '<p>The dragon groups already differed at four minutes, with median team gaps of +361g and −28g. A first dragon is not a reason to start a fight without lane priority. One timeline lacks Shyvana’s rune page. Four older games have six-minute snapshots only.</p>'+
 '<h3>Team gold versus personal gold</h3><p>At 14 minutes the team with more gold won 45 of 59 games. Shyvana won 5 of 13 when ahead of Mordekaiser but her team was not ahead. Check who can move before taking a contest. If only you are ahead, choose Solo lead in the in-game gold control.</p>'+
 '<details><summary>How the local comparison works</summary><p>Of 2,361 screened records, 65 had Shyvana opposite Mordekaiser jungle. She went 36–29, with a 95% Wilson interval of 43.3–66.8%. This sample describes only that opponent. Four games have early snapshots only, and one ended before a major item.</p>'+
 '<p>We paired openings within 1,000 team gold and 400 jungle gold at six minutes and two minutes of completion time. Using each tracked opponent group once gave 12 pairs. Five both won, three both lost, three favored Trinity and one favored Kraken.</p>'+
 table(['State at 14','Jungle ahead','Jungle behind'],[['Team ahead','19 / 22','5 / 8'],['Team behind','5 / 13','3 / 16']])+
 '<p>At 14 minutes, models trained on 1,876 other games excluded all tracked opponent groups represented in the Shyvana sample. On 59 eligible Shyvana games the team-gold model had a 0.161 Brier score versus 0.224 for jungle gold. Lower is better. These scores do not give a win probability for your draft.</p></details>'+
 '<details><summary>First fights, dragon and defensive timing</summary><p>The first dragon died before Shyvana ranked R in 35 of 60 recorded skill orders. Only three of 65 were level six at 6:00. Check Fury and nearby allies before assuming you can contest.</p>'+
 table(['Archive situation','Wins','Games'],[['No death by six',25,38],['Died by six',9,23],['Dance third · team ahead before buy',12,13],['Dance third · team behind before buy',2,7]])+
 '<p>The first qualifying component was bought at a median 4:07. Of 53 completed boot pairs, 52 came after a major item. Death’s Dance buyers already had a median team lead of 2,246g. Consider how likely a fast takedown is before buying it.</p></details>'+
 '<details><summary>MetaBot · 80 jungle matchups</summary><p>Emerald+ · ranked solo and flex · Dec 30 · 80 rows from a 55,183-game sample. Results shown from Shyvana’s side. Small groups are unstable. Deltas at 15 minutes.</p>'+table(['Opponent','Games','Wins','Gold','CS'],entries.map(([id,[wr,n,g,cs]])=>[nam(id),num(n),wr.toFixed(1)+'%',sign(g),sign(cs)]))+'</details>'+crosscheck()+'<h3>Sources and scope</h3><p>Ranked PC games only. The archive samples Mordekaiser players. Their ranks and repeat histories do not identify Shyvana players. Public observations are descriptive. No per-match probability is issued.</p>'+links()+'</div>','preferences');
 modal.scrollTop=0;
}
function routeDialog(){
 const {opening,entry,meet,rule}=strategy(s,p);
 openBox('Clear & objectives','<div class="cnotes"><div class="callout"><b>Q → E → W</b> for the first three points. Max Q, then W, then E. Take R at 6, 11 and 16.</div>'+
 '<h3>Choose the lane to finish near</h3><p>Blue → Gromp → Wolves → Raptors → Red → Krugs. Reverse the clear by starting Red → Krugs → Raptors → Wolves → Blue → Gromp if that gives you the stronger nearby lane.</p><p>'+opening+'</p>'+
 '<h3>First recall</h3><p>'+buildToward(p,p.next||p.first)+'. '+(p.runes.chosen==='tempo'?'Magical Footwear locks an early boots purchase. Spend on the core recipe.':'Consider basic boots early if you need movement.')+'</p>'+
 '<h3>First dragon</h3><p>Against Mordekaiser, dragon fell before Shyvana ranked R in 35 of 60 games. Median times were 6:42 for dragon and 6:49 for R. Check level six, 100 Fury, Smite and nearby lanes before you start. Give up the pit for opposite-side camps if enemies can collapse first.</p><h3>Teamfight</h3><p>'+entry+' '+meet+' '+rule+'</p><p>Use W as damage arrives. A basic attack between Q casts helps reset your next strike. Save E to slow a retreat or check the approach.</p>'+link('Clear routes','clear')+'</div>');
}
function setupDialog(){
 const r=p.runes;
 const pair=profile.mode==='personalized'&&profile.pair!=='auto'&&profile.pair!==r.chosen?'<h3>My comparison · '+trees[profile.pair].slice(1,3).join(' + ')+'</h3><p>'+trees[profile.pair][4]+'</p>':'';
 openBox('Runes, spells & pet','<div class="cnotes"><div class="crow">'+runImg(r.primary[0],40)+'<div><b>Precision</b>'+r.primary.join(' · ')+'</div></div><p>'+p.keyWhy+'</p><h3>'+trees[r.chosen].slice(1,3).join(' + ')+'</h3><p>'+trees[r.chosen][4]+'</p>'+pair+'<p>'+r.shards.map(x=>shards[x]).join(' · ')+'. '+(r.shards[2]==='Flat'?'Flat health helps protect the first clear.':r.shards[2]==='Tenacity'?'Shorten reducible control and weaken slows.':'Scaling health supports W and longer fights.')+'</p><h3>'+p.spell+' + Smite</h3><p>'+p.spellWhy+'</p><h3>'+p.petColor+' · '+p.petName+'</h3><p>'+p.petWhy+'</p><p>Red adds a slow and burn, green offers a shield and blue speeds up flanks through brush. The choice locks to the draft.</p>'+button('runeopts','Compare secondary pages','plain')+'</div>');
}
function drawAnalysis(){
 const strat=strategy(s,p);
 $('analysis').innerHTML='<div class="row"><h2>Matchup notes</h2>'+button('plan','Jungle plan '+icon('chev',15),'plain')+'</div><div class="petrow">'+itemImg(p.pet,40)+'<div><b>'+p.petColor+' · '+p.petName+'</b><small>'+p.petWhy+'</small></div><div class="recall"><b>'+(s.phase==='draft'?'First recall':'Build toward')+'</b><small>'+(p.next?buildToward(p,p.next):'Build complete')+'</small></div></div><p class="explain">'+strat.opening+'</p><p class="explain">'+strat.entry+' '+strat.meet+'</p>';
}
function teamView(){
 const a=p.a,st=strategy(s,p),foes=a.foes,allies=a.allies,j=a.jg,z=a.row;
 const faces=(label,d,side)=>'<div class="lineup '+side+'"><div class="teamTitle">'+label+'</div><div class="faces">'+d.filter(Boolean).map(x=>'<span title="'+nam(x)+'">'+portrait(x,33)+'</span>').join('')+'</div></div>';
 const top=a.allies.filter(x=>x.has('F')),peel=a.protectedBy;
 const profile=(xs)=>[xs.filter(x=>x.has('E')||x.has('C')).length,xs.filter(x=>x.has('F')||x.has('H')).length,xs.filter(x=>x.has('L')).length,xs.filter(x=>x.has('P')).length];
 const u=profile([...allies,{has:k=>'FE'.includes(k)}]),v=profile(foes);
 const chart=table(['Kit traits','Allies','Enemies'],['Engage or control','Frontline','Range','Protection'].map((n,i)=>[n,u[i],v[i]]));
 const pairs=allies.flatMap(x=>[[partners,'All ranks · Dec 30'],[duos,'Emerald+ · Dec 23']].flatMap(([data,source])=>{
  const z=data[x.i+':'+x.id];return z?[[x.name,source,num(z[1]),z[0].toFixed(1)+'%',sign(z[2])+' pp']]:[];
 }));
 const synergy=pairs.length?'<h3>Ally pairs</h3>'+table(['Ally','Sample','Games','Pair wins','vs expected'],pairs)+'<p>These differences reflect both roles’ baseline rates. The samples overlap. Do not add the gaps together.</p>':'';
 const jungler=!j?'Pick the opposing jungler to see the matchup.':!z?'No MetaBot row for this jungle pick. Use the kit notes below.':'<div class="callout"><b>Shyvana vs '+j.name+' · '+z[0].toFixed(1)+'% observed wins</b><br>'+num(z[1])+' MetaBot Emerald+ games · '+(z[2]==null?'No 15-minute deltas available.':sign(z[2])+'g · '+sign(z[3])+' CS · '+sign(z[4])+' XP at 15 minutes.')+(z[1]<200?' Small sample.':'')+'</div>';
 return '<div class="row"><h2>Team matchup</h2>'+button('view','Build &amp; runes','plain','data-value="build"')+'</div><div class="cnotes">'+
 (s.draft.includes('')?'<p class="partial">Partial draft · '+s.draft.filter(Boolean).length+' of 10 selected.</p>':'')+
 '<div class="lineups">'+faces('Your team',s.draft.slice(0,5),'ally')+faces('Enemy team',s.draft.slice(5),'foe')+'</div>'+
 '<h3>'+(a.alone?'You are the first line':top.length?'Follow '+list(top):'Plan your entry')+'</h3><p>'+st.entry+' '+st.rule+'</p>'+chart+
 '<small>Counts describe overlapping roles in a teamfight. Shyvana counts as frontline and engage with R.</small>'+
 '<h3>Jungle matchup</h3>'+jungler+online(j?.id)+'<p>'+st.opening+'</p><p>'+st.meet+'</p>'+
 '<h3>Where to play</h3><p>'+ (a.setup.length?'Clear toward '+list(a.setup)+' when their wave allows a gank.':'Clear toward the lane that can rotate first.')+' '+(peel.length?'Stay in range of '+list(peel)+' after R.':'Avoid a deep landing without protection.')+'</p>'+
 '<p>Before a late objective, hold a nearby camp for Fury. Compare team gold and nearby numbers before trusting a jungle lead.</p><h3>Threat matrix</h3>'+
 foes.map(x=>'<div class="crow">'+portrait(x.id,38)+'<div><b>'+x.name+' · '+['Physical','Magic','Mixed'][['p','m','x'].indexOf(x.dmg)]+' · '+(levels[x.level]?.short||paths[x.build])+'</b>'+x.kit.threat+'. Approach '+x.kit.when+'.'+(x.kit.cc?' Tenacity helps with '+x.kit.cc+'.':'')+(x.kit.immune?' Tenacity cannot shorten '+x.kit.immune+'.':'')+'</div></div>').join('')+
 synergy+'<p class="soft">Matchups from Dec 30. Public tables describe historical games. No forecast for this draft.</p>'+button('evidence','Open statistical report','plain')+links()+'</div>';
}

function defenseSummary(s,p){
 const split=p.a.split,stats=s.stats||[2400,100,80],live=s.phase==='live';
 const pool=(items)=>items.reduce(([h,a,m],k)=>[h+I[k][5],a+I[k][6],m+I[k][7]],[...stats]);
 function effective([h,a,m]){return Math.round(h/(split[0]/(1+a/100)+split[1]/(1+m/100)+split[2]))}
 const equipped=s.stats?[]:p.owned,base=pool(equipped),eh=effective(base);
 const choices=[...new Set([p.next,...p.path.filter(k=>!p.owned.includes(k)),...['dd','jak','sterak','rand','force','vis','kaenic','maw','thorn']])].filter(k=>k&&!p.owned.some(v=>incompat(k,v))&&(bootKeys.includes(k)||p.done.length<5));
 const rows=choices.map(k=>[k,effective(pool([...equipped,k]))-eh]).sort((x,y)=>y[1]/I[y[0]][1]-x[1]/I[x[0]][1]);
 const projected=pool([...equipped,...p.path.filter(k=>!p.owned.includes(k))]);
 return '<div class="cnotes"><h3>'+(live&&s.defense?.split?'Death recap estimate':'Incoming damage estimate')+'</h3><div class="meter"><span style="width:'+split[0]*100+'%"></span><i style="flex:1"></i><span class="tru" style="width:'+split[2]*100+'%"></span></div><p>'+split.map((v,i)=>Math.round(v*100)+'% '+['physical','magic','true'][i]).join(' · ')+'</p><p>'+(s.stats?'Entered stats, including equipped items.':'Illustration using 2,400 HP, 100 armor and 80 MR before owned items.')+' Use your displayed stats to include Scalemail.</p>'+
 '<div class="ccards"><div><strong>'+num(eh)+'</strong>Current effective HP</div><div><strong>'+num(effective(projected))+'</strong>After the full build</div></div><p>Projected totals · '+projected[0]+' HP · '+projected[1]+' armor · '+projected[2]+' MR</p>'+
 button('defense',icon('adjust',16)+'Adjust stats'+(live?' & recap':''),'plain')+
 (p.next?table(['Standalone buy','Effective HP gain','Per 1,000g'],rows.slice(0,8).map(([k,gain])=>[title(k),sign(gain),sign(Math.round(gain*1000/I[k][1]))])):'')+
 '<p class="soft">Uses flat stats against a fixed incoming mix before mitigation. Excludes penetration, passives, shields, heals and dragon form bonuses. Anti-crit and attack reduction can change the ranking.</p></div>';
}
function defenseDialog(){
 const labels=['Health','Armor','Magic resist','Physical taken','Magic taken','True taken'];
 const current=s.stats||[2400,100,80].map((v,i)=>v+p.owned.reduce((t,k)=>t+I[k][5+i],0));
 const amounts=s.defense?.raw||['','',''];
 const fields=labels.slice(0,s.phase==='live'?6:3).map((n,i)=>'<label>'+n+'<input type="number" min="0" max="100000" id="stat'+i+'" value="'+[...current,...amounts][i]+'"></label>').join('');
 openBox('Defense check','<div class="cnotes"><p>Enter your current total stats including owned items. Defaults illustrate a midgame fight. A new purchase clears your custom totals.</p><div class="cform">'+fields+'</div>'+(s.phase==='live'?'<p>Optional death recap · enter the three damage amounts. Cinder estimates the incoming mix using your armor and MR, assuming no penetration.</p>':'')+'<p id="statError" role="alert"></p><div class="row modalfoot">'+button('resetRecap','Reset estimates','quiet')+button('saveRecap','Apply','primaryBtn')+'</div></div>');
}
function saveRecap(act){
 if(act==='resetRecap'){delete s.stats;delete s.defense;s.damage='auto'}
 else{
  const vals=[...db.querySelectorAll('.cform input')].map(i=>+i.value);
  if(!vals[0]||vals.some((x,i)=>!Number.isFinite(x)||x<0||x>(i<3?10000:100000))){$('statError').textContent='Enter positive health and nonnegative stats.';return}
  s.stats=vals.slice(0,3);
  if(vals.length===6){
   const v=[vals[3]*(1+vals[1]/100),vals[4]*(1+vals[2]/100),vals[5]],sum=v.reduce((a,b)=>a+b,0);
   s.defense=sum?{split:v.map(x=>x/sum),raw:vals.slice(3)}:null;s.damage='auto';
  }
 }
 modal.close();s.force='';detail='';render();
}
function help(){
 openBox('How Cinder works','<div class="guide"><h3>Choose both teams</h3><p>Start with a preset or select New draft. Click a portrait to search the roster. Shyvana is locked in jungle. Change an enemy’s expected build beneath their name. The planner updates with each pick.</p><h3>Read the order</h3><p>Select an item to see its trade-offs and champion matchups. Compare alternatives previews a legal build. Standard uses draft rules and public item patterns. Personalized puts your preferred comparisons first. Game logs never change Standard.</p><h3>Update during play</h3><p>Record purchases in order. Mark an enemy only when they are deciding fights. A black crown shifts damage priority to one carry. Control from everyone else still counts. Incoming damage and death recap settings override the automatic split.</p><h3>Study limits</h3><p>Cinder uses public ranked 26.24 tables and 64 archive games against Mordekaiser. Team traits, estimated damage and recommendations are coaching rules. Item and matchup records cannot predict an individual result.</p>'+button('evidence','Open full statistical report','plain')+links()+'<p>Riot Games owns League of Legends and its artwork. This independent fan project uses Data Dragon portraits, item art, rune icons and the Shyvana splash. Drafts, profiles and logs stay on this device.</p></div>');
}
function gameHelp(){openBox('Fight settings','<div class="guide"><p>Start with the automatic draft. Add only details you have seen in game. Repeated slows favor Swifties. A long fight with safe access favors repeated attacks. Use Ally covers healing to skip extra anti-heal.</p><p>Green removes damage priority. Yellow raises it, red makes it a major threat, and the black crown marks the single carry. Tap the same rating to clear it. Their control always counts.</p></div>')}
function copyBuild(){
 const r=p.runes,t=trees[r.chosen];
 const tip=p.next&&matchups(p.next,s,p).foes[0];
 const text=['Shyvana jungle · 26.24 · '+(p.trial||s.force?'Preview · ':'')+(profile.mode==='personalized'?'Personalized':'Standard'),'Allies: '+s.draft.slice(0,5).map(k=>nam(k)||'—').join(', '),'Enemies: '+s.draft.slice(5).map(k=>k?nam(k)+(getPath(s,k)==='auto'?'':' ('+paths[getPath(s,k)]+')'):'—').join(', '),p.spell+' + Smite · '+p.petColor+' '+p.petName,"Q → E → W · Max Q → W → E",p.path.map(title).join(' → '),'Precision: '+r.primary.map(runeLabel).join(' / '),t[0]+': '+t.slice(1,3).map(runeLabel).join(' / '),'Shards · '+r.shards.map(k=>shards[k]).join(' / '),p.next?p.notes[p.next]:'Full build',tip?title(p.next)+' vs '+tip.name+' · '+tip.text:'',p.warning].filter(Boolean).join('\n');
 function fallback(){openBox('Copy build','<textarea readonly id="copytext" rows="11"></textarea>');$('copytext').value=text;$('copytext').select()}
 if(!navigator.clipboard){fallback();return}
 navigator.clipboard.writeText(text).then(()=>toast('Build, runes, spells and pet copied')).catch(fallback);
}
const toggle=(arr,v)=>arr.includes(v)?arr.filter(i=>i!==v):[...arr,v];
function own(k){
 if(!s.owned.includes(k)&&(s.owned.some(i=>incompat(i,k))||(!bootKeys.includes(k)&&p.done.length>=5)))return;
 if(!bootKeys.includes(k))s.component='';
 delete s.stats;s.owned=toggle(s.owned,k);s.force='';detail='';render();
}
function applyEnemyPath(id,build,shownItem){
 const priorSlot=p.path.indexOf(detail);
 compareFoe=id;
 s=changePath(s,id,build);
 detail=shownItem||(priorSlot>=0?plan(s).path[priorSlot]:'');
 render();
}
function handle(el){
 const {action:a,index,value:v}=el.dataset;
 if(a==='close')return modal.close();
 if(a==='view')return showView(v);
 if(a==='jumpBuild'){showView('build');$('viewNav').scrollIntoView();return}
 if(a==='editTeams'||a==='jumpState'){
  $(a==='editTeams'||s.phase==='draft'?'teams':'state').scrollIntoView();return;
 }
 if(a==='watch'){
  s=watchEnemy(s,v);
  compareFoe=s.watch;
  render(p);
  $('state').querySelector('[data-action="watch"][data-value="'+v+'"]')?.focus({preventScroll:true});
  return;
 }
 if(a==='threat'||a==='clearRatings'){
  const level=el.dataset.level;
  const before=s.draft.slice(5).find(id=>s.threats[id]==='carry');
  const slot=p.path.indexOf(detail);
  s=a==='threat'?rateThreat(s,v,level):{...s,threats:{}};
  s.force='';
  detail=slot>=0?plan(s).path[slot]:'';
  render();
  const selected=s.threats[v];
  const moved=selected==='carry'&&before&&before!==v?nam(before)+' is now a big threat. ':'';
  const status=a==='clearRatings'?'Threat ratings cleared. ':nam(v)+' · '+(levels[selected]?.label||'Auto')+'. '+moved;
  $('announce').textContent=status+(p.next?'Next purchase · '+title(p.next):'Full build');
  const selector=a==='clearRatings'?'.watchFoe':'[data-action="threat"][data-value="'+v+'"][data-level="'+level+'"]';
  const target=$('state').querySelector(selector);
  if(a==='threat'&&target)ratingTabStop(target);
  target?.focus({preventScroll:true});
  return;
 }
 if(a==='resetFight'){
  s={...s,threats:{},watch:'',gold:0,flags:[],damage:'auto',force:''};
  if(s.defense)delete s.defense.split;
  compareFoe='';detail='';render();toast('Fight settings cleared. Items and enemy builds kept.');return;
 }
 if(a==='nextMissing')return picker(s.draft.findIndex(x=>!x));
 if(a==='toBuild'){s.force='';detail=v;screen='build';render();$('buildTab').focus();$('viewNav').scrollIntoView({block:'start'});return}
 if(a==='trial'){
  const alt=preview(s,p,el.dataset.base,v);if(!alt)return;
  modal.close();s.force='';detail=v;render(alt);
  $('build').querySelector('.pathitem[aria-pressed="true"]')?.focus();return;
 }
 if(a==='pick')return picker(+index);
 if(a==='champ'||a==='unpick'){
   const advance=a==='champ'&&!s.draft[pickSlot]&&rapid;
   const last=pickSlot;modal.close();changePick(last,a==='champ'?v:'');
   if(advance){
    const next=[...s.draft.keys()].map(j=>(j+last+1)%10).find(j=>!s.draft[j]);
    if(next!==undefined)return picker(next);
   }
   document.querySelector('[data-index="'+pickSlot+'"]')?.focus({preventScroll:true});return;
 }
 if(a==='help')return help();
 if(a==='profile')return profileDialog();
 if(a==='pathHelp')return pathHelp(openBox);
 if(a==='compareFoe'){
   compareFoe=v;drawBuild();$('focus-'+v)?.focus({preventScroll:true});return;
 }
 if(a==='applyPath'){
   applyEnemyPath(el.dataset.foe,v,el.dataset.item);
   document.querySelector('.pathTrial[aria-pressed="true"]')?.focus({preventScroll:true});return;
 }

 if(a==='evidence')return explore();
 if(a==='defense'||a==='recap')return defenseDialog();
 if(a==='saveRecap'||a==='resetRecap')return saveRecap(a);
 if(a==='plan')return routeDialog();
 if(a==='compareItems')return compareDialog(v,el.dataset.other);
 if(a==='applyPrefs')return applyPrefs();
 if(a==='fightHelp')return gameHelp();
 if(a==='resetPrefs'){
  const reset=baseline();
  $('myOpener').value=reset.opener;$('myPair').value=reset.pair;
  db.querySelectorAll('.excludeItem input').forEach(n=>n.checked=reset.watch.includes(n.value));
  $('nWatch').textContent=readWatch().length;$('prefWarning').textContent='Default choices selected. Apply to save.';return;
 }
 if(a==='journal')return journalDialog();
 if(a==='undo'){const prev=journal.pop();saveProfile();return journalDialog(prev?.slot||1)}
 if(a==='recordWin'||a==='recordLoss'){
  if(!$('loggedState').value||!$('loggedItem').value){$('logAlert').textContent='Choose an item and your position before buying.';return}
  const slot=+$('loggedSlot').value,fit=$('loggedFit')?.value;
  journal.push({won:a==='recordWin',state:Number($('loggedState').value),first:$('loggedItem').value,slot,helped:fit?fit==='yes':null});
  saveProfile();journalDialog(slot);$('logAlert').textContent='Result saved on this device.';return;
 }
 if(a==='mode'){
  if(profile.mode===v)return;
  profile.mode=v;detail='';compare=false;render();
  document.querySelector('[data-action="mode"][aria-pressed="true"]')?.focus({preventScroll:true});return;
 }
 if(a==='filter'){
  roleFilter=v;modal.querySelectorAll('.filter').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===v));fill();$('query').focus();return;
 }
 if(a==='clear'){setDraft(blank());toast('New draft started');return}
 if(a==='copy')return copyBuild();
 if(a==='compare'){compare=!compare;return drawBuild()}
 if(a==='detail'){
   detail=v;status();drawBuild();
   const chosen=$('build').querySelector('.pathitem[aria-pressed="true"]');
   focusSelection(chosen);
   // Keep the path in reach while exposing the decision at the bottom of a screen.
   const card=$('selectedItem').getBoundingClientRect(),top=chosen.getBoundingClientRect().top;
   const shift=Math.min(card.top+Math.min(357,card.height)+20-innerHeight,top-80);
   if(shift>0)window.scrollBy(0,shift);
   return;
 }
 if(a==='iteminfo')return info(v);
 if(a==='swaps'){altOpen=!altOpen;return drawAnalysis()}
 if(a==='inventory')return inventory();
 if(a==='inv'||a==='dropall'){
  const top=modal.scrollTop;
  if(a==='inv')own(v);else{delete s.stats;s.owned=[];s.component='';s.force='';render()}
  inventory();modal.scrollTop=top;return;
 }
 if(a==='add'||a==='remove'){own(v);return}
 if(a==='setupWhy')return setupDialog();
 if(a==='runeopts'){runeMenu();modal.scrollTop=0;return}
 if(a==='setrune'||a==='runereset'){modal.close();s.rune=v===p.runes.key?'':v||'';render();$('runes').querySelector('.setupChange')?.focus({preventScroll:true});return}
 if(a==='force'||a==='auto'){s.force=v===p.nominal?'':v||'';compare=false;detail=s.force;render();$('build').querySelector('.pathitem[aria-pressed="true"]')?.focus();return}
 if(a==='phase'){s.phase=v;compareFoe=v==='live'?s.watch:'';if(s.owned.length||v==='draft')s.force=''}
 if(a==='form')s.form=v;
 if(a==='damage'){s.damage=v;if(s.defense)delete s.defense.split}
 if(a==='gold')s.gold=+v;
 if(a==='flag')s.flags=toggleFlag(s.flags,v);
 if(['form','damage','flag','unflag','gold'].includes(a))s.force='';
 if(a==='unflag')s.flags=[];
 const slot=p.path.indexOf(detail);
 detail=a!=='phase'&&slot>=0?plan(s).path[slot]:'';
 render();
 if(a==='phase'){
  $('phase').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  document.querySelector('.layout').scrollIntoView({block:'start'});
 }else if(['gold','form','damage','flag'].includes(a)){
  $('state').querySelector('[data-action="'+a+'"][data-value="'+v+'"]')?.focus({preventScroll:true});
 }
}
// One Tab stop per champion. Move focus with arrows, then press Space or Enter to rate.
function ratingTabStop(target){
 for(const b of target.closest('.ratings').querySelectorAll('button'))b.tabIndex=b===target?0:-1;
}
$('state').addEventListener('keydown',e=>{
 const group=e.target.closest('.ratings');
 if(!group||e.altKey||e.ctrlKey||e.metaKey)return;
 const buttons=[...group.querySelectorAll('button')],i=buttons.indexOf(e.target);
 const steps={ArrowRight:1,ArrowLeft:-1,ArrowDown:2,ArrowUp:-2,Home:-i,End:buttons.length-1-i};
 if(i<0||!Object.hasOwn(steps,e.key))return;
 e.preventDefault();
 const next=buttons[(i+steps[e.key]+buttons.length)%buttons.length];
 ratingTabStop(next);
 next.focus();
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(b&&!b.disabled)handle(b)});
document.addEventListener('change',e=>{
 const inp=e.target;
 if(inp.id==='firstComponent'){
  s.component=Object.hasOwn(components,inp.value)?inp.value:'';
  s.force='';detail='';render();
  $('firstComponent')?.focus({preventScroll:true});return;
 }
 if(inp.id==='rapid')rapid=inp.checked;
 if(inp.id==='preset'){let i=Number(inp.value);if(i>=0)setDraft(example[i]||blank())}
 if(inp.classList.contains('enemyPath')){applyEnemyPath(inp.dataset.foe,inp.value);$(inp.id)?.focus({preventScroll:true});return}
});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
modal.addEventListener('keydown',e=>{if(e.target.id==='query'&&(e.key==='Enter'||e.key==='ArrowDown')){e.preventDefault();const c=$('options').querySelector('button:not(:disabled)');if(c)e.key==='Enter'?c.click():c.focus()}});
document.addEventListener('error',e=>{if(e.target?.closest?.('.runImg'))e.target.hidden=true},true);
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i,18));
installItemTips(tipOptions);
document.querySelector('.helpbutton').setAttribute('aria-label','How it works');
render();


