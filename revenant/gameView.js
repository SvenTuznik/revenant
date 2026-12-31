import {sealRead} from './publicView.js?v=12';
import {ITEMS,flags,components,costToFinish,buildToward} from './engine.js';
import {paths,getPath} from './paths.js';
import {itemImg} from './itemGuide.js';
import {icon} from './icons.js';
import {matchups} from './matchupCoach.js';
import {levels} from './threats.js';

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
 const seal=s.gold>0&&p.done.length<2&&!p.a.priority&&!['burst','peel','cc','gap','kite','slow','crit','auto','mr','heal'].some(p.a.on)?
  '<details class="buyReason sealHint"><summary>Ahead with 350g spare? Dark Seal</summary><p>Buy your core part first. Use a free slot and 350g left over only if you can protect stacks. '+(p.done.length?'Your first item is complete. Check that Seal leaves enough for your next component.':'Before item one, Seal buyers finished it about 31 seconds later on the first back or 40 seconds later on the second. Both estimates are uncertain.')+' '+sealRead()+'Consider Mejai’s at 10 stacks if you can protect them. The upgrade costs 1,150g and gives 10% move speed at 10+ stacks. A death costs 10 stacks. This optional buy is outside the six-item plan.</p></details>':'';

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
 ${opponents.length?`<div class="field enemyWatch">
  <div class="row"><span class="label" id="threatsTitle">Enemy threats</span>
   <div class="threatTools">${hasRatings?button('clearRatings','Clear<span> ratings</span>','plain','aria-label="Clear ratings"'):''}${button('editTeams','Enemy builds','plain')}</div></div>
  <div class="threatKey" aria-hidden="true">${legend}</div>
  <div class="watchGrid" role="group" aria-labelledby="threatsTitle">${portraits}</div>
  <small id="ratingHint">Tap a portrait for tips. Tap a rating again to clear it.</small>
  ${confirm}</div>`:''}
 ${button('resetFight',icon('refresh',15)+'Reset fight settings','quiet wipeFight')}`;
}
