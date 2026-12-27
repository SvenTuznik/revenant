import {ITEMS,bootKeys,plan} from './engine.js';
import {defense,undoRecap} from './durability.js';
const fmt=n=>Math.round(n).toLocaleString('en-US');

const splitPercent=recap=>{let t=Math.round(recap[2]*100),a=Math.min(100-t,Math.round(recap[0]*100));return [a,100-a-t,t]};
function model(s,p,config){
 const items=s.phase==='live'?p.owned:[p.first,p.boot];
 return defense(s,p.a.mag,items,p.runes.shards[2],config);
}
function rationale(s,d){
 const [top,runner]=d.comp;
 const tie=runner.rate>.96*top.rate;
 const message=tie?'The two best components are within 4% per gold. Choose the one that builds into your next item.':top.id==='hp'?'Health covers both damage types and raises your W cap.':top.id==='ar'?'Armor makes your existing HP and shield last longer against physical hits.':'MR makes your existing HP and shield last longer against magic hits.';
 return message;
}
function thresholdNote(d){
 if(!d.threshold)return 'Against flat true damage, health is the only one of these components that adds durability.';
 return 'With these resistances and this incoming damage mix, '+d.bestRes.name+' beats Ruby Crystal per gold above about '+fmt(d.threshold)+' max HP. Below that, health wins. This changes after each purchase.';
}
function meter(d){
 const [a,b,t]=splitPercent(d.recap);
 return `<div class="damageLegend"><span>Physical ${a}%</span><span>Magic ${b}%</span><span>True ${t}%</span></div><div class="damageBar" aria-hidden="true"><i style="width:${a}%"></i><i style="width:${b}%"></i><i style="width:${t}%"></i></div>`;
}
function headline(d){
 const [h,a,m]=d.vector;
 return `<div class="defRead"><strong>${fmt(d.ehp)} <small>effective HP</small></strong><span>${fmt(h)} HP · ${fmt(a)} armor · ${fmt(m)} MR</span></div>`;
}
function assumption(s,d){
 return (d.manual?'Your stats':'Level '+d.level+' estimate')+(s.phase==='live'?(d.manual?'':d.items.length?' · completed items':' · no finished items'):' · after first item and boots')+(d.shield?' · one full W':'');
}
export function defenseSummary(s,p){
 const d=model(s,p),best=d.comp[0];
 return `<div class="row"><h2>Defense check</h2><button class="plain" data-action="defense">Compare stats</button></div>
 <p class="defMeta">${assumption(s,d)}</p>${headline(d)}${meter(d)}
 <p class="defMeta">${s.phase==='live'&&s.defense?.split?'Based on your recap':'Estimated mix · true damage needs a recap'} · W ${d.shield?'charged':'excluded'}</p>
 <p class="explain"><b>${best.name} · +${best.rate.toFixed(1)} effective HP per 100g.</b> ${rationale(s,d)}</p>
 ${p.tiebreak?'<p class="defMeta">Close call · '+ITEMS[p.tiebreak.best][0]+' gets priority over '+ITEMS[p.tiebreak.other][0]+' for extra effective HP per gold.</p>':''}
 <p class="defMeta">${thresholdNote(d)}</p>`;
}
const num=(name,label,v,min,max,step=1)=>`<label>${label}<input id="${name}" type="number" min="${min}" max="${max}" step="${step}" value="${v}" inputmode="decimal" required></label>`;
function table(d,rows){
 return '<div class="defTable"><div><span>Purchase</span><span>Extra EHP</span><span>Per 100g</span></div>'+rows.map((r,i)=>`<div class="${i?'':'bestStat'}"><span>${r.name}<small>${fmt(r.gold)}g</small></span><b>+${fmt(r.gain)}</b><b>+${r.rate.toFixed(1)}</b></div>`).join('')+'</div>';
}
export function defenseDialog(open,s,p,done,startRecap=false){
 const live=s.phase==='live',cfg=(live?s.defense:s.forecast)||{},base=model(s,p),[h,a,m]=base.vector.map(x=>+x.toFixed(1)),[ph,mg,tr]=splitPercent(base.recap);
 const choices=Object.entries(ITEMS).filter(([k])=>!base.items.includes(k)&&!bootKeys.includes(k)).sort((a,b)=>a[1][0].localeCompare(b[1][0]));
 const sel=(id,label,key)=>`<label>${label}<span class="selectframe"><select id="${id}">${choices.map(([k,v])=>'<option value="'+k+'" '+(key===k?'selected':'')+'>'+v[0]+'</option>').join('')}</select></span></label>`;
 const expected=p.tiebreak?.best||p.path.find(k=>!base.items.includes(k)&&!bootKeys.includes(k))||choices[0][0];
 const defPick=p.tiebreak?.other||p.path.find(k=>!base.items.includes(k)&&k!==expected&&['vis','zhon','rand','force','kaenic','jak','dead','unend','thorn','abyss'].includes(k))||choices.find(([k])=>k!==expected)[0];
 open(startRecap?'Death recap':'Defense check',`<form id="dform" class="defView">
 <p>${live?'Use your current level and completed purchases. Enter the totals from your stat panel if you have them.':'Model a fight after '+ITEMS[p.first][0]+' and '+ITEMS[p.boot][0]+'. Switch to In game to enter current stats or a death recap.'}</p>
 <div class="defEntry">${num('dLevel','Level',base.level,1,18)}
 <label><input id="dShield" type="checkbox" ${base.shield?'checked':''}> One fully charged W</label></div>
 ${live?`<label><input type="checkbox" id="dManual" ${base.manual?'checked':''}> Enter my total stats including items</label>
 <div class="defInputs" id="dStats">${num('dHP','Max HP',h,1,30000,'any')}${num('dAR','Armor',a,0,2000,'any')}${num('dMR','MR',m,0,2000,'any')}</div>
 <label><input type="checkbox" id="dCustom" ${cfg.split||startRecap?'checked':''}> Use damage taken from my last death</label>
 <div id="dSplit"><div class="defInputs">${num('dPhys','Physical %',ph,0,100)}${num('dMagic','Magic %',mg,0,100)}${num('dTrue','True %',tr,0,100)}</div>
 <small>Use the stats you had at that death. Percentages must add to 100. A manual split takes priority over Auto and the enemy build estimates.</small></div>`:''}
 <div id="dResult" aria-live="polite"></div>
 <h3>Compare two completed items</h3>
 <div class="defPair">${sel('dA','Option A',expected)}${sel('dB','Option B',defPick)}</div>
 <div id="dComparison"></div>
 <small>Both start from the same stats. Each row adds one item in isolation, even if your inventory is full. This comparison excludes damage, healing, anti-heal, crit reduction, boot passives and stasis.</small>
 <details><summary>How much armor is enough?</summary><p>Each point of armor adds 1% of your HP in effective health against physical damage. MR works the same way against magic. Health covers both and flat true damage. A fixed ratio misses how often you take each type.</p><p>At these component prices, against only physical damage, armor and HP give equal durability per gold when HP = 7.5 × (100 + armor). Against magic alone, use MR instead. Try 1,500 HP and 100 armor against pure physical damage to see the tie.</p>
 <p>For a mix, divide usable health by the fraction of incoming damage that gets through. Physical and magic fractions use 100 ÷ (100 + resistance). True damage passes through. A recap already includes mitigation, so we first undo that step at the stats you enter. A saved split holds the incoming damage mix steady as you add purchases.</p>
 <p>Estimates include base growth, the planner’s health shard and finished items. One W adds 30% of max HP if fully charged and absorbed, plus Spirit Visage’s shield bonus if equipped. Other runes, penetration, % health effects, temporary buffs, R, stasis and passive shields are excluded. Use actual values when you can.</p>
 <p>In game, similar armor and MR options can switch order if one grants over 10% more effective HP per gold. This is a coaching threshold. Strong matchup needs take priority. The component comparison does not force a purchase.</p>
 <a href="https://wiki.leagueoflegends.com/en-us/Health" target="_blank" rel="noopener noreferrer">Effective health</a> · <a href="https://ddragon.leagueoflegends.com/cdn/16.24.1/data/en_US/champion/Mordekaiser.json" target="_blank" rel="noopener noreferrer">Riot stats</a></details>
 <div class="row modalfoot"><button type="button" class="plain" id="dReset">Reset estimates</button><button class="primaryBtn" id="dSave" type="submit">Apply to planner</button></div></form>`,'preferences');
 const $=id=>document.getElementById(id),val=id=>Number($(id).value);
 let proposed;
 function draw(){
  const manual=live&&$('dManual').checked,custom=live&&$('dCustom').checked;
  if(live){for(const [id,on] of [['dStats',manual],['dSplit',custom]]){
   $(id).hidden=!on;$(id).querySelectorAll('input').forEach(el=>el.disabled=!on);
  }}
  $('dLevel').disabled=manual;
  const def={level:val('dLevel'),shield:$('dShield').checked};
  if(manual){def.current=['dHP','dAR','dMR'].map(val);def.anchor=p.owned}
  const split=custom?['dPhys','dMagic','dTrue'].map(val):[];
  const err=!$('dform').checkValidity()?'Check the ranges on your inputs.':custom&&split.reduce((a,b)=>a+b,0)!==100?'Damage percentages must add to 100.':'';
  $('dSave').disabled=!!err;
  if(err){$('dResult').textContent=err;$('dComparison').innerHTML='';return}
  if(custom){
    const keep=cfg.split&&split.join()===[ph,mg,tr].join()&&manual===base.manual&&(manual?def.current.join()===[h,a,m].join():def.level===base.level);
    def.split=keep?cfg.split:undoRecap(model(s,p,def).vector,split);
  }
  proposed=def;
  const alt=live?{...s,defense:def}:s,preview=live?plan(alt):p;
  const d=model(alt,preview,def);
  $('dResult').innerHTML=headline(d)+meter(d)+table(d,d.comp)+'<p>'+rationale(s,d)+'</p><p>'+thresholdNote(d)+'</p>'+(live&&p.next!==preview.next?'<p>Updated next buy · '+ITEMS[preview.next][0]+'</p>':'');
  $('dComparison').innerHTML=$('dA').value===$('dB').value?'<small>Choose two different items.</small>':table(d,['dA','dB'].map(id=>{const k=$(id).value,[name,gold]=ITEMS[k];return {name,gold,...d.item(k,gold)}}).sort((x,y)=>y.rate-x.rate));
 }
 $('dReset').onclick=()=>done(null);
 $('dform').oninput=e=>{
  if(e.target.id==='dManual'&&e.target.checked&&!base.manual){
   const current=model(s,p,{level:val('dLevel')});
   ['dHP','dAR','dMR'].forEach((id,j)=>$(id).value=+current.vector[j].toFixed(1));
  }
  draw();
 };
 $('dform').onsubmit=e=>{e.preventDefault();draw();if(!$('dSave').disabled)done(proposed)};
 draw();
 if(live&&startRecap){$('dPhys').focus();$('dPhys').select()}
}
