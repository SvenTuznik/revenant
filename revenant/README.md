# Revenant

[Open the planner](https://sventuznik.github.io/revenant/) · [Terms of use](https://sventuznik.github.io/revenant/about.html#terms) · [Privacy policy](https://sventuznik.github.io/revenant/about.html#privacy)

A Mordekaiser jungle planner for League of Legends. Pick both teams to compare runes, summoner spells, jungle companions and item choices. The Team matchup tab explains game plans and their trade-offs.

This static release targets Summoner’s Rift on PC, patch 26.24. It uses matchup rules and stored summaries. It has no live client connection and needs no account or API key. Personal drafts, preferences and the game log use browser storage and stay specific to the site address.

## Try two drafts

Choose **Sion & Cho’Gath** and inspect Liandry’s Torment. Both champions gain permanent health. Switch to **Nocturne & Azir** and check which targets you can reach long enough to keep the burn active. In either draft you can change enemy builds, mark purchased items and select fight conditions to test a different decision.

Standard and Personalized share the same recommendations. Personalized changes the comparisons you see. No personal win rate or item preference feeds the ranking.

## Hosting

GitHub Pages can publish the root of the main branch directly. Keep the empty .nojekyll file alongside index.html. There is no build step. To preview locally, run the following command from the repository root and open http://localhost:8000/ in a browser.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

The optional Python collector runs separately on the user’s computer. Keep keys, match IDs, raw timelines and personal data out of the repository and out of the website.

## Credits

Revenant is an independent fan project. Riot Games owns League of Legends and the related game art and trademarks. Riot Games does not sponsor or endorse this project. See Method & sources in the app for the dataset descriptions and limitations. Font licenses are included in the fonts directory.
