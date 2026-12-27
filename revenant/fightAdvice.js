import {ITEMS,bootKeys,firstKeys} from './engine.js';
import {profileFor} from './opponents.js';
import {preview} from './options.js';

const names=xs=>xs.slice(0,2).map(x=>x.name).join(' and ');
const short={
 ryl:'Rylai’s',rocket:'Rocketbelt',liand:'Liandry’s',dusk:'Dusk and Dawn',gun:'Gunblade',rift:'Riftmaker',
 steel:'Steelcaps',merc:'Mercury’s Treads',swift:'Swifties',sorc:'Sorcerer’s Shoes',blood:'Bloodletter’s',void:'Void Staff',
 zhon:'Zhonya’s',rand:'Randuin’s',force:'Force of Nature',vis:'Spirit Visage',jak:'Jak’Sho',cap:'Deathcap',
 dead:'Dead Man’s Plate',kaenic:'Kaenic Rookern',unend:'Unending Despair',morello:'Morello',thorn:'Thornmail',plate:'Hexplate'
};
const name=k=>short[k]||ITEMS[k][0];
const defense=new Set(['jak','vis','force','kaenic','banshee','abyss','unend','dead','zhon','rand','thorn']);
const instead={
 rift:'Riftmaker helps you survive longer.',
 dusk:'Dusk and Dawn needs repeated attacks.',
 gun:'Gunblade slows one target once per cast.',
 liand:'Liandry’s burns health but won’t slow a chase.',
 rocket:'Rocketbelt closes a gap once.',
 plate:'Hexplate rewards an isolated duel.',
 cap:'Deathcap adds damage without control.'
};

// Use the same threats, builds and teammates as Standard. Conditions describe
// visible events to watch for. They never add a flag, guess a lead or edit a draft.
export function peelTarget(p){
 const {them,us}=p.teams;
 const carry=us.back.includes(us.star)?us.star:us.back[0];
 const candidates=[...them.dive,...them.engage.filter(x=>x.has('F')),...them.front.filter(x=>!x.has('L'))];
 const threat=candidates.find(x=>!['Olaf','MasterYi','Yuumi'].includes(x.id));
 return carry&&threat?{carry,threat}:null;
}

function peelTip(x,s){
 const timing={
  Garen:'Garen clears slows with Q. Keep your passive on him to slow him again after Q.',
  Nocturne:'After Paranoia, wait out his spell shield. Slow his chase and pull him away with E.',
  Renekton:'Wait for his second dash. Slow his follow-up so your carry can step away.',
  Irelia:'Stay near your carry. Reapply the slow after Q resets run out.',
  Katarina:'Save E to interrupt Death Lotus. The slow helps after she lands, but cannot stop a blink.',
  Shaco:'Slow him when he reappears. Save E for the real Shaco.',
  Kayn:'Stay beside your carry and reapply the slow when Kayn exits R.',
  Sion:'Wait for his unstoppable charge to end. Slow him as he tries to follow up.',
  Malphite:'You cannot slow his ultimate. Slow him after he lands so your carry can get clear.',
  Warwick:'Slow his approach and save E to interrupt his ultimate after he lands.',
  Vi:'You cannot stop her charge during R. Slow her follow-up once she lands.',
  Hecarim:'Reapply the slow with your passive as he runs past you. Save E until his charge ends.'
 };
 return timing[x.id]||'Tag '+x.name+' '+profileFor(x,s).when+'. Repeated slows give your carry room to move.';
}

export function fightAdvice(s,p,k){
 const rows=[], {a,path,owned,first,burn,teams}=p;
 if(!a.foes.length||owned.includes(k)||!path.includes(k))return rows;
 const opening=k===first, main=opening||k===p.next;
 const limit=main&&!bootKeys.includes(k)?2:1;
 const later=path.slice(path.indexOf(k)+1).filter(id=>!owned.includes(id)&&!bootKeys.includes(id));
 const slot=later[0];
 const available=(base,other)=>base&&other&&base!==other&&path.includes(base)&&!owned.includes(base)&&!owned.includes(other)&&(!path.includes(other)||path.indexOf(other)>path.indexOf(base));
 // A comparison can either explain keeping the current priority or preview
 // a legal change. Never offer an owned item, a duplicate or an earlier purchase.
 function add(base,other,trigger,why,keep=false){
  if(rows.length>=limit||!available(base,other)||rows.some(r=>r.other===other||r.trigger===trigger))return;
  if(!preview(s,p,base,other))return;
  const onPath=path.includes(other);
  const action=keep?'Keep '+name(base)+(onPath?' before ':' over ')+name(other):name(other)+(onPath?' before ':' over ')+name(base);
  rows.push({base,other,trigger,why,keep,action,show:keep?base:other});
 }
 const byRole=(list,pred)=>list.find(x=>x.fed&&pred(x))||list.find(x=>x.i===3&&pred(x))||list.find(pred);
 const auto=byRole(a.foes,x=>x.has('A')&&x.dmg==='p'&&x.build!=='lethality');
 const crit=a.foes.find(x=>x.build==='crit')||byRole(a.foes,x=>x.has('R')&&x.dmg!=='m'&&!['lethality','onhit'].includes(x.build));
 const cc=a.foes.find(x=>profileFor(x,s).cc);
 const poke=teams.them.poke[0]||teams.them.range[0]||a.en('L')[0];
 const repeat=a.magic.find(x=>x.has('W')&&x.i!==4)||a.magic.find(x=>x.has('W'));
 const burst=a.magic.find(x=>x.has('B'))||a.magic[0];
 const phys=a.physical.find(x=>x.build==='lethality')||a.physical.find(x=>x.has('B'));
 const slow=a.foes.find(x=>profileFor(x,s).slow);
 const front=a.foes.filter(x=>burn.ids.includes(x.id));
 const sponge=front[0]||teams.them.front[0];
 const pen=a.mages.length||a.peel||a.gold<0?'blood':'void';
 const peeled=peelTarget(p);
 if(bootKeys.includes(k)){
  if(cc&&k!=='merc')add(k,'merc','If '+cc.name+'’s '+profileFor(cc,s).cc+' costs you W','Tenacity lets you respond sooner.'+(profileFor(cc,s).immune?' It won’t shorten the '+profileFor(cc,s).immune+'.':' Armor cannot shorten the control.'));
  if(auto&&k!=='steel')add(k,'steel','If '+auto.name+' keeps landing basic attacks','Steelcaps reduce those hits. Check how much time you lose to crowd control before giving up your current boots.');
  if(slow&&k!=='swift')add(k,'swift','If '+slow.name+' keeps slowing you','Slow resistance helps against '+profileFor(slow,s).slow+'. It does nothing against stuns or roots.');
  if(burst&&k!=='merc')add(k,'merc','If '+burst.name+'’s magic damage forces you out','Magic resistance softens the approach. Tenacity only helps against eligible crowd control.');
  return rows;
 }
 if(peeled&&(k==='ryl'||firstKeys.includes(k)||k==='plate'||k==='cap')){
  const {carry,threat}=peeled;
  const protectBurn=opening&&k==='liand'&&burn.rush&&slot&&firstKeys.includes(slot)&&slot!=='ryl';
  const prior=k==='ryl'&&path.slice(0,path.indexOf(k)).reverse().find(x=>firstKeys.includes(x)&&!owned.includes(x)&&!(x==='liand'&&burn.rush));
  const base=prior||(protectBurn?slot:k);
  const keep=base==='ryl';
  const other=keep?[...later.filter(x=>firstKeys.includes(x)),'rift','dusk','rocket'].find(x=>available(k,x)):'ryl';
  const cost=instead[keep?other:base]||'';
  add(base,other,'If '+threat.name+' gets to '+carry.name,peelTip(threat,s)+(cost?' '+cost:''),keep);
 }
 if(!opening&&['blood','void'].includes(k)&&sponge){
  if(k==='blood')add(k,'void','If you usually fight '+sponge.name+' alone in R','Void Staff gives immediate penetration. Bloodletter’s takes repeated hits and your allies cannot help inside R.');
  else if(a.mages.length)add(k,'blood','If '+names(a.mages)+' can focus '+sponge.name+' with you','Bloodletter’s reduces magic resistance for everyone hitting that target. Void Staff only helps you.');
 }
 const offense=firstKeys.includes(k)||['cap','plate'].includes(k);
 const flex=opening?slot:k;
 if(offense&&sponge&&burn.later&&flex){
  const targets=front.length>1?front.slice(0,2).map(x=>x.name).join(' or '):sponge.name;
  const why=pen==='blood'?'Lower the target’s magic resistance for '+(a.mages.length?'yourself and '+names(a.mages):'your whole team')+' on repeated hits.':'Void Staff gives immediate penetration against their magic resistance, even alone in R.';
  add(flex,pen,'If '+targets+' starts buying magic resistance',why+(flex==='rift'?' Keep Riftmaker earlier if you need healing.':''));
 }
 if(['thorn','morello'].includes(k)){
  const healer=a.foes.find(x=>profileFor(x,s).heal)||a.en('V')[0];
  if(healer&&k==='thorn')add(k,'morello','If '+healer.name+' heals without attacking you','Your passive can apply the healing cut directly. Thornmail relies on being hit by that champion’s attacks.');
  else if(healer&&healer.has('A'))add(k,'thorn','If '+healer.name+' repeatedly attacks you','Thornmail adds armor and cuts healing on the attacker. Stay with Morello if you need to tag someone else.');
 }
 if(['vis','force','kaenic','banshee','abyss','jak'].includes(k)){
  if(k!=='kaenic'&&burst)add(k,'kaenic','If '+burst.name+'’s magic burst decides the fight','Kaenic’s shield can absorb magic damage immediately. '+(['Velkoz','Ahri','Chogath','Twitch'].includes(burst.id)?'True damage bypasses it.':'Repeated poke can strip it early.'));
  if(k!=='force'&&repeat)add(k,'force','If '+repeat.name+' keeps hitting you with magic damage','Repeated hits stack Force of Nature. A one-time shield may be gone before you reach melee range.');
 }
 if(defense.has(k)){
  if(k==='zhon'&&crit&&available('rand','zhon'))add('rand','zhon','If '+crit.name+' keeps landing critical strikes','Randuin’s protects you through repeated hits. Zhonya’s buys time against a single combo.',true);
  if(crit&&k!=='rand')add(k,'rand','If '+crit.name+' builds crit and gets several attacks off','Randuin’s reduces repeated critical strikes and can slow a nearby attacker. Check for crit items first.');
  if(phys&&k!=='zhon')add(k,'zhon','If '+phys.name+' wins with one combo','Time stasis to avoid the key hit. Repeated attacks after stasis are the trade-off.');
  if(repeat&&k!=='force')add(k,'force','If '+repeat.name+' wears you down with magic damage','Force of Nature builds resistance and movement speed as the hits continue.');
 }
 if(offense&&flex){
  if(repeat)add(flex,'force','If '+repeat.name+(repeat.id==='Azir'?'’s soldiers wear you down':' wears you down with magic damage'),'Repeated magic hits stack resistance and speed.'+(flex==='rift'?' Riftmaker needs four seconds in combat before it heals.':' This gives you time to close the gap.'));
  if(crit)add(flex,'rand','If '+crit.name+' builds crit and keeps hitting you','Reduce repeated crits and use the active to slow nearby attackers. Look for crit items before committing.');
  if(burst)add(flex,'kaenic','If '+burst.name+' takes most of your health in one combo','Kaenic’s shield absorbs magic damage before you can build up W. It needs time away from magic damage to return.');
  if(phys)add(flex,'zhon','If '+phys.name+' bursts you before your next Q','Stasis can dodge a key hit and buy time for cooldowns. It also costs time inside your R.');
 }
 if(offense&&poke&&!a.peel&&!teams.exposed&&!a.on('kite')&&!a.on('slow')&&!a.on('cc')){
  add(k,'rocket','If '+poke.name+' stays outside E range','Rocketbelt helps you reach the first hit. Rylai’s only slows once you connect.');
 }
 if(offense&&sponge&&burn.later&&!a.on('short')&&!a.on('lowhp'))add(k,'liand','If '+sponge.name+' stacks health and stays close','A larger health bar increases each burn tick. Repeated passive hits refresh it while you stay in range.');
 if(offense&&sponge&&!a.on('short'))add(k,'rift','If you stay on '+sponge.name+' but lose the long trade','Riftmaker adds healing after four seconds. Choose it when staying alive matters more than the initial hit.');
 return rows;
}
