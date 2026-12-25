// These decisions only use the draft. They are tactical suggestions, not
// win-rate estimates. The spell and pet are independent of item previews.
const wall={
 JarvanIV:'Flash over the wall of Cataclysm if he traps you away from your target.',
 Veigar:'Flash across the edge of Event Horizon before it stuns you. Ghost still has to respect the cage.',
 Anivia:'Her ice wall can cut off your route. Flash across it to reach her or get out of her storm.',
 Taliyah:'Weaver’s Wall can cut you off from the pit. Flash across a thin section to stay in Smite range.'
};
const dodge={
 Ahri:'Charm',Ashe:'Enchanted Crystal Arrow',Blitzcrank:'Rocket Grab',Brand:'Q stun',Caitlyn:'trap line',
 Chogath:'Q knock-up',Elise:'Cocoon',Jinx:'Flame Chompers',Leona:'Solar Flare',Lux:'Light Binding',
 Malphite:'Unstoppable Force',Morgana:'Dark Binding',Neeko:'Pop Blossom',Orianna:'Shockwave',Rakan:'W knock-up',
 Renata:'Hostile Takeover',Sejuani:'Glacial Prison',Seraphine:'Encore',Sona:'Crescendo',Thresh:'hook',
 Varus:'Chain of Corruption',Xayah:'returning feathers',Zoe:'sleep bubble',Zyra:'Grasping Roots'
};
const names=foes=>foes.slice(0,2).map(x=>x.name).join(' and ');
const unique=(...groups)=>[...new Set(groups.flat())];
export const pets={
 gust:{name:'Gustwalker',color:'Blue',short:'Brush speed for flanks',effect:'Brush and large monster kills give you a burst of movement speed.'},
 mos:{name:'Mosstomper',color:'Green',short:'Shield for the opening hit',effect:'The shield refreshes after clearing a camp or spending time out of combat.'},
 red:{name:'Scorchclaw',color:'Red',short:'Burn and slow for duels',effect:'At full charge, your next damaging hit on a champion slows and burns for a share of maximum health.'}
};

function spellChoice(a){
 const {foes,setup,en,n,peel,kited,tooFar,health,long}=a;
 const barrier=foes.find(x=>wall[x.id]);
 const dodgeable=foes.filter(x=>dodge[x.id]);
 const ranged=unique(en('L'),en('M'));
 const melee=unique(en('F'),en('D'),en('H'));
 const result=(spell,why,other)=>({spell,spellWhy:why,spellAlt:other,otherSpell:spell==='Flash'?'Ghost':'Flash'});
 const chase=setup?'Take Ghost if '+setup.name+' can start the fight and you need to follow for several seconds.':'Take Ghost if you can reach them on foot but lose contact after the first Q.';
 if(!foes.length)return result('Flash','A flexible starting point for crossing a wall, dodging a spell or getting into R range. Add enemies for a matchup call.',chase);
 if(barrier)return result('Flash',barrier.name+' can block your path. '+wall[barrier.id],chase);
 const hardEntry=tooFar||(kited&&!a.engage.length&&!a.tanks.length);
 const mustDodge=dodgeable.length>=2&&a.strongCC||dodgeable.length>0&&(n('B')>=3||hardEntry||n('C')>=4);
 if(mustDodge){
  const key=dodgeable.find(x=>x.i===2)||dodgeable[0];
  return result('Flash','Save Flash to dodge '+key.name+'’s '+dodge[key.id]+'. Getting stopped on the way in wastes much of Ghost’s duration.',chase);
 }
 if(hardEntry)return result('Flash','You have little help starting a fight into '+names(ranged)+'. Flank first, then Flash into R range when a carry steps up.',chase);
 if(n('B')>=3||n('C')>=4)return result('Flash','A long approach gives '+names(n('B')>=3?en('B'):en('C'))+' time to land a full combo. Flash to change angles before they commit or to cross a pit wall.',chase);
 const sidestep=dodgeable.length?'Choose Flash if you need an instant dodge for '+dodgeable[0].name+'’s '+dodge[dodgeable[0].id]+'.':'Choose Flash if the fight depends on crossing a wall or getting one instant R.';
 if(peel&&melee.length)return result('Ghost','Move between your carry and '+names(melee)+'. Ghost lets you keep your passive on a diver, then run back to protect your carry.',sidestep);
 if(long||health||en('F').length>=2&&melee.length>=3)return result('Ghost','Expect longer fights with '+names(melee)+'. Use Ghost to stay beside them with your passive active and keep moving after you leave R.',sidestep);
 if(ranged.length>=2&&(!a.strongCC||a.engage.length))return result('Ghost',(setup?'Follow '+setup.name+'’s setup. ':'Approach from the side. ')+'Once '+names(ranged)+' start backing away, use Ghost to stay in range for another Q.',sidestep);
 if(dodgeable.length)return result('Flash','Keep Flash available for '+dodgeable[0].name+'’s '+dodge[dodgeable[0].id]+'. Use it before impact or to reach R range once that spell is down.',chase);
 return result('Flash','Flash gives you a quick angle on '+(a.back[0]||foes[0]).name+' for R and a way across a pit wall for Smite.',chase);
}

function petChoice(a){
 const {foes,en,n,peel,tooFar,kited,long,health}=a;
 const mobile=unique(en('L'),en('M')),divers=unique(en('D'),en('B')),front=unique(en('H'),en('F'));
 const pet=!foes.length?'gust':peel||n('B')>=3?'mos':kited||tooFar||n('M')>=2?'gust':(health||long||front.length>0)?'red':'gust';
 const why={
  gust:!foes.length?'Start with the movement option while the draft is empty.':mobile.length?'Use brush to flank '+names(mobile)+' so you spend less time walking through their threat range.':'Use brush between camps to arrive first at objectives and approach from a better angle.',
  mos:peel?'You are covering the front line. Bring the shield into the first exchange'+(divers.length?' with '+names(divers):'')+' so you can save W.':'Use the shield to absorb the first hits from '+names(en('B'))+' while you build up W.',
  red:'Use the charged hit on '+names(front)+'. The burn scales with their health, and the slow helps you keep your passive in range.'
 }[pet];
 return {pet,petName:pets[pet].name,petColor:pets[pet].color,petWhy:pets[pet].short,petReason:why};
}
export function draftLoadout(a){
 return {...spellChoice(a),...petChoice(a)};
}
