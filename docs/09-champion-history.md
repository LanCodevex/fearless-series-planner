# Task 9: More facts beside each champion

Status: done (2026-12-26). The author agreed to do 1–3 first, and not to use data from OP.GG.

## What to do
1. **The last date it was played**, under each champion on the main page. More than 3 months before this match gets a shaded background. The author confirmed 3 months (2026-12-26). It is changed only at `STALE_MONTHS` in `app/planner.py`.
2. **Wins and losses**, in the bottom panel after clicking a champion, such as `3W 1L`. Only the numbers, no win rate, because the samples are small.
3. **What opponents ban most**: below the list, the 8 champions opponents banned most against each team, with games and the total. It also shows after clicking a champion.

## Rules
- As with champion pools, only this team's matches before the day of this match count.
- Dates and results are counted by player + team + role. Opponents' bans are counted by team, including the time of players who have left.
- In the own setup without a date, "3 months" counts back from the last match day in the data.
- Only facts. No "ban this", and no claim that a champion was the reason for a win.

## Numbers to check (before the October 3 series, worked out by separate code)
- Berserker: Sivir 2 wins, 2 losses, last September 19; Ashe 3–1, April 19; Aphelios 2–1, March 1. The last two are marked as not played for a long time.
- In LYON's 57 games, opponents banned Varus 24 times, Akali 17, Pantheon 16, Nocturne 13.
- In Cloud9's 74 games, opponents banned Ziggs 33 times, Cassiopeia 24, Bard 22, Nocturne 20.
- No earlier number changes.

## What becomes public
The online demo also gets the two teams' results, last dates and ban totals. The author agreed (2026-12-26).

## For later
The champions picked and banned most across the league recently (a page of its own).
