import {matchups as stats} from './results.js?v=2';
import {laneData,options} from './evidence.js';
import {levels,readRatings,threatProfile} from '../revenant/threats.js';

// Comparisons are unadjusted. Use a sampling guard and a practical margin.
// The score is never interpreted as a probability or an item effect.
export function compareRows(a,b){
 if(!a||!b)return null;
 const [[x,n],[y,m]]=[a,b];
 if(!(n>0&&m>0))return null;
 const gap=x-y,margin=1.96*Math.sqrt(x*(100-x)/n+y*(100-y)/m);
 const enough=Math.min(n,m)>=1000;
 return {gap,margin,enough,signal:enough&&Math.abs(gap)>Math.max(.75,margin+.1)?Math.sign(gap):0}
}
export const flags={reach:'Can’t reach carries',burst:'Dying to burst',stick:'Targets escape',cc:'Crowd control',brawl:'Long fights',hp:'High health',mr:'Target has MR',heal:'Heavy healing',anti:'Ally cuts healing',auto:'Basic attacks',poke:'Poked down',safe:'Safe to stack',slow:'Repeated slows',shield:'Spell catches',dive:'Getting dived'};
export const defaults={threats:{},watch:'',form:'auto',flags:[],damage:'auto',recap:null,seal:-1,mrValue:null,parts:[],swaps:{},early:'auto',starter:'auto',summoner:'auto',secondary:'auto',flex:'auto',river:'unknown',wave:'neutral',window:'ready',energy:'high',vision:'auto',quest:false};
export const footwear=['sorc','steel','merc','swift'];
export const outputItems=['gun','storm','rocket','lich','shadow','zhon','cap','void','banshee','rift','liand','mejais','morello',...footwear];
export const openerSet=['gun','storm','rocket','lich','rift','liand'];
export const extraItems={
 swift:['Boots of Swiftness',1000,'Slow resistance and movement help with repeated slows. You give up combat stats and magic penetration.'],
 rod:['Needlessly Large Rod',1200,'Large AP component. Builds toward Deathcap, Shadowflame, Hourglass and Banshee’s Veil.'],
 wand:['Blasting Wand',850,'AP toward Lich Bane, Void Staff or Morellonomicon.'],
 sword:['Long Sword',350,'A step toward Vampiric Scepter. Prefer an AP component when the lane needs stronger spell damage.'],
 ruby:['Ruby Crystal',400,'Health for a longer trade or to survive the first rotation.'],
 seekers:['Seeker’s Armguard',1600,'Armor and a single use of stasis on the way to Hourglass.'],
 jewel:['Blighting Jewel',1100,'Percentage penetration component for Void Staff.'],
 guise:['Haunting Guise',1300,'Health and AP for extended fights.'],
 ashes:['Fated Ashes',900,'A burn component for Liandry’s Torment.'],
 verdant:['Verdant Barrier',1600,'Magic resistance and spell protection toward Banshee’s Veil.'],
 fiend:['Fiendish Codex',850,'Ability haste and AP for Riftmaker.'],
 sheen:['Sheen',900,'A spellblade component. Weave passive attacks between spells.'],
 gem:['Kindlegem',800,'Health and haste for Rocketbelt or Morellonomicon.'],
 mote:['Glowing Mote',250,'A small ability haste component.']
};
export const recipes={
 gun:['alt','vamp','tome'],storm:['alt','aether'],rocket:['alt','gem','ruby'],lich:['sheen','aether','wand'],
 shadow:['alt','rod'],zhon:['seekers','rod'],cap:['rod','rod'],void:['jewel','wand'],banshee:['verdant','rod'],
 rift:['guise','fiend'],liand:['guise','ashes'],mejais:['seal'],morello:['orb','wand','gem'],
 sorc:['boot'],steel:['boot','cloth'],merc:['boot','nullm'],swift:['boot'],
 alt:['tome','tome'],vamp:['sword'],aether:['tome'],orb:['tome'],seekers:['cloth','tome','tome'],
 jewel:['tome'],guise:['tome','ruby'],ashes:['tome'],verdant:['nullm','tome','tome'],fiend:['tome','mote'],sheen:['mote'],gem:['ruby','mote']
};
export const components=[...new Set(Object.values(recipes).flat())].filter(k=>k!=='seal');
const uniq=a=>[...new Set(a)];
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
export function normalize(s,a){
 const enemy=a.draft.slice(5).filter(Boolean);
 const d=structuredClone(defaults);
 const allow=(key,opts)=>{if(opts.includes(s[key]))d[key]=s[key]};
 allow('form',['blue','red']);allow('damage',['magic','physical']);allow('watch',enemy);
 allow('starter',['ring','shield']);allow('summoner',['Teleport','Ignite']);allow('secondary',['bone','second']);
 allow('flex',['move','adaptive']);allow('early',['flat','scale','ten']);allow('river',['safe','danger']);
 allow('wave',['crash','in','out']);allow('window',['spent']);allow('energy',['low']);allow('vision',['sixth','memento']);d.quest=s.quest===true;
 d.threats=readRatings({draft:a.draft,threats:s.threats,fed:s.priority});
 if(Array.isArray(s.flags))d.flags=uniq(s.flags.filter(k=>typeof k==='string'&&Object.hasOwn(flags,k)));
 if(Number.isInteger(s.mrValue)&&s.mrValue>=0&&s.mrValue<=500)d.mrValue=s.mrValue;
 if(Array.isArray(s.recap)&&s.recap.length===3&&s.recap.every(x=>Number.isInteger(x)&&x>=0&&x<=100000)&&s.recap.some(Boolean))d.recap=s.recap;
 if(Number.isInteger(s.seal))d.seal=clamp(s.seal,-1,a.owned.includes('mejais')?25:10);
 if(a.owned.includes('mejais'))d.seal=Math.max(d.seal,0);
 if(Array.isArray(s.parts)){
  const room=6-a.owned.length;
  if(room===0&&!a.owned.includes('mejais'))d.seal=-1;
  const slots=room-Number(d.seal>=0&&!a.owned.includes('mejais'));
  d.parts=s.parts.filter((k,i)=>components.includes(k)&&(k!=='boot'||s.parts.indexOf(k)===i&&!a.owned.some(x=>footwear.includes(x)))).slice(0,Math.max(0,slots));
 }
 for(const [position,k]of Object.entries(s.swaps||{}))if(/^[0-5]$/.test(position)&&outputItems.includes(k))d.swaps[position]=k;
 if(s.mr===true&&!d.flags.includes('mr'))d.flags.push('mr');
 if(s.heal===true&&!d.flags.includes('heal'))d.flags.push('heal');
 return Object.assign(a,d,{priority:'',mr:false,heal:false});
}

export function loadout(s,profile,draft){
 const mid=s.draft[7],r=options[mid]||{},st=stats[mid]?.starts,baseline=laneData[mid];
 const starts=compareRows(st?.shield,st?.ring),sustain=compareRows(r.second,r.bone),shards=compareRows(r.flat,r.scale);
 const poker=profile.kind==='poke'||['Vex','Leblanc','Annie','Aurora','Kennen','Malzahar','Akshan','Azir'].includes(mid);
 const short=['burst','duel'].includes(profile.kind),long=profile.kind==='heavy';
 const tough=draft.filter(heavy).length>=3;
 const key=s.keystone||(tough&&(long||profile.kind==='duel')?'Conqueror':'electro');
 const start=s.starter!=='auto'?s.starter:starts?.signal?starts.signal>0?'shield':'ring':poker?'shield':'ring';
 const rune=s.secondary!=='auto'?s.secondary:sustain?.signal?sustain.signal>0?'second':'bone':poker||long||!short?'second':'bone';
 const resolve=rune==='second'?'Second Wind':'Bone Plating';
 const earlyRisk=short||poker&&baseline?.[4]>=500&&baseline[1]<-150;
 const shard=s.early!=='auto'?s.early:earlyRisk&&shards?.signal===1?'flat':'scale';
 const move=compareRows(r.move,r.adaptive),scout=compareRows(r.sixth,r.memento);
 // Preserve the default unless the mechanical use also fits this lane.
 const flex=s.flex!=='auto'?s.flex:move?.signal===1&&(poker||short)?'move':'adaptive';
 const vision=s.vision!=='auto'?s.vision:scout?.signal===1?'sixth':'memento';
 const spell=s.summoner!=='auto'?s.summoner:long||['Xerath','Ziggs','Anivia','Hwei','Azir','Viktor','Orianna'].includes(mid)?'Teleport':'Ignite';
 const runes=key==='electro'?['Electrocute','Sudden Impact',vision==='sixth'?'Sixth Sense':'Grisly Mementos','Ultimate Hunter']:['Conqueror','Triumph','Legend: Haste','Last Stand'];
 const startWhy=s.starter!=='auto'?'Your starting item override is active.':starts?.signal?
  (start==='shield'?'Shield led Ring':'Ring led Shield')+' by '+Math.abs(starts.gap).toFixed(1)+' points in the observed matchup. '+(start==='shield'?'Recover between hits.':'Look for a short damage trade.') :
  poker?'Shield helps you recover between ranged hits.':'Ring supports early spell damage and two potions.';
 return {vision,move,scout,start,key,resolve,rune,earlyRisk,spell,runes,shard,flex,starts,sustain,shards,startWhy,poker,baseline};
}
const heavy=x=>x.t.includes('F')||['tank','hp','bruiser'].includes(x.build);
const tags=(x,t)=>[...t].some(k=>x.t.includes(k));
const pName=a=>a.map(x=>x.name).join(', ');
const isMagic=x=>x?.dmg==='m', isAD=x=>x?.dmg==='p';
const assassin=['Zed','Talon','Qiyana','Pantheon','Naafiri'];
const gate=['Annie','Lissandra','TwistedFate','Malzahar','Vex','Veigar','Ryze','Galio','Syndra','Fiddlesticks'];
const scores={gun:8,storm:2,rocket:1,lich:1,rift:1,liand:1};
const sorted=o=>Object.keys(o).sort((a,b)=>o[b]-o[a]);
export function decide(s,data){
 const {mid,foes,allies,setup,live,op,profile}=data;
 const inputs=new Set(live?s.flags:[]),on=k=>inputs.has(k)||live&&s[k]===true;
 const ratings=live?readRatings({draft:s.draft,threats:s.threats,fed:s.priority}):{};
 for(const f of foes){
  const level=ratings[f.id];
  Object.assign(f,{level,weight:([1,1.1,1.45,1.3,.75][f.slot])*(levels[level]?.weight??1)});
 }
 const {carry,focus,summary}=threatProfile(foes);
 const ranked=[...foes].sort((a,b)=>b.weight-a.weight);
 const priority=carry||ranked.find(f=>f.level==='big')||ranked.find(f=>f.level==='medium');
 const threat=priority||ranked.find(f=>f.weight>0);
 const front=foes.filter(heavy),cc=foes.filter(x=>x.cc),slow=foes.filter(x=>x.slow),heal=foes.filter(x=>x.heal);
 const physicalThreats=foes.filter(isAD),ap=foes.filter(isMagic);
 const autos=foes.filter(x=>x.weight&&tags(x,'AR')&&!['lethality','burn','burst'].includes(x.build)),divers=foes.filter(x=>x.weight&&tags(x,'DE'));
 const behind=live&&s.gap==='behind',ahead=live&&s.gap==='ahead';
 const explicitFront=live&&s.focus==='front',explicitCarry=live&&s.focus==='carry';
 const frontline=explicitFront||!explicitCarry&&(front.length>=3&&(!setup.length||on('hp')||on('brawl'))||on('hp')&&on('brawl')||front.some(f=>f.level==='carry'));
 const reachable=foes.filter(f=>f.weight>0&&heavy(f)===frontline);
 const target=(reachable.length?reachable:ranked.filter(f=>f.weight>0)).sort((a,b)=>targetScore(b)-targetScore(a))[0];
 function targetScore(f){
  return [1,2,4,5,2][f.slot]+(heavy(f)?frontline?5:-5:0)+(f.level==='carry'?8:f.level==='big'?3:f.level==='medium'?1:0)+(f.t.includes('M')?-1:0);
 }
 const recap=live&&s.recap;
 const raw=foes.reduce((out,f)=>{out[0]+=f.weight*(isAD(f)?1:isMagic(f)?0:.5);out[1]+=f.weight*(isMagic(f)?1:isAD(f)?0:.5);return out},[0,0,0]);
 const manual=live?s.damage:'auto';
 const parts=recap|| (manual==='physical'?[1,0,0]:manual==='magic'?[0,1,0]:raw);
 const total=parts.reduce((a,b)=>a+b,0);
 const mix=parts.map(x=>total?x/total:0),[ad,magicShare,pure]=mix;
 const danger=on('burst')||on('dive')||behind||!!focus.length||!!recap;
 const control=cc.length>=3||on('cc')||cc.some(f=>focus.includes(f));
 const spellGate=foes.find(f=>f.weight&&gate.includes(f.id)&&(f.slot===2||focus.includes(f)));
 const threatAD=!!op?.weight&&assassin.includes(mid)&&!isMagic(op);
 const dive=on('dive')||threatAD||divers.length>=3||foes.some(f=>f.weight&&['Vi','Nocturne','JarvanIV','Rengar'].includes(f.id));
 const magic=magicShare>=.6||!!spellGate&&magicShare>=.4;
 const hardCC=control&&(magicShare>.34||on('cc'));
 const defense=on('shield')?'banshee':pure>=.3||threatAD&&!priority&&!recap&&manual==='auto'||on('dive')?'zhon':magic&&(!on('poke')||spellGate)?'banshee':'zhon';
 const bootsScore={sorc:5,steel:0,merc:0,swift:0};
 // Do not count a knockup as a reason to buy tenacity. Damage priority and control are separate.
 if(on('slow')||slow.length>=3)bootsScore.swift+=on('slow')?7:4;
 if(autos.some(f=>f.weight&&focus.includes(f))||on('auto'))bootsScore.steel+=5;
 if(ad>=.6)bootsScore.steel+=3;
 if(on('auto')&&pure<.35)bootsScore.steel+=2;
 if(ad>.44&&autos.filter(x=>x.weight&&isAD(x)).length>=2)bootsScore.steel+=2;
 if(ad>.45&&danger)bootsScore.steel+=1;
 if(magicShare>.55)bootsScore.merc+=3;
 if(magicShare>=.75&&(recap||manual==='magic'))bootsScore.merc+=3;
 if(magicShare>.42&&danger)bootsScore.merc+=2;
 if(hardCC)bootsScore.merc+=3;
 if(on('cc'))bootsScore.merc+=4;
 if(pure>=.35){bootsScore.steel-=3;bootsScore.merc-=3}
 if(ahead&&!focus.length)bootsScore.sorc+=1;
 if(!foes.length&&!live)bootsScore.sorc=6;
 const automaticBoot=sorted(bootsScore)[0],owned=live?[...s.owned]:[];
 const boots=owned.find(k=>footwear.includes(k))||automaticBoot;
 const anti=!on('anti')&&(on('heal')||heal.some(f=>focus.includes(f))||heal.length>=3);
 const brawl=on('brawl')||frontline||!explicitCarry&&front.length>=3&&profile.kind==='heavy';
 const hp=on('hp')||target?.build==='hp'||frontline&&front.some(f=>f.build==='hp');
 const reach=on('reach')||(!setup.length&&foes.filter(x=>x.t.includes('L')).length>=3);
 const mrValue=live?s.mrValue:null;
 const pen=on('mr')||mrValue!==null&&mrValue>=70;
 const gates=!!op?.weight&&profile.kind==='poke'&&!!(op.cc||op.slow);
 const defenseUrgent=on('burst')||on('dive')||on('shield')||behind&&!!priority;
 const commitment=live?s.parts:[];
 const upset=stats[mid]?.slots,gun=upset?.gun?.[0],storm=upset?.storm?.[0];
 const starts={...scores};
 if(gun&&storm&&+storm[1]>=5&&+gun[1]>=5){
  const gap=clamp((gun[0]-storm[0])*.5,-1,1);
  starts.gun+=gap;starts.storm-=gap;
 }
 if(reach)starts.rocket+=on('reach')?9:behind?8.5:4;
 if(on('stick'))starts.gun+=2;
 if(brawl){starts.rift+=4;starts.liand+=2}
 if(frontline&&hp)starts.liand+=6.5;
 if(frontline&&on('brawl')&&!hp)starts.rift+=4.5;
 if(ahead&&!brawl)starts.storm+=2;
 // Stormsurge is a situational earlier completion. Slot shares are rounded.
 // Never derive artificial sample counts from the shares.
 if(on('stick')&&ahead&&!brawl&&storm&&gun&&+storm[1]>=5&&storm[0]>=gun[0])starts.storm+=6;
 if(on('stick')&&commitment.includes('aether'))starts.storm+=5;
 // Purchased parts are evidence of a committed route. Do not abandon progress
 // for a marginal opener change. High-priority access and survival still win.
 if(commitment.includes('vamp'))starts.gun+=2.5;
 if(commitment.includes('aether')){starts.storm+=3;starts.lich+=2}
 if(commitment.includes('sheen'))starts.lich+=7.5;
 if(commitment.includes('ashes'))starts.liand+=8;
 if(commitment.includes('gem'))starts.rocket+=3;
 if(commitment.includes('guise')){starts.rift+=3;starts.liand+=3}
 const planned=sorted(starts)[0],opener=owned.find(k=>openerSet.includes(k))||s.force||planned;
 const safe=live&&s.seal>=8&&!behind&&!on('burst')&&!on('dive')&&(on('safe')||ahead&&!focus.length);
 const earlyDef=danger||threatAD||spellGate&&magic||on('shield');
 const damageOwn=owned.filter(k=>!footwear.includes(k)&&!['mejais','morello','zhon','banshee'].includes(k)).length;
 const rank={shadow:8,storm:5,zhon:6,banshee:2,cap:5.5,void:3,rift:1,liand:1,rocket:0,lich:1,gun:1,morello:-4,mejais:-8};
 if(earlyDef)rank[defense]+=defenseUrgent?18:10;
 if(mrValue!==null&&mrValue<=45&&!on('mr'))rank.shadow+=1;
 // Use a small same-slot adjustment only for alternatives with meaningful share.
 // Defensive purchases are heavily selected by who is already behind.
 const thirdA=upset?.shadow?.[2],thirdB=upset?.storm?.[2];
 if(commitment.includes('seekers'))rank.zhon+=3;
 if(commitment.includes('verdant'))rank.banshee+=5;
 if(commitment.includes('jewel'))rank.void+=6;
 if(commitment.includes('ashes')&&!explicitCarry)rank.liand+=6;
 if(commitment.includes('aether'))rank.storm+=3.2;
 if(commitment.includes('sheen'))rank.lich+=7.5;
 if(dive)rank.zhon+=1.6;
 if(pen)rank.void+=mrValue>=120?18:14;
 if(hp&&frontline)rank.liand+=10;
 if(brawl)rank.rift+=8;
 if(on('stick'))rank.storm+=4;
 if(on('reach'))rank.rocket+=9;
 if(ahead)rank.cap+=1;
 if(safe)rank.mejais=s.seal>=10?13:9.4;
 if(anti)rank.morello=2;
 if(on('poke'))rank.banshee-=1.8;
 if(!danger&&magicShare>.6&&cc.length)rank.banshee+=4;
 const build=[...owned],reasons={};
 const push=k=>{if(k&&!build.includes(k)&&build.length<6&&(!footwear.includes(k)||!build.some(x=>footwear.includes(x))))build.push(k)};
 const hasteBoot=(on('cc')&&boots==='merc'||on('auto')&&boots==='steel'||on('slow')&&boots==='swift'||behind&&danger&&boots!=='sorc'&&on('burst'));
 if(hasteBoot)push(boots);
 if(!damageOwn&&(build.length<5||build.includes(boots)))push(opener);
 push(boots);
 while(build.length<6){
  const weight={...rank},index=build.length;
  if(index===2&&thirdA&&thirdB&&+thirdA[1]>=5&&+thirdB[1]>=5){
   const tilt=clamp((thirdA[0]-thirdB[0])*.35,-.85,.85);
   weight.shadow+=tilt;weight.storm-=tilt;
  }
  for(const id of build)delete weight[id];
  // Only one repeatable burst opener, with situational Rocketbelt as a manual swap.
  if(!on('reach'))delete weight.rocket;
  if(index>=3){weight.cap+=1.9;weight.void+=2.5}
  if(index===5){weight.void+=4;if(anti&&commitment.includes('orb'))weight.morello+=9}
  if(index>=4&&!pen&&mrValue!==null&&mrValue<50)weight.void-=5;
  if(build.includes('banshee')&&!on('dive')&&!on('burst'))weight.zhon-=3;
  if(build.includes('zhon')&&!on('shield'))weight.banshee-=3;
  for(const k of build)delete weight[k];
  const top=sorted(weight)[0];if(!top)break;
  push(top);
 }
 const recommended=[...build];
 for(const [i,k]of Object.entries(s.swaps||{})){
  if(owned.length>+i||!outputItems.includes(k)||footwear.includes(build[i])!==footwear.includes(k)||owned.includes(k))continue;
  const prev=build.indexOf(k);
  if(prev>=0)build[prev]=build[i];build[i]=k;
 }
 const dangerSource=priority||(threatAD?op:null)||foes.find(x=>x.id==='Vi'&&x.weight)||threat;
 const routeBoot=build.find(k=>footwear.includes(k));
 const routeOpener=build.find(k=>!footwear.includes(k));
 const explain={
 gun:'Slow '+((live&&priority?target:op)?.name||'the target')+' before aiming E. The sustain helps repeated trades. Save the active for the moment they can escape.',
 storm:'Save 400 gold compared with Shadowflame. Choose this when a short burst can trigger Stormsurge before the enemy disengages.',
 rocket:reach?'Use the dash to cross the final gap. Start from fog and keep E for their response.':'A short entry dash trades away Gunblade’s slow and sustain.',
 lich:'Weave a passive hit after each cast. Avoid this if you have to leave before basic attacks connect.',
 shadow:'Use the low-health damage on '+(target?.name||'an exposed carry')+' after the first rotation. Delay it when you need stasis or percentage penetration.',
 zhon:'Hold stasis for '+(dangerSource?dangerSource.name+'’s '+dangerSource.threat:'the enemy counterattack')+'. Check where you can exit when it ends.',
 banshee:'Protect the approach against '+(spellGate?.threat||cc[0]?.cc||'a key spell')+'. Flank from fog so incidental poke does not remove the shield.',
 void:pen?'Your target has resistance. Buy percentage penetration before more flat penetration.':'Move earlier when the target buys MR. Flat penetration works better on low resistance per gold spent in many early fights.',
 cap:ahead?'Convert your gold lead into AP after a reliable entry is secured.':'Multiply the AP from existing purchases. Plan a reset for a large rod.',
 sorc:'Keep early damage against low-resistance targets. Upgrade through the mid quest without budgeting for another pair.',
 merc:(magicShare>=.55?'Heavy magic damage. ':'')+(cc.length?'Shortens '+cc.slice(0,2).map(f=>f.name+'’s '+f.cc).join(' and ')+'.':'Buy for MR if spell damage is the main issue.'),
 steel:autos.length?'Repeated attacks from '+pName(autos.slice(0,3))+' make armor useful. Attack reduction has limited value against spell combos.':'Armor helps against physical damage. Its attack passive does little against spells.',
 swift:'Stay in range through '+(slow.length?pName(slow)+' slows':'repeated slows')+'. You give up Sorcerer’s damage.',
 rift:'If '+(pName(front.slice(0,2))||'the enemy frontline')+' forces a long fight, stack its damage by spacing around W.',
 liand:'Keep the burn on '+(pName(front.slice(0,2))||'high-health targets')+' while waiting for a route to the carries. It does not solve high MR.',
 mejais:owned.includes('mejais')?'Protect your stacks. The movement bonus is active from ten stacks.':safe?'You have '+s.seal+' Seal stacks. Upgrade only if you can survive the next fight. The movement bonus needs 10 stacks.':'Keep a low-stack Seal unupgraded. A death costs up to ten Mejai’s stacks.',
 morello:anti?'Buy Orb first. Finish only if you need the slot and allies cannot maintain anti-heal.':'Check allied anti-heal before spending on Grievous Wounds.'
 };
 const next=build[owned.length]||'';
 const drivers=[];
 if(next&&next!==recommended[owned.length])drivers.push('Using your item swap');
 if(earlyDef&&!owned.includes(defense)&&build.includes(defense)){
  const why=on('shield')?'Block the opening spell':on('dive')?'Survive the dive':threatAD&&!priority?'Dodge '+op.name+'’s burst':priority?'Survive '+priority.name+'’s pressure':behind?'Survive the first rotation':'Protect your entry';
  drivers.push(why+' → '+(defense==='zhon'?'Hourglass':'Banshee’s'));
 }
 if(pen&&!owned.includes('void')&&build.includes('void'))drivers.push((mrValue!==null?mrValue+' MR':'Target resistance')+' → Void Staff');
 if(frontline&&hp&&!owned.includes('liand')&&build.includes('liand'))drivers.push('High-health frontline → Liandry’s');
 if(reach&&build.includes('rocket')&&!owned.includes('rocket'))drivers.push('Access to carries → Rocketbelt');
 if(safe&&build.includes('mejais')&&!owned.includes('mejais'))drivers.push(s.seal+' stacks → consider Mejai’s');
 if(anti&&!owned.includes('morello')&&!commitment.includes('orb'))drivers.push('Healing → consider Orb');
 if(routeBoot&&!owned.includes(routeBoot)&&routeBoot===automaticBoot&&routeBoot!=='sorc')drivers.unshift(({merc:hardCC?'Control → Mercs':'Magic damage → Mercs',steel:'Attack pressure → Steelcaps',swift:'Repeated slows → Swifties'})[routeBoot]);
 if(!drivers.length&&next)drivers.push(owned.length?'Next opening → '+(target?.name||'an exposed enemy'):brawl?'Save shroud for an extended fight.':'Short trades in lane, then flank '+(target?.name||'a carry')+'.');
 return {drivers,gates,priority,summary,ranked,threat,front,cc,slow,heal,physicalThreats,ap,autos,divers,behind,ahead,frontline,target,mix,manual,recap,magic,defense,hardCC,boots:routeBoot||boots,automaticBoot,anti,brawl,hp,reach,pen,mrValue,planned,opener:routeOpener||opener,owned,build,recommended,next,explain,safe,earlyDef,rank,startsScore:starts,bootsScore,flags:inputs,jg:foes.find(x=>x.slot===1)}
}


// Equal pre-mitigation damage isolates penetration. Percent sources stack
// multiplicatively, then flat penetration applies. No negative MR from penetration.
export function penetration(mr,shoe='none',otherFlat=0){
 const scale=shoe==='quest'?.92:1,flat=(shoe==='quest'?20:shoe==='sorc'?12:0)+otherFlat;
 const row=(percent,bonus)=>{
  const effective=Math.max(0,mr*scale*(1-percent)-flat-bonus);
  return {effective,damage:100000/(100+effective)};
 };
 return {base:row(0,0),shadow:row(0,15),void:row(.4,0),both:row(.4,15)};
}
