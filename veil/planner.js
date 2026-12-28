import {normalize,loadout,decide,extraItems,defaults,footwear,outputItems,openerSet,recipes,components} from './decision.js';
import {CHAMPS as C} from '../revenant/champions.js';
import {pathTraits,paths} from '../revenant/paths.js';
import {profileFor} from '../revenant/opponents.js';
import {lanes} from './lanes.js?v=2';
export {C,paths};
export const roles=['Top','Jungle','Mid','Bottom','Support'];
export const examples=[
 ['Ornn','LeeSin','Akali','Jinx','Thresh','Renekton','Vi','Ahri','Ashe','Lulu'],
 ['Gnar','JarvanIV','Akali','Ezreal','Nami','Riven','Nocturne','Zed','Draven','Pyke'],
 ['Gwen','Viego','Akali','Caitlyn','Leona','Ornn','Sejuani','Galio','Kaisa','Nautilus'],
 ['Shen','Amumu','Akali','Ashe','Braum','Vladimir','Diana','Yasuo','MissFortune','Rakan'],
 ['','','Akali','','','','','','','']
];
export const fresh=(i=0)=>({...structuredClone(defaults),draft:[...examples[i]],builds:{},phase:'draft',observed:{},owned:[],priority:'',gap:'even',mr:false,heal:false,focus:'auto',gold:1100,force:'',keystone:'',example:i});
export const items={
 ...extraItems,
 gun:['Hextech Gunblade',3000,'Slow a carry before aiming E. The sustain helps repeated trades, but the build offers no health.'],
 storm:['Stormsurge',2800,'A cheaper burst spike if you can quickly take a large chunk of one target’s health. You lose Gunblade’s slow and sustain.'],
 rocket:['Hextech Rocketbelt',2650,'Close a short gap to start your combo or dodge a skill shot. Less single-target damage and sustain than Gunblade.'],
 lich:['Lich Bane',2900,'Weave a passive attack between spells. Loses value when crowd control keeps you from hitting the target.'],
 shadow:['Shadowflame',3200,'Flat penetration and extra finishing damage against low-health targets. Consider Void Staff if they buy magic resistance.'],
 zhon:['Zhonya’s Hourglass',3250,'Stasis can dodge delayed damage or buy time for a second rotation. Choose where you will reappear before activating it.'],
 cap:['Rabadon’s Deathcap',3500,'Multiplies your ability power. A strong damage purchase when you can afford large components and reach your target.'],
 void:['Void Staff',3000,'Percentage magic penetration against resistance. High health alone does not call for this item.'],
 banshee:['Banshee’s Veil',3000,'Block a key spell when approaching from fog. Poke can remove the shield before you enter.'],
 rift:['Riftmaker',3100,'Works in longer fights when you can keep dealing damage. You give up immediate burst on the first carry.'],
 liand:['Liandry’s Torment',3000,'Repeated hits burn targets with large health pools. Only prioritize it if you actually have to hit the frontline.'],
 mejais:['Mejai’s Soulstealer',1500,'A volatile upgrade for a stacked Dark Seal. Deaths remove stacks, and the high observed win rate reflects existing leads.'],
 morello:['Morellonomicon',2850,'Finish only if you need the inventory space and no ally reliably reduces healing. An Oblivion Orb can cover the early need.'],
 sorc:['Sorcerer’s Shoes',1100,'Flat magic penetration against vulnerable targets. Trade this damage for defense if you cannot finish the first rotation.'],
 merc:['Mercury’s Treads',1250,'Reduce magic damage and shorten many stuns, roots, charms and fears. Knockups and suppression keep their duration.'],
 steel:['Plated Steelcaps',1200,'Armor and protection against repeated attacks. The attack reduction does not cover all physical spells.'],
 ring:['Doran’s Ring',400,'Take two Health Potions. Extra early damage rewards short trades and helps contest the wave.'],
 shield:['Doran’s Shield',450,'Take one Health Potion. The recovery is useful when a ranged opponent can repeatedly chip away at your health.'],
 seal:['Dark Seal',350,'Gain 2 stacks per kill and 1 per assist, up to 10. Each is worth 4 AP. A death costs up to 5 stacks.'],
 tome:['Amplifying Tome',400,'Flexible AP component for either Gunblade or Stormsurge. Buying one does not establish the finished item.'],
 vamp:['Vampiric Scepter',900,'Gunblade component. Attack minions between trades to recover health if you can approach the wave.'],
 alt:['Hextech Alternator',1100,'Burst on a short trade. Builds into Gunblade, Stormsurge, Shadowflame and Rocketbelt.'],
 aether:['Aether Wisp',900,'Movement speed and AP for Stormsurge. The alternative path through Lich Bane also uses this component.'],
 boot:['Boots',300,'Movement for dodging or reaching lane. Buying early delays your first damage component.'],
 cloth:['Cloth Armor',300,'Reduces physical damage. Builds toward Steelcaps or the armor part of Hourglass.'],
 nullm:['Null-Magic Mantle',400,'Early magic resistance to survive a dangerous spell rotation. Consider the delay to your damage spike.'],
 orb:['Oblivion Orb',800,'Apply Grievous Wounds with magic damage. Check allied coverage before spending a slot.']
};
export const openers=openerSet;
export const shoes=footwear;
export const finished=outputItems;
export const styles={poke:'Ranged pressure',burst:'Burst window',duel:'Melee trades',scale:'Scaling lane',heavy:'Durable lane',unknown:'Open draft'};
export const name=id=>C[id]?.name||'Choose mid';
export function validDraft(d){return Array.isArray(d)&&d.length===10&&d[2]==='Akali'&&d.every(k=>k===''||Object.hasOwn(C,k))&&new Set(d.filter(Boolean)).size===d.filter(Boolean).length}
export function restore(s){
 if(!validDraft(s?.draft))return fresh();
 const a=fresh(4);a.draft=[...s.draft];
 for(const key of ['builds','observed'])for(const id of a.draft.slice(5))if(id&&Object.hasOwn(paths,s[key]?.[id]))a[key][id]=s[key][id];
 if(s.phase==='live')a.phase='live';
 for(const key of ['priority','gap','focus','force','keystone'])if(({priority:a.draft.slice(5),gap:['ahead','behind','even'],focus:['auto','carry','front'],force:openers,keystone:['electro','Conqueror']})[key].includes(s[key]))a[key]=s[key];
 for(const k of ['mr','heal'])a[k]=s[k]===true;
 if(Array.isArray(s.owned))a.owned=[...new Set(s.owned.filter(k=>finished.includes(k)))].filter((k,i,arr)=>!shoes.includes(k)||arr.find(x=>shoes.includes(x))===k).slice(0,6);
 if(Number.isInteger(s.gold)&&s.gold>=0&&s.gold<=10000)a.gold=s.gold;
 a.example=examples.findIndex(d=>String(d)===String(s.draft));return normalize(s,a)
}
export function plan(s){
 const mid=s.draft[7],live=s.phase==='live';
 function group(inGame){return s.draft.slice(5).flatMap((id,i)=>{
  if(!id)return [];
  const build=(inGame&&s.observed[id])||s.builds[id]||'auto';
  const {dmg,t}=build==='auto'?C[id]:pathTraits(id,build,C[id].dmg,C[id].t);
  const foe={id,name:name(id),slot:i,dmg,t,build};
  return [{...foe,...profileFor(foe,{phase:inGame?'live':'draft',form:s.form})}]
 })}
 const draft=group(false),draftMid=draft.find(f=>f.id===mid),foes=live?group(true):draft,op=foes.find(f=>f.id===mid),allies=s.draft.slice(0,5).filter(k=>k&&k!=='Akali');
 const profile=lanes[mid]||(!mid?{kind:'unknown',title:'Choose the enemy mid to tailor your lane plan.',wave:'Last-hit with Q at the edge and leave energy for the next wave.',trade:'Step outside the passive ring and return for one empowered attack. Use W to disengage.',six:'Check the enemy jungler and choose your exit before following E2.'}:
 {kind:draftMid.t.includes('F')?'heavy':draftMid.t.includes('L')?'poke':draftMid.t.includes('B')?'burst':'duel',title:`Respect ${op.threat} before you commit.`,wave:`Hold the wave close to your side. Leave space to dodge ${op.threat}.`,trade:`Look for a short Q and passive trade ${op.when}. Keep shroud for the return hit.`,six:'Choose a side exit before R1. Wait to see where the target retreats before taking E2.'});
 const setup=allies.filter(k=>/[CE]/.test(C[k].t));
 const data={mid,live,profile,foes,allies,setup,op};
 return {...data,...loadout(s,profile,draft),...decide(s,data),parts:live?s.parts:[],seal:live?s.seal:-1};
}

export function recipe(key,bag=[]){
 const held=[...bag],used=[];
 const expand=(id,depth=0)=>{
  const idx=held.indexOf(id);
  if(depth&&idx!==-1){held.splice(idx,1);used.push(id);return {id,price:0,held:true,needs:[],consumes:[id]}}
  const start=used.length,needs=(recipes[id]||[]).map(k=>expand(k,depth+1));
  const consumes=used.slice(start);
  return {id,price:items[id][1]-consumes.reduce((n,k)=>n+items[k][1],0),needs,consumes};
 };
 return expand(key);
}
export function consume(bag,ids){
 const keep=bag.slice();
 for(const key of ids){const i=keep.indexOf(key);if(i!==-1)keep.splice(i,1)}
 return keep
}
export function quote(p,gold){
 const key=p.next;
 if(!key)return {id:'',price:0,consumes:[],note:'Build complete. Remove an item to reopen a slot.'};
 const bag=p.seal>=0&&!p.owned.includes('mejais')?[...p.parts,'seal']:p.parts;
 const tree=recipe(key,bag);
 const room=6-p.owned.length-bag.length;
 const legal=x=>!x.held&&x.price>0&&room+x.consumes.length>=1;
 const available=x=>legal(x)&&x.price<=gold;
 const choices=[];
 function collect(node){if(node.held)return;choices.push(node);node.needs.forEach(collect)}
 collect(tree);
 // Complete a parent before purchasing a child. Prefer a useful combine over loose stats.
 const can=choices.filter(available);
 // A healthy AP lane favors two Tomes over spending the same recall on
 // sustain alone. If poked down, a Scepter stays available first.
 const earlyAP=key==='gun'&&!p.behind&&!p.flags.has('poke')&&room>=2&&gold>=800&&!bag.includes('tome')&&!bag.includes('alt')&&!bag.includes('sword')&&!can.some(t=>t.id==='alt');
 const first=can.find(t=>t===tree) || earlyAP&&can.find(t=>t.id==='tome') || can.filter(t=>t.consumes.length).sort((a,b)=>b.price-a.price)[0] || can.find(t=>tree.needs.includes(t)) || can.sort((a,b)=>b.price-a.price)[0];
 const side=[];
 const absent=k=>!bag.includes(k)&&!p.owned.includes(k)&&!p.owned.includes('mejais');
 if(!available(tree)&&room>0){
  if(p.anti&&!p.owned.includes('morello')&&!bag.includes('orb')&&gold>=recipe('orb',bag).price)side.push(['orb','Cut healing now if another teammate cannot keep it applied.']);
  if(p.op&&p.behind&&!p.owned.includes(p.defense)){
   const guard=p.op.dmg==='p'?'cloth':p.op.dmg==='m'?'nullm':'boot';
   if(!bag.includes(guard)&&gold>=items[guard][1]&&(guard!=='boot'||!p.owned.some(k=>shoes.includes(k))))side.push([guard,'Survive the next trade against '+p.op.name+'.']);
  }
  if(!p.behind&&absent('seal')&&p.owned.filter(k=>!shoes.includes(k)).length<=1&&gold>=350&&!p.flags.has('dive')&&!p.flags.has('burst')){
   side.push(['seal',first&&gold>=first.price+350&&room+first.consumes.length>=2?'Enough for both purchases. Keep the Seal only if you can protect stacks.':'Optional for a safe lane. Spending 350g here puts your next completion 350g further away.']);
  }
  if(!p.owned.some(k=>shoes.includes(k))&&!bag.includes('boot')&&gold>=300){
   const movement=['boot',p.gates?'Dodge '+(p.op.cc||p.op.slow)+' before trading. This puts 300g toward your boots.':'Take movement first if sidestepping the next spell keeps you in lane.'];
   if((p.gates&&p.flags.has('poke')||p.flags.has('slow'))&&!p.behind&&!p.anti)side.unshift(movement);
   else side.push(movement);
  }
 }
 const result=first||{id:'',price:0,consumes:[]};
 const alt=side.find(([k])=>k!==first?.id);
 const cheapest=choices.filter(legal).sort((a,b)=>a.price-b.price)[0];
 const note=first?(first===tree?'Finish '+items[key][0]+' now.':items[first.id][2]):cheapest?'Save '+(cheapest.price-gold).toLocaleString('en-US')+'g for '+items[cheapest.id][0]+'.':'Free a slot or combine a component first.';
 return {...result,note,tree,alt:alt?{id:alt[0],note:alt[1],...recipe(alt[0],bag)}:null}
}
// Requote after every component. This prevents spending a Tome twice
// and models the slot that opens when owned parts combine.
export function basket(p,gold){
 const trail=[],initial=gold;
 let parts=[...p.parts];
 for(let i=0;i<6;i++){
  const q=quote({...p,parts},gold);
  if(!q.id||q.price<=0||q.price>gold||q.id===p.next)break;
  trail.push(q.id);gold-=q.price;
  parts=consume(parts,q.consumes);parts.push(q.id);
 }
 return {trail,spent:initial-gold,left:gold};
}
export function recall(p,gold){const v=quote(p,gold);return [v.id,v.note]}
export function buyItem(s,k){
 if(s.phase!=='live'||!Object.hasOwn(items,k))return false;
 const final=finished.includes(k),isSeal=k==='seal';
 if(final&&s.owned.includes(k)||shoes.includes(k)&&s.owned.some(x=>shoes.includes(x))||
   isSeal&&(s.seal>=0||s.owned.includes('mejais'))||k==='boot'&&(s.parts.includes(k)||s.owned.some(x=>shoes.includes(x)))||
   !(components.includes(k)||final||isSeal))return false;
 const have=s.seal>=0&&!s.owned.includes('mejais');
 const bag=have?[...s.parts,'seal']:s.parts;
 const cost=recipe(k,bag);
 if(s.owned.length+bag.length-cost.consumes.length>=6)return false;
 s.parts=consume(s.parts,cost.consumes);
 if(k==='mejais'||isSeal)s.seal=Math.max(s.seal,0);
 if(final){
  const prior=plan(s),pos=prior.build.indexOf(k);
  s.owned.push(k);
  // Keep pending swaps when recording an earlier slot. Rebase if a purchase
  // was logged out of order, without moving any item already purchased.
  s.swaps=Object.fromEntries(Object.entries(s.swaps).flatMap(([i,id])=>{
   if(+i<prior.owned.length||id===k||+i===pos)return [];
   const dest=+i+(pos<0||+i<pos?1:0);
   return dest>=s.owned.length&&dest<6?[[dest,id]]:[];
  }));
  if(!shoes.includes(k))s.force='';
 }
 else if(!isSeal)s.parts.push(k);
 s.gold=Math.max(0,s.gold-cost.price);return true
}
