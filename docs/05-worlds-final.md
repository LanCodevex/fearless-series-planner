# Task 5: The final as an opening example, and switching between two team plans

Status: done (2026-12-26). Checks A and B passed. Reviewed by an agent that did not build it, then one round of changes.

## Goal
Use the Worlds 2026 final, BLG 3-1 Gen.G, to show judges in some ten seconds: **a ban lasts one game, a pick is gone for the whole series.** Then lead on to Cloud9 vs LYON.

## The author's reading (questions and answers, 2026-12-26)
1. **Main story: Cassiopeia.** In game 1 BLG banned it. In game 2 BLG had first pick and took it for Knight, a strong mid who can carry the game.
2. **Resources:** Viper gave up resources, and bot came after top, jungle and mid.
3. **Picking instead of banning:** in game 4 Bin took Gwen, so Kiin could not use it.
4. **Whether top or bot matters more depends on the team's plan.** The tool gets two one-click buttons.

These are the author's readings. The page says `Our read` and does not present them as Daeny's thoughts. In the interviews we found, Daeny did not talk about these picks.

## What to do

### 1. A new page `Worlds final`
- Four games side by side, each with the winner, both teams' picks in five roles, five bans each, and which team had first pick.
- Click a champion and its path through the four games lights up with one sentence, such as `Cassiopeia: banned by BLG in game 1, picked by BLG in game 2, then gone for both teams.`
- Cassiopeia is lit at first. Another button shows Gwen. Each has a line of `Our read`.
- One line of numbers: `11 champions were banned in one game and picked in a later one.`
- Beside the examples, a button leads to the main case, Cloud9 vs LYON.
- Sources and links at the bottom: gol.gg and English Wikipedia.

### 2. Switching plans on the main page
- Two buttons above the player list, with a note on which roles stand out and that the numbers do not change. One click switches the focus roles:

| Button | Roles that stand out |
|---|---|
| `Play through: Top side` | Top, Jungle, Mid |
| `Play through: Bot side` | Jungle, Mid, Bot, Support (the current default) |

- `Bot side` is the default. The coach can still click `Focus` role by role; for any other mix, neither button is lit.
- Coming from the final, the main case opens on the default `Bot side`.

## Rules
- The official data has no 2026 matches of BLG or Gen.G, so the page **shows no champion pools and no "regular champions left"**, and says why.
- We found no record of the full pick order, so the page does not name pick numbers or claim that data proves a priority. Only "which team had first pick" is on record (gol.gg).
- Only one outlet named the sides, so they are not shown.
- Never write "they won because of this pick".
- The data on this page is public information typed in by hand, not from the official data set. It can be committed, in its own file.

## Not this time
The ban-or-pick panel for the final, player pools, gold or fight data, other Worlds matches.

## Numbers to check

**A. The data typed in**

| Game | Winner | First pick | BLG picks (top/jng/mid/bot/sup) | BLG bans | Gen.G picks (top/jng/mid/bot/sup) | Gen.G bans |
|---|---|---|---|---|---|---|
| 1 | Gen.G | Gen.G | K'Sante, Jarvan IV, Locke, Kalista, Renata Glasc | Qiyana, Cassiopeia, Lulu, Ezreal, Seraphine | Olaf, Lee Sin, Syndra, Corki, Nami | Nocturne, Orianna, Vi, Jax, Camille |
| 2 | BLG | BLG | Gnar, Naafiri, Cassiopeia, Ziggs, Camille | Jayce, Vi, Galio, Renekton, Viktor | Vayne, Cho'Gath, Orianna, Ezreal, Karma | Nocturne, Qiyana, Nautilus, Lulu, Akali |
| 3 | BLG | Gen.G | Jax, Vi, Viktor, Taliyah, Alistar | Qiyana, Jayce, Lulu, Xayah, Poppy | Ambessa, Wukong, Annie, Jhin, Rakan | Nautilus, Renekton, Seraphine, Kai'Sa, Sivir |
| 4 | BLG | Gen.G | Gwen, Nocturne, Twisted Fate, Yunara, Neeko | Qiyana, Jayce, Seraphine, Sylas, Rumble | Aurora, Pantheon, Akali, Xayah, Lulu | Nautilus, Skarner, Kindred, Renekton, Galio |

- 40 picks with no repeats; 40 bans of 24 champions; no champion was banned after being picked.
- 11 were banned first and picked later: Cassiopeia, Lulu, Ezreal, Nocturne, Orianna, Vi, Jax, Camille, Viktor, Akali, Xayah.
- Only Qiyana was banned in all four games. Gwen was not banned before being picked.

**B. Using it**
- Click Lulu: banned in three games, picked by Gen.G in game 4.
- On the main page, `Top side` brightens top and fades bot and support, and stays after a refresh.
- The tests of tasks 1–4 still pass; `git status` shows no official data or cache files.

## Sources
- Picks, bans, winners, first pick: [gol.gg](https://gol.gg/game/stats/83722/page-summary/).
- Cross-check of winners, picks and bans: [English Wikipedia](https://en.wikipedia.org/wiki/2026_League_of_Legends_World_Championship_final), which matches gol.gg completely.
- Gamersky's list for game 2 gives Kiin's Vayne as Olaf, which contradicts its own article, so we did not use it.
- Daeny after the match: [Inven](https://www.inven.co.kr/webzine/news/?news=323391). Daeny said Kalista + Renata Glasc in game 1 was acceptable as long as there was no Lulu.
- On the two kinds of team plans: [Hupu translation](https://bbs.hupu.com/643949282.html), second-hand.
