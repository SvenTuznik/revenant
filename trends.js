// Patch 26.24. Derived direction of agreement ONLY, generated Dec 24, 2026.
// https://winrate.lol/en/scaling (Emerald+, shrunken slope per 10 min)
// https://metabot.gg/en/league/champions/late-game-win-rate (ranked, split near 29 min)
// Never pool rates, add percentages, infer lane priority, or assume independent samples.
// No directional signal unless games >= 500 on the first source, equal signs,
// |slope| >= 1.25 pp/10 min and |late minus early| >= 1.25 pp on the second.
// Stronger indication at 2.5 pp/10 min and 3 pp respectively. These are display
// heuristics, not significance tests. An unlisted or off-role pick is neutral.
const signal={};
for(const id of 'Hecarim Illaoi Irelia Lux Nidalee Taliyah Tryndamere Varus Velkoz'.split(' '))signal[id]=-2;
for(const id of 'Aatrox Camille Corki Draven Elise Ezreal Fizz Hwei KSante Kalista Locke Mel Mordekaiser Pyke RekSai Sion Swain Sylas Vex Warwick Ziggs Zoe Zyra'.split(' '))signal[id]=-1;
for(const id of 'Annie AurelionSol DrMundo Galio Kayn Lulu Maokai Milio Nautilus Rengar Riven Shaco Singed Sona Soraka Vayne Veigar Vi Vladimir Xayah Zaahen'.split(' '))signal[id]=1;
for(const id of 'Aphelios Azir Belveth Braum Chogath Gwen Kayle Ornn Rakan Rumble Ryze Twitch Yunara Yuumi Zeri'.split(' '))signal[id]=2;
export const direction=id=>signal[id]||0;
