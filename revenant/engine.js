import {CHAMPS as C} from './champions.js';
import {getPath,pathTraits} from './paths.js';
import {automatic,levels,readRatings,threatProfile} from './threats.js';
import {strategy} from './strategy.js';
import {burnRead,gunRead} from './itemFit.js';
import {draftLoadout} from './loadout.js';
import {defense} from './durability.js';
export const roles=['Top','Jungle','Mid','Bottom','Support'];
export const example=[
 ['Jayce','Mordekaiser','Syndra','Aphelios','Pantheon','Renekton','Graves','Ahri','Ashe','Seraphine'],
 ['Yone','Mordekaiser','Zoe','Ezreal','Lux','Darius','Kayn','Vex','Xayah','Sona'],
 ['Ornn','Mordekaiser','Orianna','Jinx','Lulu','DrMundo','Sejuani','Swain','KogMaw','Braum'],
 ['Ornn','Mordekaiser','Syndra','Jinx','Thresh','Darius','Shaco','Kassadin','Sivir','Sona'],
 ['Ornn','Mordekaiser','Syndra','Jinx','Thresh','Irelia','Shaco','Katarina','Twitch','Maokai'],
 ['Gnar','Mordekaiser','Yone','Caitlyn','TahmKench','Aatrox','Nocturne','Azir','Ashe','Velkoz'],
 ['Nasus','Mordekaiser','Zed','AurelionSol','Veigar','Garen','Sion','Chogath','Sivir','Lux']
];
export const fresh=()=>({draft:[...example[0]],phase:'draft',gold:0,watch:'',threats:{},flags:[],owned:[],component:'',force:'',rune:'',form:'auto',damage:'auto',builds:{},observed:{}});
// A single confirmed component is an opening commitment, never a sixth legendary.
// These three recipes had enough independent shop histories to check on fresh players.
export const components={
 ryl:{label:'Giant’s Belt',gold:900,next:'Blasting Wand or Amplifying Tome',tip:'Stick to targets after Q and keep divers off your carries.'},
 dusk:{label:'Sheen',gold:900,next:'Blasting Wand, Kindlegem or Dagger',tip:'Weave attacks between spells. Reassess if you can’t stay in reach.'},
 liand:{label:'Fated Ashes',gold:900,next:'Haunting Guise',tip:'Keep the burn active. Reassess if fights end in one combo.'}
};
export const partFor=s=>s.phase==='live'&&!s.owned.some(k=>!bootKeys.includes(k))&&typeof s.component==='string'&&Object.hasOwn(components,s.component)?s.component:'';
export const costToFinish=(p,key)=>ITEMS[key][1]-(p.component===key?components[key].gold:0);
export const buildToward=(p,key)=>p.component===key?components[key].next:ITEMS[key][4];
export const blank=()=>['','Mordekaiser','','','','','','','',''];
export const ITEMS={
 gun:['Hextech Gunblade',3000,'80 AP · 40 AD · 10% omnivamp','Slow one target for 1.5s to line up E, or use the active as allied control ends. Your Q uses the bonus AD. The trade-off is zero health.','Hextech Alternator · 1,100g'],
 ryl:['Rylai’s Crystal Scepter',2600,'65 AP · 400 health','A damaging ability slows by 30%. Your passive repeatedly refreshes it, giving your carries space. The extra HP raises your maximum W shield by 120.','Blasting Wand · 850g or Giant’s Belt · 900g'],
 rocket:['Hextech Rocketbelt',2650,'60 AP · 350 health · 10 haste','Use the short dash to get into E or R range. It will not put you through a wall. Longer gaps need a flank or allied engage.','Hextech Alternator · 1,100g'],
 dusk:['Dusk and Dawn',3100,'60 AP · 300 health · 20 haste · 20% attack speed','Cast, then weave in an attack to trigger Spellblade. This gives you repeated on-hit damage and healing when you can stay in melee.','Blasting Wand · 850g or Sheen · 900g'],
 liand:['Liandry’s Torment',3000,'60 AP · 300 health','Reapply a burn based on maximum health with your passive. The burn deals magic damage, so high MR calls for a separate answer.','Fated Ashes · 900g'],
 rift:['Riftmaker',3100,'70 AP · 350 health · 15 haste','Stay in champion combat to ramp damage and unlock omnivamp. Its AP conversion rewards building bonus health.','Haunting Guise · 1,300g'],
 merc:['Mercury’s Treads',1250,'20 MR · 30% tenacity','Shortens roots, stuns, charms and fears. Knockups and suppression keep their full duration.','Boots + Null-Magic Mantle · 700g'],
 steel:['Plated Steelcaps',1200,'25 armor · 10% attack damage reduction','Repeated attacks make the passive valuable. The armor also helps against physical spells.','Boots + Cloth Armor · 600g'],
 swift:['Boots of Swiftness',1000,'55 move speed · 25% slow resistance','Reduce the strength of repeatedly applied slows. Switch to Mercs when a root or stun is costing you W.','Boots · 300g'],
 sorc:['Sorcerer’s Shoes',1100,'12 magic penetration','Flat penetration helps burst low-MR targets. Buy only if reaching them and surviving are easy.','Boots · 300g'],
 plate:['Experimental Hexplate',3000,'450 health · 40 AD · 20% attack speed','Gain ultimate haste plus speed after R. Good for repeated duels when you can already cast R. It cannot close the gap before R.','Tunneler · 1,150g'],
 blood:['Bloodletter’s Curse',2900,'65 AP · 400 health · 15 haste','Repeated magic ability hits lower the target’s MR for you and your teammates. Choose this or Void Staff.','Haunting Guise · 1,300g'],
 void:['Void Staff',3000,'95 AP · 40% magic penetration','Immediate personal penetration against MR. Strong in a solo duel if you have enough health already. Mutually exclusive with Bloodletter’s Curse.','Blighting Jewel'],
 cap:['Rabadon’s Deathcap',3500,'130 AP · 30% more AP','Amplify a large AP investment when your damage is already connecting and their magic resist stays low.','Needlessly Large Rod'],
 rand:['Randuin’s Omen',2700,'75 armor · 350 health','Reduces critical strike damage. Activate it after reaching the carry or when peeling an attacker.','Warden’s Mail'],
 zhon:['Zhonya’s Hourglass',3250,'105 AP · 50 armor','Time stasis for the key burst or when exiting R. Darkness Rise keeps ticking if already active, but stasis also spends your duel time.','Seeker’s Armguard · 1,600g'],
 unend:['Unending Despair',2800,'400 health · 50 armor · 15 haste','Every four seconds in combat, it damages nearby champions and heals you based on damage dealt. R isolates a single target. A ranged opponent can stay outside a pulse even inside your R.','Armor and health'],
 dead:['Dead Man’s Plate',2900,'350 health · 55 armor · 4% move speed','Use movement speed and slow resistance to reach a physical threat. You still need an opening against hard control.','Armor and health'],
 kaenic:['Kaenic Rookern',2900,'400 health · 80 MR','Enter combat with a fresh magic shield. Poke can delay its return, so use it against a dangerous opening combo.','Magic resistance and health'],
 force:['Force of Nature',2800,'400 health · 55 MR · 4% move speed','Repeated magic hits build additional magic resistance and speed in prolonged fights.','Magic resistance and health'],
 vis:['Spirit Visage',2700,'400 health · 50 MR · 10 haste','Receive 25% stronger healing and shielding. Get value from W and allied sustain after surviving the first hit.','Spectre’s Cowl'],
 abyss:['Abyssal Mask',2650,'350 health · 45 MR · 15 haste','Nearby enemies take more magic damage. Stay on the same target as allied mages outside R.','Magic resistance and health'],
 jak:['Jak’Sho, The Protean',3200,'350 health · 45 armor · 45 MR','After five seconds in champion combat, bonus armor and MR rise. Works best following another resistance buy.','Armor and magic resistance'],
 banshee:['Banshee’s Veil',3000,'105 AP · 40 MR','A spell shield can deny a single crucial catch. Stay out of poke that would pop it early.','Verdant Barrier'],
 morello:['Morellonomicon',2850,'75 AP · 350 health · 15 haste','Apply 40% Grievous Wounds with magic damage to the champion receiving healing. Hold Orb until you need a slot or the other stats.','Oblivion Orb · 800g'],
 thorn:['Thornmail',2450,'150 health · 75 armor','An attacker receives 40% Grievous Wounds after hitting you. Only reliable if the enemy you want to debuff attacks you.','Bramble Vest · 800g'],
};
export const bootKeys=['steel','merc','swift','sorc'];
export const firstKeys=['gun','ryl','dusk','rocket','liand','rift'];
export const flags={
 safe:'Safe flank',peel:'Need to peel',gap:'Can’t get in',kite:'Getting kited',stick:'Landing autos',burst:'Dying to burst',brawl:'Long fights',short:'Short fights',area:'Hitting multiple targets',hp:'Stacking HP',lowhp:'Little bonus HP',mr:'Stacking MR',crit:'Heavy crit',heal:'Heavy healing',anti:'Ally covers healing',duel:'Playing around R',slow:'Repeated slows',cc:'Chain CC',auto:'Enemy autos me'
};
export const trees={
 scale:['Sorcery','Transcendence','Gathering Storm','Scaling','Haste buys more Q and W casts. Gathering Storm rewards a quiet early game and longer matches.'],
 speed:['Sorcery','Nimbus Cloak','Celerity','Chase','Casting a summoner spell gives you a speed burst. Celerity helps you stay on a target through its movement tools.'],
 river:['Sorcery','Celerity','Waterwalking','River fights','Movement speed and extra power in river favor early contests for Scuttle and dragons.'],
 tank:['Resolve','Conditioning','Revitalize','Frontline','Conditioning adds both resistances at 12 minutes. Revitalize strengthens W and incoming healing.'],
 invade:['Resolve','Bone Plating','Revitalize','Early duels','Reduce follow-up hits in an early champion combo and get more out of W. Ranged poke can waste Bone Plating.'],
 shield:['Resolve','Shield Bash','Revitalize','Melee trades','Shield with W, then land a basic attack. Choose this if you consistently fight at melee range.'],
 hunt:['Domination','Cheap Shot','Ultimate Hunter','Play for R','Damage after your pull or an allied stun can trigger Cheap Shot. Unique takedowns help bring R back sooner.'],
 active:['Inspiration','Cash Back','Cosmic Insight','Active items','Get gold back on legendary purchases and haste for summoner spells and item actives such as Gunblade.'],
 stick:['Inspiration','Cash Back','Approach Velocity','Ally setup','Move faster toward movement-impaired enemies. Rylai’s lets you trigger it yourself after contact.']
};
export const runeLabel=k=>({LegendHaste:'Legend: Haste',CashBack:'Cash Back',ApproachVelocity:'Approach Velocity',LastStand:'Last Stand',Scaling:'Scaling health',Tenacity:'Tenacity',Adaptive:'Adaptive force',Flat:'Health',Move:'Move speed'})[k]||k.replace(/([a-z])([A-Z])/g,'$1 $2');
export const defaults=['Conqueror','Triumph','LegendHaste','LastStand'];
export const incompat=(a,b)=>a===b||[bootKeys,['blood','void']].some(g=>g.includes(a)&&g.includes(b));
const unique=ar=>[...new Set(ar.filter(Boolean))];
const list=(ar,def='their carries',lim=2)=>{const a=ar.slice(0,lim).map(x=>x.name);return a.length?a.join(' and '):def};
export function assess(s,live=false){
 const u=live&&s.phase==='live',on=k=>u&&s.flags.includes(k);
 const ratings=u?readRatings(s):{};
 const make=(id,i,enemy=false)=>{
   if(!id||!C[id])return null;
   let {name,dmg,t}=C[id];
   if(id==='Kayn')t=u&&s.form==='red'?'FDKHVM':u&&s.form==='blue'?'DMQB':'DMQK';
   const build=enemy?getPath(s,id,u):'auto';
   ({dmg,t}=pathTraits(id,build,dmg,t));
   const level=enemy?ratings[id]||'':'';
   const {rank,weight:multiplier}=levels[level]||automatic;
   const baseWeight=(i===4?0.65:1)*(build==='tank'?0.65:build==='utility'?0.5:1);
   const weight=baseWeight*multiplier, fed=level==='big'||level==='carry';
   return {id,i,name,dmg,t,level,rank,fed,weight,baseWeight,build,has:k=>t.includes(k)};
 };
 const allies=s.draft.slice(0,5).map((id,i)=>make(id,i)).filter(a=>a&&a.id!=='Mordekaiser');
 const foes=s.draft.slice(5).map((id,i)=>make(id,i,true)).filter(Boolean).sort((a,b)=>b.rank-a.rank);
 const {focus,carry,summary}=threatProfile(foes);
 const fed=focus.length===1?focus[0]:null;
 // A green rating removes offensive pressure. Still respect their stuns,
 // slows and bodies in front of the carry.
 const offense=foes.filter(x=>x.level!=='none');
 const en=k=>('ARWB'.includes(k)?offense:foes).filter(a=>a.has(k)),n=k=>en(k).length,al=k=>allies.filter(a=>a.has(k));
 const magic=offense.filter(a=>a.dmg==='m'),physical=offense.filter(a=>a.dmg==='p');
 // If everyone is green, keep the draft damage split as a neutral fallback.
 const getWeight=x=>offense.length?x.weight:x.baseWeight;
 const total=foes.reduce((p,a)=>p+getWeight(a),0);
 const estimate=total?foes.reduce((p,a)=>p+(a.dmg==='m'?1:a.dmg==='x' ? 0.5 : 0)*getWeight(a),0)/total:.5;
 const split=u&&s.defense?.split;
 const resistible=split?split[0]+split[1]:0;
 const ratio=resistible>0?split[1]/resistible:.5;
 const damage=split?(ratio>=.65?'magic':ratio<=.35?'physical':'auto'):u?s.damage:'auto';
 const mag=split?ratio:damage==='physical'?Math.min(estimate,0.27):damage==='magic'?Math.max(estimate,0.73):estimate;
 const hard=en('C'),engage=al('E').sort((a,b)=>(Number(b.has('F'))-Number(a.has('F'))));
 const protect=al('P'),mages=allies.filter(a=>a.dmg==='m'&&(a.i!==4?!a.has('F')||a.has('W')||a.has('B'):!a.has('P')&&!a.has('F')&&(a.has('B')||a.has('W')))),tanks=al('F');
 const reliable=engage.find(z=>['Alistar','Annie','Leona','Lissandra','Maokai','Nautilus','Pantheon','Rammus','Rell','TwistedFate','Vi'].includes(z.id));
 const setup=reliable||engage[0]||al('C')[0];
 const back=foes.filter(a=>!a.has('F')&&!a.has('Q')&&!a.has('H')).sort((a,b)=>b.rank-a.rank||Number(a.has('M'))-Number(b.has('M'))||Number(b.i===3)-Number(a.i===3));
 const onlyFront=allies.length>=3&&!tanks.length&&!engage.length;
 const peel=on('peel')||(!on('safe')&&onlyFront);
 const invade=foes.find(a=>a.i===1&&a.has('I'));
 const burn=burnRead(foes,on);
 const gold=u?s.gold:0, health=!on('lowhp')&&(burn.rush||n('H')>=2), long=on('brawl')||n('F')>=3;
 const strongCC=on('cc')||n('C')>=3||focus.some(x=>x.has('C')&&x.has('B')&&x.dmg==='m');
 const aa=en('A').filter(a=>a.dmg!=='m');
 const tooFar=on('gap')||(!on('stick')&&!on('safe')&&!setup&&n('L')>=3);
 const kited=on('kite')||on('slow')||!on('stick')&&n('L')>=3;
 const hpBlock=burn.later||on('mr');
 const safe=!!(back.length&&gold>=0&&!peel&&!on('burst')&&!on('gap')&&!on('kite')&&!on('cc')&&!on('slow')&&!on('brawl')&&!hpBlock&&(on('safe')||((engage.length>0||tanks.length>0&&al('C').length>0)&&back.length>=2&&(n('C')<4||reliable&&!focus.length&&n('C')===4)&&n('H')<2&&!focus.some(x=>x.has('D')||x.has('B')))));
 
 let boot=(on('cc')?'merc':on('slow')?'swift':damage==='physical'?'steel':damage==='magic'?'merc':(on('crit')||on('auto'))?'steel':focus.some(x=>x.has('A')&&x.dmg==='p')&&(focus.length===1||mag<=.5)?'steel':strongCC||mag>=.7?'merc':aa.length>=2||mag<=.34?'steel':n('S')>=2||kited?'swift':gold>0&&tanks.length>0&&!n('H')?'sorc':mag>.52||n('C')>=2?'merc':'steel');
 const highHeal=en('V').filter(z=>'Aatrox Briar DrMundo Fiora Gwen Illaoi Maokai Olaf Soraka Swain Sylas Taric Trundle Vladimir Volibear Warwick Yuumi Zaahen Zac'.split(' ').includes(z.id)||z.id==='Kayn'&&s.form==='red');
 const heal=!on('anti')&&(on('heal')||highHeal.length>=2||highHeal.length&&n('V')>=2||focus.some(x=>x.has('V')));
 const reflect=heal&&!!(on('auto')||en('V').some(z=>z.has('A')&&z.dmg==='p'&&(z.fed||z.has('D'))&&!n('P')&&!on('heal')));
 const priority=on('burst')||gold<0||!!focus.length||damage==='physical'||damage==='magic';
 return {u,on,burn,allies,foes,mag,damage,focus,carry,summary,offense,physical,magic,hard,engage,protect,mages,tanks,setup,onlyFront,peel,invade,gold,health,long,strongCC,aa,tooFar,kited,safe,boot,heal,reflect,priority,fed,back,en,n,al};
}
function runePlan(s){
 const a=assess(s),{invade,n,peel,health,engage,tanks,foes,strongCC,safe,kited,tooFar}=a;
 const risk=invade&&(!tanks.length||invade.has('B')||invade.has('D'));
 const contact=n('F')+a.en('D').filter(x=>!x.has('F')).length;
 let key=peel?'tank':risk?'invade':kited||tooFar||n('M')>=3?'speed':health||n('F')>=3||strongCC?'tank':contact>=2?'shield':'scale';
 if(!foes.length&&!peel)key='scale';
 const opts=unique([key,risk?'invade':null,peel||health?'tank':null,n('L')>=2||n('M')>=2?'speed':null,safe?'active':null,engage.length?'hunt':null,'scale','tank','speed','river','stick','shield','invade','active','hunt']);
 const chosen=opts.includes(s.rune)?s.rune:key;
 const reason=({
  shield:'You can trade basic attacks with '+list(a.en('F').concat(a.en('D').filter(z=>!z.has('F'))),'their divers')+' after casting W.',
  tank:peel?'Your team needs you to hold the front line.':strongCC?'Build defenses that keep working while you’re controlled.':'Expect longer fights against '+list(a.en('H'),'their frontline')+'.',
  speed:'Plan for the chase against '+list(a.en('L').concat(a.en('M').filter(z=>!z.has('L'))),'mobile targets')+'.',
  invade:invade?'Respect an early contest from '+invade.name+'.':'Choose this if you expect an early contest.',
  hunt:'Follow '+list(engage,'allied engage')+' to isolate a carry.',
  scale:'You can play for a full clear and scale into longer fights.'
 })[key];
 const shard=(strongCC||n('S')>=3)?'Tenacity':risk?'Flat':'Scaling';
 const shardReason=shard==='Tenacity'?'Take the tenacity shard against '+list(a.hard.concat(a.en('S').filter(x=>!x.has('C'))),'their control')+'.':shard==='Flat'?'Flat health helps if '+invade.name+' contests your first clear.':'Scaling health increases your W shield cap as you level.';
 return {chosen,key,reason,opts,shardReason,shards:['Adaptive','Adaptive',shard]};
}
// The planner receives only the current matchup and explicit in-game choices.
// Preferences and game records are available only to the teaching interface.
export const plan=s=>compute(s,true);
// Isolate the impact of cross-team interaction rules for the teaching panel.
export const basePlan=s=>compute(s,false);
function compute(s,useTeam){
 const take=(...ks)=>ks.find(Boolean);
 const a=assess(s,true);
 const {u,on,foes,n,en,al,fed,focus,mag,physical,magic,gold,peel,back,tooFar,kited,long,burn,aa,strongCC,mages,tanks,priority}=a;
 const health=burn.rush&&!on('short');
 const teams=strategy(a);
 const screen=useTeam&&teams.exposed&&!on('safe')&&!on('gap');
 const seek=useTeam&&teams.outzone&&!on('stick')&&!on('safe')&&!on('peel')&&!on('kite');
 const tempo=useTeam&&teams.keepUp&&!on('safe')&&!on('stick');
 const slugfest=useTeam&&teams.attrition&&!tooFar&&!kited;
 const crossfire=useTeam&&teams.magicZone&&mag>=.31&&!on('burst')&&!on('crit')&&!on('auto')&&!focus.length&&a.damage==='auto';
 const owned=u?s.owned:[],done=owned.filter(x=>!bootKeys.includes(x)),haveBoot=owned.find(x=>bootKeys.includes(x));
 const ratedCrit=focus.some(x=>x.has('R'));
 const isCrit=on('crit')||ratedCrit||n('R')>=2||(!focus.length&&a.offense.some(x=>x.build==='crit'));
 const phys=fed?.dmg==='p'||mag<=.46&&!fed,ccNames=list(a.hard,'their crowd control');
 const hits=list(aa,'physical attacks'),sustain=list(en('V'),'their healing');
 const wantsMR=on('mr')||(mages.length>=2&&burn.later&&n('F')>=2);
 const pen=on('duel')&&!peel&&gold>=0?'void':mages.length||peel||gold<0?'blood':'void';
 const contact=foes.filter(x=>(x.has('F')||x.has('D'))&&!x.has('L'));
 const shortTrade=on('short')||!on('brawl')&&!health&&(on('burst')||contact.length<2&&(kited||n('B')>=3||tooFar));
 const fighter=!shortTrade&&(on('brawl')||long||slugfest);
 // Area sustain needs sustained proximity to multiple physical opponents.
 const close=foes.filter(v=>v.dmg!=='m'&&(v.has('F')||v.has('D'))&&!v.has('L'));
 const multi=on('brawl')&&close.length>=2&&!on('gap')&&!on('cc')&&!on('peel')&&!on('heal')&&!on('duel')&&!on('burst')&&!isCrit&&!tooFar&&!kited&&gold>=0&&mag<=.52&&fed?.dmg!=='m';
 const armor=take(...[on('crit')?'rand':null,on('burst')&&!ratedCrit?'zhon':null,
  focus.some(x=>x.dmg==='p'&&x.has('B'))&&!ratedCrit?'zhon':null,isCrit?'rand':null,on('heal')&&a.reflect?'thorn':null,
  kited||tooFar?'dead':null,multi?'unend':null,!focus.length&&n('R')?'rand':null,'zhon','dead','jak','rand'].filter(Boolean));
 const resist=take(...[on('burst')||focus.some(x=>x.has('B')&&x.dmg==='m'&&!(on('brawl')&&x.has('W')))?'kaenic':null,crossfire||n('W')>=2||focus.some(x=>x.has('W'))?'force':null,al('P').length?'vis':null,
  mages.length>=2&&tanks.length?'abyss':null,'vis','kaenic','force','jak','banshee'].filter(Boolean));
 const def=u&&a.damage==='magic'?resist:u&&a.damage==='physical'?armor:focus.length&&focus.every(x=>x.dmg==='m')?resist:focus.length&&focus.every(x=>x.dmg==='p')?armor:on('crit')||on('auto')||phys?armor:mag>=.5?resist:armor;
 const target=back[0]?.name||'a carry';
 const boot=haveBoot||take(a.boot,mag>=.5?'merc':'steel','swift',...bootKeys);
 const healItem=a.reflect?'thorn':'morello';
 const needsControl=peel||gold<0||on('burst')||on('kite')||on('slow')||on('cc');
 const read=gunRead(a,done);
 const {cleanSetup}=read;
 const canPick=read.canPick&&!screen&&!seek, pickWindow=canPick&&read.pickWindow,gunLater=canPick&&read.gunLater;
 const gunWhy=screen?'Several divers can reach '+teams.us.star.name+'. Cover your carry before chasing a kill. A single brief slow leaves your backline exposed.':seek?'You need a way through the poke first. A slow only helps after the target is in range.':read.gunWhy;
 const canDuel=!needsControl&&!tooFar&&!kited&&!health&&!long&&!on('mr')&&!on('brawl');
 // Mobility alone is a weak reason to rush a slow when allies can chain catches.
 // Keep ranged pressure, a peel assignment and explicit live problems separate.
 const catchers=a.allies.filter(x=>x.has('C')&&!['Teemo','Soraka'].includes(x.id)||x.has('E')&&x.has('K'));
 const covered=useTeam&&teams.full&&catchers.length>=2&&catchers.some(x=>x.has('E'))&&n('L')<=2&&n('M')<=3;
 const chaseDraft=foes.length>=3&&(n('M')>=3||n('L')>=2&&n('F')<2);
 const chase=kited||chaseDraft&&!covered&&!on('stick');
 const contactRead=!needsControl&&!tooFar&&!screen&&!seek&&!tempo&&(on('stick')||covered&&chaseDraft);
 const access=on('stick')?'You’re landing attacks between spells.':list(catchers,'Your allies')+' can chain their crowd control.';
 // Common starts are Rylai’s for contact and Dusk and Dawn for repeated hits.
 // Niche rushes require a concrete matchup need or a confirmed live opening.
 // A longer fight also benefits the burn. Keep a strong HP read when targets
 // stay in reach. A brawl alone still favors Riftmaker for sustain.
 const sustainedBurn=health&&on('brawl')&&!screen&&!seek&&!tooFar&&!kited;
 const earlyBurn=(burn.confirmed||sustainedBurn)&&!priority&&!on('short')&&!needsControl&&!on('gap');
 const baseline=needsControl?'ryl':on('gap')?'rocket':earlyBurn?'liand':on('brawl')?'rift':screen?'ryl':seek?'rocket':pickWindow?'gun':tooFar?'rocket':health&&!priority?'liand':chase||tempo?'ryl':fighter?'rift':'dusk';
 const component=partFor(s);
 // Explicit fight needs, defense, HP observations and a gold deficit come first.
 const urgent=priority||['gap','kite','slow','cc','peel','brawl','hp','lowhp','short','stick','safe','mr','crit','auto'].some(on);
 const main=component&&!urgent?component:baseline;
 const order=unique([main,component,baseline,needsControl||screen?'ryl':null,health?'liand':null,tooFar||seek?'rocket':null,
   canDuel?'dusk':null,'ryl',fighter?'rift':null,canPick?'gun':null,kited?'rocket':null,'rift','dusk','liand','rocket','gun']);
 const nominal=order[0];
 const first=done[0]||(firstKeys.includes(s.force)?s.force:nominal);
 const alt=order.filter(k=>k!==first);
 const short={
  gun:pickWindow?'Follow the engage for a quick kill.':gunLater?'Consider after your first health item.':'Needs a safe angle. No bonus health.',
  ryl:'For peel or staying on a target after Q.',
  rocket:'Close a short gap before casting E or R.',
  dusk:'Weave autos between spells in repeated duels.',
  liand:'Burn high-HP targets in extended fights.',
  rift:'Sustain through a longer melee brawl.'
 };
 const who=list(focus,'their biggest threat');
 const notes={
 gun:gunWhy,
 ryl:peel?'Keep '+list(en('D'),'their divers')+' off '+(s.draft[3]?C[s.draft[3]].name:'your carries')+'. Your passive refreshes the slow while you hold the front line.':gold<0?'Recover with a cheaper power spike. You can still slow multiple enemies and protect your backline.':on('burst')?'Get 400 health and slow attackers once you hit them. Buy the right resistance next if the burst continues.':(n('L')?'Stay on '+list(en('L'))+' after your first hit. ':'Stay in range after the first hit. ')+'Your passive refreshes the slow, and the 400 HP increases your W shield cap.',
 dusk:foes.length?'If you can stay in melee against '+list(en('F'),'their team')+', weave autos between spells for repeated Spellblade hits.':'A flexible farming and dueling start. Add enemy picks to check whether you can keep landing attacks.',
 rift:'Survive the opener against '+list(en('F'),'their frontline')+' and keep your passive running. Damage ramps up before omnivamp kicks in.',
 liand:burn.why,
 rocket:'Use the dash to get into range of '+list(en('L'),target)+' before E or R. If you can already land Q, consider Rylai’s for the chase.',
 steel:aa.length?'Take less damage from basic attacks by '+hits+'. The armor helps against physical spells too.':'Use Steelcaps against basic attacks and physical damage. Check whether magic damage or crowd control is the bigger problem.',
 merc:strongCC&&a.hard.length?'Tenacity shortens control from '+ccNames+'. It cannot shorten knockups or suppression.':'Reduce magic damage from '+list(magic,'their spellcasters')+' and shorten eligible crowd control.',
 swift:on('slow')?'Reduce the slows that keep ending your chase. Switch to Mercury’s Treads if a root or stun is what stops you using W.':on('kite')?'Use the speed to stay close after Q. If you die to basic attacks on the way in, take Steelcaps.':'Consider the extra speed if slows cost you a second hit. Check whether stuns or basic attacks are the bigger risk.',
 sorc:'You have protection and a lead. Spend on flat magic penetration to threaten low-MR carries.',
 rand:'If '+list(en('R'),'their carry')+' builds crit, reduce critical hits and slow them when you reach melee range.',
 zhon:'Block a key burst from '+list(physical,who)+' with stasis. Use it after activating your passive when possible.',
 dead:'Move through physical poke and slows from '+list(physical,'their ranged threats')+' to get within E range.',
 unend:'This needs several nearby targets, such as '+list(close,'their melee threats')+', for repeated four-second pulses. You lose the extra targets during R.',
 force:'Stack MR and movement speed against repeated spells from '+list(en('W'),list(magic,'their mages'))+'.',
 vis:'Get more out of W'+(al('P').length?' and protection from '+list(al('P')):'')+' while softening magic damage.',
 banshee:'Block one key spell as you enter. Avoid low-value poke that could strip the shield before the fight.',
 kaenic:'Go into the fight with a magic shield ready for '+list(magic,'their opening burst')+'.',
 abyss:'Stay on the same target as '+list(mages,'your mages')+' to amplify their magic damage outside your R.',
 jak:'Survive a mix of damage. After five seconds the extra resistances amplify your other defensive purchases.',
 blood:(on('mr')?'They’re stacking MR. ':'If they stack MR, ')+'lower it over the fight'+(mages.length?' so '+list(mages)+' benefit too.':' while keeping health for melee.'),
 void:'Get immediate personal penetration against the MR you’re facing, especially when fighting alone in R.',
 thorn:'Take armor and cut healing when the attacker hits you. Only rely on it if that champion regularly autos you.',
 morello:'Apply healing reduction to the champion receiving healing. An 800g Oblivion Orb is enough until you need the finished stats.',
 plate:'You can reach R range. Ultimate haste and speed after casting reward repeated isolated duels.',
 cap:'Multiply your AP lead against vulnerable targets. Swap to penetration if they stack MR.'
 };
 if(shortTrade)notes.rift='The fight may end before Riftmaker reaches full strength at four seconds. Buy it if the first exchange turns into a sustained fight.';
 if(screen)notes.ryl='Keep '+list(teams.them.dive)+' off '+teams.us.star.name+'. The repeated slow gives your carry more time to attack after the dive.';
 if(seek)notes.rocket='Your team lacks a clean engage into '+list(teams.them.poke)+'. Approach from fog and dash the last gap into E or R range.';
 if(crossfire)notes.force='Multiple ranged threats, including '+list(teams.them.range.filter(x=>x.dmg==='m'))+', can keep dealing magic damage. Build MR and movement speed before adding another damage item if those hits are landing.';
 if(contactRead){
  notes.dusk=access+' Weave in attacks for Spellblade. Switch to Rylai’s if targets escape after the first hit.';
  if(fighter)notes.rift=access+' Stay in the fight for four seconds to start healing. Switch if they burst you down first.';
 }
 const scores={};
 const add=(k,v)=>{if(k&&ITEMS[k]&&(k!=='unend'||multi))scores[k]=Math.max(scores[k]||0,v)};
 if(shortTrade){
  add('rift',on('short')?8:34);
  if(kited||tooFar)add('rocket',74);
  if(n('B')>=2||on('burst'))add(def,priority?80:71);
  if(!peel&&mag>.25&&mag<.75)add('zhon',51);
 }else add('rift',fighter?90:77);
 add('dusk',!long&&!peel&&!kited&&!chase?66:40);
 add('ryl',kited||peel||gold<0||chase?92:first==='gun'||first==='rocket'?86:49);
 if(burn.later&&(!on('short')||burn.confirmed||burn.explicit))add('liand',on('short')?51:health?85:burn.explicit||burn.area?81:68);
 if(gunLater&&!['rocket','gun'].includes(first))add('gun',gold>0||on('safe')?89:72);
 add(armor,mag<.22?82:mag<.52?60:mag<.85?44:0);
 add(resist,mag>.78?82:mag>.48?60:mag>.14?44:0);
 if(mag>.23&&mag<.77)add('jak',peel||fighter?56:33);
 if(mag>.76){add('vis',66);add(n('W')?'force':'kaenic',54);add('abyss',40)}
 if(mag<.24){add('zhon',54);add(multi?'unend':'dead',62)}
 if(first==='dusk'&&!shortTrade&&!priority&&!peel&&!health&&!kited&&!tooFar)add('rift',88);
 if(first==='ryl'&&!shortTrade&&!health&&!priority)add('rift',87);
 if(first==='gun'&&!on('duel')&&(kited||strongCC))add('ryl',93);
 if(screen)add('ryl',94);
 if((screen||useTeam&&teams.siege)&&!priority&&!health&&!on('brawl')&&!on('duel')){
  if(crossfire)add('force',89);
  else if(mag>=.66||mag<=.34)add(def,88);
 }
 if(crossfire)add('force',74);
 if(tempo&&!on('gap'))add('ryl',90);
 if(priority)add(def,96);
 // When several marked enemies deal different damage types, keep both
 // defenses in consideration. A manual damage choice still takes precedence.
 if(focus.some(x=>x.dmg==='p')&&focus.some(x=>x.dmg==='m')&&a.damage==='auto'&&mag>=.28&&mag<=.72)
  add(def===armor?resist:armor,84);
 if(on('gap')&&!['gun','rocket'].includes(first))add('rocket',98);
 if(on('kite')||on('peel')||on('slow'))add('ryl',99);
 if(on('brawl'))add('rift',98);
 // Only the live player can confirm repeated attacks after the slow.
 // Protect defensive choices and keep sustain when long trades matter.
 const afterRylai=u&&done.length===1&&first==='ryl';
 const followRylai=afterRylai&&on('stick')&&!priority&&!screen&&!peel&&
   !crossfire&&!kited&&!tooFar&&!shortTrade&&!long&&!health&&!wantsMR&&!strongCC&&!a.heal&&
   !['hp','cc','heal','mr','auto','crit','duel','burst','brawl','short','gap','slow','kite'].some(on);
 if(followRylai){
  add('dusk',91);
  notes.dusk='Rylai’s keeps them in reach. Attack after each spell for Spellblade. If you stay in range but lose the extended trade, take Riftmaker for sustain.';
 }else if(!afterRylai&&on('stick')&&contactRead&&!fighter&&!priority&&!health){
  // Keep the general bonus from bypassing the second-item checks above.
  add('dusk',88);
 }
 if(afterRylai&&!priority){
  if(strongCC&&on('stick')&&!on('brawl')&&!shortTrade)notes.rift='The slow helps you reach them, but control can interrupt the next attack. Favor sustain in a long trade. Preview Dusk if you can keep attacking through their control.';
  else if(on('brawl'))notes.rift='The slow keeps you close, but you need to survive the trade. Stay in combat for the healing. Use Dusk and Dawn if you can finish the fight with repeated attacks instead.';
  else if(!on('short')&&!peel&&!kited&&!tooFar&&!health&&!a.heal&&!wantsMR&&!strongCC&&!crossfire){
   notes.rift='Choose sustain if you stay in range but lose the trade. If Rylai’s lets you attack between spells and you can survive, compare Dusk and Dawn at the same price.';
   if(!followRylai)notes.dusk=on('stick')?'Use the slow to land Spellblade hits after casts. Keep Riftmaker if you need healing to stay in the fight.':'Check your last fight. Only move Dusk and Dawn up if the slow gave you repeated attacks after casting.';
  }
 }
 if(earlyBurn)add('liand',99);
 if(on('crit')||on('auto'))add(armor,99);
 if(on('mr')||wantsMR)add(pen,on('mr')?102:61);
 if(a.heal)add(healItem,on('heal')?82:49);
 if(on('duel')&&!peel&&gold>=0&&!on('gap')&&!on('burst')){
  add('plate',97);
  if(first==='gun'&&!on('kite')&&!on('slow')&&!health&&!long&&!priority)add('dusk',93);
 }
 if(on('burst'))add(def,110);
 if(gold>0&&!peel&&!priority&&!kited){add('dusk',80);add('cap',52)}
 if(!on('burst')&&gold<0)add(def,98);
 
 // Fill the remaining slots even for unusual inventories.
 for(const k of ['ryl','rift','dusk','zhon','vis','jak','dead','kaenic','force','abyss','rand','banshee','cap','blood','void','plate','morello','thorn','rocket'])add(k,1);
 const runes=runePlan(s);
 // Only compare similar defensive candidates. Never trade a critical item effect
 // or an explicit game-state choice for a small increase in theoretical durability.
 let tiebreak=null;
 if(u&&!priority&&!crossfire&&!on('crit')&&!on('auto')&&!on('heal')&&!on('cc')&&!multi&&!isCrit&&
    armor!==resist&&!owned.includes(armor)&&!owned.includes(resist)&&
    scores[armor]>=40&&scores[resist]>=40&&Math.abs(scores[armor]-scores[resist])<=16){
  const d=defense(s,mag,owned,runes.shards[2]);
  const left=d.item(armor,ITEMS[armor][1]).rate,right=d.item(resist,ITEMS[resist][1]).rate;
  const best=left>=right?armor:resist,other=best===armor?resist:armor;
  if(Math.max(left,right)>1.1*Math.min(left,right)){
   tiebreak={best,other};
   add(best,Math.max(scores[armor],scores[resist])+.1);
  }
 }
 const legendary=done.length?[...done]:[first];
 for(const [k,v] of Object.entries(scores).sort((a,b)=>b[1]-a[1])){
  if(legendary.length>=5)break;
  if(v<=0||legendary.some(x=>incompat(x,k))||(['morello','thorn'].includes(k)&&legendary.some(l=>l==='morello'||l==='thorn'))||(['rocket','gun'].includes(k)&&legendary.some(l=>['gun','rocket'].includes(l))))continue;
  legendary.push(k);
 }
 const path=[...legendary];path.splice(haveBoot?owned.indexOf(haveBoot):a.priority&&a.strongCC&&u&&!done.length?0:Math.max(1,done.length),0,boot);
 const next=path.find(k=>!owned.includes(k))||null;
 const draftInfo=u?assess(s):a;
 const loadout=draftLoadout(draftInfo);
 const warning=on('anti')?'Your ally covers healing. Recheck coverage when you isolate a self-healer in R.':a.heal&&!done.some(i=>['morello','thorn'].includes(i))?(a.reflect?'Consider Bramble Vest (800g) if the healing target attacks you.':'Consider Oblivion Orb (800g) if '+sustain+' can outheal your damage. Apply it to the target receiving healing.'):'';
 const swaps=[];
 const swap=(key,replace,why)=>{if(key&&replace&&key!==replace&&!path.some(i=>i!==replace&&incompat(i,key))&&!owned.includes(replace)&&!swaps.some(i=>i[0]===key))swaps.push([key,replace,why])};
 const flex=legendary.slice().reverse().find(k=>!done.includes(k)&&k!==first);
 const armorSlot=legendary.find(k=>['dead','zhon','unend','rand','thorn'].includes(k)&&!done.includes(k));
 const mrSlot=legendary.find(k=>['vis','force','kaenic','abyss','banshee'].includes(k)&&!done.includes(k));
 if(health)swap('liand',flex,'If their frontline keeps buying health.');
 if(mag>.15)swap('kaenic',mrSlot||flex,'If magic burst kills you before W.');
 if(n('R')||on('crit'))swap('rand',armorSlot||flex,'If critical hits decide the fight.');
 if(mag<.86)swap('zhon',armorSlot||flex,'If you can time stasis against burst.');
 if(first==='gun')swap('plate',flex,'If you can already land R and want more duels.');
 if(multi&&!legendary.includes('unend'))swap('unend',armorSlot||flex,'If several physical threats stay nearby for repeated four-second pulses.');
 swap(pen,flex,'If your main targets stack magic resist.');
 swap('rift',flex,'If you survive the opener but lose extended fights.');
 if(!haveBoot)swap(boot==='merc'?'steel':'merc',boot,boot==='merc'?'If enemy basic attacks take over.':'If stuns and roots stop your W.');
 if(tiebreak&&(!path.includes(tiebreak.best)||path.includes(tiebreak.other)&&path.indexOf(tiebreak.best)>path.indexOf(tiebreak.other)))tiebreak=null;
 return {a,teams,burn,component,baseline,contactRead,pen,shortTrade,cleanSetup,gunLater,tiebreak,first,alt,short,nominal,notes,gunWhy,canPick,pickWindow,multi,main,owned,done,boot,next,...loadout,path,warning,runes,swaps:swaps.slice(0,3),
  bootFirst:path[0]===boot,total:path.reduce((sum,k)=>sum+ITEMS[k][1],0)};
}
