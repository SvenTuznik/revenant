import {burnDamage,review} from './options.js';
const fmt=n=>Math.round(n).toLocaleString('en-US');
export function reviewWindow(p,openBox,button,itemImg){
 const field=(id,label,value='',placeholder='',numeric=false)=>'<label>'+label+'<input id="'+id+'" autocomplete="off" '+(numeric?'type="number" min="0" inputmode="numeric"':'type="text"')+' value="'+value+'" placeholder="'+placeholder+'"></label>';
 const html='<div class="defView burnPanel"><div class="statrow">'+itemImg('liand',38)+'<b>'+p.burn.label+'</b></div><p>'+p.burn.why+'</p>'+
 '<h3>What does one burn do?</h3><div class="calcRow">'+field('targetHp','Target max HP',2500,'',true)+field('targetMr','Effective MR',50,'',true)+'</div>'+
 '<output aria-live="polite" id="burnResult"></output>'+
 '<small>One full application burns for 2% of max HP per second for three seconds. Use MR after reduction and penetration. Repeated hits refresh the effect. This estimate omits damage modifiers, including the combat bonus of up to 6%. '+ 
 '<a target="_blank" rel="noopener noreferrer" href="https://lockit.gg/lol/items/liandrys-torment/">Item details</a></small>'+
 '<h3>Review a finished game</h3><div class="calcRow">'+field('itemDamage','Tooltip damage','','e.g. 2.5k')+field('gameDamage','Champion damage','','Total dealt')+field('boughtAt','Purchase time','','mm:ss')+field('endedAt','End time','','mm:ss')+'</div>'+
 '<output aria-live="polite" id="burnRecap"></output>'+
 '<small>Use champion-only damage on the same basis for both totals. Check what the tooltip counts. The share uses the whole game, including time before purchase. It cannot measure what another item would have added.</small>'+
 '<p><b>Review the last two fights.</b> Did your passive reach multiple enemies? Did a high-HP target stay in it? If you died before a second Q or never reached a target, test defense or access first.</p>'+
 '<small>These inputs disappear when closed. They never affect either build mode.</small><div class="row modalfoot">'+button('close','Done','primaryBtn')+'</div></div>';
 openBox('Liandry’s value',html,'preferences');
 const el=id=>document.getElementById(id),v=id=>el(id).value.trim();
 function update(){
  const hp=Number(v('targetHp')),mr=Number(v('targetMr')),d=burnDamage(hp,mr);
  el('burnResult').innerHTML=d!=null&&v('targetMr')&&Number.isFinite(d)?'<b>≈ '+fmt(d)+' magic damage</b> over 3 seconds. A target with 1,000 more HP takes about '+fmt(burnDamage(1000,mr))+' more at the same MR.':'Enter a positive HP amount and nonnegative effective MR.';
  const r=review(v('itemDamage'),v('gameDamage'),v('boughtAt'),v('endedAt'));
  const pieces=[];
  if(r.rate!=null)pieces.push('<b>'+fmt(r.rate)+'</b> damage per minute owned');
  if(r.share!=null)pieces.push('<b>'+r.share.toFixed(1)+'%</b> of whole-game champion damage');
  if(r.invalidTime)pieces.push('Use minutes or mm:ss with purchase before game end.');
  if(r.invalidTotal)pieces.push('Check both damage totals.');
  el('burnRecap').innerHTML=pieces.join(' · ')||'Enter damage and either a total or both times to compare.';
 }
 el('dialogBody').querySelector('.burnPanel').addEventListener('input',update);
 update();
}
