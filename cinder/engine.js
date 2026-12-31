import {difficult,repeatEdge,bootLean} from './public.js';
import {CHAMPS as C} from '../revenant/champions.js';
import {getPath,pathTraits} from '../revenant/paths.js';
import {profileFor} from '../revenant/opponents.js';
import {automatic,levels,readRatings,threatProfile} from '../revenant/threats.js';
import {jungle,duos} from './data.js';
export const roles=['Top','Jungle','Mid','Bottom','Support'];
export const example=[
 ['Ornn','Shyvana','Orianna','Jinx','Thresh','Jax','Mordekaiser','Ahri','Ashe','Lulu'],
 ['Yone','Shyvana','Zoe','Ezreal','Lux','Darius','Kayn','Vex','Xayah','Sona'],
 ['Ornn','Shyvana','Orianna','Jinx','Lulu','DrMundo','Sejuani','Swain','KogMaw','Braum'],
 ['Ornn','Shyvana','Syndra','Jinx','Thresh','Darius','Shaco','Kassadin','Sivir','Sona'],
 ['Ornn','Shyvana','Syndra','Jinx','Thresh','Irelia','Shaco','Katarina','Twitch','Maokai'],
 ['Gnar','Shyvana','Yone','Caitlyn','TahmKench','Aatrox','Nocturne','Azir','Ashe','Velkoz'],
 ['Malphite','Shyvana','Malzahar','Jhin','Alistar','Sett','Graves','Yasuo','Jinx','Senna'],
 ['Renekton','Shyvana','Viktor','Jinx','Nami','Gwen','Lillia','Syndra','Ziggs','Brand']
];
export const fresh=()=>({draft:[...example[0]],phase:'draft',gold:0,watch:'',threats:{},flags:[],owned:[],component:'',force:'',rune:'',form:'auto',damage:'auto',builds:{},observed:{}});

export const blank=()=>['','Shyvana','','','','','','','',''];
export const flags={safe:'Safe flank',peel:'Protect carry',gap:'Can’t get in',kite:'Getting kited',stick:'Landing attacks',burst:'Dying to burst',brawl:'Long fights',short:'Short fights',area:'Grouped fights',hp:'Stacking HP',lowhp:'Low bonus HP',mr:'Stacking MR',crit:'Heavy crit',heal:'Heavy healing',anti:'Ally covers healing',duel:'Side duels',slow:'Repeated slows',cc:'Chain CC',auto:'Hit by attacks'};
export const trees={
 tempo:['Inspiration','Magical Footwear','Cosmic Insight','Economy','Free boots protect the first item budget and summoner haste helps Smite and Flash. You cannot buy early boots on this page.'],
 scale:['Resolve','Conditioning','Overgrowth','Frontline','Trade free boots for permanent durability. Conditioning rewards Scalemail and bought resists. Buy boots when needed.'],
 guard:['Resolve','Bone Plating','Revitalize','Early danger','Absorb the first follow-up hits and strengthen W. Poke can consume Bone Plating before the real fight.']
};
export const defaults=['Press the Attack','Triumph','Legend: Haste','Last Stand'];
export const runeLabel=k=>k;
export const firstKeys=['tri','kraken','plate','dusk','shojin'];
export const bootKeys=['steel','merc','swift','glut'];
// name, shop price, stat line, effect and trade-off, component, flat HP, armor, MR, postgame question
export const ITEMS={
 cleaver:['Black Cleaver',3000,'45 AD · 400 HP · 20 haste','Physical damage reduces armor in stacks. Most valuable with physical teammates hitting the same target.','Phage · 1,100g',400,0,0,'Did a teammate benefit from the armor shred?'],
 ga:['Guardian Angel',3200,'55 AD · 45 armor','Revive after a lethal hit when the passive is ready. Check that your team can protect the revive.','B. F. Sword or Chain Vest',0,45,0,'Could your team cover the revive?'],
 glut:['Gluttonous Greaves',1100,'45 move speed · 4% omnivamp','Sustain through damage dealt in long fights. You give up early defensive boot effects.','Boots · 300g',0,0,0,'Did the extra healing let you stay in the fight?'],
 tri:['Trinity Force',3333,'36 AD · 30% attack speed · 333 HP · 15 haste','Spellblade adds physical damage to an attack after a cast. Stagger Q resets when safe. Rapid recasts can outrun Spellblade’s cooldown.','Sheen · 900g or Phage · 1,100g',333,0,0,'Could you land another Spellblade attack before they got away?'],
 kraken:['Kraken Slayer',3000,'45 AD · 40% attack speed · 4% move speed','Every third attack adds physical damage that rises as the target loses health. No extra health or resists.','Rectrix · 775g or Recurve Bow · 700g',0,0,0,'Could you keep attacking for a second three-hit cycle?'],
 plate:['Experimental Hexplate',3000,'40 AD · 20% attack speed · 450 HP','Casting R grants attack and move speed for eight seconds. It cannot supply missing Fury or help you reach the fight before takeoff.','Phage · 1,100g or Tunneler · 1,150g',450,0,0,'Did R leave a target within attack range for most of the speed window?'],
 dusk:['Dusk and Dawn',3100,'60 AP · 300 HP · 20 haste · 20% attack speed','Spellblade adds magic damage and applies on-hit effects again. Weave Q into attacks. This is a hybrid route that depends on contact.','Sheen · 900g or Blasting Wand · 850g',300,0,0,'Were repeated on-hits worth delaying stronger defenses?'],
 shojin:['Spear of Shojin',3100,'45 AD · 450 HP · 25 basic ability haste','Basic ability haste helps cycle Q and W. Ability hits build damage stacks. No armor or MR against the opening volley.','Pickaxe · 875g or Tunneler · 1,150g',450,0,0,'Did the extra health let you use W a second time?'],
 dd:['Death’s Dance',3300,'60 AD · 50 armor · 15 haste','Delays a share of incoming damage. A quick takedown clears remaining stored damage and heals you. Delayed damage still hurts when a target escapes.','Steel Sigil · 1,100g or Pickaxe · 875g',0,50,0,'Did you earn a takedown before the delayed damage caught up?'],
 sterak:['Sterak’s Gage',3200,'400 HP · 20% tenacity · bonus AD','Lifeline gives a decaying shield based on bonus HP when you drop low. Build health first. Shares its item group with Maw.','Tunneler · 1,150g or Pickaxe · 875g',400,0,0,'Did the shield buy time to bite or escape?'],
 maw:['Maw of Malmortius',3100,'60 AD · 40 MR · 15 haste','Lifeline gives a magic shield when magic damage puts you low. Physical burst bypasses the shield. Choose this or Sterak’s.','Hexdrinker · 1,300g',0,0,40,'Did magic burst trigger the shield before you died?'],
 chains:['Chempunk Chainsword',3000,'45 AD · 450 HP · 15 haste','Physical damage applies Grievous Wounds. Hit the healing target with attacks or Q. E alone deals magic damage.','Executioner’s Calling · 800g',450,0,0,'Could you tag the healing target before their biggest heal?'],
 titan:['Titanic Hydra',3300,'40 AD · 600 HP','Cleave and its empowered attack add area damage that scales with health. Works when several targets stay within reach.','Tunneler · 1,150g',600,0,0,'Did your attacks hit multiple champions?'],
 rift:['Riftmaker',3100,'70 AP · 350 HP · 15 haste','Prolonged champion combat ramps damage and unlocks omnivamp. Use on the hybrid path when you can keep fighting.','Haunting Guise · 1,300g',350,0,0,'Did you survive long enough to benefit from the sustain?'],
 jak:['Jak’Sho, The Protean',3200,'350 HP · 45 armor · 45 MR','A long fight increases bonus armor and MR. It takes five seconds to ramp, so check the opening burst first.','Chain Vest or Negatron Cloak',350,45,45,'Were you still fighting after five seconds?'],
 rand:['Randuin’s Omen',2700,'350 HP · 75 armor','Reduces critical strike damage and has an active slow. Confirm actual crit purchases. Physical spells alone are a weak reason.','Warden’s Mail or Giant’s Belt',350,75,0,'Did the main threat actually land critical strikes on you?'],
 vis:['Spirit Visage',2700,'400 HP · 50 MR · 10 haste','Increases incoming heals and shields, including W and allied protection. Less useful when the first hit breaks through immediately.','Spectre’s Cowl',400,0,50,'Did you get repeated shields or heals?'],
 kaenic:['Kaenic Rookern',2900,'400 HP · 80 MR','Magic shield refreshes outside magic damage. Start fights with it up and avoid getting chipped before the engage.','Negatron Cloak',400,0,80,'Did the shield absorb the first enemy combo?'],
 force:['Force of Nature',2800,'400 HP · 55 MR · 4% move speed','Repeated magic hits build extra MR and movement speed. Needs time to ramp.','Negatron Cloak',400,0,55,'Did stacked resists and speed let you stay close?'],
 thorn:['Thornmail',2450,'150 HP · 75 armor','Applies Grievous Wounds to attackers who hit you. It does little to stop a healer who can ignore you.','Bramble Vest · 800g',150,75,0,'Was the enemy who needed anti-heal attacking you?'],
 steel:['Plated Steelcaps',1200,'25 armor · 45 move speed','Reduces incoming attack damage. Some on-hit effects pass through. Armor also helps against physical abilities.','Boots and Cloth Armor · 600g',0,25,0,'Were enemy attacks a large part of the damage you took?'],
 merc:['Mercury’s Treads',1250,'20 MR · 30% tenacity','Shortens many roots, stuns, charms and fears. It cannot shorten airborne effects, suppression or Realm of Death.','Boots and Null-Magic Mantle · 700g',0,0,20,'Did shorter crowd control allow a second W or Q?'],
 swift:['Boots of Swiftness',1000,'55 move speed · 25% slow resistance','Reduces slow strength and improves access. It does not shorten stuns or roots.','Boots · 300g',0,0,0,'Were slows the main reason you lost contact?']
};
export const components={
 tri:{label:'Sheen → Trinity',gold:900,next:'Phage or Hearthbound Axe',tip:'Sheen also fits Dusk and Dawn. Choose the route you intend.'},
 kraken:{label:'Rectrix → Kraken',gold:775,next:'Recurve Bow or Hearthbound Axe',tip:'Attack a reachable target. Check your next defense before diving.'},
 plate:{label:'Phage → Hexplate',gold:1100,next:'Tunneler or Dagger',tip:'Finish Hexplate only if your R gives you time to attack.'},
 dusk:{label:'Sheen → Dusk and Dawn',gold:900,next:'Blasting Wand or Kindlegem',tip:'Choose the hybrid route only if your team needs magic damage.'},
 shojin:{label:'Pickaxe → Shojin',gold:875,next:'Tunneler or Ruby Crystal',tip:'A flexible AD purchase. This assumes you intend to finish Shojin.'}
};
export const costToFinish=(p,k)=>ITEMS[k][1]-(p.component===k?components[k].gold:0);
export const buildToward=(p,k)=>p.component===k?components[k].next:ITEMS[k][4];
export const incompat=(a,b)=>a===b||[bootKeys,['tri','dusk'],['maw','sterak']].some(g=>g.includes(a)&&g.includes(b));
export const legal=(arr,k)=>Object.hasOwn(ITEMS,k)&&!arr.some(x=>incompat(x,k))&&(bootKeys.includes(k)||arr.filter(x=>!bootKeys.includes(x)).length<5);
export function restore(q){
 if(!q||!Array.isArray(q.draft)||q.draft.length!==10||q.draft[1]!=='Shyvana'||!q.draft.every(x=>x===''||typeof x==='string'&&Object.hasOwn(C,x))||new Set(q.draft.filter(Boolean)).size!==q.draft.filter(Boolean).length)return fresh();
 const s=fresh();s.draft=q.draft;s.phase=q.phase==='live'?'live':'draft';
 for(const x of Array.isArray(q.owned)?q.owned:[])if(legal(s.owned,x))s.owned.push(x);
 s.threats=readRatings(q);s.flags=Object.keys(flags).filter(k=>Array.isArray(q.flags)&&q.flags.includes(k));
 s.watch=q.draft.slice(5).includes(q.watch)?q.watch:'';
 for(const tag of ['builds','observed'])for(const id of q.draft.slice(5).filter(Boolean))if(typeof q[tag]?.[id]==='string')s[tag][id]=q[tag][id];
 s.damage=['magic','physical'].includes(q.damage)?q.damage:'auto';s.form=['red','blue'].includes(q.form)?q.form:'auto';s.gold=[1,-1,2].includes(q.gold)?q.gold:0;
 s.rune=Object.hasOwn(trees,q.rune)?q.rune:'';s.component=Object.hasOwn(components,q.component)?q.component:'';
 if(q.defense?.split?.length===3&&Array.isArray(q.defense.split)&&q.defense.split.every(v=>Number.isFinite(v)&&v>=0&&v<=1)&&Math.abs(q.defense.split.reduce((a,b)=>a+b,0)-1)<.001)s.defense={split:q.defense.split,raw:Array.isArray(q.defense.raw)&&q.defense.raw.length===3&&q.defense.raw.every(x=>Number.isFinite(+x)&&+x>=0&&+x<=100000)?q.defense.raw.map(Number):undefined};
 if(Array.isArray(q.stats)&&q.stats.length===3&&q.stats.every((n,j)=>Number.isFinite(n)&&n>=(!j?1:0)&&n<=10000))s.stats=q.stats;
 return s;
}

// Use champion kits for control and access. Threat ratings only alter damage priority.
const weight=x=>x.level==='none'?0:x.weight;
export const list=(group,alt='the frontline')=>group.slice(0,2).map(x=>x.name).join(' and ')||alt;
function read(s,live){
 const ratings=live?readRatings(s):{};
 const make=(id,i,enemy)=>{
  if(!id)return;
  const build=enemy?getPath(s,id,live):'auto',level=enemy?ratings[id]:'';
  const {dmg,t}=pathTraits(id,build,C[id].dmg,C[id].t);
  const a={id,i,name:C[id].name,dmg,t,build,level,has:k=>t.includes(k)};
  a.weight=(levels[level]||automatic).weight*(i===4?.65:1)*(build==='utility'?.5:build==='tank'?.65:1);
  a.kit=profileFor(a,live?s:{phase:'draft'});
  if(id==='Kayn'&&live&&s.form!=='auto'){a.t+=s.form==='red'?'VF':'B';a.has=k=>a.t.includes(k)}
  return a;
 };
 const allies=s.draft.slice(0,5).map((id,i)=>make(id,i,false)).filter(x=>x&&x.i!==1);
 const foes=s.draft.slice(5).map((id,i)=>make(id,i,true)).filter(Boolean);
 const {carry,focus,summary}=threatProfile(foes);foes.sort((a,b)=>weight(b)-weight(a));
 const damaging=foes.filter(x=>weight(x)>0),on=k=>live&&s.flags.includes(k);
 const en=k=>foes.filter(x=>x.has(k)),th=k=>damaging.filter(x=>x.has(k));
 const total=damaging.reduce((v,x)=>v+weight(x),0);
 let mag=total?damaging.reduce((v,x)=>v+weight(x)*(x.dmg==='m'?1:x.dmg==='x'?.5:0),0)/total:.5;
 const split=live&&s.defense?.split;
 if(split)mag=(split[1]+split[0])?split[1]/(split[1]+split[0]):.5;
 else if(live&&s.damage!=='auto')mag=s.damage==='magic'?.85:.15;
 const melee=foes.filter(x=>(x.has('F')||x.has('D')||x.has('H'))&&!x.has('L'));
 const front=foes.filter(x=>x.has('F')||x.has('H'));
 const reach=foes.filter(x=>x.has('L')||x.has('M'));
 const locks=foes.filter(x=>x.kit.cc),slows=foes.filter(x=>x.kit.slow||x.has('S'));
 const peel=foes.filter(x=>x.has('P')||x.has('E'));
 const engage=allies.filter(x=>x.has('E')||x.has('C')&&x.has('F'));
 const setup=allies.filter(x=>x.has('C')||x.has('E'));
 const jg=foes.find(x=>x.i===1),row=jungle[jg?.id];
 const invade=jg&&(difficult(jg.id)||jg.has('I')||row&&row[1]>=250&&row[2]!=null&&row[2]<-200);
 const danger=th('B'),hard=on('cc')||locks.length>=3,phys=damaging.filter(x=>x.dmg!=='m'),magic=damaging.filter(x=>x.dmg!=='p');
 const kite=!on('stick')&&(on('kite')||on('gap')||reach.length>=4||reach.length>=3&&peel.length>=2);
 const long=!on('short')&&(on('brawl')||on('hp')||!on('lowhp')&&front.length>=3||melee.length>=4);
 const burst=on('burst')||danger.length>=3||focus.some(x=>x.has('B'));
 const aa=th('A').filter(x=>x.dmg!=='m'),crit=th('R').filter(x=>x.dmg!=='m');
 const heals=foes.filter(x=>x.has('V')&&x.kit.heal);
 const healing=!on('anti')&&(on('heal')||heals.length>=2||heals.some(x=>focus.includes(x)));
 const back=foes.filter(x=>!front.includes(x)&&x.level!=='none').sort((a,b)=>weight(b)-weight(a)||Number(b.i===3)-Number(a.i===3));
 const alone=allies.length>=3&&!allies.some(x=>x.has('F'));
 const protectedBy=allies.filter(x=>x.has('P'));
 return {foes,allies,mag,split:split||[1-mag,mag,0],magic,phys,aa,crit,burst,long,front,melee,kite,peel,engage,setup,reach,jg,row,invade,heals,healing,locks,slows,hard,danger,back,carry,focus,summary,alone,protectedBy,en,th,on};
}
function page(s,a){
 const {melee,front,locks,slows,reach,setup,invade,jg,alone,danger,kite,hard}=a;
 const key=invade&&alone&&danger.length>=2?'guard':alone&&(front.length>=2||hard)||hard&&danger.length>=2?'scale':'tempo';
 const chosen=s.rune||key,conq=melee.length>=3&&front.length>=2&&reach.length<=2;
 const keystone=conq?'Conqueror':'Press the Attack';
 const wall=a.foes.find(x=>['JarvanIV','Veigar','Anivia','Taliyah','Thresh'].includes(x.id));
 const ghost=!wall&&reach.length>=3&&slows.length<=1&&locks.length<=1&&setup.length>=2&&!alone;
 const pet=(danger.length>=3||alone&&hard)?'mos':kite||reach.length>=4?'gust':'red';
 const pets={mos:['Green','Mosstomper','A shield cushions the first hit from '+list(danger,'their back line')+' when you are the first one in.'],gust:['Blue','Gustwalker','Approach '+list(reach,'the back line')+' through brush. Keep W for the last stretch.'],red:['Red','Scorchclaw','Bring a charged slow to your first hit on '+(jg?.name||'the enemy jungler')+'. Use it to land another Q.']};
 return {runes:{key,chosen,opts:Object.keys(trees),shards:['Speed','Adaptive',hard&&slows.length?'Tenacity':invade&&danger.length>=2?'Flat':'Scaling'],primary:[keystone,...defaults.slice(1)]},
 keyWhy:conq?'You can stack Conqueror across repeated attacks into '+list(melee)+'. Go back to Press the Attack if those fights end in one rotation.':'Press the Attack rewards three attacks on the same target. Use a basic attack before each Q reset when possible. Swap to Conqueror only if fights consistently last several rotations.',
 spell:ghost?'Ghost':'Flash',spellWhy:ghost?'Your team can start fights and there is little hard lockdown. Ghost offers more time in range of '+list(reach)+'. Flash is safer if you must dodge a spell or cross terrain.':wall?'Flash crosses terrain or a dangerous zone from '+wall.name+'. Ghost cannot cross it.':'Keep Flash for a wall, a key dodge or a Smite reposition. Consider Ghost only with allied setup and a long, unobstructed chase.',
 pet,petColor:pets[pet][0],petName:pets[pet][1],petWhy:pets[pet][2]};
}
export function plan(s){
 const live=s.phase==='live',a=read(s,live),load=page(s,live?read(s,false):a);
 const {on,foes,melee,front,magic,phys,crit,aa,hard,locks,kite,long,burst,slows,healing,heals,mag,focus,carry,setup,alone,protectedBy}=a;
 const soloLead=live&&s.gold===2;
 const gold=live&&!soloLead?s.gold:0,owned=live?[...s.owned]:[],done=owned.filter(k=>!bootKeys.includes(k));
 const component=live&&!done.length&&Object.hasOwn(components,s.component)?s.component:'';
 const ranged=list(a.reach,'their back line'),line=list(front,'the nearest target');
 const isCrit=on('crit')||crit.length>=2||crit.some(x=>focus.includes(x)||x.build==='crit');
 const magicHit=mag>=.64||focus.length&&mag>=.53&&focus.every(x=>x.dmg==='m');
 const mixed=mag>.32&&mag<.68;
 const threat=carry||focus[0],crisis=soloLead||gold<0||on('burst')||on('peel')||!!carry;
 const redZone=(on('slow')||slows.length>=3)&&!hard&&!magicHit;
 const opponent=a.jg?.id,lean=bootLean(opponent);
 const boot=owned.find(x=>bootKeys.includes(x))||(on('cc')?'merc':on('slow')?'swift':on('auto')||on('crit')||mag<.24||carry?.dmg==='p'&&carry.has('A')?'steel':magicHit||hard||locks.length>=2&&mag>=.44?'merc':redZone||kite&&aa.length<2&&locks.length<=1?'swift':lean&&mag>=.45&&mag<=.55&&aa.length<3?lean:mag>.53?'merc':'steel');
 const contact=!kite&&!burst&&!alone&&gold>=0&&!on('peel')&&!on('short')&&!on('mr');
 const allAD=a.allies.length===4&&a.allies.filter(x=>x.dmg==='p').length>=3&&!a.allies.some(x=>x.dmg==='m');
 const classic=on('stick')||long&&front.length>=2&&setup.length>=1;
 let nominal=contact&&classic?'kraken':(on('gap')||on('kite')||kite&&a.engage.length>=2&&slows.length>=2)&&!on('burst')&&!on('peel')&&gold>=0&&locks.length<3?'plate':allAD&&contact&&front.length>=2?'dusk':'tri';
 if(nominal==='tri'&&contact&&melee.length>=3&&setup.length>=2&&repeatEdge(opponent))nominal='kraken';
 if((soloLead||difficult(opponent))&&gold<=0&&!on('stick')&&!on('gap')&&!on('kite'))nominal='tri';
 if(foes.length<3&&!s.flags.some(on))nominal='tri';
 const first=done[0]||s.force||component||nominal;
 const path=owned.slice(),picks=(...keys)=>keys.flat().filter(Boolean).find(k=>legal(path,k)),take=(...keys)=>{const x=picks(...keys);if(x)path.push(x)};
 const attacker=heals.some(x=>x.has('A')&&x.dmg==='p'&&x.level!=='none');
 const anti=healing?(attacker&&mag<.42?'thorn':'chains'):null;
 const mr=on('burst')||burst?gold>0&&!alone?'maw':'kaenic':long&&protectedBy.length?'vis':a.th('W').length>=2||kite?'force':protectedBy.length?'vis':'kaenic';
 const armor=isCrit?'rand':attacker&&healing?'thorn':'dd';
 const protection=magicHit?[mr,'force','vis','jak']:mag<=.35?[armor,'dd','sterak','jak']:burst?['sterak',mr,'jak']:[isCrit?'rand':'jak','dd','sterak'];
 const earlyBoot=live&&!done.length&&!component&&gold<0&&(on('cc')||on('auto')||on('slow'))&&load.runes.chosen!=='tempo';
 if(earlyBoot)take(boot);
 if(!done.length)take(first);
 if(!path.some(k=>bootKeys.includes(k)))take(boot);
 const core=first==='kraken'&&!on('mr')?'dusk':first==='dusk'&&!on('mr')&&long?'rift':first==='shojin'?'tri':'shojin';
 const prim=magicHit?mr:mag<=.33&&isCrit?'rand':on('burst')&&mixed?'sterak':(on('peel')||soloLead)&&mixed||alone&&gold<0?'jak':'dd';
 if(path.length===2)take(crisis&&carry&&carry.dmg==='p'&&isCrit?'rand':crisis&&magicHit?mr:crisis&&burst&&mag<=.38?'dd':crisis&&burst?'sterak':soloLead&&isCrit&&mag<.42?'rand':on('heal')&&healing?anti:core,core,'shojin','dd','jak');
 if(path.length===3)take(on('heal')&&anti,crisis&&protection[0],!crisis&&!path.includes(core)&&core,on('area')&&long&&gold>0?'titan':null,prim,protection,core,'shojin','dd','jak');
 const late=[anti,magicHit&&mr,mag>.78&&'force',mag<.55&&isCrit&&'rand',!crisis&&core,on('area')&&'titan',allAD&&front.length>1&&'cleaver',on('duel')&&'dd',on('safe')&&gold>0&&'ga',mixed&&'jak',long&&protectedBy.length&&mag>.33&&'vis',mag<.73&&'dd','sterak',protection,'shojin','jak','dd','titan','ga','force','vis','kaenic','rand'];
 while(path.length<6){const key=picks(late.flat());if(!key)throw Error('No legal completion');path.push(key)}
 const notes={
 tri:'Weave attacks between Emberstrike casts against '+line+'. Trinity adds health for W and keeps you moving between hits. Take Kraken only if the enemy lets you keep swinging.',
 kraken:'Trade 333 health for an earlier spike and repeated three-hit damage against '+line+'. Let '+list(setup,'a teammate')+' start the fight. If you must go first, keep Trinity.',
 shojin:'Cycle W and Q again while fighting '+line+'. The 450 health helps you stay for the next cast. Move a resist item up if you die before that second rotation.',
 dusk:'Add magic damage to repeated Q attacks on '+line+'. '+(first==='kraken'?'This is the usual follow-up to Kraken. ':'Use it to diversify a physical team. ')+'It occupies the same Spellblade slot as Trinity.',
 plate:'Use the speed after Dragon’s Descent to follow '+ranged+'. Hold R until you have a landing angle. Hexplate cannot fix a missing Fury bar.',
 dd:'Absorb pressure from '+list(phys,'physical threats')+' while your team finishes a target. Choose a shield or resists if you rarely get the takedown.',
 sterak:'Survive the opening combo from '+list(a.danger,'their burst threats')+' with a shield that grows with bonus health. It buys time for your next W.',
 maw:'Retain attack damage while shielding the magic burst from '+list(magic,'their mages')+'. Take Kaenic if you need protection before you drop low.',
 jak:'Fight through both damage types around '+line+'. Scalemail and earlier resist purchases make a long fight more attractive. Choose immediate protection against a short combo.',
 rand:'Slow attackers after you land. Confirm that '+list(crit,'their marksman')+' deals crit damage. Against Yasuo, check his actual build and who hits you before committing.',
 force:'Stay in reach of '+list(magic,'sustained magic threats')+' while their repeated spells build your magic resistance and speed.',
 kaenic:'Arrive with the magic shield ready for '+list(magic,'the first mage')+'. If poke keeps it down, compare Force of Nature.',
 vis:'Amplify W and '+list(protectedBy,'allied protection')+' while fighting '+list(magic,'magic threats')+'. A short burst favors Kaenic instead.',
 chains:'Apply anti-heal directly to '+list(heals,'the priority healer')+' with Q or a physical hit. Buy Executioner’s Calling first and delay the full item if an ally can cover it.',
 thorn:'Choose this if '+list(heals,'the healing attacker')+' attacks you. If the healing target ignores you, apply Grievous Wounds with Chainsword instead.',
 titan:'Use the extra health and cleave when '+line+' groups in a choke. A single mobile carry offers less value.',
 rift:'Stay in combat with '+line+' to reach full sustain. A quick trade will end before it pays off.',
 steel:'Cut attack damage from '+list(aa,list(phys,'physical attackers'))+'. Favor Mercs if a stun or fear stops you from reaching the next Q.',
 merc:'Cover magic damage from '+list(magic,'enemy spells')+'. '+(locks.length?'Tenacity helps with '+locks.slice(0,2).map(x=>x.name+'’s '+x.kit.cc).join(' and ')+'.':'Airborne effects and suppression still last their full duration.'),
 swift:'Keep moving through '+list(slows,'repeated slows')+'. Reconsider if hard control or direct attacks are the reason you die.',
 glut:'Get sustain against a low-pressure frontline. Give this up if control or focused attacks are stopping you.',
 cleaver:'Shred armor for physical teammates attacking '+line+'. Your magic damage and true damage do not use the armor reduction.',
 ga:'Protect a lead when allies can hold your revival spot. A deep solo R makes a second death likely.'
 };
 const warning=healing?'Healing check · '+(attacker?'Bramble Vest works if the healing attacker hits you. ':'Use Executioner’s Calling on the healing target. ')+'Skip a second anti-heal purchase if an ally covers it.':threat?a.summary+'Keep the other champions’ control in mind.':null;
 return {a,soloLead,owned,done,path,boot,first,nominal,component,next:path[owned.length]||'',notes,warning,total:path.reduce((z,k)=>z+ITEMS[k][1],0),alt:firstKeys.filter(k=>k!==first),short:{tri:'Health and Spellblade',kraken:'Repeated attacks',plate:'Speed after R',dusk:'Hybrid on-hit damage',shojin:'Repeated spells'},...load};
}

