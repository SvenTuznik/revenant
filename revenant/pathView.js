import {paths,getPath,changePath,pathAdvice,pairFor,knownPair} from './paths.js';
import {plan,ITEMS} from './engine.js';
export function enemyPick(s,i,id,name,label,portrait,button,selects){
 const key=getPath(s,id);
 const pick=button('pick','<span class="champText">'+name+'</span>'+portrait(id,44),'pickFoe',`data-index="${i}" aria-label="${label} · ${name}"`);
 const select=`<span class="selectframe enemySelect"><select class="enemyPath" aria-label="${name} build path" title="Set ${name}’s build" data-foe="${id}" id="enemyPath${i}">${selects(Object.entries(paths),key)}</select></span>`;
 return `<div class="slot enemySlot${s.phase==='live'&&['big','carry'].includes(s.threats?.[id])?' fed':''}" data-path="${key}">${pick}${select}</div>`;
}
export function pathHelp(openBox){
 openBox('Enemy builds',`<div class="guide">
 <h3>Set each opponent separately</h3><p>Use the menu under an enemy’s name. Auto uses that champion’s usual traits and treats flexible picks such as Shaco as mixed. Before loading, choose the path you expect. In game, update it from their purchases. Your runes, summoner spells and jungle pet stay as drafted.</p>
 <h3>What did they buy?</h3><p>AD means attack damage. AP means ability power. A Serrated Dirk points to lethality. A Blasting Wand points to AP. Boots alone tell you little. Use Hybrid if their damage is mixed.</p>
 <h3>When to be more specific</h3><p>Crit favors protection against critical strikes. On-hit signals frequent attacks with potentially mixed damage. Lethality favors armor against physical burst. AP burst and AP burn distinguish an opening combo from repeated magic hits. Tank increases frontline pressure and reduces that champion’s weight in your damage estimate. Use HP stacking on a specific enemy when you see heavy health purchases. In game, use Stacking HP if those are the targets you regularly hit. Little bonus HP overrides all health estimates.</p>
 <h3>Check your death recap</h3><p>Item stats alone can’t tell you the damage type. Even AD Shaco deals magic damage with E. The automatic estimate takes your threat ratings into account. A manual damage split in Defense check takes priority over the automatic estimate.</p>
 <h3>Try the Flex draft</h3><p>Click an enemy portrait in the comparison, then switch paths. Each enemy keeps their own selection. For a different path, use the menu below their name in Team draft. Bruiser means a longer melee fight. Utility puts more emphasis on the carry they protect. These are scenarios you can test. Some are uncommon. Match evidence includes all opposing builds.</p>
 <div class="row modalfoot"><a href="https://www.leagueoflegends.com/en-us/champions/" target="_blank" rel="noopener noreferrer">Champion abilities</a><button class="primaryBtn" data-action="close">Done</button></div></div>`);
}
function pattern(foe){
 const {id,build,dmg,has}=foe;
 if(build==='burst')return 'Opening spell combo';
 if(build==='burn')return 'Repeated spell damage';
 if(id==='Twitch'&&build==='ap')return 'Magic burst + true damage';
 if(id==='Irelia'&&build==='ap')return 'Mixed spell burst';
 if(id==='Shaco'&&build==='ap')return 'Boxes and clone';
 if(build==='hp')return 'Large health pool';
 if(build==='tank')return 'Durable frontline';
 if(build==='bruiser')return 'Sustained melee';
 if(build==='utility')return 'Ally protection';
 if(build==='crit')return 'Critical strikes';
 if(build==='onhit')return 'Repeated attacks';
 if(build==='lethality')return 'Physical burst';
 return (dmg==='x'?'Mixed':dmg==='p'?'Physical':'Magic')+(has('A')?' attacks':has('B')?' burst':has('W')?' damage over time':' damage');
}
export function pathInsights(s,p,button,itemImg,focus,portrait){
 const foes=p.a.foes.slice().sort((a,b)=>a.i-b.i);
 if(!foes.length)return '';
 const foe=foes.find(x=>x.id===focus)||p.a.fed||foes.find(x=>x.build!=='auto')||foes.find(x=>knownPair(x.id)&&x.i===1)||foes.find(x=>knownPair(x.id))||foes[0];
 const {id,name,build}=foe;
 const variants=pairFor(foe).map(key=>{
  const result=plan(changePath(s,id,key));
  return {key,result,trait:result.a.foes.find(x=>x.id===id)};
 });
 const compare=(get)=>new Set(variants.map(({result})=>get(result))).size>1;
 const slot=p.path.findIndex((_,i)=>compare(x=>x.path[i]));
 const boots=compare(x=>x.boot),same=slot<0;
 const pay=boots?'Boots':same?'Next buy':'Slot '+(slot+1);
 const tabs=foes.map(x=>button('compareFoe',portrait(x.id,29)+'<span>'+x.name+'</span>','foeTab',`data-value="${x.id}" id="focus-${x.id}" aria-label="Compare ${x.name} builds" aria-pressed="${x.id===id}" title="${x.name} · ${paths[x.build]}"`)).join('');
 const options=variants.map(({key,result,trait})=>{
  const item=boots?result.boot:same?result.next:result.path[slot];
  const label=paths[key]+' '+name;
  return button('applyPath',(item?itemImg(item,32):'')+'<span><b>'+label+'</b><small>'+pattern(trait)+'</small><small class="variantItem">'+(item?pay+' · '+ITEMS[item][0]:'Build complete')+'</small></span>','pathTrial',`data-value="${key}" data-foe="${id}" data-item="${item||''}" aria-label="${label}" aria-pressed="${build===key}"`);
 }).join('');
 const fallback=id==='Shaco'?'A Serrated Dirk suggests physical burst. A Blasting Wand points to AP traps.':'Choose a path to see how to respond. You can set other paths under '+name+'’s name in Team draft.';
 const fixed=s.phase==='live'&&(s.defense?.split||s.damage!=='auto');
 const why=fixed?'Your damage override takes priority over the estimated damage mix.':same&&p.next?'The purchases stay the same in this lineup. The threats differ.':'';
 const auto=button('applyPath',build==='auto'?'Auto':'Reset to Auto','plain',`data-value="auto" data-foe="${id}" aria-pressed="${build==='auto'}" aria-label="Use Auto for ${name}"`);
 return `<div class="readPath"><div class="row"><h3>Compare enemy builds</h3>${auto}</div>
 <div class="foeTabs" role="group" aria-label="Choose an enemy to compare">${tabs}</div>
 <div class="pathTrials ${variants.length>2?'threeTrials':''}">${options}</div>
 <p>${build==='auto'?fallback:pathAdvice(foe)}</p>
 ${why?'<small class="pathReason">'+why+'</small>':''}</div>`;
}
