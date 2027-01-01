import {profileKey,journalKey,baseline,parseSample,normalize,importProfile,groupGames} from './profile.js';
import {CHAMPS as C} from './champions.js';
import {costToFinish,buildToward,components,roles,example,fresh,blank,ITEMS as I,bootKeys,firstKeys,flags,trees,runeLabel,defaults,incompat,plan} from './engine.js';
import {icon} from './icons.js';
import {teamView} from './teamView.js';
import {preview,toggleFlag} from './options.js';
import {levels,watchEnemy,rateThreat,readRatings} from './threats.js';
import {reviewWindow} from './itemReview.js';
import {pets} from './loadout.js';
import {explainItem,matchups} from './matchupCoach.js';
import {gameView} from './gameView.js';
import {fightAdvice,alternatives,signs,name as shortName} from './fightAdvice.js';
import {paths,getPath,changePath} from './paths.js';
import {enemyPick,pathHelp,pathInsights} from './pathView.js';
import {evidenceSummary,explore,sameSlot,purchaseReason,goldComparison} from './evidence.js?v=13';
import {buildRead,setupRead,enemyCount} from './publicView.js?v=13';
import {defenseSummary,defenseDialog} from './defenseView.js';
import {lesson,comparison,test,studyKeys} from './learn.js';
import {itemImg,itemEffect,itemGuide,installItemTips,focusSelection} from './itemGuide.js';
const $=id=>document.getElementById(id);
const SLOT='revenant:26.24:1';
let s=fresh();
try{
 const q=JSON.parse(localStorage.getItem(SLOT));
 if(q?.draft?.length===10&&q.draft[1]==='Mordekaiser'&&q.draft.every(i=>!i||Object.hasOwn(C,i))&&q.owned.every(i=>Object.hasOwn(I,i))&&q.flags.every(i=>flags[i]))s={...fresh(),...q,force:''};
}catch{}
s.threats=readRatings(s);
s.watch=s.draft.slice(5).includes(s.watch)?s.watch:s.draft.slice(5).includes(s.fed)?s.fed:'';
delete s.fed;
let compareFoe=s.phase==='live'?s.watch:'',p,detail='',compare=false,altOpen=false,pickSlot=0,roleFilter='',timer,rapid=s.draft.filter(Boolean).length===1;
const modal=$('modal'),db=$('dialogBody');
const line=x=>x.replace(/\s+/g,' ').trim();
const price=n=>n.toLocaleString('en-US')+'g';
const heading=i=>(i<5?'Your ':'Enemy ')+roles[i%5].toLowerCase();
const nam=k=>C[k]?.name||'';
const title=k=>I[k][0];
const portrait=(k,d=42)=>`<img class="portrait" src="portraits/${k}.webp" alt="" width="${d}" height="${d}">`;
const runImg=(k,d=34)=>`<span class="runImg" style="--s:${d}px">${k==='LastStand'?icon('sword',24):''}<img src="${k==='LastStand'?'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Sorcery/LastStand/LastStand.png':'runes/'+k.replaceAll(' ','')+'.png'}" alt="" width="${d}" height="${d}" referrerpolicy="no-referrer"></span>`;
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
function receivePreset(){
 const next=importProfile(profile,location.hash);
 if(next===profile)return;
 profile=next;
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
receivePreset();
window.addEventListener('hashchange',()=>{receivePreset();detail='';render()});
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
function contextOptions(k){
 const prefs=profile.mode==='personalized'?[profile.opener,...profile.watch]:[];
 return alternatives(s,p,k,prefs);
}
function tipOptions(k){
 const rows=contextOptions(k).slice(0,3);
 if(!rows.length)return '';
 return `<div class="hoverOptions"><b>Compare alternatives</b>${rows.map(r=>'<div><strong>'+shortName(r.other)+'</strong> · '+r.trigger+'</div>').join('')}<small>Select this item to compare or preview.</small></div>`;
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
function compareDialog(base,other){
 const units=bootKeys.includes(base)?bootKeys:studyKeys;
 if(!units.includes(other)||other===base)other=units.find(x=>x!==base);
 const scenarios=contextOptions(base);
 const card=(k,heading)=>`<div class="studyItem"><small class="label">${heading}</small><div class="statrow">${itemImg(k,36)}<b>${title(k)}</b></div><span class="gold">${shopPrice(k)}</span><small>${I[k][2]}</small><p>${p.a.foes.length&&['liand','gun'].includes(k)?I[k][3]:lesson(p,k)}</p></div>`;
 const tips=k=>`<div class="compareTips"><b>${title(k)}</b>${p.a.foes.length?explainItem(k,s,p,compareFoe,portrait,{compact:true}):''}<p class="note">${test[k]}</p></div>`;
 const caption=base===p.nominal&&!p.done.length&&!p.trial?'Recommended opener':base===p.next?'Next purchase':'Selected item';
 openBox('Compare items',`<div class="prefs">
 ${profileControl('compareChoice','Compare '+title(base)+' with',units.filter(k=>k!==base).map(k=>[k,title(k)+(p.owned.includes(k)?' · Owned':p.path.includes(k)?' · Slot '+(p.path.indexOf(k)+1):'')]),other)}
 <div id="vsCopy"></div>
 ${caption==='Recommended opener'?'<details class="evidence"><summary>What do the jungle guides show?</summary><p class="note">The <a href="https://lolalytics.com/lol/mordekaiser/build/?lane=jungle&amp;tier=all" target="_blank" rel="noopener noreferrer">all-rank jungle table</a> lists 37,826 first-item Rylai’s purchases and 20,224 for Dusk. Riftmaker was the most common follow-up for either. Completed builds reflect different drafts, gold leads and game lengths. Use the comparison to decide which effect you can actually use.</p></details>':''}
 </div>`,'preferences compareWindow');
 const redraw=()=>{
  const k=$('compareChoice').value;
  const r=scenarios.find(row=>row.other===k);
  const can=preview(s,p,base,k);
  const present=p.path.indexOf(k),index=p.path.indexOf(base);
  const change=can?(base===p.first?'Replan with '+shortName(k)+' first':present>=0?'Switch slots '+(index+1)+' and '+(present+1):'Replace '+shortName(base)+' in slot '+(index+1)):'Comparison only';
  const control=can?button('trial','Preview '+shortName(k),'primaryBtn','data-base="'+base+'" data-value="'+k+'"'):'<small>'+(p.owned.includes(k)?'You already own this item.':base===p.first&&!firstKeys.includes(k)?'Choose a later slot to preview this item.':'This option conflicts with another purchase.')+'</small>';
  const check=purchaseReason(p,base,k);
  const decision=`<div class="trade"><b>${r?.trigger||signs[k]}</b><p>${r?.why||I[k][3]}</p>${check?'<small>'+check+'</small>':''}<small>${change} · ${p.component&&base===p.first?deltaPrice(costToFinish(p,k)-costToFinish(p,base))+' to finish with '+components[p.component].label+' held.':comparison(base,k)}</small></div>`;
  $('vsCopy').innerHTML=decision+'<div class="row compareControls"><div id="trialButton">'+control+'</div>'+button('close','Done','plain')+'</div>'+
   '<div class="comparisonGrid">'+card(base,caption)+card(k,'Alternative')+'</div>'+
   ([k,base].includes('liand')?button('burnReview','Estimate burn damage','plain'):'')+
   goldComparison(p,base,k)+buildRead(p,base,k)+'<details open><summary>What to watch in fights</summary>'+tips(base)+tips(k)+'</details>'+sameSlot(s,p,base,k);
 };
 modal.scrollTop=0;
 $('compareChoice').addEventListener('change',redraw);redraw();
}
const profileControl=(id,label,options,val)=>`<label class="field"><span class="label">${label}</span><span class="selectframe"><select id="${id}">${selects(options,val)}</select></span></label>`;
function sampleCard(){
 const m=parseSample(profile.snapshot);
 if(!m)return '<p class="note">Your choices change the examples you see. Your draft, purchases and game state determine the build. This browser saves your settings.</p>';
 const rows=['dusk','gun','ryl'].filter(i=>m[i]).map(i=>`<div class="statrow">${itemImg(i,28)}<span>${title(i)}</span><b>${m[i+'W']}W · ${m[i]-m[i+'W']}L</b></div>`).join('');
 const other=m.t-m.dusk-m.gun-m.ryl;
 const left=m.w-m.duskW-m.gunW-m.rylW;
 const remainder=other>0&&m.n===m.t?`<div class="statrow"><span>Other openers</span><b>${left}W · ${other-left}L</b></div>`:'';
 return `<details class="summary" open><summary>Ranked jungle · ${m.n} games</summary><div class="statline"><div><strong>${m.w}W · ${m.n-m.w}L</strong><small>Record</small></div><div><strong>${m.cs.toFixed(1)}</strong><small>CS per min</small></div><div><strong>${m.dw.toFixed(2)} / ${m.dl.toFixed(2)}</strong><small>Deaths in wins / losses</small></div></div><b class="caplabel">First legendary · ${m.t} timelines</b>${rows}${remainder}
 <p class="note">Shield Bash + Revitalize appeared in ${m.shield} of ${m.t} games and Gustwalker in ${m.gust}. Small samples, different opponents and early leads can skew the records. These numbers never change a recommendation.</p>
 <small>OP.GG snapshot · ${m.date} · No automatic sync</small>${button('removeSample','Remove snapshot','quiet')}</details>`;
}
function profileDialog(){
 const model=profile;
 const options=studyKeys.map(k=>`<label class="excludeItem">${itemImg(k,30)}<span>${title(k)}</span><input type="checkbox" value="${k}" ${model.watch.includes(k)?'checked':''}></label>`).join('');
 openBox('My profile',`<div class="prefs">
 <p class="note">Personalized adds coaching on choices you’re curious about. Both modes recommend the same items, runes, spells and jungle companion.</p>
 ${profileControl('myOpener','Preferred item to compare',firstKeys.map(k=>[k,title(k)]),model.opener)}
 ${profileControl('myPair','Secondary runes to compare',[['auto','No extra comparison'],...Object.keys(trees).map(k=>[k,trees[k].slice(1,3).join(' + ')])],model.pair)}
 <details class="excluded"><summary>Items to review <span id="nWatch">${model.watch.length}</span></summary>
 <p class="note">Choose items you’re unsure about. After the first legendary, the planner explains them beside your build. They stay eligible when the matchup calls for them.</p>
 <p class="note"><b>Unending Despair</b> Check who’s in range every four seconds. R leaves one possible target. In a chase you may have none.</p>
 <div class="noList">${options}</div></details>
 ${sampleCard()}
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
 <p class="note">Your notes stay in this browser. Your match history and journal are separate. Neither changes the recommendations.</p>
 <div class="modalfoot row"><a href="https://coachless.gg/wpa" rel="noopener noreferrer" target="_blank">Why starting position matters</a>${button('close','Done','primaryBtn')}</div></div>`,'preferences');
 const reflect=()=>{const item=$('loggedItem').value;$('reflection').innerHTML=item?'<p class="note">'+test[item]+'</p>'+profileControl('loggedFit','Did the item solve your problem?',[['','Unsure / skip'],['yes','Yes'],['no','No']],''):''};
 $('loggedSlot').addEventListener('change',e=>journalDialog(+e.target.value));
 $('loggedItem').addEventListener('change',reflect);reflect();
}
function gameHelp(){
 openBox('Read the fight',`<div class="guide"><h3>Damage hurting you most</h3><p>Auto estimates the mix from enemy champions, their builds and your threat ratings. Defense check lets you enter exact death recap percentages. Choosing Auto, Physical or Magic here clears those percentages. Use Physical or Magic if your death recap tells a different story. The planner has no access to your client.</p><h3>What’s happening?</h3><p>Choose the problems that recur. Select an active choice again to clear it. Landing autos means you can repeatedly attack between spells. Getting kited and Can’t get in clear it.</p><h3>Who is deciding fights?</h3><p>Tap any portrait for tips without changing the build. Leave ratings blank for Auto. Green removes that enemy’s damage from the estimate while keeping their crowd control in mind. Yellow gives their damage a little more weight. Red prioritizes defense against that enemy. Mark as many red as needed.</p>
 <p>Use the black crown if one champion is carrying the game alone. Moving the crown makes the previous carry red. Tap a selected rating to return that enemy to Auto. Clear ratings keeps your purchases and fight settings.</p>
 <h3>Can’t get in or getting kited?</h3><p>If you never reach E or R range, try Rocketbelt. If they run after your first hit, Rylai’s helps you stick. Chain CC favors Mercury’s Treads. Repeated slows favor Swifties.</p>
 <h3>Safe flank or need to peel?</h3><p>A safe flank opens up a Gunblade pick. Peel keeps your carries safe when a diver commits. Playing around R favors dueling after you can reliably enter range.</p>
 <h3>Short burst or long fights?</h3><p>Burst favors early defenses. Choose Short fights if the trade ends in one rotation, before Riftmaker reaches full strength. Long fights favor Riftmaker for sustain. If several enemies have large health bars and stay in reach, Liandry’s can come first. Select both Long fights and Hitting multiple targets when your passive keeps hitting at least two enemies. Liandry’s can earn a slot even if they buy little health. Unending Despair needs multiple nearby physical threats and repeated pulses to earn an armor slot here. R limits the targets it can hit.</p>
 <h3>What are they building?</h3><p>Use Stacking HP if you regularly hit enemies buying a lot of health. Use Little bonus HP to skip Liandry’s when those targets buy damage or resistances instead. This overrides draft guesses and individual HP paths. Repeated hits on multiple enemies can still make the burn worthwhile. Magic resistance favors penetration. Heavy crit favors Randuin’s. Against healing, take Orb if you apply it more reliably than teammates. “Enemy autos me” means the healing target keeps hitting you with basic attacks, making Bramble an option.</p></div>`);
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
 if(i===1)return `<div class="slot locked" aria-label="Mordekaiser, jungle, locked">${inside}</div>`;
 return button('pick',inside,'slot'+(!id?' empty':''),`data-index="${i}" aria-label="${heading(i)} · ${name||'Pick champion'}"`);
}
function draft(){
 const which=s.draft.filter(Boolean).length===1?example.length:example.findIndex(x=>x.every((n,i)=>n===s.draft[i]));
 $('preset').innerHTML=selects([...(which===-1?[[-1,'Custom draft']]:[]),[0,'Graves draft'],[1,'Kayn draft'],[2,'Tank draft'],[3,'Shaco draft'],[4,'Flex draft'],[5,'Nocturne & Azir'],[6,'Sion & Cho’Gath'],[example.length,'Empty draft']],which);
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
function adviceRows(rows){
 if(!rows.length)return '';
 return '<section class="fightRows" aria-label="When to change your item order">'+rows.map(r=>{
  const text='<span class="fightTop"><b>'+r.trigger+'</b><span class="fightAction">'+r.action+icon('chev',14)+'</span></span>';
  const body=itemImg(r.show,34)+'<span class="fightBody">'+text+'<span class="fightWhy">'+r.why+'</span></span>';
  return button('compareItems',body,'fightRow','data-value="'+r.base+'" data-other="'+r.other+'" aria-label="'+r.trigger+'. '+r.action+'. '+r.why+' Compare items"');
 }).join('')+'</section>';
}
function drawBuild(){
 const expanded=!!$('build').querySelector('.whyMore[open]');
 const focus=focusKey(),has=p.owned.includes(focus),item=I[focus];
 const cues=fightAdvice(s,p,focus);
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
 const related=cues.filter(row=>row.keep||row.base!==focus);
 const reason=lesson(p,focus);
 const matchNotes=explainItem(focus,s,p,watch,portrait,{expanded,showSwap:!cues.length});
 const read=adviceRows(related)+matchNotes;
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
 if(!p.next)html+='<p class="note">Full build. Consider Elixir of Iron for frontline duty or Elixir of Sorcery if you can deal damage safely.</p>';
 const insights=pathInsights(s,p,button,itemImg,compareFoe,portrait);
 if(insights)html+=preservePanel('buildPaths','Compare enemy builds',insights,'Test item paths','adjust');
 if(switchable&&(options.length||s.force)){
  const openers=`<div class="otherhead row"><h3>Choose an opener</h3>${button('compare',(compare?'Show less':'Compare all')+icon('chev',15),'plain'+(compare?' expanded':''))}</div>
  <div class="altgrid">${options.map(k=>button('force',itemImg(k,40)+`<span><b>${title(k)}${k===p.nominal?' · Auto':''}</b><small>${p.short[k]}</small></span>`,'alternative',`data-value="${k}" aria-pressed="${k===p.first}"`)).join('')}</div>`;
  html+=preservePanel('openers','First item options',openers,'6 openers','bag');
 }
 html+='<div class="itemCheck"><div class="row"><h3>'+itemImg('liand',24)+'Liandry’s · '+p.burn.label+'</h3>'+button('burnReview','Check damage','plain')+'</div>'+(focus==='liand'?'':'<p>'+p.burn.why+'</p>')+'</div>';
 $('build').innerHTML=html;
}
const spellImg=(name,size=27)=>`<img class="spellArt" src="spells/${name}.png" width="${size}" height="${size}" alt="">`;
const shards={Flat:'+65 health',Scaling:'+10–180 health',Adaptive:'+9 adaptive force',Tenacity:'+15% tenacity & slow resist',Move:'+2.5% move speed'};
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
   <div class="setupPrimary" aria-label="Fixed Precision runes">${runImg('Precision',17)}${icon('lock',13)} <span>${defaults.map(runeLabel).join(' · ')}</span></div>
   ${why}
  </div>
  ${custom?`<div class="setupOverride">Custom pair · ${button('runereset','Restore '+trees[r.key].slice(1,3).map(runeLabel).join(' + '),'plain')}</div>`:''}
 </section>`;
}
function setupDialog(){
 const r=p.runes,tree=trees[r.chosen],rc=tree[0];
 const pair=profile.mode==='personalized'&&trees[profile.pair]&&profile.pair!==r.chosen?trees[profile.pair]:null;
 const row=(k,i)=>`<div class="rune">${runImg(k,k==='Conqueror'?40:34)}<span>${runeLabel(k)}</span></div>`;
 const altPets=Object.keys(pets).filter(k=>k!==p.pet);
 const petAlt={gust:'Choose blue for quicker brush flanks if you can survive the first hit.',mos:'Choose green if you need a shield to absorb the first combo.',red:'Choose red when you can stay on high-health targets and want a burn and slow.'};
 const content=`<h3>Rune page</h3>
 <div class="runegrid">
 <div class="primary"><div class="treeLabel">${runImg('Precision',17)} Precision ${icon('lock',14)}</div><div class="rrow">${defaults.map(row).join('')}</div></div>
 <div class="secondary ${rc}"><div class="treeLabel">${runImg(rc,18)} ${rc}</div><div class="rrow">${tree.slice(1,3).map(row).join('')}</div></div>
 </div>
 <div class="shards">${r.shards.map(k=>'<span>'+runImg(k,19)+shards[k]+'</span>').join('')}</div>
 <p class="explain"><b>${r.chosen===r.key?'Why '+rc+'?':'Your variation'}</b> ${r.chosen===r.key?r.reason+' ':''}${tree[4]} ${r.shardReason}</p>
 ${pair?'<p class="explain"><b>Compare '+pair[1]+' + '+pair[2]+'</b> '+pair[4]+' '+(profile.pair==='shield'?'If you can’t reach the target after W, Shield Bash adds little.':'')+'</p>':''}
 ${r.chosen!==r.key?'<div class="resetline">'+button('runereset','Restore recommended secondary','plain')+'</div>':''}
 <div class="setupExplain">
  <h3>${spellImg(p.spell,29)} ${p.spell} + Smite</h3>
  <p>${p.spellWhy}</p>
  <div class="otherPick">${spellImg(p.otherSpell,22)}<span>${p.spellAlt}</span></div>
 </div>
 <div class="setupExplain">
  <h3>${itemImg(p.pet,30)} ${p.petColor} · ${p.petName}</h3>
  <p>${p.petReason}</p><p><b>After evolution</b> · ${pets[p.pet].effect}</p>
  ${altPets.map(k=>`<div class="otherPick">${itemImg(k,22)}<span>${petAlt[k]}</span></div>`).join('')}
 </div>
 ${setupRead(tree)}
 <p class="setupFine">These matchup suggestions use the draft. Live damage, purchases and personal preferences leave them unchanged.</p>
 <div class="row modalfoot">${button('runeopts','Change secondary','plain')}${button('close','Done','primaryBtn')}</div>`;
 openBox('Why these picks?',content,'setupModal');
 modal.scrollTop=0;

}
function drawAnalysis(){
 const a=p.a;
 const intro=a.foes.length===0?'Pick enemies to see what to watch for.':a.summary+(a.peel?'Stay close to '+(nam(s.draft[3])||'your carry')+' and save R for whichever diver commits.':p.canPick?(a.on('safe')?'Take a side angle. ':'Let '+(a.setup?.name||'an ally')+' create the opening. ')+'Isolate '+(a.back[0]?.name||'a carry')+' only if the rest of your team can hold.':a.n('T')?'Avoid extended duels with '+fmt(a.en('T'))+'. Denying repeat hits matters more than stacking HP against max-health true damage.':a.health?'You will often hit '+fmt(a.en('H').slice(0,2)) + (a.n('H')?' first. ':'the frontline first. ')+'Check their MR before committing to more AP.':'Use a side angle to enter. Wait out key movement spells before you use E.');
 const analysis=`<div class="row"><h2>Matchup notes</h2>${button('swaps',(altOpen?'Hide swaps':'Item swaps')+icon('chev',16),'plain'+(altOpen?' expanded':''))}</div>
 <div class="petrow">${itemImg(p.pet,40)}<div><b>${p.petColor} · ${p.petName}</b><small>${p.petWhy}</small></div><div class="recall"><b>${s.phase==='draft'?'First recall':'Build toward'}</b><small>${p.next?buildToward(p,p.next):'Elixir · 500g'}</small></div></div>
 <p class="explain">${intro}</p>
 ${p.first!=='gun'&&!p.done.length&&!(profile.mode==='personalized'&&profile.opener==='gun')?'<p class="explain"><b>Gunblade check</b> '+p.gunWhy+'</p>':''}
 ${a.en('T').length&&!intro.includes('max-health')?'<p class="explain"><b>'+fmt(a.en('T'))+'</b> Max-health true damage punishes repeated exposure. Time W and shorten trades.</p>':''}
 ${altOpen?'<div class="swaplist">'+(p.swaps.map(([x,y,z])=>button('iteminfo',itemImg(x,38)+'<span><b>'+title(x)+' over '+title(y)+'</b><small>'+z+'</small></span>','alternative',`data-value="${x}"`)).join('')||'<div class="note">No open slots. Remove one completed purchase to compare alternatives.</div>')+'</div>':''}`;
 $('analysis').innerHTML=preservePanel('notesRead','Matchup notes',analysis,'Recall & item swaps','book');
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
 openBox(choose+' · '+roles[i%5],`<div class="searchbox">${icon('search',21)}<input id="query" autocomplete="off" spellcheck="false" aria-label="Search all champions" placeholder="Search all 173 champions…" autofocus></div>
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
 $('count').textContent=entries.length+' of 173 champions';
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
 <p class="itemstats">${itemGuide(k).stats}</p>${itemEffect(k)}<p>${it[3]}</p>
 <div class="minihead">Build toward</div><p>${buildToward(p,k)}</p>
 ${p.a.foes.length?'<div class="minihead">This matchup</div>'+explainItem(k,s,p,compareFoe,portrait):''}
 <div class="row modalfoot">${button('close','Done','primaryBtn')}</div>`,'smallModal');
}
function help(){
 openBox('How it works',`<div class="guide">
 <h3>Draft both teams</h3><p>Select a slot to search by name, or type a common abbreviation such as MF or J4. Press Enter to take the first available match. On an empty draft, keep “Pick next empty slot” checked to fill nine picks in sequence. Escape closes the picker. Role filters are optional.</p>
 <h3>Set enemy builds</h3><p>Select AD, AP or another style under an enemy’s name. Try the Flex draft. Select any enemy portrait in Enemy builds to compare two paths with the rest of the lineup fixed. In-game changes preserve your draft rune choices. Check the HP, armor and MR estimate in Defense check. Enter your actual stats and a recent damage split for a closer comparison.</p>
 <h3>Match evidence</h3><p>Select an item to see how often it won in that purchase slot. Filter by rank and, from the second slot, by your opener. You can also look up each slot against one of ${enemyCount} junglers across all ranks and openers. For the first three legendary items, open Compare by team gold in Compare items to check both choices at the same stage of the build when there are enough players. Opponents’ item choices are pooled. Before purchase compares team and jungle gold in 2,993 ranked games from 2,081 players. Compare by rank or look at games with the same opener for the second and third items. Select OneTricks for the separate specialist sample. Neither your history nor a raw win rate changes your ranking.</p>
 <h3>Choose your mode</h3><p>Both modes use the same draft and in-game rules. Personalized adds side-by-side comparisons for the items and runes you select in My profile. History, wins and preferences never increase an item’s priority.</p>
 <h3>Team matchup</h3><p>Finish both drafts, then check which side has an easier fight and whether to press for an early lead. The item comparison shows the first slot changed by the interaction between the two teams. Match data and reasoning explains the timing signals.</p>
 <h3>Read your build</h3><p>The portraits beneath each item show the enemies it can help against. Select an item for matchup tips. Compare alternatives shows when to switch, what the item costs relative to this slot and whether you would move a later item up. Select a row for the trade-off and a preview. Champion matchups opens the full breakdown. You can do all of this in Draft. Select an enemy in Compare enemy builds to keep that champion in view as you switch items. Choose a build path to inspect the purchase shown on its card.</p><p>These tips use each champion’s abilities, the paths you chose and your in-game settings. Limited value means that enemy alone gives you a weak reason to buy the item. Check which other opponent it helps against. The tips are coaching rules, separate from match statistics.</p>
 <h3>Compare openings</h3><p>Rylai’s was the most common opener in both Lolalytics rank groups. Dusk and Dawn into Riftmaker also has thousands of completed games across all ranks. If you can land the first hit but lose contact, start Rylai’s. If you can weave attacks between spells, consider Dusk and Dawn. When multiple allies can chain control and the enemy has limited range, mobility alone carries less weight. Long melee fights can favor Riftmaker. Gunblade can turn a lead and a clean engage into a quick pick. You can also add it after buying health if fights are safe. Select an unbought item to compare alternatives. Preview a new order and return to the recommendation anytime.</p>
 <h3>Review Liandry’s</h3><p>Compare the Sion &amp; Cho’Gath draft with Nocturne &amp; Azir. Look for large health bars within reach of your passive. Select Check damage to estimate one burn or enter the tooltip damage and purchase time from a game. A low total can reflect a late purchase or few fights. A high total can come from a target that healed it all. Review whether it helped you win an important fight.</p>
 <h3>Adapt during play</h3><p>The draft works on its own. For a next purchase, switch to In game and mark what you already own. Before your first legendary, choose Giant’s Belt, Sheen or Fated Ashes to account for 900g already spent. Select None / other for shared pieces or to clear it. The price assumes that single component. A fight override can still change the plan. What’s happening? lets you adjust for fights. Tap a portrait for tips. Rate threats under each portrait when fights reveal who matters. Save the crown for one enemy who repeatedly decides fights. Kills alone can overstate the threat. Use the damage type in your death recap to override the draft estimate. “Enemy autos me” refers to the champion you need to debuff. Clear flags or purchases to undo. The build keeps five legendary slots plus boots. If you want to try Gunblade into Hexplate, mark Gunblade as bought and select “Playing around R” when you can reliably force duels.</p>
 <h3>Before loading in</h3><p>Check the secondary pair, final shard, summoner spells and pet above the item order. Precision stays fixed. Change lets you try another secondary pair. Open Why these picks? to compare Flash and Ghost and see when a different pet would help.</p><p>Smite stays equipped. Flash favors instant dodges, wall crossings and getting into R range. Ghost favors longer fights and chases. Blue helps you flank, green absorbs the opener and red burns high-health targets. Pet effects come after evolution. These choices use champion abilities and team roles. They are separate from the item win-rate samples.</p>
 <h3>How to judge an item</h3><p>The game log compares items in the same slot when ahead, even or behind before the purchase. Record whether the item solved the problem separately from the match result. This applies xPetu’s lesson about selection bias. Other differences between games remain, so these counts cannot measure the effect of an item on win probability.</p>
 <h3>Data and limits</h3><p>PC Summoner’s Rift, patch 26.24. The roster contains all 173 champions on this patch. Hand-tagged champion traits estimate common builds, roles, crowd control, damage and sustain. Recommendations are coaching rules. They do not read your game client or predict a win rate. Drafts are saved only in this browser.</p>
 <div class="links"><a href="https://www.metasrc.com/lol/champions/mordekaiser/jungle/build" target="_blank" rel="noopener">Summoners and jungle starts</a><a href="https://wiki.leagueoflegends.com/en-us/Jungle_item" target="_blank" rel="noopener">Jungle companions</a><a href="https://mobalytics.gg/lol/champions/mordekaiser/build/jungle" target="_blank" rel="noopener noreferrer">Mobalytics jungle builds</a><a href="https://lolalytics.com/lol/mordekaiser/build/?lane=jungle" target="_blank" rel="noopener noreferrer">Lolalytics jungle builds</a><a href="https://sal.aalto.fi/publications/pdf-files/theses/mas/tjal24a_public.pdf" target="_blank" rel="noopener noreferrer">Aalto thesis</a><a href="https://coachless.gg/wpa" target="_blank" rel="noopener noreferrer">xPetu on selection bias</a><a href="https://www.leagueoflegends.com/en-us/champions/" target="_blank" rel="noopener">Champion roster</a><a href="https://www.leagueoflegends.com/en-us/news/game-updates/league-of-legends-patch-26-24-notes/" target="_blank" rel="noopener">Patch notes</a><a href="https://lockit.gg/lol/items/" target="_blank" rel="noopener">Items</a><a href="https://lockit.gg/lol/runes/" target="_blank" rel="noopener">Runes</a><a href="https://developer.riotgames.com/docs/lol" target="_blank" rel="noopener">Riot Data Dragon</a><a href="https://www.communitydragon.org/" target="_blank" rel="noopener">CommunityDragon</a></div>
 <p class="fine">Revenant was created under Riot Games’ “Legal Jibber Jabber” policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project. Art and icons courtesy of Riot Games, Data Dragon, CommunityDragon, League of Items, METAsrc and Source.GS.</p></div>`);
}
function copyBuild(){
 const r=p.runes,t=trees[r.chosen];
 const tip=p.next&&matchups(p.next,s,p).foes[0];
 const text=['Mordekaiser jungle · 26.24 · '+(p.trial||s.force?'Preview · ':'')+(profile.mode==='personalized'?'Personalized':'Standard'),'Allies: '+s.draft.slice(0,5).map(k=>nam(k)||'—').join(', '),'Enemies: '+s.draft.slice(5).map(k=>k?nam(k)+(getPath(s,k)==='auto'?'':' ('+paths[getPath(s,k)]+')'):'—').join(', '),p.spell+' + Smite · '+p.petColor+' '+p.petName,p.path.map(title).join(' → '),'Precision: '+defaults.map(runeLabel).join(' / '),t[0]+': '+t.slice(1,3).map(runeLabel).join(' / '),'Shards · '+r.shards.map(k=>shards[k]).join(' / '),p.next?p.notes[p.next]:'Full build',tip?title(p.next)+' vs '+tip.name+' · '+tip.text:'',p.warning].filter(Boolean).join('\n');
 function fallback(){openBox('Copy build','<textarea readonly id="copytext" rows="11"></textarea>');$('copytext').value=text;$('copytext').select()}
 if(!navigator.clipboard){fallback();return}
 navigator.clipboard.writeText(text).then(()=>toast('Build, runes, spells and pet copied')).catch(fallback);
}
const toggle=(arr,v)=>arr.includes(v)?arr.filter(i=>i!==v):[...arr,v];
function own(k){
 if(!s.owned.includes(k)&&(s.owned.some(i=>incompat(i,k))||(!bootKeys.includes(k)&&p.done.length>=5)))return;
 if(!bootKeys.includes(k))s.component='';
 s.owned=toggle(s.owned,k);s.force='';detail='';render();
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
 if(a==='burnReview'){reviewWindow(p,openBox,button,itemImg);modal.scrollTop=0;return}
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
 if(['evidence','beforeBuy','caseStudy'].includes(a))return explore(openBox,s,p,detail&&p.path.includes(detail)?detail:p.next||p.first,profile,a);
 if(a==='defense'||a==='recap')return defenseDialog(openBox,s,p,(def)=>{if(s.phase==='live')s.defense=def;else s.forecast=def;detail='';modal.close();render();toast(def?'Defense assumptions updated':'Using draft estimate')},a==='recap');
 if(a==='compareItems')return compareDialog(v,el.dataset.other);
 if(a==='applyPrefs')return applyPrefs();
 if(a==='fightHelp')return gameHelp();
 if(a==='resetPrefs'){
  const reset=baseline();
  $('myOpener').value=reset.opener;$('myPair').value=reset.pair;
  db.querySelectorAll('.excludeItem input').forEach(n=>n.checked=reset.watch.includes(n.value));
  $('nWatch').textContent=readWatch().length;$('prefWarning').textContent='Default choices selected. Apply to save.';return;
 }
 if(a==='removeSample'){profile.snapshot=null;saveProfile();render();profileDialog();return}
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
  if(a==='inv')own(v);else{s.owned=[];s.component='';s.force='';render()}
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
