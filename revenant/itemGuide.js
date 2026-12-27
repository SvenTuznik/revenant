// Summoner’s Rift 26.24. Keep mechanical descriptions separate from build weights.
// Stats and effects checked against 16.24.1 item data and patch-specific item pages.
import {ITEMS} from './engine.js';
import {pets} from './loadout.js';

// Each row gives the trigger, the effect, and one practical Mordekaiser example.
const effects={
 abyss:['Passive · Unmake','Enemy champions within 700 units take 12% more magic damage from you and your allies.','Stay close to the target your mage is hitting. In your ultimate, only your own damage benefits.'],
 rand:['Passive + active','Take 30% less damage from critical strikes. Activate to slow nearby enemies by 70% for 2 seconds.','Check who is actually landing critical hits on you. Save the slow for when they get close.'],
 gun:['Active · Lightning Bolt','Zap one enemy champion for magic damage and slow them by 25% for 1.5 seconds. Omnivamp heals you for part of the damage you deal.','Slow a target before aiming your pull. This item adds no health.'],
 ryl:['Passive · Rimefrost','Damaging abilities slow enemies by 30% for 1 second. Repeated hits refresh the slow.','Your spinning passive keeps nearby enemies slow. Stand beside a carry to help them escape.'],
 rocket:['Active · Supersonic','Dash a short distance and fire a spread of magic missiles. The dash cannot cross walls.','Dash into range before pulling a retreating target.'],
 dusk:['Passive · Spellblade','After casting an ability, your next basic attack deals bonus magic damage, heals you and applies on-hit effects a second time.','Land an attack between spells. You lose the extra hit if your opponent stays out of reach.'],
 liand:['Passive · Torment and Suffering','Abilities burn enemies for 2% of their maximum health as magic damage each second for 3 seconds. Champion combat adds 2% damage each second, up to 6%.','Your passive refreshes the burn. A high-health enemy you can keep hitting gives it time to work.'],
 rift:['Passive · Void Corruption','Gain 2% damage per second fighting champions, up to 8%. At full strength, your damage also heals you. Gain ability power equal to 2% of bonus health.','You need four seconds of combat to unlock the healing.'],
 merc:['Tenacity','Reduces the duration of most stuns, roots, charms, fears and slows by 30%. Knockups and suppression last their usual duration.','Getting control back sooner can give you time to cast your shield.'],
 steel:['Passive · Plating','Take 10% less damage from basic attacks. Armor also protects you from physical damage dealt by abilities.','Look for enemies repeatedly attacking you. The extra 10% reduction is specific to attacks.'],
 swift:['Passive · Fleetfooted','Reduces the strength of slows by 25%. A 40% slow becomes a 30% slow.','Keep moving through repeated slows. Roots and stuns still stop you.'],
 sorc:['Flat magic penetration','Your magic damage ignores 12 points of the target’s magic resistance, down to zero.','Most effective against low resistance when you can already reach your target.'],
 plate:['Passive · Overdrive','Gain 30 ultimate ability haste. Casting your ultimate grants extra movement speed and attack speed for 8 seconds.','The speed helps you chase inside the Death Realm. You still need to get in range to cast it.'],
 blood:['Passive · Vile Decay','Magic damage from abilities and passives reduces a champion’s magic resistance by 7.5% for 6 seconds per stack, up to 30%.','Your passive helps build stacks. Allied magic damage also benefits against the same target.'],
 void:['Percent magic penetration','Your magic damage ignores 40% of the target’s magic resistance. At 150 resistance, your spells treat it as 90.','The penetration works from your first hit and benefits your own damage only.'],
 cap:['Passive · Magical Opus','Increases your total ability power by 30%, including the power from this item.','You get a bigger boost if you already have other ability power items.'],
 zhon:['Active · Stasis','Become invulnerable and untargetable for 2.5 seconds. You cannot move, cast or attack during that time.','Dodge a burst of damage while your spinning passive keeps running. Your ultimate timer keeps counting down.'],
 unend:['Passive · Anguish','Every 4 seconds in champion combat, deal magic damage to nearby enemy champions and heal for 250% of the damage dealt.','Hitting several enemies increases the heal. Inside your ultimate, there is only one possible target.'],
 dead:['Passive · Shipwrecker','Moving builds up to 20 extra movement speed. Your next attack spends that speed for bonus physical damage. Slows are 15% weaker.','Build speed on the approach and spend it when you catch your target.'],
 kaenic:['Passive · Magebane','After 15 seconds without taking magic damage, gain a shield that absorbs magic damage.','Wait for the shield before engaging. Repeated magic poke can delay it.'],
 force:['Passive · Steadfast','Magic damage from enemy champions builds stacks. At 8 stacks you gain 70 magic resistance and 6% movement speed.','Repeated spells help you reach full strength. A single fast combo may land before then.'],
 vis:['Passive · Boundless Vitality','Increases healing and shields you receive by 25%, including your own.','A 400-point shield from your W becomes a 500-point shield. Allied shields also get the bonus.'],
 jak:['Passive · Voidborn Resilience','After 5 seconds in champion combat, gain 30% more bonus armor and bonus magic resistance until combat ends.','Other defensive items increase this bonus. Your base defenses do not count toward it.'],
 banshee:['Passive · Annul','A spell shield blocks the next enemy ability that hits you. It needs time to recharge after it breaks.','Dodge small poke spells so the shield can block a crucial catch.'],
 morello:['Passive · Grievous Wounds','Dealing magic damage to an enemy champion reduces their healing by 40% for 3 seconds.','Hit the champion receiving the heal. Your passive can refresh the effect on several enemies.'],
 thorn:['Passive · Thorns','When an enemy attacks you, they take magic damage. Champion attackers also receive 40% less healing for 3 seconds.','An enemy who only casts spells or attacks your ally can avoid the healing reduction.']
};
const petNames={gust:'Gustwalker Hatchling',mos:'Mosstomper Seedling',red:'Scorchclaw Pup'};
const regen=' · 100% base health regeneration';

export function itemGuide(k){
 if(Object.hasOwn(petNames,k)){
  const pet=pets[k];
  return {name:petNames[k],cost:450,stats:pet.color+' jungle companion',label:'Fully evolved',effect:pet.effect,tip:'Your companion helps fight jungle monsters. Clear camps to evolve it.'};
 }
 if(!Object.hasOwn(ITEMS,k))return null;
 const [name,cost,short,advice]=ITEMS[k];
 const [label,effect,tip]=effects[k]||['Item effect',advice,''];
 let stats=short.replace(/\bAP\b/g,'ability power').replace(/\bAD\b/g,'attack damage').replace(/\bMR\b/g,'magic resistance').replace(/\bhaste\b/g,'ability haste');
 if(['merc','steel','sorc'].includes(k))stats+=' · 45 move speed';
 if(k==='steel')stats='25 armor · 45 move speed';
 if(['vis','kaenic'].includes(k))stats+=regen;
 return {name,cost,stats,label,effect,tip};
}

export const itemImg=(k,size=42)=>`<img class="itemArt" data-shop-item="${k}" src="items/${k}.png" width="${size}" height="${size}" alt="">`;
export const itemEffect=k=>{
 const g=itemGuide(k);
 return g?`<div class="shopEffect"><b>${g.label}</b><p>${g.effect}</p></div>`:'';
};

export function installItemTips(compareTips=()=>''){
 const tip=document.createElement('aside');
 tip.className='shopTip';
 tip.id='shop-tip';
 tip.setAttribute('role','tooltip');
 tip.hidden=true;
 let active=null, pending=null, enter, leave, keyboard=false;
 // A click redraws all six buttons under a stationary pointer. Don't reopen the
 // hover card over the comparison until the user leaves that item.
 let selectedKey='';
 // Attach to the whole item button so the icon, label and keyboard focus agree.
 // Non-button illustrations get a focus target without nesting controls.
 function decorate(root){
  for(const img of root.matches('[data-shop-item]')?[root]:root.querySelectorAll('[data-shop-item]')){
   const k=img.dataset.shopItem, guide=itemGuide(k);
   if(!guide)continue;
   // Keep comparison text readable. The icon still offers the shop tooltip.
   if(img.closest('.scenario')){img.dataset.guide=k;continue}
   const owner=img.closest('button,label,.microScore,.statrow,.petChoice,.otherPick,.itemview')||img;
   owner.dataset.guide=k;
   if(owner.tagName==='BUTTON')continue;
   if(owner.tagName==='LABEL'){
    const input=owner.querySelector('input');
    if(input)input.dataset.guide=k;
    continue;
   }
   owner.tabIndex=0;
   if(owner===img)owner.alt=guide.name;
  }
 }
 function hide(){
  clearTimeout(enter); clearTimeout(leave); pending=null;
  if(active){
   const desc=(active.getAttribute('aria-describedby')||'').split(' ').filter(id=>id&&id!==tip.id);
   if(desc.length)active.setAttribute('aria-describedby',desc.join(' '));
   else active.removeAttribute('aria-describedby');
  }
  active=null;tip.hidden=true;tip.remove();
 }
 function show(el){
  if(!el.isConnected||!el.getClientRects().length)return hide();
  hide();
  const k=el.dataset.guide,g=itemGuide(k);
  if(!g)return;
  active=el;
  tip.innerHTML=`<div class="shopHead"><img width="40" height="40" alt="" src="items/${k}.png"><div><strong>${g.name}</strong><span>${g.cost.toLocaleString('en-US')} gold</span></div></div>
   <div class="shopStats">${g.stats}</div>${itemEffect(k)}<p class="shopHint">${g.tip}</p>${el.matches('.pathitem')?compareTips(k):''}`;
  (el.closest('dialog')||document.body).append(tip);
  tip.hidden=false;
  const r=el.getBoundingClientRect(),pad=10,gap=7,w=document.documentElement.clientWidth,h=window.innerHeight;
  const topSpace=r.top-gap-pad,bottomSpace=h-r.bottom-gap-pad;
  const up=topSpace>=tip.offsetHeight||topSpace>bottomSpace;
  tip.style.maxHeight=Math.min(h-2*pad,Math.max(80,up?topSpace:bottomSpace))+'px';
  tip.style.left=Math.max(pad,Math.min(w-pad-tip.offsetWidth,r.left+(r.width-tip.offsetWidth)/2))+'px';
  tip.style.top=Math.max(pad,Math.min(h-pad-tip.offsetHeight,up?r.top-gap-tip.offsetHeight:r.bottom+gap))+'px';
  el.setAttribute('aria-describedby',[el.getAttribute('aria-describedby'),tip.id].filter(Boolean).join(' '));
 }
 function request(el,delay=0){
  clearTimeout(leave);
  if(active===el||pending===el)return;
  hide(); pending=el;
  tip.style.removeProperty('max-height');
  enter=setTimeout(()=>show(el),delay);
 }
 function deferClose(){clearTimeout(enter);pending=null;clearTimeout(leave);leave=setTimeout(hide,180)}
 decorate(document.body);
 new MutationObserver(changes=>{
  if(active&&(!active.isConnected||!active.getClientRects().length||active.closest('dialog:not([open])')))hide();
  for(const change of changes)for(const n of change.addedNodes)if(n.nodeType===1&&n!==tip)decorate(n);
 }).observe(document.body,{subtree:true,childList:true});
 document.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch')return;
  if(tip.contains(e.target)){clearTimeout(leave);return}
  const el=e.target.closest('[data-guide]');
  if(selectedKey&&el?.matches('.pathitem')&&el.dataset.guide===selectedKey)return;
  selectedKey='';
  if(el)request(el,180);
 });
 document.addEventListener('pointerout',e=>{
  if(e.pointerType==='touch')return;
  const el=pending||active;
  if(el&&(el.contains(e.target)||tip.contains(e.target))&&!el.contains(e.relatedTarget)&&!tip.contains(e.relatedTarget))deferClose();
 });
 document.addEventListener('focusin',e=>{
  if(!keyboard)return;
  const el=e.target.closest('[data-guide]');
  if(el&&!(selectedKey&&el.matches('.pathitem')&&el.dataset.guide===selectedKey))request(el);else hide();
 });
 document.addEventListener('focusout',e=>{if(e.target===active||e.target===pending)hide()});
 document.addEventListener('keydown',e=>{
  keyboard=true;
  selectedKey=['Enter',' '].includes(e.key)?e.target.closest?.('.pathitem')?.dataset.value||'':'';
  if(selectedKey)hide();
  if(e.key==='Escape'&&(active||pending)){
   if(active){e.preventDefault();e.stopPropagation()}
   hide();
  }
 },true);
 document.addEventListener('pointerdown',e=>{
  keyboard=false;
  selectedKey=e.target.closest('.pathitem')?.dataset.value||'';
  if(tip.contains(e.target))return;
  const el=e.target.closest('[data-guide]');
  if(e.pointerType==='touch'&&el&&!el.closest('button,label,input')){
   if(el===active)hide();else request(el);
  }else hide();
 },true);
 document.addEventListener('scroll',e=>{if(!tip.contains(e.target)&&!(keyboard&&pending===document.activeElement))hide()},true);
 window.addEventListener('resize',hide);
 window.addEventListener('blur',hide);
 document.addEventListener('close',hide,true);
}
