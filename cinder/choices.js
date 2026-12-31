import {play} from './public.js';
import {ITEMS,firstKeys,bootKeys,plan,legal,incompat,costToFinish,list} from './engine.js';
import {pairFor,paths,changePath} from '../revenant/paths.js';
export function toggleFlag(prev,k){
 const group=[['burst','safe'],['brawl','short'],['kite','gap','stick'],['hp','lowhp'],['heal','anti'],['duel','peel']].find(g=>g.includes(k))||[];
 return prev.includes(k)?prev.filter(x=>x!==k):[...prev.filter(x=>!group.includes(x)),k];
}
export function matchups(k,s,p,watch){
 const a=p.a;
 const foes=a.foes.map(x=>{
  const {kit,has,name,dmg,build}=x;
  const spell=kit.threat,cc=kit.cc,heal=kit.heal,slow=kit.slow;
  const physical=dmg!=='m',magic=dmg!=='p',attack=has('A'),contact=has('F')||has('D')||has('H'),mobile=has('M')||has('L');
  const text={
   tri:[!mobile||contact,'Use Q resets '+kit.when+'. Follow with W as they turn.'],
   kraken:[contact&&!has('P'),'Stay for repeated hits only '+kit.when+'. Break off if you cannot reach a third attack.'],
   plate:[mobile,'Land beyond their escape line '+kit.when+'. The speed starts after R.'],
   dusk:[contact||build==='tank','Thread an attack between spells '+kit.when+'. Plan a shorter trade if they can dash away.'],
   shojin:[contact,'Save the next W for '+spell+'. Keep attacking to bring Q back sooner.'],
   sterak:[has('B')||!!cc,'Keep your low-health shield for '+spell+'. Disengage if it is on cooldown.'],
   dd:[physical,'Armor covers physical hits. Look for a takedown '+kit.when+' to clear stored damage.'],
   maw:[magic&&has('B'),'The shield absorbs magic damage only. Check how much of '+spell+' is physical.'],
   vis:[magic,'Use W before '+spell+' lands. Arrange a second shield or heal.'],
   force:[magic&&(has('W')||mobile),'Repeated magic hits let you stack the passive as you approach. Avoid absorbing a full combo at once.'],
   kaenic:[magic,'Keep the magic shield ready by avoiding poke before '+spell+'.'],
   jak:[contact||dmg==='x','Give your resists time to ramp. Hold W through '+spell+'.'],
   rand:[has('R')&&physical,'Check crit purchases. '+(x.id==='Yasuo'?'Yasuo’s knock-up still lands. Save the slow until he leaves the wave.':'Use the slow '+kit.when+'.')],
   steel:[attack&&physical,'The attack reduction matters for basic hits. '+(physical?'Armor covers physical spells too.':'Magic damage calls for a separate answer.')],
   merc:[!!cc||magic,(cc?'Tenacity shortens '+cc+'. ':'No key reducible disable is listed. ')+(kit.immune?'It cannot shorten '+kit.immune+'. ':'')+(x.id==='Mordekaiser'?'His ultimate still lasts its full duration.':'MR helps only against magic damage.')],
   swift:[!!slow||has('S'),slow?'Reduce the strength of '+slow+'.':'Check whether slows are actually blocking your approach.'],
   thorn:[!!heal&&attack&&physical,heal?'The attacker must hit you to reduce '+heal+'.':'Check for healing and repeated hits into you before buying.'],
   chains:[!!heal,heal?'Apply a physical hit before '+heal+'.':'Spend on damage or defense if there is no important heal.'],
   rift:[contact,'Stay close '+kit.when+' so your sustain has time to activate.'],
   titan:[contact,'Look for a second enemy in the cleave line '+kit.when+'.'],
   cleaver:[contact,'Hit the same armored target as your physical teammates.'],
   ga:[physical&&has('B'),'Leave your team room to cover your revive.'],
   glut:[contact,'Check that you can keep attacking through '+spell+'.']
  }[k];
  const small=!text[0]||x.level==='none'&&k!=='merc';
  return {...x,small,text:name+' · '+spell+'. '+text[1],detail:text[1]};
 }).sort((x,y)=>Number(y.id===watch)-Number(x.id===watch)||Number(x.small)-Number(y.small)||y.weight-x.weight);
 return {foes};
}
export function preview(s,p,base,k){
 if(!p.path.includes(base)||p.owned.includes(base)||p.owned.includes(k)||base===k||!ITEMS[k]||bootKeys.includes(k)!==bootKeys.includes(base))return null;
 if(base===p.first&&!p.done.length&&firstKeys.includes(k)){
  const q=plan({...s,force:k});return {...q,trial:{base,k}};
 }
 const path=[...p.path],i=path.indexOf(base),j=path.indexOf(k);
 if(j>=0)path[j]=base;
 path[i]=k;
 if(!path.every((x,m)=>legal(path.slice(0,m),x)))return null;
 return {...p,path,boot:path.find(x=>bootKeys.includes(x)),first:path.find(x=>!bootKeys.includes(x)),next:path[p.owned.length],total:path.reduce((sum,x)=>sum+ITEMS[x][1],0),trial:{base,k}};
}
export function alternatives(s,p,base,profile){
 const a=p.a,{mag,crit,healing,focus,burst,kite,alone,long,melee}=a;
 const first=base===p.first&&!p.done.length,boots=bootKeys.includes(base);
 const priority=boots?bootKeys:first?[p.nominal,'tri','kraken','plate','dusk','shojin']:[
  healing&&'chains',crit.length>=2&&'rand',mag>.62&&(burst?'kaenic':'force'),mag<.4&&'dd',burst&&'sterak',alone&&'jak',long&&'shojin',kite&&'plate','dd','sterak','jak','shojin','maw','vis'];
 const fav=profile.mode==='personalized'?(first?[profile.opener,...profile.watch]:profile.watch):[];
 const unique=[...new Set([...fav,...priority,...Object.keys(ITEMS)])].filter(x=>x&&(!first||firstKeys.includes(x)));
 return unique.filter(k=>preview(s,p,base,k)).map(k=>({other:k,trigger:p.notes[k].split('. ')[0]+(p.notes[k].includes('. ')?'.':''),favorite:fav.includes(k),earlier:p.path.includes(k),delta:costToFinish(p,k)-costToFinish(p,base)}));
}
export function pathInsights(s,p,button,itemImg,watch,portrait){
 if(!p.a.foes.length)return '';
 let html='<div class="cnotes"><p>Choose an opponent, then test a different build. The first change in the recommended order is shown below.</p>';
 const x=p.a.foes.find(x=>x.id===watch)||p.a.jg||p.a.foes[0];
 html+='<div class="segments">'+p.a.foes.map(y=>button('compareFoe',portrait(y.id,30)+y.name,'quiet','data-value="'+y.id+'" id="focus-'+y.id+'" aria-pressed="'+(y===x)+'"')).join('')+'</div>';
 const base=plan({...s,force:''});
 for(const k of new Set(['auto',...pairFor(x)])){
  const alt=plan({...changePath(s,x.id,k),force:''}),i=alt.path.findIndex((key,i)=>base.path[i]!==key);
  const diff=i<0?'Same purchase order':ITEMS[alt.path[i]][0]+' replaces '+ITEMS[base.path[i]][0]+' at slot '+(i+1);
  html+='<div class="crow">'+itemImg(i<0?alt.boot:alt.path[i],32)+'<div><b>'+paths[k]+' · '+Math.round(100*alt.a.mag)+'% magic share</b>'+diff+'</div>'+button('applyPath',x.build===k?'Selected':'Use','plain pathTrial','data-value="'+k+'" data-foe="'+x.id+'" aria-pressed="'+(x.build===k)+'"')+'</div>';
 }
 return html+'<small>Damage shares are rough estimates of non-true damage. An in-game override takes priority.</small></div>';
}
export const matchRead=(x)=>x?x.name+' threatens '+x.kit.threat+'. Go in '+x.kit.when+'.':'Wait for allied control before committing to R.';
export function strategy(s,p){
 const a=p.a,j=a.jg;
 const target=a.carry||a.back[0]||a.foes[0];
 const opening=j?.id==='Mordekaiser'?'Track his E and R before starting a dragon. If he can isolate you during the Smite window, turn on him first or have your team pull the dragon away.':a.invade?'Ward the entrance to your second quadrant against '+j.name+'. Trade sides instead of walking into fog without priority.':j?'Track '+j.name+' on the opposite side. Finish the clear unless a nearby lane has a clean setup.':'Choose a start that ends near a lane with reliable control.';
 const entry=p.soloLead?'Fight within reach of '+list(a.setup,'a teammate')+'. Spend your lead first and save R to turn a dive.':a.on('peel')?'Stand beside '+(a.allies.find(x=>x.i===3)?.name||'your carry')+'. Use the R fear when the first diver commits.':a.alone?'Approach from the side but stay inside allied follow-up range. Save W for the first burst.':'Let '+list(a.engage,list(a.setup,'an ally'))+' make first contact. Cross the target with R once the escape is down.';
 return {opening:play[j?.id]||opening,entry,target,meet:matchRead(target),rule:a.on('short')?'Use one Q rotation, then leave. Do not chase through a second wave of control.':a.on('duel')?'Use side pressure while the next objective is safe. Keep a clear route back to the river.':a.on('safe')?'Take the side entrance and save your Flash until after landing.':a.long?'Keep a reachable target in front of you and cycle Q and W. Rushing past the frontline can cost a full rotation.':'Mark a landing spot before transforming. Use the extra dragon Q recast for true damage.'};
}
