# League of Legends planners

[Revenant · Mordekaiser jungle](https://sventuznik.github.io/revenant/) · [Veil · Akali mid](https://sventuznik.github.io/revenant/veil/) · [Cinder — Shyvana jungle](https://sventuznik.github.io/revenant/cinder/)

All three planners are static, patch 26.24 tools for Summoner’s Rift on PC. The registered Riot product URL is **https://sventuznik.github.io/revenant**. The root serves the Mordekaiser planner directly. Keep the Riot verification file at the site root. Existing bookmarks under `/revenant/revenant/` load the same planner and share saved drafts, profiles and game logs.

- [Revenant](revenant/) keeps its original matchup logic, evidence files and fonts. [Terms](about.html#terms) · [Privacy](about.html#privacy)
- [Veil](veil/) uses its own lane guides, planning rules, local storage and item reports. It reads the same champion roster, enemy traits, path adjustments, portraits, fonts and common item icons from Revenant. [Terms](veil/about.html#terms) · [Privacy](veil/about.html#privacy)
- [Cinder](cinder/) shares Revenant’s draft controls and assets. Its Shyvana-specific rules account for Fury, attack uptime, first purchases, defensive needs and the enemy jungler. [Terms](cinder/about.html#terms) · [Privacy](cinder/about.html#privacy)

## Cinder

Open the statistical report in the build view for sources, sample sizes and limitations. MetaBot, LoLalytics, OP.GG, Mobalytics and Winrate.gg snapshots may overlap. Cinder keeps the samples separate. The archive contributes aggregate Shyvana versus Mordekaiser observations only. No raw matches, player identifiers, private study files or API access are needed to run the planner. Use `node cinder/verify.mjs` to check the decision rules.

## Veil

Choose the opposing mid in the banner. Add either team in any order. Try Ahri and Zed to compare lane pressure, or the Galio example for an extended fight. Automatic recommendations use rules and can be explored with alternative openers or enemy builds. Personalized changes the comparison, leaving the default ranking alone.

The item report covers 42 opposing mids. Each table in [results.js](veil/results.js) links to a Winrate.gg Ranked Solo/Duo, all-ranks mid matchup for game versions 16.23–16.24. These tables include boots as a slot. Starting loadouts and boots show observed counts. Slot data report rounded share instead of reconstructed counts. [MetaBot](https://metabot.gg/en/league/champion/Akali/build) provides the separate 26.24 Emerald+ build table, excluding boots. Snapshot assembled 27 December 2026. Completed builds select for gold, time and survival. Treat the results as associations.

Private study files are optional. The browser only needs a Veil/1 aggregate summary. Do not commit API keys, personal files, raw timelines, player identifiers, study exports or databases. No model probabilities are served to players.

## Hosting and checks

GitHub Pages serves the root of main with .nojekyll and no build step. From this directory run **python -m http.server 8000 --bind 127.0.0.1** and open [Veil](http://localhost:8000/veil/) or [Revenant](http://localhost:8000/).

Edit the planner HTML in `revenant/index.html` and `revenant/about.html`. Run `node verify.mjs --sync` after HTML changes to refresh the two root pages and include them in the same commit. The pages share the scripts, styles and images in `revenant/`. Run `node verify.mjs` and `node revenant/verify.mjs` to check the product URL and both planners.

## Credits

Riot Games owns League of Legends, trademarks and related game artwork. Riot does not sponsor or endorse either project. [Data Dragon](https://developer.riotgames.com/docs/lol#data-dragon) provides champion, item and rune assets. Font licenses accompany the [shared fonts](revenant/fonts/).
