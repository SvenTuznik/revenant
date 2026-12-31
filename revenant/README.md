# Revenant

[Open the planner](https://sventuznik.github.io/revenant/) · [Terms of use](https://sventuznik.github.io/revenant/about.html#terms) · [Privacy policy](https://sventuznik.github.io/revenant/about.html#privacy)

A Mordekaiser jungle planner for League of Legends. Pick both teams to compare runes, summoner spells, jungle companions and item choices. The Team matchup tab explains game plans and their trade-offs.

This static release targets Summoner’s Rift on PC, patch 26.24. It uses matchup rules and stored summaries. It has no live client connection and needs no account or API key. Personal drafts, preferences and the game log use browser storage and stay specific to the site address.

## Try two drafts

Choose **Sion & Cho’Gath** and inspect Liandry’s Torment. Both champions gain permanent health. Switch to **Nocturne & Azir** and check which targets you can reach long enough to keep the burn active. In either draft you can change enemy builds, mark purchased items and select fight conditions to test a different decision.

Standard and Personalized share the same recommendations. Personalized changes the comparisons you see. No personal win rate or item preference feeds the ranking.

## Patch 26.24 study update · 30 December

Open **Match evidence → Before purchase** to compare the position at slots one to three. This update covers 2,184 eligible games from 1,523 players across four regions. Revenant uses the latest frame before item completion. Each player has equal total weight within each row. Groups below 10 players are hidden, and rates require at least 25 players. The checked-in study.js contains aggregates only. OneTricks and local imports stay separate.

Use **Compare games** to select a rank group, or choose a shared first item for slots two and three. The third slot can still include different second purchases. Start with team gold. It predicted outcomes more accurately than the jungle gap at first completion in a separate check of 509 games from 364 previously unseen players. Filters only affect the comparison.

After you buy Rylai’s, select **In game → Landing autos** if you can keep attacking between spells. Dusk and Dawn can move ahead of Riftmaker when you have no urgent defensive or sustain needs. Use **Long fights** if you need sustain. In 43 pairs with comparable game states, Dusk buyers won 26 games and Riftmaker buyers won 23. The paired result remains uncertain. Ordinary builds and spell, pet and rune defaults are unchanged.

After Rylai’s, the Liandry’s comparison covers 161 purchases against 435 Riftmaker purchases across 468 peer players. The adjusted lead was 1.0 percentage point (95% interval −7.1 to +8.9). For this check, overlap weighting balances draft, region, rank band, the six-minute gold gaps and conditions at both purchases. Use actual enemy HP and the need for sustain to decide.

The 26.24 comparison notes draw on the peer study, with one vote per player. For the second item, each player appeared in at most one pair. The matching used the same region and rank band, purchases within two minutes, jungle levels within one, team gaps within 1,500g and jungle gaps within 600g. Only aggregate results are published. Earlier purchase timing and winning a game do not establish causation.

In game, choose a component you already own before your first legendary. The three choices each contribute 900 gold toward their own recipe. A shared piece leaves the choice open. The planner follows the selected recipe in an ordinary game, defers to direct fight adjustments and clears the component after a legendary is recorded. The choice never affects the draft or the rune page.

The first qualifying purchase of Giant’s Belt, Sheen or Fated Ashes agreed with the eventual opener in 270 of 276 eligible games in that new group. The check includes only purchases on a visit earlier than completion, at least 90 seconds after game start with a prior frame at most 65 seconds old and usable shop history. These signals describe build intent. They do not estimate an item’s effect on winning.

Run `node revenant/verify.mjs` and `node verify.mjs` from the repository root. Keep the root product URL and nested entry in sync with `node verify.mjs --sync` after HTML changes.

## Hosting

GitHub Pages can publish the root of the main branch directly. Keep the empty .nojekyll file alongside index.html. There is no build step. To preview locally, run the following command from the repository root and open http://localhost:8000/ in a browser.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

The optional Python collector runs separately on the user’s computer. Keep keys, match IDs, raw timelines and personal data out of the repository and out of the website.

## Credits

Revenant is an independent fan project. Riot Games owns League of Legends and the related game art and trademarks. Riot Games does not sponsor or endorse this project. See Method & sources in the app for the dataset descriptions and limitations. Font licenses are included in the fonts directory.
