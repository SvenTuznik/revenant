import {ITEMS,flags} from './engine.js';
import {paths,getPath} from './paths.js';
import {itemImg} from './itemGuide.js';
import {icon} from './icons.js';
import {matchups} from './matchupCoach.js';

const quick=['kite','gap','stick','burst','brawl','crit','hp','mr','heal'];
const groups=[
 ['Your role',['peel','safe','duel','area']],
 ['Fight length and control',['short','slow','cc']],
 ['Enemy items and healing',['lowhp','anti','auto']]
];
const title=k=>ITEMS[k][0];
const price=k=>ITEMS[k][1].toLocaleString('en-US')+'g';

export function gameView(s,p,focus,{button,chips,portrait,selects,nam},expanded){
 const flag=id=>button('flag',(s.flags.includes(id)?icon('check',13):'')+flags[id],'tag',
  `data-value="${id}" aria-pressed="${s.flags.includes(id)}"`);
 const selected=s.flags.filter(id=>!quick.includes(id));
 const owned=s.owned.map(x=>button('remove',itemImg(x,32)+icon('close',12),'bought',`data-value="${x}" aria-label="Remove ${title(x)}"`)).join('');
 const inventory=button('inventory',icon('bag',16)+'Inventory'+(s.owned.length?' · '+s.owned.length+'/6':''),'plain');
 const next=p.next;
 const shop=next?`<div class="row buyNow">
  <button class="quickinfo" data-action="iteminfo" data-value="${next}">${itemImg(next,44)}<span><small>${p.trial||s.force?'Preview':'Next buy'} · ${price(next)}</small><b>${title(next)}</b></span></button>
  ${button('add',icon('check',16)+'Bought','primaryBtn buyNowBtn',`data-value="${next}" aria-label="Bought ${title(next)}"`)}
 </div>
 <details class="buyReason"><summary>Build toward · ${ITEMS[next][4]}</summary><p>${p.notes[next]}</p></details>`:'<p class="completeMessage">Build complete. Remove a purchase to reopen a slot.</p>';
 const field=(name,action,options,current,extra='')=>`<div class="field"><div class="row"><span class="label">${name}</span>${extra}</div><div class="segment wide" role="group" aria-label="${name}">${chips(action,options,current)}</div></div>`;
 const opponents=s.draft.slice(5).filter(Boolean);
 const watch=opponents.includes(s.watch)?s.watch:'';
 const tip=watch&&matchups(focus,s,p,watch).foes.find(x=>x.id===watch);
 const portraits=opponents.map(id=>button('watch',portrait(id,34)+'<span>'+nam(id)+'</span>','watchFoe',
  `data-value="${id}" aria-pressed="${watch===id}" aria-label="Watch ${nam(id)}"`)).join('');
 const path=watch?`<label class="watchPath"><span>${nam(watch)}’s items</span><span class="selectframe"><select class="enemyPath" id="watchBuild" data-foe="${watch}" aria-label="Observed build for ${nam(watch)}">${selects(Object.entries(paths),getPath(s,watch))}</select></span></label>`:'';
 const confirm=tip?`<div class="watchRead">
  <div class="row"><b>${s.fed?'Priority':'Watching'} · ${nam(watch)}</b>
   ${button('priority',s.fed?'Stop prioritizing':'Prioritize '+nam(watch),'plain',`aria-pressed="${!!s.fed}"`)}</div>
  <small>${s.fed?'Their damage counts more in your build.':'Prioritize only if they keep deciding fights. Watching changes tips only.'}</small>
  ${path}
  <p><b>${title(focus)}${tip.small?' · Limited value':''}</b> ${tip.text}</p>
 </div>`:'<small>Tap for tips. An early lead alone won’t change your build.</small>';
 return `<div class="liveShop">
 ${shop}
 <div class="row ownedLine"><div class="owned">${owned||'<small>Already bought items?</small>'}</div>${inventory}</div>
 </div>
 ${field('Your gold and level','gold',[[-1,'Behind'],[0,'Even'],[1,'Ahead']],s.gold)}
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
 ${opponents.length?`<div class="field enemyWatch"><div class="row"><span class="label">Enemy to watch</span>
 ${watch?button('watch','Clear','plain','data-value=""'):button('editTeams','Enemy builds','plain')}</div>
 <div class="watchGrid" role="group" aria-label="Watch an enemy without changing priorities">${portraits}</div>${confirm}</div>`:''}
 ${button('resetFight',icon('refresh',15)+'Reset fight settings','quiet wipeFight')}`;
}
