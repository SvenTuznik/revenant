import {components,ITEMS,bootKeys} from './engine.js';
// These questions are for reflection. They never participate in the build decision.
export const test={
 gun:'Did the active create a kill you could survive without extra health?',
 ryl:'After the first hit, did the slow let you land another Q or protect a carry?',
 dusk:'Could you weave repeated basic attacks between spells?',
 rocket:'Did the dash put you in range to land E or cast R?',
 liand:'Did you keep the burn on a high-health target through the fight?',
 rift:'Did you live long enough to deal damage with Riftmaker fully stacked?',
 plate:'Could you already enter R range and stay on your target afterward?',
 blood:'Did you keep reducing magic resistance while your team could follow up?',
 void:'Was high magic resistance the reason you couldn’t finish your target?',
 cap:'Were you already landing your damage and surviving the return hit?',
 rand:'Was critical strike damage the main reason you died?',
 zhon:'Did stasis avoid a key spell or keep you safe when you came out of R?',
 unend:'Were several enemies still next to you when it triggered a second time?',
 dead:'Did the extra movement speed get you through physical poke and into range?',
 kaenic:'Was the shield ready for the magic damage that would have killed you?',
 force:'Did you take repeated magic hits and survive long enough to stack resistance?',
 vis:'Did you cast W or receive meaningful healing before the burst landed?',
 abyss:'Were you close to the enemy while your allies dealt magic damage?',
 jak:'Were you still fighting after five seconds with other resistances already built?',
 banshee:'Did the spell shield stop the dangerous ability or just cheap poke?',
 morello:'Were you damaging the champion who received the heal?',
 thorn:'Did the champion who needed healing reduction actually attack you?',
 steel:'Did repeated basic attacks account for much of the damage you took?',
 merc:'Did shorter stuns, roots or fears give you time to use W?',
 swift:'Were repeated slows keeping you from getting in range?',
 sorc:'Did you have enough safety to trade defensive boots for damage?'
};
export function lesson(p,k){
 if(p.component===k&&p.first===k)return components[k].label+' builds into '+ITEMS[k][0]+'. '+components[k].tip;
 const {a}=p;
 if(k==='gun')return p.gunWhy;
 if(k==='unend'){
  if(p.multi)return 'This is a possible exception. Several physical threats are staying close. Check that they are still in range at four and eight seconds. Your R removes the extra targets.';
  if(a.on('duel'))return 'Your R leaves only one possible target. If you spend the fight dueling, expect little healing from the area effect.';
  if(a.mag>.52)return 'This buys armor while magic damage is the main danger. Consider Kaenic Rookern for burst or Force of Nature for repeated spells.';
  if(a.on('burst'))return 'The first heal takes four seconds. If you die sooner, cover the opening hit instead.';
  if(a.kited||a.tooFar)return 'No nearby enemy means no healing. Movement speed or a repeated slow can keep your passive in range.';
  return 'The heal checks nearby enemies every four seconds. In R you can only hit one. Look for several physical threats staying close through multiple pulses.';
 }
 if(k==='dusk'&&(a.kited||a.tooFar||a.peel))return 'Spellblade needs an attack after a spell. If you only get one Q before they leave, the slow or a way in matters more.';
 if(k==='ryl'&&a.tooFar)return 'Rylai’s starts working after your first hit. If you never get that hit, solve the gap first.';
 if(k==='rift'&&a.on('burst'))return 'The healing comes late. If you die in the opening combo, prioritize the damage type in your death recap.';
 if(k==='liand')return p.burn.why;
 if(k==='rocket'&&!a.tooFar)return 'The dash earns its slot when you cannot reach E or R range. Once you can reach them, consider a slow or sustained damage.';
 if(k==='rand'&&!a.on('crit')&&!a.n('R'))return 'Check their actual crit purchases. Physical spells alone do not justify the critical damage passive.';
 if(k==='thorn'&&!a.reflect)return 'Check who actually attacks you. If the healing target ignores you, Bramble may never apply its debuff to them.';
 return p.notes[k]||ITEMS[k][3];
}
export function comparison(best,other){
 if(!best||other===best)return '';
 const d=ITEMS[other][1]-ITEMS[best][1];
 const cost=d===0?'Same cost as ':Math.abs(d).toLocaleString('en-US')+'g '+(d>0?'more than ':'less than ');
 return cost+ITEMS[best][0]+'.';
}
export const studyKeys=Object.keys(ITEMS).filter(k=>!bootKeys.includes(k)).sort((a,b)=>ITEMS[a][0].localeCompare(ITEMS[b][0]));
