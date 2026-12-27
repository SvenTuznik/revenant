import {CHAMPS as C} from './champions.js';
import {direction} from './trends.js';

// Kit-based judgments. Early pressure is distinct from results of short games.
const bucket=ids=>{const set=new Set(ids.split(' '));return x=>set.has(x.id)};
const pressure=bucket('Aatrox Akshan Ashe Blitzcrank Brand Caitlyn Darius Draven Elise Fiora Graves Heimerdinger Irelia Jayce Kalista Karma Kennen Kled Leblanc LeeSin Lucian Lux Nami Nidalee Olaf Pantheon Poppy Pyke Quinn RekSai Renekton Rengar Riven Sett Shaco TahmKench Talon Teemo Thresh Trundle Varus Warwick XinZhao Zoe Zyra');
const farm=bucket('Aphelios AurelionSol Azir Belveth Evelynn Fiddlesticks Gwen Jinx Kassadin Karthus Kayle Kayn KogMaw MasterYi Mordekaiser Nasus Nocturne Smolder Sona Veigar Vladimir Zeri');
const late=bucket('Anivia Aphelios AurelionSol Azir Cassiopeia Gangplank Gwen Jinx Karthus Kassadin Kayle KogMaw MasterYi Ornn Ryze Senna Smolder Sona Tristana Twitch Vayne Veigar Viktor Vladimir Xayah Yone Yunara Zeri');
const starts=bucket('Alistar Amumu Annie Ashe Azir Blitzcrank Diana Fiddlesticks Galio Gnar Gragas Hecarim JarvanIV Kennen Leona Lissandra Malphite Maokai MonkeyKing Nautilus Neeko Nocturne Nunu Ornn Rakan Rammus Rell Sejuani Seraphine Sion Skarner Thresh Varus Vi Yone Zac');
const artillery=bucket('Azir Caitlyn Corki Ezreal Hwei Jayce Karma Lux Mel Nidalee Seraphine Taliyah Varus Velkoz Xerath Ziggs Zoe');
const burstCombo=bucket('Amumu AurelionSol Azir Brand Diana Fiddlesticks Galio Gnar Hwei JarvanIV Kennen Malphite MissFortune MonkeyKing Neeko Orianna Rell Rumble Seraphine Swain Veigar Velkoz Viktor Yasuo Yone Zac Zyra');
const side=bucket('Camille Fiora Gwen Jax Nasus Quinn Trundle Tryndamere Yone Yorick');
const save=bucket('Alistar Anivia Braum Galio Gragas Ivern Janna Karma Kindred Lulu Milio Morgana Nami Orianna Poppy Renata Shen Soraka TahmKench Taric Thresh Zilean');
const scalingTank=bucket('Ornn Chogath DrMundo Sion');
const specialist=x=>x.build==='auto'&&C[x.id].roles.includes('TJMBS'[x.i]);
const nms=(xs,def='your carries')=>xs.slice(0,2).map(x=>x.name).join(' and ')||def;
const cap=(x,b)=>Math.min(b,Math.max(-b,x));
const tag=(c,t)=>c.filter(x=>x.has(t));
const morde={...C.Mordekaiser,id:'Mordekaiser',i:1,build:'auto',has:k=>C.Mordekaiser.t.includes(k)};
function describe(team){
 const trend=x=>specialist(x)?direction(x.id):0;
 const core=x=>!['utility','tank','hp'].includes(x.build);
 const diveRisk=x=>3*((x.rank??1)-1)+Number(x.i===1)+Number(x.has('B'));
 const front=tag(team,'F'),dive=tag(team,'D').sort((a,b)=>diveRisk(b)-diveRisk(a)),protect=team.filter(save);
 const engage=team.filter(starts),combo=team.filter(burstCombo);
 const poke=team.filter(x=>core(x)&&artillery(x));
 const range=team.filter(x=>x.has('L')&&!x.has('F')&&x.build!=='utility'&&(x.i!==4||artillery(x)));
 const back=team.filter(x=>core(x)&&!x.has('F')&&x.i!==4&&(x.i===3||x.has('A')||late(x)||x.has('L')));
 const carries=team.filter(x=>(core(x)&&late(x)&&(x.i!==4||x.id==='Sona'||x.id==='Senna'))||(scalingTank(x)&&x.build==='auto'));
 const carryRisk=x=>2*((x.rank??1)-1)+1.5*late(x)+Number(x.i===3)+Number(x.has('L'))+trend(x)*.25;
 const star=[...back].sort((x,y)=>carryRisk(y)-carryRisk(x))[0]||carries[0];
 const long=team.filter(x=>trend(x)>0).sort((x,y)=>trend(y)-trend(x)),short=team.filter(x=>trend(x)<0).sort((x,y)=>trend(x)-trend(y));
 const pressurePicks=team.filter(x=>pressure(x)||x.has('I'));
 const early=pressurePicks.length-team.filter(farm).length*.55;
 const scale=cap(carries.length,3)*1.35+(star&&front.length ? .6 : 0)+(star&&protect.length ? .65 : 0)+cap(team.reduce((n,x)=>n+trend(x),0)*.24,1);
 const five=Number(front.length>0)+Number(engage.length>0)+Number(protect.length>0&&!!star)+Number(combo.length>=2&&engage.length>0)+Number(!!star&&!!range.length);
 const plan=poke.length>=2?'Poke before the fight':dive.length>=2&&engage.length?'Dive the backline':combo.length>=2&&engage.length?'Chain area control':protect.length&&star?'Protect the carry':front.length&&star?'Fight front to back':engage.length?'Catch one target':'Play for small fights';
 return {team,front,dive,protect,engage,combo,poke,range,star,back,carries,long,short,pressurePicks,early,scale,five,plan,split:team.filter(side)};
}
export function strategy(a){
 const us=describe([...a.allies,morde].sort((x,y)=>x.i-y.i)),them=describe(a.foes);
 const full=us.team.length===5&&them.team.length===5;
 const verdict=(d,floor=1.5)=>!full?null:d>=floor?1:d<=-floor?-1:0;
 const early=verdict(us.early-them.early),lateEdge=verdict(us.scale-them.scale,1.45);
 const engageEdge=x=>Number(x.engage.length>=2)+Number(x.combo.length>=2&&x.engage.length>0)+Number(x.dive.length>=2&&x.engage.length>0);
 const mid=verdict(engageEdge(us)-engageEdge(them)+.5*(us.five-them.five),1.45);
 const edge=verdict((us.five-them.five)*.8+(early||0)*.45+(mid||0)*.55+(lateEdge||0)*.7,1.25);
 const exposed=full&&!!us.star&&them.dive.length>=2&&us.protect.length===0;
 const siege=full&&them.poke.length>=2&&them.range.length>us.range.length&&us.engage.length<=1;
 const keepUp=full&&lateEdge===-1&&them.range.length>=2&&!!them.star;
 const outzone=full&&them.poke.length>=2&&us.engage.length===0&&them.range.length>=2;
 const attrition=full&&them.front.length+them.dive.filter(x=>!x.has('F')).length>=3&&them.range.length<=1;
 const magicZone=full&&them.team.filter(x=>x.dmg==='m'&&x.has('W')).length>0&&them.range.filter(x=>x.dmg==='m').length>=2;
 return {us,them,full,edge,early,mid,lateEdge,exposed,siege,keepUp,outzone,attrition,magicZone};
}
export function battlePlan(t){
 const {us:u,them:v,early,mid,lateEdge:late,full}=t;
 const ally=u.star?.name||'your carry',enemy=v.star?.name||'their carry';
 const j=v.team.find(x=>x.i===1),listed=id=>v.team.some(x=>x.id===id),friend=id=>u.team.some(x=>x.id===id);
 const urgency=late<0?'Build a lead before their carries come online. Trade a pick for a tower or a neutral objective. A late win is still possible if you catch '+enemy+' before the fight.':late>0?'You can afford an even start. Keep waves and camps flowing to '+nms(u.carries,ally)+'. Trade away a risky early objective if your lanes cannot move.':'You don’t need an early stomp. An even game is playable. Get to objectives first so you can choose how the fight starts.';
 const opening=j?.has('I')?'Guard your second buff against '+j.name+'. Check which lane can move before you contest a camp.':j?.id==='Nocturne'?'Track Nocturne’s first clear. Warn pushed lanes as he approaches level 6 and path toward a countergank.':early>0?'Play toward '+nms(u.pressurePicks,ally)+' if the wave lets them move first. Take a camp or objective together.':early<0?'Respect early pressure from '+nms(v.pressurePicks,j?.name||'their lanes')+'. Trade camps across the map if your lanes cannot move.':'Clear toward a lane with setup'+(u.engage.length?' from '+nms(u.engage):'')+'. Check the wave before contesting the river.';
 const plan=friend('Gnar')?'Track Gnar’s Rage before grouping. Start near a wall when Mega Gnar is available'+(friend('Yone')?' and let Yone follow his engage.':'.'):u.poke.length>=2?'Let '+nms(u.poke)+' chip them down before committing. Keep a path out if they dive.':u.engage.length?'Follow '+nms(u.engage)+' from a second angle. Once you commit, avoid splitting damage between targets.':u.protect.length?'Hold the front line with '+nms(u.protect)+' while '+ally+' deals damage.':'Use fog of war to start a smaller fight. Avoid giving them a clear view of your approach.';
 const danger=v.poke.length>=2?'If '+nms(v.poke)+' set up first, they can damage you before you reach them. Approach from two angles or trade objectives.':v.dive.length>=2?'Watch '+nms(v.dive)+' coming from the side. Keep vision behind '+ally+' and save a cooldown for the second diver.':v.engage.length?'Avoid a narrow entrance where '+nms(v.engage)+' can start on several allies.':v.split.length?'Answer the side wave from '+nms(v.split)+' before grouping. Avoid a long chase away from an objective.':'Deny vision so '+enemy+' has to step forward to contest the objective.';
 const middle=listed('Nocturne')?'Group before Paranoia cuts vision. Stay close enough to help '+ally+' when Nocturne lands. Wait for his W to expire before using R.':v.poke.length>=2?'Approach from a side brush before '+nms(v.poke)+' set up. Once you commit, finish the fight before they can back away.':mid<0?'Use R to break up their first combo. Fight around your ultimate cooldown and avoid entering through a single choke.':'At level 6, threaten a 1v1 with R. After a pick, take a nearby tower or objective while the numbers favor you.';
 const finish=listed('Azir')?'Don’t walk through Azir’s soldiers. Make him spend E, then approach from the side or protect '+ally+' if he stays out of reach.':v.split.length&&v.engage.length===0?'Push side waves before the objective so '+nms(v.split)+' cannot take a tower for free.':t.exposed?'Stay near '+ally+' and isolate the diver who commits. A deep R leaves your carry exposed.':late<0?'Look for '+enemy+' rotating between waves. Avoid a fair fight once they have vision and space.':'Let '+ally+' hit the nearest safe target. Hold E for divers and chase only after your backline is safe.';
 const recovery='Catch waves near your towers and move through vision together. '+(v.poke.length>=2?'Make them walk into you instead of crossing open ground under poke.':'Trade the far side of the map if you cannot safely enter the river.');
 const ult=v.dive.length&&u.star?'If '+v.dive[0].name+' dives '+ally+', remove the diver when your team can handle the remaining four.':'Isolate '+enemy+' only if you can reach them and your allies can survive without you.';
 return {urgency,opening,plan,danger,middle,finish,recovery,ult};
}
