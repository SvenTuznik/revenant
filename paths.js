import {CHAMPS} from './champions.js';
export const paths={auto:'Auto',ad:'AD',ap:'AP',hybrid:'Hybrid',crit:'Crit',onhit:'On-hit',lethality:'Lethality',tank:'Tank',bruiser:'Bruiser',hp:'HP stacking',utility:'Utility',burst:'AP burst',burn:'AP burn'};
export function getPath(s,id,live=s.phase==='live'){
 const actual=live&&s.observed&&Object.hasOwn(s.observed,id);
 const value=(actual?s.observed:s.builds)?.[id];
 return Object.hasOwn(paths,value)?value:'auto';
}
// A correction during play never changes runes or the companion locked at draft.
export function changePath(s,id,key,live=s.phase==='live'){
 if(!id||!s.draft.slice(5).includes(id)||!Object.hasOwn(paths,key))return s;
 const builds={...s.builds},observed={...s.observed};
 delete observed[id];
 if(live){if(key!==getPath(s,id,false))observed[id]=key}
 else if(key==='auto')delete builds[id];
 else builds[id]=key;
 return {...s,builds,observed};
}
const splitAD=new Set('Jax KogMaw Kayle Volibear Warwick Yone Katarina Shyvana Kaisa Udyr Teemo'.split(' '));
const hybridAP=new Set(['Corki','Yone','Zeri']);
const artillery=new Set(['Ezreal','Kaisa','KogMaw','Varus','MissFortune','Nasus']);
const magicBurst=new Set(['Malphite','Nunu','Chogath','Gragas','Maokai','Galio','Alistar','Zac','Amumu']);
// These are comparisons a player can test, not pick rates or claims of equal viability.
const pairs={};
for(const [ids,a,b] of [
 ['Graves Jhin Caitlyn Draven Sivir Xayah Quinn Senna Gangplank','crit','lethality'],
 ['Ashe Kalista MasterYi Vayne Kindred Akshan Belveth Jinx Lucian Aphelios Samira','crit','onhit'],
 ['Seraphine Sona Karma Nami Janna Lux Morgana Milio Ivern Soraka Zilean Yuumi Renata','utility','ap'],
 ['Vi JarvanIV Poppy Rengar Hecarim Pantheon Sion RekSai Garen Kled Yorick Riven Jayce Briar Aatrox Kayn Nocturne MonkeyKing XinZhao','bruiser','lethality'],
 ['Malphite Gragas Amumu Zac Maokai Galio Nunu Chogath Alistar Blitzcrank Rammus Nautilus Sejuani Shen TahmKench Singed Diana Swain Sylas','tank','ap'],
 ['Shaco Twitch Irelia Katarina Ezreal Varus Kaisa KogMaw Kayle Jax Shyvana Volibear Udyr Nasus Warwick Teemo Kennen Bard TwistedFate Neeko Zeri Corki MissFortune Nidalee Leblanc Thresh Lulu Smolder Tristana','ad','ap']
])for(const id of ids.split(' '))pairs[id]=[a,b];
export function pairFor(foe){
 const {id,build}=foe;
 const base=CHAMPS[id],has=k=>base.t.includes(k);
 let keys=pairs[id]||(has('P')&&has('F')?['utility','tank']:has('F')?['bruiser','tank']:base.dmg==='x'?['ad','ap']:base.dmg==='m'?['burst','burn']:has('R')?['crit','onhit']:['bruiser','lethality']);
 if(build!=='auto'&&!keys.includes(build))keys=[...keys,build];
 return keys;
}
export const knownPair=id=>!!pairs[id];
export function pathTraits(id,build,dmg,t){
 // Conditional skill damage stays mixed even when the purchased stat is one-sided.
 if(build==='ap'&&id==='Irelia')return {dmg:'x',t:'DCMBV'};
 if(build==='ap'&&id==='Twitch')return {dmg:'m',t:'LSBW'};
 if(build==='ap'&&id==='Katarina')return {dmg:'m',t:'DBM'};
 if(['ad','onhit'].includes(build)&&id==='Katarina')return {dmg:'x',t:'DABM'};
 if(['ad','onhit'].includes(build)&&id==='Irelia')return {dmg:'p',t:'DAVMC'};
 const edit=(remove,add='')=>{t=[...new Set([...t].filter(k=>!remove.includes(k)).concat([...add]))].join('')};
 if(build==='burst'||build==='burn'){
  const ap=pathTraits(id,'ap',dmg,t);
  t=ap.t;
  if(build==='burn')edit('B','W');else edit('W','B');
  return {dmg:ap.dmg,t};
 }
 if(build==='hp'){edit('R','FH');return {dmg,t}}
 if(build==='bruiser'){edit('R','F');return {dmg,t}}
 if(build==='utility'){edit('RBA','P');return {dmg,t}}
 if(build==='tank'){edit('BRA','F');return {dmg,t}}
 if(build==='hybrid'){edit('R');return {dmg:'x',t}}
 if(build==='onhit'){edit('RB','A');return {dmg:'x',t}}
 if(build==='crit'){edit('WFH','AR');return {dmg:'p',t}}
 if(build==='lethality'){edit('WRFH',id==='Shaco'?'BA':'B');return {dmg:'p',t}}
 if(build==='ad'){
  edit('RW',['Shaco','TwistedFate','Neeko','Kennen','Katarina','Bard','Leblanc','Nidalee','Thresh'].includes(id)?'A':'');
  return {dmg:splitAD.has(id)?'x':'p',t};
 }
 if(build!=='ap')return {dmg,t};
 if(id==='Shaco')return {dmg:'m',t:'BIMCQWS'};
 if(artillery.has(id))edit('FHRAD','L'+(id==='KogMaw'||id==='MissFortune'||id==='Nasus'?'W':'B'));
 else if(magicBurst.has(id))edit('FHRA','B');
 else edit('R');
 return {dmg:hybridAP.has(id)?'x':'m',t};
}
export function pathAdvice({id,build,dmg}){
 if(build==='hp')return 'This target is investing in health. Check how often you actually hit them. The longer your passive stays in range, the stronger the case for Liandry’s.';
 if(id==='Caitlyn'&&build==='crit')return 'Check whether she lands several crits as you close in. Randuin’s reduces those hits. Save its slow until you reach her after her net recoil.';
 if(id==='Caitlyn'&&build==='lethality')return 'If Q and R do most of the damage, armor still helps but crit reduction loses value. With Zhonya’s, time stasis just before Ace in the Hole hits.';
 if(build==='burn')return 'Watch for repeated spell damage and lingering burns. Magic resistance lasts through repeated hits that can keep a shield from recharging.';
 if(build==='burst')return 'Save W for the opening spell combo. If it takes most of your health, consider a magic shield before the next fight.';
 const attack=['ad','onhit','crit'].includes(build);
 if(id==='Twitch'){
  if(build==='ap')return 'His E adds magic damage per stack, but poison deals true damage. Use W before he cashes in stacks. Check your recap before stacking MR.';
  if(attack)return 'Watch for the stealth opener and repeated shots during R. Armor helps against those attacks. Save W for his follow-up E.';
 }
 if(id==='Irelia'){
  if(build==='ap')return 'Her E and R deal magic damage, but a charged W still deals physical damage even with AP. Dodge the blades and save W for the spell that lands.';
  if(attack)return 'Her Q and basic attacks reward armor, but a stacked passive adds magic damage. Fight away from low-health minions so she has fewer resets.';
 }
 if(id==='Katarina'){
  if(build==='ap')return 'Her daggers threaten magic burst. Step off the dagger and save your E to interrupt Death Lotus. Prioritize MR if her combo is the main danger.';
  if(attack)return 'Her ultimate can deal both physical and magic damage and apply on-hit effects. Interrupt it with E. Check the damage split before buying more armor.';
 }
 if(id==='Shaco'){
  if(build==='ap')return 'Sweep boxes before an objective and move away from the clone before it explodes. Magic resist helps with both. Tenacity shortens the fear.';
  if(['ad','lethality','crit'].includes(build))return 'Armor helps against his first attack from stealth. His dagger still deals magic damage, especially when you’re low. Shield before the finisher.';
 }
 if(build==='burst'||build==='burn'){
  const ap=pathTraits(id,'ap',dmg,t);
  t=ap.t;
  if(build==='burn')edit('B','W');else edit('W','B');
  return {dmg:ap.dmg,t};
 }
 if(build==='hp'){edit('R','FH');return {dmg,t}}
 if(build==='bruiser'){edit('R','F');return {dmg,t}}
 if(build==='utility'){edit('RBA','P');return {dmg,t}}
 if(build==='utility')return 'Watch who receives their protection. Weigh the carry’s damage more heavily and check whether R can separate the two.';
 if(build==='bruiser')return 'Plan for sustained contact. If they also buy health, a longer fight lets you keep Liandry’s burning.';
 if(build==='tank')return 'Expect a longer fight. Check for health purchases before choosing Liandry’s and magic resist before choosing penetration.';
 if(build==='crit')return 'Consider Randuin’s if critical hits are a major part of your death recap. Check who is actually hitting you.';
 if(build==='onhit')return 'On-hit effects can deal magic or physical damage. Steelcaps reduce basic attack damage, but some on-hit damage gets through.';
 if(build==='lethality')return 'Armor helps against physical burst. The Steelcaps passive matters less if most damage comes from spells.';
 if(dmg==='x')return 'Expect mixed damage. Check which hits are costing you health before committing to armor or magic resist.';
 if(build==='ap'&&artillery.has(id))return 'Watch for magic poke before a fight. Approach from a side angle and save W for the spell that could force you out.';
 if(build==='ap'&&magicBurst.has(id))return 'Respect an early magic combo. AP purchases can make this target easier to kill after their engage.';
 return dmg==='m'?'Expect more magic damage. Check your recap for one big combo versus repeated hits before choosing an MR item.':'Expect physical damage. Armor helps against physical spells and attacks. Steelcaps gain extra value when basic attacks keep landing.';
}
