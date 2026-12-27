import {CHAMPS as C} from '../revenant/champions.js';
import {pathTraits,paths} from '../revenant/paths.js';
import {profileFor} from '../revenant/opponents.js';
import {lanes} from './lanes.js';
export {C,paths};
export const roles=['Top','Jungle','Mid','Bottom','Support'];
export const examples=[
 ['Ornn','LeeSin','Akali','Jinx','Thresh','Renekton','Vi','Ahri','Ashe','Lulu'],
 ['Gnar','JarvanIV','Akali','Ezreal','Nami','Riven','Nocturne','Zed','Draven','Pyke'],
 ['Gwen','Viego','Akali','Caitlyn','Leona','Ornn','Sejuani','Galio','Kaisa','Nautilus'],
 ['Shen','Amumu','Akali','Ashe','Braum','Vladimir','Diana','Yasuo','MissFortune','Rakan'],
 ['','','Akali','','','','','','','']
];
export const fresh=(i=0)=>({draft:[...examples[i]],builds:{},phase:'draft',observed:{},owned:[],priority:'',gap:'even',mr:false,heal:false,focus:'auto',gold:1100,force:'',keystone:'',example:i});
export const items={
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
 seal:['Dark Seal',350,'A higher-risk start with Refillable Potion. Takedowns increase its value, and dying costs stacks.'],
 tome:['Amplifying Tome',400,'Flexible AP component for either Gunblade or Stormsurge. Buying one does not establish the finished item.'],
 vamp:['Vampiric Scepter',900,'Gunblade component. Attack minions between trades to recover health if you can approach the wave.'],
 alt:['Hextech Alternator',1100,'Burst on a short trade. Builds into Gunblade, Stormsurge, Shadowflame and Rocketbelt.'],
 aether:['Aether Wisp',900,'Movement speed and AP for Stormsurge. The alternative path through Lich Bane also uses this component.'],
 boot:['Boots',300,'Movement for dodging or reaching lane. Buying early delays your first damage component.'],
 cloth:['Cloth Armor',300,'Reduces physical damage. Builds toward Steelcaps or the armor part of Hourglass.'],
 nullm:['Null-Magic Mantle',400,'Early magic resistance to survive a dangerous spell rotation. Consider the delay to your damage spike.'],
 orb:['Oblivion Orb',800,'Apply Grievous Wounds with magic damage. Check allied coverage before spending a slot.']
};
export const openers=['gun','storm','rocket','lich','rift','liand'];
export const shoes=['sorc','merc','steel'];
export const finished=Object.keys(items).slice(0,16);
export const styles={poke:'Ranged pressure',burst:'Burst window',duel:'Melee trades',scale:'Scaling lane',heavy:'Durable lane',unknown:'Open draft'};
const guards=['Lissandra','Annie','Galio','TwistedFate','Veigar','Vex','Ryze'];
const physical=['Zed','Talon','Qiyana','Pantheon','Naafiri'];
export const name=id=>C[id]?.name||'Choose mid';
export function validDraft(d){return Array.isArray(d)&&d.length===10&&d[2]==='Akali'&&d.every(k=>k===''||Object.hasOwn(C,k))&&new Set(d.filter(Boolean)).size===d.filter(Boolean).length}
export function restore(s){
 if(!validDraft(s?.draft))return fresh();
 const a=fresh(4);a.draft=[...s.draft];
 for(const key of ['builds','observed'])for(const id of a.draft.slice(5))if(id&&Object.hasOwn(paths,s[key]?.[id]))a[key][id]=s[key][id];
 if(s.phase==='live')a.phase='live';
 for(const key of ['priority','gap','focus','force','keystone'])if(({priority:a.draft.slice(5),gap:['ahead','behind','even'],focus:['auto','carry','front'],force:openers,keystone:['electro','Conqueror']})[key].includes(s[key]))a[key]=s[key];
 for(const k of ['mr','heal'])a[k]=s[k]===true;
 if(Array.isArray(s.owned))a.owned=finished.filter(k=>s.owned.includes(k)).filter((k,i,arr)=>!shoes.includes(k)||arr.find(x=>shoes.includes(x))===k).slice(0,6);
 if(Number.isInteger(s.gold)&&s.gold>=0&&s.gold<=10000)a.gold=s.gold;
 a.example=examples.findIndex(d=>String(d)===String(s.draft));return a
}
export function plan(s){
 const mid=s.draft[7],live=s.phase==='live';
 function group(inGame){return s.draft.slice(5).flatMap((id,i)=>{
  if(!id)return [];
  const build=(inGame&&s.observed[id])||s.builds[id]||'auto';
  const {dmg,t}=build==='auto'?C[id]:pathTraits(id,build,C[id].dmg,C[id].t);
  const foe={id,name:name(id),slot:i,dmg,t,build};
  return [{...foe,...profileFor(foe,{phase:inGame?'live':'draft'})}]
 })}
 const draft=group(false),foes=live?group(true):draft,op=foes.find(f=>f.id===mid),allies=s.draft.slice(0,5).filter(k=>k&&k!=='Akali');
 const profile=lanes[mid]||(!mid?{kind:'unknown',title:'Choose the enemy mid to tailor your lane plan.',wave:'Last-hit with Q at the edge and leave energy for the next wave.',trade:'Step outside the passive ring and return for one empowered attack. Use W to disengage.',six:'Check the enemy jungler and choose your exit before following E2.'}:
 {kind:op.t.includes('F')?'heavy':op.t.includes('L')?'poke':op.t.includes('B')?'burst':'duel',title:`Respect ${op.threat} before you commit.`,wave:`Hold the wave close to your side. Leave space to dodge ${op.threat}.`,trade:`Look for a short Q and passive trade ${op.when}. Keep shroud for the return hit.`,six:'Choose a side exit before R1. Wait to see where the target retreats before taking E2.'});
 const physicalThreats=foes.filter(x=>x.dmg==='p'),ap=foes.filter(x=>x.dmg==='m'),autos=foes.filter(x=>x.t.includes('A')||x.t.includes('R')),cc=foes.filter(x=>x.cc),divers=foes.filter(x=>x.t.includes('D')||x.t.includes('E'));
 const heavy=x=>x.t.includes('F')||['hp','tank','bruiser'].includes(x.build);
 const front=foes.filter(heavy);
 const setup=allies.filter(k=>/[CE]/.test(C[k].t));
 const tough=draft.filter(heavy).length>=3, poke=profile.kind==='poke',pressure=poke||['Vex','Leblanc','Annie','Aurora','Kennen','Malzahar'].includes(mid);
 const start=pressure?'shield':'ring';
 const key=s.keystone||(tough&&['duel','heavy'].includes(profile.kind)?'Conqueror':'electro');
 const resolve=pressure?'Second Wind':'Bone Plating';
 const spell=(poke&&['Hwei','Xerath','Ziggs','Anivia','Azir','Viktor','Orianna'].includes(mid))||profile.kind==='heavy'?'Teleport':'Ignite';
 const runes=key==='electro'?['Electrocute','Sudden Impact','Grisly Mementos','Ultimate Hunter']:['Conqueror','Triumph','Legend: Haste','Last Stand'];
 const priority=live&&foes.find(f=>f.id===s.priority),behind=live&&s.gap==='behind',ahead=live&&s.gap==='ahead';
 const frontline=(live&&s.focus==='front')||(!(live&&s.focus==='carry')&&front.length>=3&&!setup.length);
 const dive=priority?.dmg==='p'||physical.includes(mid)||divers.length>=3||foes.some(x=>['Vi','Nocturne','JarvanIV'].includes(x.id));
 const magic=(guards.includes(mid)&&op?.dmg!=='p'||ap.length>=3&&cc.length>1||priority?.dmg==='m');
 const hardCC=cc.length>=3&&ap.length>=2||magic&&cc.length>1;
 const boots=hardCC&&!ahead?'merc':(autos.length>=3&&physicalThreats.length>=2||priority?.dmg==='p'&&autos.includes(priority)&&behind)?'steel':'sorc';
 const target=priority||foes.filter(x=>!heavy(x)).sort((a,b)=>[3,2,4,1,0].indexOf(a.slot)-[3,2,4,1,0].indexOf(b.slot))[0]||op;
 const longRange=foes.filter(x=>x.t.includes('L')).length>=3&&setup.length===0;
 const already=live?s.owned.find(k=>openers.includes(k)):null;
 const opener=already||s.force||(longRange&&behind?'rocket':'gun');
 const defense=priority?(priority.dmg==='m'?'banshee':'zhon'):guards.includes(mid)&&magic?'banshee':dive?'zhon':magic?'banshee':'zhon';
 const second=behind||priority||physical.includes(mid)||magic&&guards.includes(mid)?defense:frontline?'rift':'shadow';
 const owned=live?s.owned:[];
 const build=[...owned];
 for(const k of [opener,boots,live&&s.mr?'void':second,second,frontline&&foes.some(x=>x.build==='hp')?'liand':'',ahead?'cap':'',dive||magic?defense:'shadow','shadow','cap','void','zhon','banshee']){
  if(!k||build.length===6||build.includes(k)||shoes.includes(k)&&build.some(x=>shoes.includes(x))||!shoes.includes(k)&&build.filter(x=>!shoes.includes(x)).length===5&&!build.some(x=>shoes.includes(x)))continue;
  build.push(k)
 }
 const explain={
 gun:`Its slow helps land E${op?' against '+op.name:''}, while sustain buys time between trades.`,
 rocket:longRange?'Multiple long-range enemies and limited allied setup reward the short dash.':'Consider the dash if you struggle to start a trade.',
 shadow:`Use the finishing damage on ${target?.name||'a vulnerable carry'} before resistance arrives.`,
 zhon:`Hold stasis for ${priority?.threat||foes.find(x=>x.id==='Vi')?.threat||op?.threat||'the second wave of damage'}.`,
 banshee:`Protect the approach against ${cc.find(x=>x.id===mid)?.cc||cc[0]?.cc||'a key spell'}. Avoid stray poke first.`,
 void:live&&s.mr?'You marked enemy magic resistance. Bring percentage penetration forward.':'Move up if your target adds magic resistance. Delay against low resistance.',
 cap:ahead?'A lead makes the large component buys easier.':'Look for a large AP purchase after your first two core items.',
 sorc:'Keep your early damage high if you can dodge the threats below.',
 merc:cc.length?'Shortens '+cc.map(x=>x.name+'’s '+x.cc).slice(0,3).join(', ')+'.':'Consider this pair for magic damage and reducible crowd control.',
 steel:autos.length?'Repeated attacks from '+autos.map(a=>a.name).join(', ')+' make armor useful.':'Consider armor if physical attacks force you out.',
 rift:'Longer fights give you time to build its damage bonus.',
 liand:'A health-stacking front line is blocking your route to the carries.'
 };
 return {mid,op,profile,foes,allies,setup,front,target,cc,autos,physicalThreats,ap,divers,frontline,start,resolve,key,runes,spell,build,owned,explain,opener,defense,hardCC,magic,boots,live,behind,priority,
   anti:live&&s.heal,heal:foes.filter(x=>x.heal),jg:foes.find(x=>x.slot===1)}
}
export function recall(p,gold){
 const next=p.build.find(x=>!shoes.includes(x)&&!p.owned.includes(x));
 if(!next)return ['','All five item slots are filled. Check boots and consumables.'];
 if(items[next][1]&&gold>=items[next][1])return [next,'Enough for the full item from scratch. Check your existing components before spending.'];
 let branch=({gun:['alt','vamp','tome'],storm:['alt','aether','tome'],rocket:['alt','tome'],lich:['aether','tome'],shadow:['alt','tome'],zhon:['cloth'],banshee:['nullm'],rift:['tome'],liand:['tome'],void:['tome']})[next]||[];
 if(p.behind&&p.op&&next==='gun')branch=[p.op.dmg==='p'?'cloth':'nullm',...branch];
 const key=branch.find(k=>gold>=items[k][1])||(!p.build.some(k=>shoes.includes(k)&&p.owned.includes(k))&&gold>=300?'boot':'');
 return [key,key?items[key][2]:'Save for a component or spend on vision and sustain. This estimate assumes no loose components.']
}
