# Task 1: A team's regular champions in every role

## Goal
Open the page, choose an LCS 2026 team, and see the most used champions in each of the five roles, with the number of games.

## What to do
1. Read all LCS series of 2026 (in `lol/series.csv`, events that start with `LCS` and contain `2026`), work out every player's role in every game, and save the result in `cache/` so it is not calculated again.
2. The page: choose a team at the top, five columns below (Top / Jungle / Mid / Bot / Support). Each column gives the player and total games, then champions, games and share. Where a role changed hands, players are shown separately.
3. A cutoff date can be chosen. Only matches before that day count.

## How roles are worked out
For the 5 active players of a team in each game (substitutes who did not play are removed first), in this order:
1. Jungle: the most `neutralMinion` in `unitKills`.
2. Support: of the others, the fewest `minion`.
3. Top, mid, bot: for the last three, take the median of `position.x - position.y` between 150 and 600 seconds of game time. From low to high: top, mid, bot.

Tried on all 75 LCS series of 2026: every player got the same role in every game, with no contradiction.
Exception: LYON had 6 names listed in 4 games (series 2911127 and 2911132). The trial skipped them; the final version must remove substitutes and count them.

## Numbers to check
- LYON: Dhokla top, Inspired jungle, Saint mid, Berserker bot, Isles support.
- Berserker has 61 games in the year. The top three are Yunara 11, Ezreal 6, and Jhin and Lucian with 5 each. Jayce, 1 game, counts as bot.
- Cloud9's mid is split into APA with 46 games and Loki with 32.
- `git status` shows no data or cache files.
