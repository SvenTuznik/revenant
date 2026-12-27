// A broad frontline or bruiser tag predicts contact, not the actual HP bar.
// Keep enemy damage patterns out of the burn decision.
const growers=new Set(['DrMundo','Sion','Chogath']);
const tanks=new Set('Ornn Zac Sejuani Skarner TahmKench Maokai Shen KSante Rammus Nunu Amumu Malphite Poppy'.split(' '));
const names=xs=>xs.slice(0,2).map(x=>x.name).join(' and ');
export function burnRead(foes,on){
 const explicit=foes.filter(x=>x.build==='hp');
 const heavy=foes.filter(x=>x.build==='hp'||x.build==='tank'||x.build==='auto'&&(growers.has(x.id)||tanks.has(x.id)));
 const core=heavy.filter(x=>x.i!==4||x.build==='hp');
 const stackers=core.filter(x=>x.id==='Sion'||x.id==='Chogath');
 const bodies=foes.filter(x=>x.has('H')||x.build==='bruiser'||heavy.includes(x));
 const bruisers=bodies.filter(x=>!heavy.includes(x));
 const low=on('lowhp'),confirmed=!low&&on('hp');
 const rush=!low&&(confirmed||core.length>=2||core.length===1&&heavy.length>=2&&bodies.length>=3);
 const brawl=on('brawl')&&bodies.length>=2||bodies.length>=3&&foes.filter(x=>x.has('F')&&!x.has('L')).length>=3;
 const area=on('area')&&on('brawl')&&!on('burst')&&!on('gap');
 const later=area||!low&&(rush||core.length>0||brawl);
 const label=on('short')?'Short fights':area?'Prolonged contact':low?'Low priority':confirmed?'Confirmed HP':rush?'Strong burn targets':later?'Consider later':'Situational';
 let why;
 if(on('short'))why='Short fights give you few chances to refresh the burn. One full burn can still matter on a high-HP target. Favor immediate impact if the fight ends in one rotation.';
 else if(!low&&stackers.length===2)why=names(stackers)+' both gain permanent health from their abilities. Your passive refreshes a separate burn on each of them when they stay close. In R you can burn only one. '+(on('mr')?'Their magic resistance reduces each tick. Prioritize a way to lower it.':'Watch for magic resistance as their health grows.');
 else if(area&&rush&&core.length)why='You can keep hitting several enemies, including '+names(core)+'. Large health pools raise each tick and repeated hits refresh the burn. In R you can burn only one target.';
 else if(area)why='You are hitting several enemies over time. Reapplying the burn to multiple targets can justify Liandry’s even against modest health pools. In R you can only hit one.';
 else if(low)why='You marked little bonus HP on the enemies you hit. Look for a way to stay in range or survive their damage first.';
 else if(confirmed)why='You confirmed that the targets you fight are stacking health. Each second of contact refreshes the burn. Check their magic resist too.';
 else if(explicit.length)why='You marked '+names(explicit)+' as stacking health. The burn pays off if you keep hitting '+(explicit.length===1?'that target':'those targets')+'. Buy for access first if you cannot reach them.';
 else if(core.length)why=names(core)+(core.length===1?' is a likely health buyer. ':' are likely health buyers. ')+(rush?'Several frontliners can keep the burn running.':'Check how often you actually fight the frontline before committing a slot.')+' If they stack MR, consider penetration.';
 else if(brawl)why='Extended fights against '+names(bodies)+' give you time to refresh the burn. Check their HP purchases before committing. Riftmaker helps if you need sustain.';
 else if(bruisers.length)why=names(bruisers)+' may buy some health. '+'A bruiser build alone is a weak reason to buy the burn. Look for large HP bars you can hit repeatedly.';
 else if(heavy.length)why=names(heavy)+' can soak damage, but a support on a lower budget may be your only burn target. Check actual HP first.';
 else why=foes.length?'No clear high-HP target yet. The burn still works, but check whether you can keep hitting someone long enough to justify it.':'Look for enemies buying substantial health who stay in reach of your passive.';
 if(!low&&(on('gap')||on('kite')||on('burst')))why+=' Solve the problem you flagged before investing in longer fights.';
 return {rush,later,confirmed,area,label,why,ids:low?[]:heavy.map(x=>x.id),explicit:!low&&!!explicit.length};
}

// Gunblade is an offensive pick tool. A safe opener and a follow-up after
// a health purchase have different opportunity costs.
export function gunRead(a,done){
 const {foes,back,engage,tanks,setup,on,strongCC,priority,kited,tooFar,long,gold,peel}=a;
 const targets=back.filter(x=>!['Yuumi','Olaf','MasterYi'].includes(x.id)).sort((a,b)=>Number(a.has('D'))-Number(b.has('D')));
 const reachable=targets.filter(x=>!x.has('M')&&!x.has('D'));
 const target=(reachable[0]||targets[0])?.name;
 const help=!!(engage.length&&tanks.length&&setup);
 const cleanSetup=help&&reachable.length>=2&&a.n('B')<3;
 const angle=on('safe')||cleanSetup;
 const problem=gold<0?'When behind, prioritize cheaper control and health. Gunblade costs 400g more than Rylai’s.':
 peel?'Your carries need protection. One brief slow cannot keep several divers off them.':
 on('burst')||priority||on('crit')||on('auto')?'Survive the opening damage first. Gunblade gives no health and healing takes time.':
 !target?'Wait for a vulnerable target you can reach before committing to burst.':
 a.burn.later||long||on('mr')?'You expect extended frontline fights. Save the slot for sustained damage or penetration.':
 tooFar||on('gap')?'You need to reach a target before the active helps. Rocketbelt offers a short dash.':
 strongCC||kited&&!on('safe')||on('cc')?'Their control or range can end your chase. Rylai’s adds 400 health and slows repeatedly after you connect.':
 a.n('B')>=3&&!on('safe')?'Several burst threats can punish an attempt on '+target+'. Wait for a clear flank and keep your W ready.':
 foes.length<3?'Add more enemies before committing to a zero-health item.':'';
 const canPick=!problem&&(angle||help&&reachable.length>=1);
 const pickWindow=canPick&&gold>0&&angle;
 const protectedStart=!done.length||done.some(k=>['dusk','rift','ryl','liand','plate','blood','jak','vis','rand','force','kaenic','dead','morello'].includes(k));
 const gunLater=canPick&&protectedStart&&!done.includes('rocket')&&(angle||gold>0||on('short'))&&!on('heal');
 const approach=on('safe')?'Use your flank':setup?'Follow '+setup.name+'’s engage':'Wait for a flank';
 const why=problem||(pickWindow&&!done.length?'Your lead gives you room to trade early health for burst. ':gunLater?'Buy health first. Gunblade can follow if you can survive the counterattack. ':done.includes('rocket')?'Rocketbelt already covers access. Consider adding health or sustained damage first. ':'Wait for a safe angle and enough durability to commit. ')+approach+' and slow '+target+' to set up E. The active buys 1.5 seconds.';
 return {canPick,pickWindow,gunLater,cleanSetup,gunWhy:why};
}
