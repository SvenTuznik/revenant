import {ITEMS,flags,components,costToFinish,buildToward} from './engine.js';
import {paths,getPath} from '../revenant/paths.js';
import {icon} from '../revenant/icons.js';
import {levels} from '../revenant/threats.js';
import {matchups} from './choices.js';
const art={tri:3078,kraken:6672,shojin:3161,dd:6333,sterak:3053,maw:3156,chains:6609,titan:3748,ga:3026,glut:3008,cleaver:3071};
export const src=k=>art[k]?'art/'+art[k]+'.png':'../revenant/items/'+k+'.png';
const pets={red:['Scorchclaw Pup','Burn and slow','At full charge the next hit on a champion slows and burns.'],mos:['Mosstomper Seedling','Opening shield','The shield refreshes after a camp or time outside combat.'],gust:['Gustwalker Hatchling','Map movement','Brush and large monster kills give a burst of movement speed.']};
export function itemGuide(k){
 const x=ITEMS[k],pet=pets[k];
 return x?{name:x[0],cost:x[1],stats:x[2],effect:x[3],label:'Item effect',tip:x[4]}:pet?{name:pet[0],cost:450,stats:'Jungle companion',label:pet[1],effect:pet[2],tip:'Choose before the first clear.'}:null;
}
export const itemImg=(k,size=42)=>`<img class="itemArt" data-shop-item="${k}" src="${src(k)}" width="${size}" height="${size}" alt="">`;
export const itemEffect=k=>{
 const g=itemGuide(k);
 return g?`<div class="shopEffect"><b>${g.label}</b><p>${g.effect}</p></div>`:'';
};

// Selecting an item replaces its button. The browser can immediately hover
// the replacement even if the mouse hasn't moved. Let the comparison show.
const justSelected=new WeakSet();
export function focusSelection(el){
 if(!el)return;
 justSelected.add(el);
 const release=()=>justSelected.delete(el);
 el.addEventListener('pointerleave',release,{once:true});
 el.addEventListener('blur',release,{once:true});
 el.focus({preventScroll:true});
}
export function installItemTips(compareTips=()=>''){
 const tip=document.createElement('aside');
 tip.className='shopTip';
 tip.id='shop-tip';
 tip.setAttribute('role','tooltip');
 tip.hidden=true;
 let active=null, pending=null, enter, leave, keyboard=false;
 // Attach to the whole item button so the icon, label and keyboard focus agree.
 // Non-button illustrations get a focus target without nesting controls.
 function decorate(root){
  for(const img of root.matches('[data-shop-item]')?[root]:root.querySelectorAll('[data-shop-item]')){
   const k=img.dataset.shopItem, guide=itemGuide(k);
   if(!guide)continue;
   // Keep comparison text readable. The icon still offers the shop tooltip.
   if(img.closest('.scenario')){img.dataset.guide=k;continue}
   const owner=img.closest('button,label,.microScore,.statrow,.petChoice,.otherPick,.itemview')||img;
   owner.dataset.guide=k;
   if(owner.tagName==='BUTTON')continue;
   if(owner.tagName==='LABEL'){
    const input=owner.querySelector('input');
    if(input)input.dataset.guide=k;
    continue;
   }
   owner.tabIndex=0;
   if(owner===img)owner.alt=guide.name;
  }
 }
 function hide(){
  clearTimeout(enter); clearTimeout(leave); pending=null;
  if(active){
   const desc=(active.getAttribute('aria-describedby')||'').split(' ').filter(id=>id&&id!==tip.id);
   if(desc.length)active.setAttribute('aria-describedby',desc.join(' '));
   else active.removeAttribute('aria-describedby');
  }
  active=null;tip.hidden=true;tip.remove();
 }
 function show(el){
  if(!el.isConnected||!el.getClientRects().length)return hide();
  hide();
  const k=el.dataset.guide,g=itemGuide(k);
  if(!g)return;
  active=el;
  tip.innerHTML=`<div class="shopHead"><img width="40" height="40" alt="" src="${src(k)}"><div><strong>${g.name}</strong><span>${g.cost.toLocaleString('en-US')} gold</span></div></div>
   <div class="shopStats">${g.stats}</div>${itemEffect(k)}<p class="shopHint">${g.tip}</p>${el.matches('.pathitem')?compareTips(k):''}`;
  (el.closest('dialog')||document.body).append(tip);
  tip.hidden=false;
  const r=el.getBoundingClientRect(),pad=10,gap=7,w=document.documentElement.clientWidth,h=window.innerHeight;
  const topSpace=r.top-gap-pad,bottomSpace=h-r.bottom-gap-pad;
  const up=topSpace>=tip.offsetHeight||topSpace>bottomSpace;
  tip.style.maxHeight=Math.min(h-2*pad,Math.max(80,up?topSpace:bottomSpace))+'px';
  tip.style.left=Math.max(pad,Math.min(w-pad-tip.offsetWidth,r.left+(r.width-tip.offsetWidth)/2))+'px';
  tip.style.top=Math.max(pad,Math.min(h-pad-tip.offsetHeight,up?r.top-gap-tip.offsetHeight:r.bottom+gap))+'px';
  el.setAttribute('aria-describedby',[el.getAttribute('aria-describedby'),tip.id].filter(Boolean).join(' '));
 }
 function request(el,delay=0){
  if(justSelected.has(el))return hide();
  clearTimeout(leave);
  if(active===el||pending===el)return;
  hide(); pending=el;
  tip.style.removeProperty('max-height');
  enter=setTimeout(()=>show(el),delay);
 }
 function deferClose(){clearTimeout(enter);pending=null;clearTimeout(leave);leave=setTimeout(hide,180)}
 decorate(document.body);
 new MutationObserver(changes=>{
  if(active&&(!active.isConnected||!active.getClientRects().length||active.closest('dialog:not([open])')))hide();
  for(const change of changes)for(const n of change.addedNodes)if(n.nodeType===1&&n!==tip)decorate(n);
 }).observe(document.body,{subtree:true,childList:true});
 document.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch')return;
  if(tip.contains(e.target)){clearTimeout(leave);return}
  const el=e.target.closest('[data-guide]');
  if(el)request(el,180);
 });
 document.addEventListener('pointerout',e=>{
  if(e.pointerType==='touch')return;
  const el=pending||active;
  if(el&&(el.contains(e.target)||tip.contains(e.target))&&!el.contains(e.relatedTarget)&&!tip.contains(e.relatedTarget))deferClose();
 });
 document.addEventListener('focusin',e=>{
  if(!keyboard)return;
  const el=e.target.closest('[data-guide]');
  if(el)request(el);else hide();
 });
 document.addEventListener('focusout',e=>{if(e.target===active||e.target===pending)hide()});
 document.addEventListener('keydown',e=>{
  keyboard=true;
  if(e.key==='Escape'&&(active||pending)){
   if(active){e.preventDefault();e.stopPropagation()}
   hide();
  }
 },true);
 document.addEventListener('pointerdown',e=>{
  keyboard=false;
  if(tip.contains(e.target))return;
  const el=e.target.closest('[data-guide]');
  if(e.pointerType==='touch'&&el&&!el.closest('button,label,input')){
   if(el===active)hide();else request(el);
  }else hide();
 },true);
 document.addEventListener('scroll',e=>{if(!tip.contains(e.target)&&!(keyboard&&pending===document.activeElement))hide()},true);
 window.addEventListener('resize',hide);
 window.addEventListener('blur',hide);
 document.addEventListener('close',hide,true);
}

export function enemyPick(s,i,id,name,label,portrait,button,selects){
 const key=getPath(s,id);
 const pick=button('pick','<span class="champText">'+name+'</span>'+portrait(id,44),'pickFoe',`data-index="${i}" aria-label="${label} · ${name}"`);
 const select=`<span class="selectframe enemySelect"><select class="enemyPath" aria-label="${name} build path" title="Set ${name}’s build" data-foe="${id}" id="enemyPath${i}">${selects(Object.entries(paths),key)}</select></span>`;
 return `<div class="slot enemySlot${s.phase==='live'&&['big','carry'].includes(s.threats?.[id])?' fed':''}" data-path="${key}">${pick}${select}</div>`;
}

export function pathHelp(openBox){openBox('Enemy builds','<div class="guide"><h3>Set the path under each enemy</h3><p>Auto reads the champion’s kit. Select a specific damage type or build when you expect something different. Crit and on-hit can lead to different armor choices. Compare both paths in the build panel.</p><h3>During a match</h3><p>Choose an observed path after you see purchases. A change made in game leaves draft runes, pet and spells alone. Switch back to Draft to edit those assumptions.</p></div>')}
const quick=['kite','gap','stick','burst','brawl','crit','hp','mr','heal'];
const groups=[
 ['Your role',['peel','safe','duel','area']],
 ['Fight length and control',['short','slow','cc']],
 ['Enemy items and healing',['lowhp','anti','auto']]
];
const title=k=>ITEMS[k][0];
const price=k=>ITEMS[k][1].toLocaleString('en-US')+'g';

// The same shapes appear in the key and controls, so color is optional.
const marks={
 none:'M5 12h14',
 medium:'m5 15 7-7 7 7',
 big:'m5 11 7-6 7 6M5 19l7-6 7 6',
 carry:'M4 17 2 6l6 5 4-8 4 8 6-5-2 11zM5 21h14'
};
const mark=key=>'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(key==='carry'?2:2.8)+'"><path d="'+marks[key]+'"/></svg>';
const ratings=Object.entries(levels);
const legend=ratings.map(([key,level])=>'<span data-level="'+key+'">'+mark(key)+level.short+'</span>').join('');

function enemyControls(s,id,watch,{button,portrait,nam}){
 const selected=s.threats[id], name=nam(id);
 const photo=button('watch',portrait(id,34)+'<span>'+name+'</span>','watchFoe',
  `data-value="${id}" aria-pressed="${watch===id}" aria-label="Watch ${name} for matchup tips" title="${name} · Matchup tips"`);
 const buttons=ratings.map(([key,level],i)=>{
  const pressed=selected===key;
  return button('threat',mark(key),'threatBtn',
   `data-value="${id}" data-level="${key}" aria-label="${name} · ${level.label}" aria-pressed="${pressed}" title="${name} · ${level.label}${pressed?' · Tap to clear':''}" tabindex="${pressed||!selected&&!i?0:-1}"`);
 }).join('');
 return `<div class="threatColumn">${photo}
  <div class="ratings" role="toolbar" aria-label="${name} threat rating" aria-describedby="ratingHint">${buttons}</div></div>`;
}

export function gameView(s,p,focus,{button,chips,portrait,selects,nam},expanded){
 const flag=id=>button('flag',(s.flags.includes(id)?icon('check',13):'')+flags[id],'tag',
  `data-value="${id}" aria-pressed="${s.flags.includes(id)}"`);
 const selected=s.flags.filter(id=>!quick.includes(id));
 const owned=s.owned.map(x=>button('remove',itemImg(x,32)+icon('close',12),'bought',`data-value="${x}" aria-label="Remove ${title(x)}"`)).join('');
 const inventory=button('inventory',icon('bag',16)+'Inventory'+(s.owned.length?' · '+s.owned.length+'/6':''),'plain');
 const next=p.next;
 const part=components[p.component];
 const choosing=!p.done.length;
 const track=choosing?`<label class="componentPick">Component
 <span class="selectframe"><select id="firstComponent" aria-label="First item component already owned">
 ${selects([['','None / other'],...Object.entries(components).map(([k,c])=>[k,c.label])],p.component)}
 </select></span></label>`:'';
 const finish=part&&p.first===p.component;
 const credit=part?`<p class="partNote">${finish?'Price assumes only '+part.label+' held. '+part.tip:
   'With '+part.label+', '+title(p.component)+' needs '+costToFinish(p,p.component).toLocaleString('en-US')+'g. '+(p.trial||s.force?'Previewing a different opener.':'Your fight settings take priority.')}</p>`:'';
 const seal=loadHint(p);
 const shop=next?`<div class="row buyNow">
  <button class="quickinfo" data-action="iteminfo" data-value="${next}">${itemImg(next,44)}<span><small>${p.trial||s.force?'Preview':'Next buy'} · ${p.component===next?costToFinish(p,next).toLocaleString('en-US')+'g left':price(next)}</small><b>${title(next)}</b></span></button>
  ${button('add',icon('check',16)+'Bought','primaryBtn buyNowBtn',`data-value="${next}" aria-label="Bought ${title(next)}"`)}
 </div>
 <details class="buyReason"><summary>Build toward · ${buildToward(p,next)}</summary><p>${p.component===next?part.tip:p.notes[next]}</p></details>`:'<p class="completeMessage">Build complete. Remove a purchase to reopen a slot.</p>';
 const field=(name,action,options,current,extra='')=>`<div class="field"><div class="row"><span class="label">${name}</span>${extra}</div><div class="segment wide" role="group" aria-label="${name}">${chips(action,options,current)}</div></div>`;
 const opponents=s.draft.slice(5).filter(Boolean);
 const watch=opponents.includes(s.watch)?s.watch:'';
 const tip=watch&&matchups(focus,s,p,watch).foes.find(x=>x.id===watch);
 const portraits=opponents.map(id=>enemyControls(s,id,watch,{button,portrait,nam})).join('');
 const hasRatings=opponents.some(id=>s.threats[id]);
 const path=watch?`<label class="watchPath"><span>${nam(watch)}’s items</span><span class="selectframe"><select class="enemyPath" id="watchBuild" data-foe="${watch}" aria-label="Observed build for ${nam(watch)}">${selects(Object.entries(paths),getPath(s,watch))}</select></span></label>`:'';
 const confirm=tip?`<div class="watchRead">
  <div class="row"><b>Watching · ${nam(watch)}</b>
   ${button('watch','Close tips','plain',`data-value="${watch}"`)}</div>
  ${path}
  <p><b>${title(focus)}${tip.small?' · Limited value':''}</b> ${tip.text}</p>
 </div>`:'';
 return `<div class="liveShop">
 ${shop}
 <div class="row ownedLine"><div class="owned">${owned||track}</div>${inventory}</div>
 ${owned&&track?track:''}${credit}${seal}
 </div>
 ${field('Your gold and level','gold',[[-1,'Behind'],[0,'Even'],[1,'Ahead'],[2,'Solo lead']],s.gold)}
 ${p.soloLead?'<small class="splitRead">You lead their jungler but your team trails. Hold R for a fight your allies can reach. In the Mordekaiser sample, this position won 5 of 13 at minute 14.</small>':s.gold===1?'<small class="splitRead">If your team is behind, select Solo lead to protect your advantage.</small>':''}
 ${field('Incoming damage','damage',[['auto','Auto'],['physical','Physical'],['magic','Magic']],s.defense?.split?'recap':s.damage,
 button('recap',(s.defense?.split?'Edit recap':'Death recap')+icon('adjust',15),'plain'))}
 ${s.defense?.split?'<small class="splitRead">Using your recap. Select Auto to clear it.</small>':''}
 ${opponents.includes('Kayn')?field('Kayn’s form','form',[['auto','Unknown'],['red','Rhaast'],['blue','Assassin']],s.form):''}
 <div class="field"><div class="row"><span class="label">What’s happening?${button('fightHelp',icon('info',16),'iconOnly','aria-label="Explain fight details"')}</span>
 ${s.flags.length?button('unflag','Clear · '+s.flags.length,'plain'):''}</div>
 <div class="quickFlags">${quick.map(flag).join('')}</div>
 <details id="fightFlags"${expanded?' open':''}><summary>More fight details ${icon('chev',15)}</summary>
 ${groups.map(([label,ids])=>`<small>${label}</small><div class="tags">${ids.map(flag).join('')}</div>`).join('')}
 </details>
 ${selected.length?'<div class="tags activeExtra">'+selected.map(flag).join('')+'</div>':''}</div>
 ${opponents.length?`<div class="field enemyWatch">
  <div class="row"><span class="label" id="threatsTitle">Enemy threats</span>
   <div class="threatTools">${hasRatings?button('clearRatings','Clear<span> ratings</span>','plain','aria-label="Clear ratings"'):''}${button('editTeams','Enemy builds','plain')}</div></div>
  <div class="threatKey" aria-hidden="true">${legend}</div>
  <div class="watchGrid" role="group" aria-labelledby="threatsTitle">${portraits}</div>
  <small id="ratingHint">Tap a portrait for tips. Tap a rating again to clear it.</small>
  ${confirm}</div>`:''}
 ${button('resetFight',icon('refresh',15)+'Reset fight settings','quiet wipeFight')}`;
}

function loadHint(p){
 return p.runes.chosen==='tempo'&&!p.owned.includes(p.boot)?'<p class="partNote">Magical Footwear selected. Wait for the free pair before upgrading boots. Subtract their 300g value from the shop total once received.</p>':'';
}

