// PC patch 26.24. Each entry describes a threat, a window for contact,
// a control effect tenacity can shorten and a separate exception where relevant.
// Shorthand here is a reminder of an ability, not a damage type or guaranteed hit.
const rows=`Aatrox|Q sweet spots|after he spends E to line up a Q||Q knock-ups
Ahri|E Charm|after she uses a Spirit Rush dash|E charm
Akali|R execute|when she reappears at the edge of her W shroud
Akshan|E swing shots|after he drops from his E swing
Alistar|W into Q|after he commits both W and Q|E stun|Q knock-up
Ambessa|attacks between dashes|after she spends a dash and before the next cast||R displacement
Amumu|Q engage into R|after he uses Q to enter the fight|R stun
Anivia|R storm and empowered E|once you sidestep Q and clear her wall|Q stun
Annie|a charged stun into Tibbers|after she spends her passive stun|passive stun
Aphelios|weapon attacks and follow-up shots|once he spends his Gravitum root|Gravitum Q root
Ashe|Frost Shot attacks|after you dodge her Volley|R stun
AurelionSol|sustained Q breath|after his W flight ends||R knock-up
Aurora|three-hit passive bursts|when she reappears after her W hop
Azir|soldier attacks|after he uses E to dash to a soldier||R knockback
Bard|meep attacks and Q|after he exits his E tunnel|Q stun|R stasis
Belveth|rapid attacks and E slashes|after she uses the Q dash in your direction||W knock-up
Blitzcrank|Q hook into E|after he misses his hook|R silence|E knock-up
Brand|passive burn|after he misses his Q stun|Q stun
Braum|passive stun stacks|after he leaps to an ally with W|passive stun|R knock-up
Briar|frenzied attacks|as she commits to a target with W|Q stun|E knockback
Caitlyn|Headshots after a trap or net|after her E net pushes her backward|W trap root
Camille|empowered Q second hit|on her landing after E|E stun
Cassiopeia|repeated E hits on poisoned targets|once you sidestep her Q and skirt her W|R stun
Chogath|R Feast at low health|after you dodge Rupture|W silence|Q knock-up
Corki|Q burst and R rockets|after he lands from Valkyrie
Darius|bleed stacks into R|as you step inside the outer edge of his Q||E pull
Diana|Q into an E reset|when she dives onto a target with E||R pull
DrMundo|cleavers and health scaling|after you dodge a cleaver and his passive is down
Draven|spinning axe attacks|as he moves toward a falling axe||E displacement
Ekko|passive burst on the third hit|when he returns to his R afterimage|W stun
Elise|human Q into spider Q|as she lands from Rappel|E Cocoon stun
Evelynn|charm into R execute|when she reveals herself for the charm|W charm
Ezreal|Q poke|after he blinks with Arcane Shift
Fiddlesticks|R storm and W drain|on his landing after Crowstorm|Q fear
Fiora|vital strikes|after she spends Riposte|W stun
Fizz|R into E burst|when he lands from Playful Trickster||R knock-up
Galio|charged W and passive hit|after his E dash finishes|W taunt|E knock-up
Gangplank|barrel explosions|after he uses W to cleanse a slow
Garen|E spin into R execute|after he uses Q to clear a slow|Q silence
Gnar|ranged attacks and boomerangs|after he spends his E hop|Mega Gnar W stun|R throw
Gragas|barrel burst and Body Slam|when his E dash ends|E stun|R knockback
Graves|point-blank shotgun hits|after he uses Quickdraw to reposition
Gwen|center snips and R needles|after you step inside her mist and she spends E
Hecarim|charged E into repeated Q hits|after he charges past the frontline|R fear|E knockback
Heimerdinger|turret beams|when he steps away from his turret nest|E stun
Hwei|spells that trigger his passive|after he spends his E crowd control|EQ fear
Illaoi|tentacle slams|when she misses Test of Spirit
Irelia|Q resets and stacked attacks|when she runs out of low-health minions for Q resets|E stun
Ivern|Daisy and shield detonations|after he misses Rootcaller|Q root|Daisy’s knock-up
Janna|tornadoes and disengage|after she expends her tornado||R knockback
JarvanIV|flag-and-drag engage|after his E and Q combo lands||Q knock-up
Jax|empowered attacks|after his Counter Strike ends|E stun
Jayce|accelerated Shock Blast|after he spends his hammer knockback||hammer E knockback
Jhin|fourth shot|as he starts reloading|W root
Jinx|long-range rockets|once you move around her chompers|E root
KSante|passive attacks after abilities|after he spends his E dash|W stun|Q3 displacement
Kaisa|isolated Q and Plasma stacks|when she reappears after Supercharge
Kalista|stacked spears into Rend|when she lands a hop to attack||R knock-up
Karma|empowered Q poke|as her E speed boost wears off|W root
Karthus|repeated isolated Q hits|as you sidestep his next Q
Kassadin|Riftwalk bursts|where he lands after Riftwalk
Katarina|dagger pickups and Death Lotus|as she lands on a dagger with Shunpo
Kayle|ranged attacks after level six|as her W speed boost expires
Kayn|Q through melee range|after he leaves a wall with E
Kennen|R storm and repeated marks|as his Lightning Rush ends|passive stun
Khazix|isolated Q hits|when he lands from his leap
Kindred|marks and the third E hit|after a Q hop near the edge of the wolf zone
Kled|rapid W attacks|after his second E dash||Q pull
KogMaw|W attacks based on max HP|as his W range buff ends
Leblanc|Q mark detonation|when she returns to her W marker|E root
LeeSin|the second cast of Q|as he lands his Q follow-up||R kick
Leona|E engage into Q|after she commits to your backline with E|Q stun
Lillia|passive burn and outer Q swings|as she steps in to clip you with Q|R sleep
Lissandra|Q burst and R follow-up|where she reappears after taking her claw|W root
Locke|magic hits against low-health targets|after his follow-up dash from E
Lucian|double shots after abilities|when he finishes his E dash
Lulu|Pix attacks and polymorph|after she uses W on an ally|W polymorph|R knock-up
Lux|Q root into Final Spark|once you sidestep Light Binding|Q root
Malphite|R engage into E|after he lands Unstoppable Force||R knock-up
Malzahar|E damage over time|after his passive shield breaks||R suppression
Maokai|saplings and repeated roots|as he becomes targetable at the end of W|W root|Q knockback
MasterYi|attacks boosted by E|where he reappears after Alpha Strike
Mel|repeated Q hits and R detonation|after she spends Rebuttal|E root
Milio|empowered allied attacks|after he uses Q to push someone away||Q knockback
MissFortune|Bullet Time waves|as she channels Bullet Time
Mordekaiser|Darkness Rise damage|after he misses his E pull||E pull
Morgana|Q root over her W pool|after Black Shield expires|Q root
Naafiri|pack damage on her target|when the pack finishes its leap
Nami|E-enhanced allied attacks|after she misses Aqua Prison||R knock-up
Nasus|stacked Q attacks|as he walks up to land Q
Nautilus|hook and passive root|after he commits his hook|passive root|R knock-up
Neeko|Q blooms after a root|after you dodge her E|E root|R knock-up
Nidalee|spear into cougar pounce|when she lands her pounce
Nilah|Q-enhanced attacks|after she uses her second dash||R pull
Nocturne|attacks after Paranoia|after his W spell shield breaks|E fear
Nunu|snowball engage and R burst|after he releases his rolling snowball|E root|W knock-up
Olaf|fast attacks at low health|when Ragnarok ends
Orianna|ball movement and W burst|when the ball is away from her||R displacement
Ornn|Brittle damage|after he charges into terrain||E knock-up
Pantheon|empowered W follow-up|after his directional E protection ends|W stun
Poppy|wall stun into Q|after she spends her E charge|E wall stun|R knockback
Pyke|R execute|after his E phantom passes|E stun|Q pull
Qiyana|elemental Q bursts|when she leaves her grass trail|ice Q root|R knockback
Quinn|Harrier attacks|where she lands after Vault||E knockback
Rakan|W engage into R|after he dashes back to an ally|R charm|W knock-up
Rammus|reflected damage during W|after his Powerball collision|E taunt|Q knockback
RekSai|burrowed engage into bite|when she emerges from a tunnel||unburrow knock-up
Rell|mounted engage|after she lands Crash Down|Q stun|W knock-up
Renata|passive marks and allied follow-up|once you avoid her Q|Q root|Q throw
Renekton|empowered W combo|after he uses the return dash of Slice and Dice|W stun
Rengar|leap into empowered Q|when he lands away from brush|empowered E root
Riven|attacks woven between Q casts|after her third Q lands|W stun|Q knock-up
Rumble|Flamespitter and Equalizer burn|after you leave the burning ground
Ryze|repeated Q hits after Spell Flux|when his rune speed boost ends|empowered W root
Samira|R channel in melee range|as she dashes through your team
Sejuani|stun into a bonus hit|after her Q charge ends|E stun|Q knock-up
Senna|long-range Q and basic attacks|when she comes out of the mist|W root
Seraphine|echoed spells|after you dodge her E wave|R charm
Sett|Haymaker’s center line|after you sidestep his W center|E stun|R displacement
Shaco|attacks from stealth|when he reappears after Deceive|W fear
Shen|Q-enhanced attacks|as he ends his taunt dash|E taunt
Shyvana|E fireball and follow-up hits|after she lands in dragon form
Singed|poison trail|as he doubles back toward your carries|W and E root|E fling
Sion|charged Q slam|after he releases Q||R knock-up
Sivir|ricocheting attacks|after her spell shield ends
Skarner|stacked passive damage|after his wall charge ends|E wall stun|R suppression
Smolder|stacking Q poke|after his flight ends
Sona|Q and Power Chord poke|after her movement speed boost expires|R stun
Soraka|Q poke and E silence|after she misses Starcall|E root
Swain|R drain|after he misses Nevermove|E root|E pull
Sylas|passive hits and W healing|after he commits the second cast of E||E knock-up
Syndra|sphere stun into R|after she spends Scatter the Weak|E sphere stun|E knockback
TahmKench|passive stacks into Q|as he surfaces from Abyssal Dive|Q stun|R suppression
Taliyah|Q volleys and minefield|after she misses Seismic Shove|E stun|W displacement
Talon|bleed after three marks|once he lands away from a fresh wall
Taric|attacks that refresh his heal|after you sidestep Dazzle|E stun
Teemo|poisoned attacks and mushrooms|after his W speed boost ends|Q blind
Thresh|hook into Flay|after he misses Death Sentence||E displacement
Tristana|stacked bomb detonation|on her landing after Rocket Jump||R knockback
Trundle|Q-enhanced attacks|when he leaves his frozen zone||pillar displacement
Tryndamere|repeated critical strikes|after he uses Spinning Slash
TwistedFate|Gold Card into Q|after he throws his card|Gold Card stun
Twitch|attacks from stealth|when he reveals himself to open fire
Udyr|empowered stance attacks|after his empowered E immunity expires|E stun
Urgot|shotgun knees and W shots|after he commits his E dash|E stun|R suppression
Varus|Blight stack detonation|after he releases Piercing Arrow|R root
Vayne|third-hit Silver Bolts|when she reappears after Tumble|E wall stun|E knockback
Veigar|Q into R at low health|after Event Horizon disappears|E stun
Velkoz|passive detonation|while he channels his laser||E knock-up
Vex|marked R follow-up|on her landing after the second cast of R|passive fear
Vi|Q engage and follow-up attacks|when her R impact ends||R knock-up
Viego|attacks after Q marks|when he exits a possession|W stun|R knockback
Viktor|laser poke and R ticks|after you step out of Gravity Field|W stun
Vladimir|empowered Q and R detonation|when he emerges from Sanguine Pool
Volibear|a second bite on a wounded target|as he runs toward you with Q|Q stun
Warwick|Q healing and attacks at low health|after he finishes following with Q|E fear|R suppression
MonkeyKing|Q hits and Cyclone|when the real Wukong reappears after W||R knock-up
Xayah|feather recall|after she lands and recalls her feathers|E root
Xerath|charged Q poke|after you dodge his stun|E stun
XinZhao|attacks after his dash|when he dives into melee range||third Q knock-up
Yasuo|Q and repeated attacks|as he runs out of minions to dash through||tornado knock-up
Yone|E snapback damage|where he returns to his E marker||Q3 knock-up
Yorick|ghouls and Maiden damage|after he misses his E mark||W displacement
Yunara|rapid empowered attacks|when she spends her E movement burst
Yuumi|Q poke and protection|when she detaches from her host
Zaahen|double strike and healing from Q|after he spends his E dash||W pull
Zac|W hits and blob healing|on his landing after Elastic Slingshot||E knock-up
Zed|Death Mark detonation|where he appears after casting R
Zeri|repeated Q shots|after she finishes sliding over a wall
Ziggs|bomb poke|after he uses Satchel Charge to escape||W knockback
Zilean|double bombs|after his E speed boost expires|double bomb stun
Zoe|sleep into a long-range Q|on the spot where Portal Jump returns her|E sleep
Zyra|repeated plant attacks|after you sidestep Grasping Roots|E root|R knock-up`;
export const facts=Object.fromEntries(rows.split('\n').map(line=>{
 const [key,threat,when,cc,immune]=line.split('|');
 return [key,{threat,when,cc,immune}];
}));

// Healing and slows are separate because their counters use different triggers.
const heal={
 Aatrox:'healing from hitting champions',Ahri:'passive healing after takedowns',Alistar:'passive team heal',Briar:'healing during her frenzy',Camille:'outer W healing',Cassiopeia:'E healing on poisoned targets',Darius:'outer Q heal',DrMundo:'R regeneration',Fiora:'healing from vitals',Gwen:'passive healing',Illaoi:'tentacle healing',Irelia:'Q healing',Kayle:'W heal',Kayn:'Rhaast’s healing',Kindred:'heal when R expires',LeeSin:'W sustain',Lillia:'passive healing',Maokai:'passive attack heal',Milio:'W healing',Nami:'W heal',Nasus:'passive life steal',Nidalee:'human E heal',Nilah:'Q sustain',Nunu:'Q heal',Olaf:'life steal at low health',Rakan:'Q heal',Renekton:'empowered Q heal',Rengar:'W recovery',Senna:'Q heal',Seraphine:'empowered W heal',Sona:'W heal',Soraka:'W and R heals',Swain:'R drain',Sylas:'W heal',Taric:'Q heal',Trundle:'R drain',Tryndamere:'Q heal',Udyr:'W healing',Viego:'passive sustain',Vladimir:'Q and R healing',Volibear:'W heal on the second bite',Warwick:'Q and passive healing',XinZhao:'passive heal',Yuumi:'healing for her host',Zaahen:'Q heal',Zac:'healing from picking up blobs',Locke:'W recovery'
};
const slow={Ashe:'Frost Shot',Anivia:'R storm',Brand:'an item slow on his burn',Cassiopeia:'W zone',Chogath:'E spikes',DrMundo:'Q cleavers',Ekko:'outgoing Q',Gangplank:'barrel explosions',Graves:'Smoke Screen',Gwen:'R needles',Hwei:'QE trail',Janna:'W',Jhin:'R shots',Karma:'Q poke',Karthus:'W wall',KogMaw:'E trail',Lux:'E zone',Malphite:'Q',Maokai:'saplings',MissFortune:'E rain',Morgana:'R tether',Nasus:'Wither',Nunu:'R channel',Olaf:'Q axes',Orianna:'W field',Rumble:'E harpoons',Shaco:'E',Singed:'W field',Sion:'E',Soraka:'Q',Teemo:'R mushrooms',Trundle:'pillar',Twitch:'W zone',Udyr:'R storm',Viktor:'W field',Volibear:'E lightning',Zilean:'E',Zyra:'vine lashers'};
export function profileFor(x,s){
 const {id,build}=x;
 const out={...facts[id],heal:heal[id],slow:slow[id]};
 const magic=['ap','burst','burn'].includes(build);
 if(id==='Kayn'){
  if(s.phase==='live'&&s.form==='red')Object.assign(out,{threat:'Rhaast’s percent-health damage',immune:'W knock-up'});
  else {out.heal='';if(s.phase==='live'&&s.form==='blue')out.threat='Shadow Assassin’s opening combo'}
 }
 if(id==='Twitch'&&magic)out.threat='E burst after poison stacks';
 if(id==='Shaco'&&magic)Object.assign(out,{threat:'box attacks and his exploding clone',when:'once you know which Shaco is real and have cleared his boxes'});
 if(id==='Irelia'&&magic)out.threat='magic damage from E and R alongside physical W damage';
 if(id==='Katarina'&&['ad','onhit'].includes(build))out.threat='on-hit damage during Death Lotus';
 if(id==='Kaisa'&&magic)out.threat='W poke and Plasma detonation';
 if(id==='Varus'&&build==='lethality')out.threat='long-range charged Q shots';
 if(id==='Caitlyn'&&build==='lethality')out.threat='Q poke and Ace in the Hole';
 if(id==='Volibear'&&magic)out.threat='E lightning and chain attacks';
 return out;
}
