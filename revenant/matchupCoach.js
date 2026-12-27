import {ITEMS} from './engine.js';
import {levels} from './threats.js';
import {paths} from './paths.js';
import {profileFor} from './opponents.js';
import {peelTarget} from './fightAdvice.js';

// The recommendation is computed first. Rank opponents only to explain it.
// A selected opponent can be a weak match. Never invent a counter to justify a buy.
const specifics={
 Nocturne:{
  ryl:'He comes to you with Paranoia. After his W spell shield expires, use Q and your passive to slow him as he chases your carry. Hold E until the shield is down.',
  rift:'If you survive the first attacks and fear, his commitment gives you time to ramp damage and healing. Use W before the fear triggers.',
  dusk:'His dive brings him into attack range. Use a spell and an attack before his fear triggers. A successful spell shield speeds up his attacks, so avoid feeding it an easy spell.',
  liand:'He may dive you without buying much health. Check how long he stays after the fear. A short damage combo gives you little time to refresh the burn.',
  gun:'His spell shield can ruin the pick. Wait it out before spending the active to land E. With no bonus health, a fear followed by attacks can still kill you.',
  steel:'He usually follows Paranoia with repeated attacks. Steelcaps soften those hits. If his fear keeps you from casting W, compare Mercs.',
  zhon:'The armor helps with his attacks. Use stasis to buy time when he lands and your allies can punish the dive. You cannot activate it while feared.',
  dead:'Armor helps against his physical attacks. If he dives straight onto you, the approach speed loses value. Compare stasis if his first combo is decisive.'
 },
 Azir:{
  ryl:'His E dash can still carry him away while slowed. Approach from the side, wait for his dash, then keep him in range with repeated passive slows.',
  rift:'Soldiers can damage you before you reach him. Look for a fight you can sustain after his dash, or buy magic resistance first if the approach costs too much health.',
  rocket:'After he spends E, dash into pull or ultimate range. Leave room to move around his wall.',
  liand:'His soldiers can keep hitting you from range. Those hits do nothing for your burn. Check how often you can hit Azir himself or a nearby frontliner.',
  gun:'Save the active for after his dash. The brief slow helps you aim E, but a wall can still cut you off with no extra health to survive soldier attacks.',
  force:'Repeated soldier hits deal magic damage. The MR helps you survive the approach, and the movement speed helps when he repositions.',
  vis:'The stronger W shield buys time inside his soldier range. Compare Force of Nature if the repeated magic hits keep coming after your shield breaks.',
  merc:'The MR helps against soldier attacks. Tenacity does not shorten the knockback from his wall.',
  jak:'You need to survive the first five seconds to get the extra resistances. If his soldiers are doing most of the work, prioritize dedicated MR.'
 },
 Aatrox:{
  liand:'His healing can make him hard to kill without a huge maximum health bar. Check his health purchases and how often you keep him in your passive. Healing alone does not raise burn damage.',
  rift:'Step inside the outer edges of his first two Q casts. Denying a sweet spot reduces his healing and gives your own damage time to ramp.',
  ryl:'Slow him after he spends E and step away from the next Q sweet spot. The slow cannot cancel his dash.'
 },
 Caitlyn:{
  liand:'Caitlyn usually needs damage more than health. If she stays squishy, buy this for the frontline and use her net cooldown to decide when to chase her.',
  rift:'Her range and net can delay your passive. Flank while her E is down so you have time in melee to benefit from the healing.',
  ryl:'Her E net pushes her backwards even while slowed. Save E for her landing, then keep refreshing the slow with your passive.',
  rocket:'Approach from the side of her trap line. The dash closes the last gap into E range, but she can still recoil away with her net.',
  gun:'Use the active after her E recoil to line up your pull. Running straight over her traps risks a Headshot before you can heal.',
  merc:'Tenacity shortens the root from a W trap. She still gets the Headshot opportunity, so walk around the trap line.',
  steel:'She gets several attacks while you cross her range. Steelcaps help on each basic hit. The armor also helps against Q.',
  rand:'Her range lets her fire several shots while you approach. Randuin’s cuts critical hits throughout the chase. Save the active until you reach her.',
  zhon:'If Ace in the Hole is about to finish you, enter stasis just before the shot lands. The armor also helps against her physical Q poke.',
  dead:'Build speed on the flank so she gets fewer free shots. Avoid her traps and save your pull for the recoil from E.',
  dusk:'A net and a trap can keep you from landing even one Spellblade hit. Look for an angle after E is down.'
 },
 Ahri:{
  ryl:'Her R dashes still work through the slow. Aim E at the end of a dash so your passive can slow her between casts.',
  gun:'Wait for a Spirit Rush dash, then use the short slow to aim E. If Charm is ready, approach from cover.',
  rocket:'Use the dash to sidestep Charm and get into R range. Her remaining Spirit Rush casts can still buy time in your realm.',
  merc:'Shortening E Charm gives you an earlier chance to shield or move. Sidestep the returning Q because that pass deals true damage.',
  vis:'Use W before the orb returns. The bigger shield absorbs the true damage on the way back, which MR alone cannot reduce.',
  kaenic:'The shield can absorb the magic part of her Charm combo. Move sideways before Q returns because the second pass deals true damage.',
  banshee:'Preserve the spell shield for Charm. A stray hit from her orb can pop it before she commits.'
 },
 Zyra:{
  ryl:'After you sidestep her root, tag her with Q. The slow helps you stay on her when she retreats through her plants.',
  merc:'Tenacity shortens the E root so you can leave the thicket sooner. Her R knock-up still lasts its full duration.',
  force:'Plants can keep dealing magic damage after Zyra backs away. The extra MR and movement speed matter if you have to fight through that zone.',
  kaenic:'Her plants can chip away at the magic shield before she casts R. If they keep hitting you, compare Force of Nature.',
  vis:'A larger W absorbs plant hits while you cross the garden. Time it before the knock-up so you can survive the follow-up.'
 },
 Sion:{
  liand:'Soul Furnace adds permanent health as he farms. Each burn scales with that health, even if his next purchase is armor. Sidestep his charged Q and stay close enough to refresh the burn.',
  rift:'Moving around his charged Q helps you stay in the fight long enough to unlock healing. If you already survive that trade, compare Liandry’s against his growing health bar.',
  blood:'If Sion adds magic resistance, keep your passive on him to lower it. Your magic damage dealers can use that reduction when you fight the same target outside R.'
 },
 Garen:{
  ryl:'His Q clears an existing slow. Stay between him and your carry so your passive applies it again after Q. Save E to pull him back if he runs past you.',
  liand:'His spin keeps him near you if he commits. That gives your passive time to refresh the burn. Check his health purchases before counting him as a main burn target.',
  rift:'His silence can delay W. Shield before he silences you if you are already low. Riftmaker needs time to ramp up before it heals you.'
 },
 Chogath:{
  liand:'Each Feast stack adds maximum health. That raises the burn damage per tick, and your passive keeps refreshing it while he stays near you.',
  rift:'He needs to get into Feast range to finish you. Keep your passive running in the long trade, but shield before you drop into bite range.',
  merc:'Mercs shorten his W silence so you can cast W sooner. They cannot shorten the Q knock-up or reduce Feast’s true damage.',
  vis:'Feast deals true damage. The extra health and stronger W give you a buffer if you shield before the bite or silence.',
  kaenic:'The magic shield helps against Q and W. It won’t absorb Feast’s true damage, so save your own W for the bite.',
  blood:'If he adds MR to his Feast health, repeated passive hits shred that resistance. Your team can use the reduction when he’s outside your R.',
  dusk:'Step out of his Q circle, then weave attacks between spells. His size makes him easy to reach, but watch for the silence before you need W.'
 },
 Volibear:{
  ryl:'He runs straight at you with Q. Slow him before he reaches your carry, then create space to deny his second W bite.',
  rift:'His second W bite heals him in a long trade. Start stacking damage early, then break contact while you’re marked if you cannot win the next exchange.',
  liand:'His R grants bonus health. If he stays on you for a second bite, your passive keeps applying the max-health burn.',
  rand:'His second bite heals him. Crit reduction cannot prevent that heal. Buy this for a crit carry and use its active to pull away from the second bite.',
  morello:'Damage him with your passive before the second W bite. The healing reduction needs to be on him when he bites the marked target again.',
  thorn:'He often opens with a Q attack. Keep him attacking you so the healing cut is active when he bites again. It won’t help if he only attacks your carry.',
  vis:'Shield before his Q stun and delayed E lightning overlap. The extra MR helps against E, while the shield can also absorb a physical bite.'
 },
 Ashe:{
  ryl:'Her attacks slow you over and over. Use Q to slow her back, then get close enough to trigger your passive and keep her in reach.',
  dead:'Frost Shot keeps slowing you as she backs away. The armor helps against her shots, and slow resistance makes it easier to reach pull range.',
  swift:'Frost Shot keeps refreshing the slow. Reducing its strength helps throughout the chase. Her R stun is a separate problem.',
  merc:'Tenacity shortens her arrow stun. If repeated Frost Shot slows cost you more time than her R, compare Swifties.',
  steel:'Repeated basic attacks are the threat while you chase. Steelcaps help each time she fires, but you still need a way through the slows.'
 },
 Graves:{
  rand:'Graves can dash into point-blank range to land more pellets. If he builds crit, Randuin’s reduces his critical shots. Slow him once he spends Quickdraw.',
  dead:'Build speed as you flank him. Slow resistance helps inside Smoke Screen, but you still lose vision. Save your pull until he spends Quickdraw.',
  ryl:'Wait for his Quickdraw dash, then land Q. Keeping him slowed makes it harder to back away during his reload.',
  dusk:'Trade after he empties the shotgun. Use a spell and an attack during the reload to cash in Spellblade before he dashes away.',
  steel:'His shotgun hurts most up close, where you want to fight. Attack reduction helps on his shots and armor helps against his Q return.',
  zhon:'His Q returns fast near a wall. Armor helps against both passes, and stasis can dodge the return or a lethal R.',
  liand:'Quickdraw stacks armor. That alone gives you no extra burn damage, so look for actual health purchases before prioritizing Liandry’s.'
 },
 Renekton:{
  ryl:'As he dashes toward your carry, hit him with Q. The slow helps you stay in range between his two dashes.',
  merc:'A shorter W stun lets you act sooner. His empowered W can break shields, so avoid spending your full shield into the stun.',
  vis:'Empowered W can destroy your shield. Let him spend it before using W if you can survive the stun.',
  rift:'His R adds health and rewards him for staying close. If you survive the opening stun, you have time to ramp damage and sustain.',
  liand:'His ultimate adds maximum health. Staying next to him refreshes the burn for the duration of his dive.'
 },
 Seraphine:{
  vis:'Her E can root you in the path of her R. Use the amplified shield before the wave arrives. The extra MR also softens her follow-up Q.',
  merc:'Her R charm and an empowered E root or stun are shorter. That can let you cast W before the follow-up arrives.',
  ryl:'She can follow her team’s slows with an E root. Come in from the side, dodge the wave and keep her slowed once you connect.'
 },
 Shaco:{
  ryl:'A slow won’t reveal him during Q. After he reappears, hit the real Shaco and use your passive to limit his escape.',
  merc:'Tenacity shortens box fear. That gives you time to move out of the trap and away from the clone explosion.',
  zhon:'A well-timed stasis can deny the dagger finisher after his first attack. Armor helps with the opener, but E itself deals magic damage.',
  kaenic:'Save the magic shield for a box or clone explosion. A stray trap can strip it before the actual fight.',
  force:'Box attacks repeatedly deal magic damage. If traps keep wearing you down at objectives, sustained MR helps across the whole fight.',
  steel:'The first attack out of stealth benefits from hitting your back. Steelcaps help against his attacks, but the thrown dagger deals magic damage.'
 },
 Twitch:{
  ryl:'His R lets him open from well outside your Q range. Flank as he reveals himself, then use Q to slow his retreat. The slow cannot reveal stealth.',
  rand:'He can fire through several champions during R. Crit reduction keeps working for each critical hit that reaches you. Avoid lining up behind a teammate.',
  steel:'His R lets him fire from outside your pull range. Steelcaps help against the repeated shots, while the poison still deals true damage.',
  kaenic:'The shield can absorb the magic part of E after he stacks poison. It cannot absorb his passive’s true damage. Keep W for the last ticks.',
  vis:'Poison keeps ticking after he leaves. Amplifying your W can cover those true-damage ticks as well as the burst from E.'
 },
 Irelia:{
  rift:'Once she stacks her passive, she wants to keep attacking. Keep yours running too, but hold W for the flurry after her stun while your damage ramps up.',
  liand:'Her dash resets make time in range uncertain. Check for actual health items first. If she buys damage, focus on surviving her first attack sequence.',
  morello:'Tag her before she starts chaining Q through low-health minions. The debuff has to be active on her as each dash heals her.',
  steel:'Her stacked passive rewards repeated attacks. Steelcaps soften the basic hits, but the bonus magic damage still matters.',
  ryl:'A slow cannot cancel Q resets. Fight away from low-health minions, then slow her when she runs out of dash targets.',
  zhon:'Her charged W deals physical damage even with AP. Time stasis for the release or evade the E stun that would set up another dash.',
  merc:'A shorter E stun helps you respond to her follow-up. MR helps against E and R, while her charged W still deals physical damage.'
 },
 Katarina:{
  ryl:'A slow will not stop Shunpo. Hit her after she lands on a dagger, then save E to interrupt Death Lotus.',
  kaenic:'Her dagger pickup and R can land almost together. The magic shield buys time to pull her out of the channel.',
  zhon:'Stasis can avoid Death Lotus if your pull is unavailable. If allies are caught in it, interrupt her with E first.',
  steel:'She can apply on-hit effects during Death Lotus. Attack reduction alone won’t stop that channel. Pull her out of it with E.'
 },
 Maokai:{
  rift:'He often stays close for a healing attack after his W. Survive the root and knockback with your shield, then use the long trade to ramp up damage.',
  liand:'If he stacks health, Q him as he reappears after W. Your passive keeps the burn ticking as he stays near you for a healing attack.',
  morello:'Apply the debuff to Maokai before his glowing basic attack heals him. Keep your passive close so he cannot wait it out between attacks.'
 },
 Vex:{
  merc:'Her R can bring her straight onto you with fear ready. Tenacity shortens the fear so you can shield or pull before her follow-up spells.',
  ryl:'She comes to you on the second R cast. Slow her on arrival so she cannot walk back out after the fear wears off.',
  kaenic:'Keep the magic shield intact for the R follow-up. If you let her repeated Q poke strip it, she has an opening to dive.'
 },
 Sona:{
  ryl:'Her E helps the team run from you. Tag her after the speed boost and stay in passive range to keep slowing her as she retreats.',
  merc:'A shorter Crescendo stun lets you move sooner. Avoid standing in line with your carry so the same cast cannot catch you both.',
  morello:'Tag the ally she is healing with W. The debuff reduces the heal, but the shield from her aura still applies.'
 },
 Xayah:{
  rand:'If her build includes crit, reduce the repeated shots she lands while setting up feathers. Keep moving sideways so she cannot root you with E.',
  ryl:'Save your pull for her landing after R. Slowing her there helps you stay close, but move off the feather line before she recalls them.',
  merc:'Tenacity shortens the root from three returning feathers. Sidestep the feather line too, since MR does little against that physical damage.',
  zhon:'If her E would recall a full line of feathers through you, stasis can avoid both the damage and the root. Watch for the feathers left by her R.'
 },
 Kayn:{
  ryl:'Wait for him to exit the wall before you Q. Slowing him there can keep him off your carry, but he can still dash with Q or go untargetable with R.',
  rift:'Rhaast often stays in melee long enough for your damage to ramp up. Against Shadow Assassin, check whether you survive the opening combo first.',
  liand:'Check his form and purchases. The burn rewards a long fight against a health-stacking Rhaast. Shadow Assassin may leave before you refresh it.',
  zhon:'The armor helps against his physical spells. If he dashes at your backline, stasis protects only you. Hold E to pull him away from your carry.'
 },
 Pyke:{
  vis:'His R executes below its health threshold even through a shield. Get actual health back or leave the X. A larger W shield alone cannot save you.',
  zhon:'Use stasis before the X lands if you are in execute range. Unlike a larger shield, it can deny the hit entirely.'
 },
 Zed:{
  zhon:'After he reappears behind you, time stasis for the Death Mark detonation. If his first spells would kill you, use it earlier to avoid the shurikens.'
 },
 Darius:{
  liand:'His usual health purchases increase the burn. Step inside the blade of his Q to deny the heal while your passive refreshes the burn.',
  rift:'His bleed rewards long trades too. Build damage while dodging the outer Q, then shield before he spends five stacks on his true-damage R.',
  rand:'The armor helps against his attacks, but crit reduction cannot affect his true-damage R. Save W for the finisher and check the enemy carry for crit.',
  ryl:'Slow him as he approaches, then step inside the outer blade of Q. Denying that heal is safer than trading until he reaches five stacks.',
  vis:'R deals true damage. An amplified W can absorb it if you cast in time, but MR itself won’t reduce the hit.',
  morello:'Tag him before his outer Q hits. If he misses the blade entirely, he gets no champion heal from you.'
 },
 Vayne:{
  ryl:'Hit her when she reappears after Tumble. The slow helps between rolls, but you still need to stay away from walls to avoid Condemn.',
  steel:'Attack reduction softens the normal attacks. It cannot reduce Silver Bolts’ true damage on the third hit.',
  rand:'Reduce the critical attacks between Silver Bolts procs. The third hit still deals true damage, so watch your stacks and shield before it lands.'
 }
};
const mixedThreats={
 Chogath:'His R deals true damage. Shield before Feast, even if you already bought MR.',
 Darius:'His R deals true damage. Keep W ready before he reaches five stacks.',
 Garen:'His R deals true damage based on missing health. Shield before the final cast.',
 Vayne:'Silver Bolts deals max-health true damage. Break contact before the third hit if possible.',
 Fiora:'Her vitals deal max-health true damage. Protect the exposed side and shorten the trade.',
 Ahri:'Her Q return deals true damage. Step away from its return path.',
 Velkoz:'His passive can deal true damage. Avoid giving him the third stack.',
 Sett:'The center of his W deals true damage. Step to the side.',
 Twitch:'Poison deals true damage. Keep enough shield for the last ticks.'
};
const partial={Kayn:'His form matters. Rhaast can heal while Shadow Assassin looks for a quick kill.',DrMundo:'His passive can block your pull. Check it before committing.',Olaf:'Ragnarok can make him immune to your slow and pull.',MasterYi:'Highlander makes him immune to slows while it lasts.',Yuumi:'She cannot be directly targeted while attached. Focus her host.'};

const melee=x=>!x.has('L')&&(x.has('F')||x.has('D')||x.has('A'));
const burst=x=>x.build==='burst'||x.build==='lethality'||x.has('B');
const aoe=x=>x.has('F')||x.has('H')||x.build==='tank';
const bestCrit=x=>x.build==='crit'||x.has('R');
const target=x=>!aoe(x)&&!x.has('Q');
const physical=x=>x.dmg==='p'?5:x.dmg==='x'?2:0;
const magical=x=>x.dmg==='m'?5:x.dmg==='x'?2:0;
const inRange=x=>x.has('L')||x.has('M');
const badSlow=id=>['Olaf','MasterYi','Yuumi'].includes(id);
const allyHealing=new Set('Alistar Kayle Kindred Milio Nami Nidalee Rakan Senna Seraphine Sona Soraka Taric Yuumi'.split(' '));
const shielded=new Set(['Renekton','Pyke','Blitzcrank']);
const defenseItems=new Set(['rand','steel','dead','unend','kaenic','force','vis','abyss','banshee','jak','merc','zhon']);
// How relevant is this opponent to THIS item? Explanations and presentation only.
function importance(k,x,z,p){
 const h=x.has,c=!!z.cc,m=magical(x),d=physical(x),front=aoe(x),attack=h('A'),dive=h('D'),run=inRange(x),b=burst(x);
 const score={
  ryl:badSlow(x.id)?0:peelTarget(p)?.threat.id===x.id?11:p.a.peel&&dive?10:x.id==='Ashe'?9:h('L')?7:dive||h('M')?5:3,
  gun:target(x)?(h('M')?5:8):front?1:3,
  rocket:h('L')?8:h('M')?6:front?1:3,
  dusk:melee(x)?8:run?2:4,
  rift:front?8:melee(x)?6:run?2:4,
  liand:p.a.on('lowhp')?2:x.build==='hp'?13:p.burn.ids.includes(x.id)?11:front&&(p.burn.later||h('H'))?6:front||dive?3:2,
  steel:d+(attack&&d?5:0),merc:(c?6:0)+m+(z.immune&&c?1:0),
  swift:z.slow?9:run?4:1,sorc:target(x)?8:front?1:4,
  plate:front?4:h('Q')?1:6,
  blood:front?8:melee(x)?5:3,void:front?8:5,cap:target(x)?8:front?1:4,
  rand:x.build==='crit'?12:bestCrit(x)?9:d?2:0,zhon:(b?5:0)+d+(x.build==='lethality'||x.id==='Zed'?5:0),
  unend:d&&melee(x)?8:1,dead:d+(run&&d?4:0)+(z.slow&&d?2:0),
  kaenic:m+(b&&m?5:0),force:m+(h('W')&&m?5:0),
  vis:m+(m&&!shielded.has(x.id)&&melee(x)?3:0)+(x.id==='Chogath'?2:0),
  abyss:m+(front?4:0),jak:x.dmg==='x'?9:front?7:3,banshee:c&&m?10:m+(b?2:0),
  morello:z.heal?(h('P')?10:9):h('V')?5:1,thorn:z.heal&&attack?10:attack&&d?6:z.heal?2:1
 }[k]||0;
 return score;
}
function tailored(k,x,z,s,p){
 const {id,build,has:h,dmg}=x;
 const {cc,immune,slow,threat,when,heal}=z;
 const ap=['ap','burn','burst'].includes(build),isM=dmg==='m',isP=dmg==='p',isX=dmg==='x';
 const teamMage=p.a.mages[0]?.name,teammate=p.a.protect[0]?.name;
 const crit=bestCrit(x),physicalItem=['steel','dead','rand','unend'].includes(k);
 const noArmor=physicalItem&&isM;
 const mrItem=['force','kaenic','vis','banshee','abyss'].includes(k);
 // Avoid attributing damage from the wrong build to a champion.
 if(id==='Yuumi'&&k!=='morello')return 'While attached, Yuumi is untargetable. Judge this purchase against the champion carrying her. You can hit her directly once she detaches.';
 if(k==='rand'&&id==='Vayne'&&build!=='crit')return 'Silver Bolts deals true damage. If she buys on-hit items, check the rest of the team for crit before spending this slot.';
 if(k==='rand'&&build==='lethality')return id==='Caitlyn'?'Lethality shifts the threat toward Q and R. Armor still helps, but the crit passive adds little against those spells. Consider Zhonya’s for the shot.':'Armor can soften physical burst from '+threat+'. Lethality alone gives the crit passive little work to do.';
 if(k==='rand'&&id==='Ashe')return 'Her critical strikes strengthen Frost Shot’s slow. Check whether her repeated attacks or the slow is actually costing you the fight before choosing anti-crit.';
 if(k==='rand'&&build==='crit'&&!['Graves','Xayah','Twitch','Caitlyn','Vayne'].includes(id))return 'The crit reduction helps against repeated critical attacks. Close in '+when+', then use the active to stay in range.';
 if(k==='rand'&&['Volibear','Darius'].includes(id)&&!crit)return specifics[id].rand;
 if(k==='rand'&&!crit)return 'Watch for '+threat+'. Unless they buy crit, you are mostly getting the slow and defensive stats here. Check the other threats before committing.';
 if(k==='rand'&&build==='auto'&&h('R')&&!['Graves','Xayah'].includes(id))return 'Confirm crit purchases first. Randuin’s can cut repeated crits while you close in '+when+'. Save the active until you reach them.';
 if(id==='Kayn'&&s.phase==='live'&&s.form==='blue'&&k==='rift')return 'Shadow Assassin wants to finish you in his first rotation. If he leaves before the healing starts, answer his initial burst first.';
 if(id==='Kayn'&&s.phase==='live'&&s.form==='red'&&k==='rift')return 'Rhaast heals in extended fights. Keep your passive running for the damage ramp and use W before his R exit damage. Recheck healing reduction.';
 if(id==='Shaco'&&ap&&physicalItem)return 'His boxes and exploding clone deal magic damage. Armor won’t address either. Check how much damage his teammates deal with basic attacks.';
 if(id==='Twitch'&&ap&&physicalItem)return 'His E adds magic damage per poison stack and his passive deals true damage. Check the attack portion of your recap before adding armor for him.';
 if(id==='Twitch'&&ap&&k==='force')return 'The poison ticks deal true damage. MR helps against the magic portion of E. Check how many repeated magic hits you actually take.';
 if(id==='Katarina'&&k==='kaenic'&&isX)return 'Death Lotus can deliver physical, magic and on-hit damage. The shield covers only the magic part. Save E to stop the channel.';
 if(id==='Irelia'&&ap&&k==='steel')return 'The armor helps with her physical W, even on an AP build. The attack passive adds less if her E and R are doing the work.';
 if(id==='Caitlyn'&&build==='lethality'&&k==='steel')return 'Armor reduces physical Q and R damage. The separate attack reduction earns less if those spells are doing most of the damage.';
 if(id==='Shaco'&&!ap&&build!=='auto'&&mrItem)return 'MR helps against the thrown dagger and boxes. If he is killing you with the opening backstab, protect against physical attacks first.';
 if(k==='merc'&&id==='Kayn'&&s.phase==='live'&&s.form==='red')return 'Rhaast’s W knocks you up. Tenacity won’t shorten it, and his main damage is physical. Look to other enemies to justify Mercs.';
 if(k==='gun'&&id==='Chogath')return 'Feast stacks make him a poor burst target. Gunblade gives no extra HP for his true-damage bite. Burn his health or use the active on a carry.';
 if((k==='ryl'||k==='gun')&&badSlow(id))return partial[id]+' Wait it out before spending your slow.';
 if(k==='liand'&&build==='hp'&&!['Chogath','Sion'].includes(id))return 'You marked a large health investment. Keep the burn rolling '+when+' and check for magic resistance if the damage drops.';
 const special=specifics[id]?.[k];
 if(special)return special;
 if(k==='rand')return 'Reduce repeated critical hits while approaching '+when+'. Use the active once you reach melee range.';
 if(k==='merc'){
  if(cc)return 'Tenacity shortens the '+cc+'. '+(immune?'It leaves the '+immune+' unchanged.':'That gives you an earlier chance to move or cast W before the follow-up.');
  if(immune)return 'Tenacity does not shorten the '+immune+'. '+(isM?'The MR still helps against magic damage.':'Check their other champions for stuns or roots.');
  if(isP)return 'The main threat is '+threat+'. If that is what kills you, armor usually helps more. Look to other enemies for a reason to buy Mercs.';
  return 'The main value here is MR against the magic part of the combo. Watch for '+threat+' and use W before the follow-up.';
 }
 if(k==='steel'){
  if(noArmor||!h('A'))return 'Check how much damage comes from basic attacks. The attack passive won’t solve spell damage on its own. Watch for '+threat+'.';
  return 'Reduce the basic attacks between casts. Close in '+when+'. '+(isX?'Some on-hit damage can still get through.':'The armor helps with physical spells too.');
 }
 if(k==='swift')return slow?'Slow resistance reduces the strength of the '+slow+'. '+(cc?'It won’t shorten the '+cc+'.':'Use the speed to stay in passive range.'):'Use the extra speed to close in '+when+'. '+(cc?'Mercs are better if the '+cc+' is stopping you.':'Look for repeated slows before choosing these boots.');
 if(k==='unend')return !melee(x)||!physical(x)?'Do not count on repeated pulses here. Watch for '+threat+' and check whether several enemies actually stay on top of you.':'Look for a second enemy in range '+when+'. Each pulse takes four seconds. Isolating this target in R gives up the extra healing.';
 if(k==='dead')return noArmor?'The speed can help you close in '+when+', but armor gives little protection against this magic threat.':'Build speed before the fight, then close in '+when+'. '+(slow?'Slow resistance helps against the '+slow+'.':'Use the first hit to help line up E.');
 if(k==='zhon')return 'Use stasis to avoid '+threat+' if W won’t save you. '+(isM?'The armor does little against the magic damage.':'Start your passive first so it keeps ticking while you wait.');
 if(k==='jak')return 'Survive the first five seconds against '+threat+' to get the extra resistances. '+(mixedThreats[id]||'Use W to bridge the opening damage.');
 if(k==='banshee')return cc?'Try to keep the spell shield for the '+cc+'. Use cover so a weaker spell cannot remove it first.':'Watch for '+threat+'. Take the spell shield only if you can deny one key spell without losing it to poke.';
 if(mrItem&&isP)return 'The main danger is '+threat+'. MR won’t stop physical damage. '+(k==='vis'?'The W boost still helps if you shield in time.':'Check the other enemies for a stronger reason to buy MR.');
 if(k==='vis')return 'Shield before '+threat+'. The stronger W can absorb more of the combo.'+(teammate?' It can also amplify incoming shields or heals if you receive them outside R.':'');
 if(k==='force')return 'Watch for '+threat+'. '+(h('W')||build==='burn'?'Repeated magic hits let you build MR and speed while you stay in the fight.':'If the first combo decides the fight, a fresh Kaenic shield may help sooner.');
 if(k==='kaenic')return 'Enter with the magic shield ready for '+threat+'. '+(mixedThreats[id]||'Poke can strip the shield before the main fight.');
 if(k==='abyss')return 'Stay close '+when+' so '+(teamMage||'an allied mage')+' can benefit from the magic damage amplification. R separates you from that follow-up.';
 if(k==='morello'||k==='thorn'){
  if(k==='thorn')return heal&&h('A')?'If a basic attack hits you before the '+heal+', the healing cut can matter. If another ally takes the hits, use Orb.':'Check whether the healing target attacks you. '+(heal?'Orb is more reliable against the '+heal+' if you can reach the recipient.':'Seeing '+threat+' alone does not justify anti-heal.');
  if(!heal)return 'Watch for '+threat+'. Unless this target receives significant healing, use your slot elsewhere. Grievous Wounds cannot cut shields.';
  return allyHealing.has(id)?'Apply magic damage to whoever receives the '+heal+'. Hitting only the source can leave the target at full healing.':'Watch for '+heal+'. Deal magic damage before it happens and stay in passive range to refresh the healing reduction.';
 }
 if(k==='ryl')return p.a.peel&&h('D')?'Tag the dive with Q '+when+'. Your passive keeps reapplying the slow while your carry backs away.':'Land Q '+when+'. '+(h('M')?'Keep the slow active between movement spells. A dash can still create space.':'Stay close enough for your passive to refresh the slow.');
 if(k==='rocket')return 'Use the short dash '+when+' to reach E or R range. '+(cc?'Wait out the '+cc+' before committing.':'If you already reach them, spend the slot on staying power.');
 if(k==='gun')return (aoe(x)?'Look for a softer target. If you must fight here, use':'Use')+' the active '+when+' to set up E. '+(aoe(x)?'One burst may not beat a frontline health bar.':'You have no extra HP if the pick fails.');
 if(k==='dusk')return 'Weave a basic attack after Q '+when+'. '+(inRange(x)?'If you keep landing spells without reaching attack range, the slow from Rylai’s is more reliable.':'Stay in melee for a second Spellblade hit.');
 if(k==='liand')return aoe(x)||p.a.on('hp')?'If this target buys health, each burn ticks harder. Start the burn with Q '+when+' and refresh it with your passive.':'The burn scales with enemy health. If they stay squishy, focus on getting close instead. Look for an opening '+when+'.';
 if(k==='rift')return 'Use W to survive '+threat+'. '+(melee(x)||aoe(x)?'Keep your passive running so the damage and healing can ramp up during the trade.':'If the fight ends before your sustain kicks in, buy an answer to the opener first.');
 if(k==='plate')return 'Use R '+when+'. The speed helps you stay on this target inside the realm, but it only starts after you cast R.';
 if(k==='sorc')return 'Flat penetration rewards you for connecting '+when+' if the target has little MR. '+(cc?'Consider Mercs if the '+cc+' stops you.':'Check for MR purchases before spending gold.');
 if(k==='blood')return 'If they buy MR, start stacking the shred '+when+'. '+(teamMage?teamMage+' can share the benefit outside your R.':'Your passive can build the reduction over a long trade.');
 if(k==='void')return 'Check for MR purchases, then use your full combo '+when+'. The penetration applies immediately, even when you fight alone in R.';
 if(k==='cap')return 'Commit to the AP spike only if you can land your combo '+when+'. If they start buying MR, compare penetration first.';
 return 'Watch for '+threat+'.';
}


function pivot(k,p){
 const a=p.a;
 const pairs={
  ryl:['rocket','If you cannot get close enough to land the first Q.'],
  rocket:['ryl','If you reach them but lose contact after your first hit.'],
  gun:['ryl','If you need health to survive the opening trade.'],
  dusk:['ryl','If you land spells but cannot weave in attacks.'],
  liand:['rift','If they stop buying health and you need sustain in long fights.'],
  rift:['ryl','If you lose contact before the healing starts.'],
  steel:['merc','If a root or stun keeps you from responding.'],
  merc:['steel','If basic attacks account for most of your deaths.'],
  swift:['merc','If a stun or root is the real problem.'],
  sorc:[a.mag>=.5?'merc':'steel','If you die before a second rotation.'],
  plate:['rocket','If you cannot get in range to start R.'],
  rand:['zhon','If one physical combo matters more than repeated crits.'],
  zhon:['rand','If repeated critical hits outlast stasis.'],
  force:['kaenic','If the first magic combo decides the fight.'],
  kaenic:['force','If repeated magic hits keep stripping the shield.'],
  vis:['kaenic','If you die before you can use W.'],
  abyss:['vis','If you usually fight alone in R.'],
  banshee:['kaenic','If poke keeps removing the spell shield.'],
  jak:[a.mag>=.5?'kaenic':'zhon','If you die before the resistances ramp up.'],
  dead:['zhon','If you reach them easily but die to physical burst.'],
  unend:['zhon','If you only get one pulse or spend most of the fight in R.'],
  blood:['void','If you need immediate personal penetration in R.'],
  void:['blood','If allies can follow your sustained magic damage.'],
  morello:['thorn','If the healing threat consistently attacks you and you need armor.'],
  thorn:['morello','If the healing target never attacks you.'],
  cap:['void','If their carries start buying MR.']
 };
 const [alt,why]=pairs[k]||[];
 if(!alt||p.owned.includes(alt)||p.owned.includes(k))return null;
 const earlier=p.path.includes(alt)&&p.path.indexOf(alt)>p.path.indexOf(k)&&p.path.includes(k);
 const already=p.path.includes(alt)&&p.path.includes(k)&&p.path.indexOf(alt)<p.path.indexOf(k);
 return {key:alt,why,label:ITEMS[alt][0],earlier,already};
}
export function matchups(k,s,p,focus=''){
 const foes=p.a.foes.map(x=>{
  const z=profileFor(x,s),raw=importance(k,x,z,p);
  const bonus={none:-6,medium:2,big:5,carry:10}[x.level]||0;
  const score=raw+(raw>=3||bonus<0?bonus:0)+(x.build!=='auto'&&raw>=3?1:0)+(specifics[x.id]?.[k]&&raw>=3?1:0);
  const text=tailored(k,x,z,s,p);
  const small=raw<3;
  return {id:x.id,name:x.name,build:x.build,level:x.level,fed:x.fed,score,small,text,threat:z.threat};
 }).sort((a,b)=>b.score-a.score);
 const chosen=foes.find(x=>x.id===focus);
 if(chosen&&foes.indexOf(chosen)>1){foes.splice(foes.indexOf(chosen),1);foes.splice(1,0,chosen)}
 return {foes,pivot:pivot(k,p)};
}
function reason(k,p){
 const a=p.a;
 if(k==='gun'&&!p.owned.includes('gun'))return p.gunWhy;
 if(k==='liand')return p.burn.why;
 if(k==='rift'&&p.shortTrade)return p.notes.rift;
 if(k==='unend'&&!p.multi)return 'This needs several enemies in melee range for repeated four-second pulses. Your R isolates only one target.';
 if(k==='ryl'&&a.gold<0)return 'From behind, this gives you early health and a way to contribute even without a kill.';
 if(k==='ryl'&&a.peel)return 'Your carry needs space. Slow the first enemy who commits and keep your passive on them.';
 if(k==='ryl'&&a.on('burst'))return 'The 400 HP raises your W shield cap by 120. Use the slow to keep the next attacker in reach.';
 if(k==='merc'&&a.on('cc'))return 'You flagged chain CC. Check which effects tenacity actually shortens.';
 if(k==='rand'&&a.on('crit'))return 'You flagged heavy crit. Check who is landing those attacks before you commit.';
 if(k==='morello'||k==='thorn')return p.warning||'Check who receives healing and whether you can apply the debuff to that champion.';
 if(a.summary&&defenseItems.has(k))return a.summary+'Check what this purchase covers before the next fight.';
 return '';
}
export function explainItem(k,s,p,focus,portrait,opts={}){
 const {foes,pivot:change}=matchups(k,s,p,focus);
 if(!foes.length)return '<p>'+ITEMS[k][3]+'</p><p class="noFoe">Pick an enemy to see which abilities this item helps you answer.</p>';
 const header=reason(k,p);
 const row=x=>{
  const labels=[x.name];
  if(x.build!=='auto')labels.push(paths[x.build]);
  if(x.level)labels.push(levels[x.level].label);
  if(x.small)labels.push('Limited value');
  return `<div class="whyRow${x.small?' limited':''}">${portrait(x.id,32)}<div><div class="whyName"><b>${labels.shift()}</b>${labels.map(l=>'<span>'+l+'</span>').join('')}</div><p>${x.text}</p></div></div>`;
 };
 const limit=opts.compact?1:2;
 return `<div class="whyTeam" aria-label="Why this item against these champions">
 ${header&&!opts.compact?'<p class="whyHeader">'+header+'</p>':''}
 ${foes.slice(0,limit).map(row).join('')}
 ${foes.length>limit&&!opts.compact?`<details class="whyMore"${opts.expanded?' open':''}><summary><span class="moreLabel">See all ${foes.length} matchups</span><span class="lessLabel">Show fewer matchups</span></summary>${foes.slice(limit).map(row).join('')}</details>`:''}
 ${change&&opts.showSwap!==false&&!opts.compact?`<div class="whySwap"><b>${change.already?'Keep '+change.label+' earlier':change.earlier?'Move '+change.label+' up':'Consider '+change.label}</b> ${change.why.replace(/^If /,'if ')}</div>`:''}</div>`;
}
