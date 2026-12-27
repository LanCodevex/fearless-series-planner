# Task 3: Use now, save or ban

Status: done (2026-12-26). Checks A, B and C passed. Reviewed by an agent that did not build it, then one round of changes.

## Goal
Add "the bans of this game" to the page from task 2. The coach clicks a champion and sees what "ban it" and "let it be picked" mean for this game and for later games.
The page only shows facts. The coach decides.

## The author's rules for judging (questions and answers, 2026-12-26)

| # | Rule | Example |
|---|---|---|
| 1 | Do not ban a player's last regular champions just because few are left. First ask if that player is worth it. | October 3, game 4: Dhokla has only Renekton left. Leave it |
| 2 | Count the influence of the role, not only the player's skill. Mid has much more influence than top, and in this patch the bot carry is the late-game insurance. | On LYON, the players worth targeting are Inspired (jungle) and Berserker (bot) |
| 3 | Mid and jungle are linked. To limit a jungler, you can also target the weaker mid. | Target Saint to limit Inspired |
| 3b | Support and bot are linked and should be seen as a pair. | Ashe + Seraphine, Lucian + Milio, Kalista + Renata Glasc, Yunara + Lulu |
| 4 | Whether a champion is strong depends on the whole plan, not on the champion alone. | Ryze is not strong alone, but is with a jungler who attacks the side lanes, such as Nocturne or Pantheon |
| 5 | An opponent having a plan open does not mean it must be banned. Your own picks can answer it. | October 3, game 4: no special defense against the Ryze plan |
| 6 | Winning game 1 matters. Use strong champions when you should. | September 19, game 1: Ezreal used right away |

How strong a player or champion is, and what beats what, cannot be seen in the data. The coach judges that, and the tool does not guess.

## What to do

### 1. The bans of this game
- A champion gets one more state: open / banned this game / used. Banned champions stay in place and must look clearly different from used ones.
- A loaded series does not show the bans of this game at first, because the page stands before the game. `Load actual bans` fills in the 10 real bans and says which team made each.
- Moving to another game clears the bans.
- `Regular picks left` from task 2 does not change. Bans get their own line, such as `3 left after bans`.

### 2. Click a champion to compare
A click used to mark a champion as used. Now it opens a small panel with two columns and two buttons:

| | Ban it | If it gets picked |
|---|---|---|
| **This game** | Neither team can use it | One team uses it |
| **Later games** | Open again | Gone for both teams |

- Each column says whose regular champions go down, such as `Saint 10 → 9`, `Loki 4 → 3`, with games.
- Buttons: `Ban this game`, `Mark as picked`. For banned or used champions, the button undoes it.
- In the last game (game 3 of a BO3, game 5 of a BO5): `This is the last game, so nothing carries over.`
- When regular champions would reach 0, list the other champions the player has used that are still open.

### 3. Focus roles
- Each role can be marked `Focus`. Jungle, Mid, Bot and Support are marked by default, and the coach can change it (rules 1 and 2).
- Focus roles look normal; the others are faded but readable. Since task 6, `Played 1–2 times` and pairs are folded for faded roles and open with a click (the author agreed).
- When a player has only 1 regular champion left, show only the number. Do not suggest a ban.
- When Jungle and Mid, or Bot and Support, are both in focus, show `Linked with …` (rules 3 and 3b).

### 4. Pairs
- A small handwritten table, only with pairs the author confirmed. First version: Ryze mid + Nocturne or Pantheon jungle (`Side-lane picks`), and the four bot pairs of rule 3b (`Bot lane pair`). It is `COMBOS` in `app/planner.py`.
- When both players have used their champion and both are still open, list the pair. **First say how often the two used it together in the same game**, then each player's own games. Knowing both champions is not the same as having played them together. Since task 8, pairs never played together are not shown (the author's decision).
- Only say "still open", never "ban this" (rule 5).

## Not this time
- A total score, a win prediction, or advice such as "ban X".
- Reminding the coach to save a champion (rule 6). The panel says how many would be left; the coach decides.
- The order of picks and bans inside a game, sides, counters.
- How strong champions are in the patch, or finding pairs automatically.

## Technology
- Each game in the cache gets `bans` (champion and team). `CACHE_VERSION` goes up by 1, so all 75 series are read again once. The cache stays in `cache/` only.
- The comparison is worked out in the page, like task 2.

## Numbers to check

**A. September 19 (3000372), before game 2, click Ryze**
- Before: Saint 10 / 10, Loki 4 / 4.
- Banned: this game Saint 9, Loki 3; later games back to 10 and 4.
- Picked: later games Saint 9, Loki 3.

**B. October 3 (3000378), before game 4, real bans loaded**
- 10 bans. Cloud9: Olaf, Caitlyn, Annie, Volibear, Corki. LYON: Seraphine, Nocturne, Ziggs, Rakan, Neeko.
- Regular champions left, before bans → after bans:

| Role | Cloud9 | LYON |
|---|---|---|
| Top | Thanatos 2 → 2 | Dhokla 1 → 1 |
| Jungle | Blaber 8 → 7 | Inspired 8 → 7 |
| Mid | Loki 3 → 3 | Saint 6 → 6 |
| Bot | Tactical 3 → 1 | Berserker 5 → 3 |
| Support | Vulcan 5 → 2 | Isles 5 → 3 |

- LYON's pairs: before loading, Ryze + Nocturne and Ryze + Pantheon are both under `Pairs still open`; after loading, only Ryze + Pantheon.
- Nothing on the page suggests banning Renekton.

**C. Using it**
- September 19, before game 1, mark Ezreal as used: Tactical 2 → 1, Berserker 10 → 9.
- Changing the game clears the bans; after a refresh, bans and focus roles are still there.
- The tests of tasks 1 and 2 still pass; `git status` shows no data or cache files.

## Notes
- The default focus roles apply to every team. The view of player strength is only about LYON; against another team the coach changes it.

## Sources
- [Inven, 2025-01](https://www.inven.co.kr/webzine/news/?news=302197): the T1 coach says second-tier champions can become first-tier in the next game.
- [Kookmin Ilbo, 2025-01](https://www.kmib.co.kr/article/20250109500274): an unnamed coach says much changes from game 3, and that you can pick a champion first to keep it from the opponent.
- [Hupu, 2026-11](https://bbs.hupu.com/643949282.html): Daeny on two kinds of team plans; a second-hand translation.
- [Hotspawn, 2026-05](https://www.hotspawn.com/league-of-legends/news/c9-iwdominate-lcs-spring-2026-interview): the Cloud9 coach says Korean teams can play more champions.
- We found no original text where a coach explains the choice between banning, using and saving in full, and no good material on the pace of play in North America.
