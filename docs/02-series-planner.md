# Task 2: Halfway through a series, which regular champions are left?

## Goal
A coach opens the page before game N and sees at once which champions earlier games used up, and which regular champions every player still has.

This is the main page of the project. The page from task 1 stays, and the two link to each other.

## Rules
- Fearless: a champion **picked by either team** in an earlier game cannot be picked by anyone for the rest of the series.
- A ban lasts one game and does not carry over. So this page **does not count bans**, and says "Bans are not included".
- Checked: in all 75 LCS series of 2026, no champion was picked twice in the same series.

## What to do

### 1. Load a played series
- Choose an LCS 2026 series (date and teams are shown), then the game to stand before. Only games that were really played can be chosen.
- Fill in the champions both teams used in earlier games, with the game and the team.
- Show the players who really played that game.

### 2. Set up your own series
- Choose two teams, and a cutoff date if wanted. Without a date, the full year counts.
- By default, the player who played most recently before the date. Where a role has several players, they can be switched.
- Used champions can be added by typing, and removed at any time.

### 3. Try "what if"
- Click a champion under a player to mark it as used; click again to undo. Both teams' numbers update at once.
- When a loaded series was changed, show "Edited" and offer one click back to the real picks.

### 4. The result
- The two teams side by side or one above the other, five roles each: Top / Jungle / Mid / Bot / Support.
- Each player shows: name, total games counted, and `Regular picks left: 6 of 10`.
- All regular champions are listed with games. Used ones stay in place, crossed out or faded, with the game that used them. They do not just disappear.
- Champions played 1–2 times go below under "Played 1–2 times", also split into used and open.

## How it is counted
- **Regular champion**: used by this player in at least 3 LCS 2026 games for this team. The number 3 is written in one place only.
- **Only matches before the day of this series** count, not the day itself. The series on screen never counts towards its own numbers.
- Players with fewer than 30 games get a note, such as `Only 20 games on record`.
- With no regular champion left, show `0 of 2` and list the champions played 1–2 times that are still open. Never write "the pool is empty".

## Not this time
Bans, suggestions, win rates, one champion in several roles. Anything else worth doing is only listed at the end.

## Numbers to check
"Left / total" is regular champions not used yet / all regular champions.

**A. September 19, Cloud9 vs LYON (series 3000372), before game 3**, 20 champions used:

| Role | Cloud9 | Left / total | LYON | Left / total |
|---|---|---|---|---|
| Top | Thanatos (66 games) | 5 / 7 | Dhokla (50 games) | 3 / 5 |
| Jungle | Blaber (66 games) | 8 / 10 | Inspired (53 games) | 5 / 8 |
| Mid | Loki (20 games) | 3 / 4 | Saint (53 games) | 8 / 10 |
| Bot | Tactical (20 games) | 0 / 2 | Berserker (53 games) | 6 / 10 |
| Support | Vulcan (66 games) | 5 / 9 | Isles (53 games) | 5 / 8 |

- Berserker still has: Ashe, Caitlyn, Lucian, Aphelios, Corki, Sivir.
- Tactical's Ezreal and Kalista are both used up, but the champions played 1–2 times that are still open must be listed: Caitlyn, Ziggs, Ashe, Cassiopeia, Lucian, Viktor.

**B. October 3, Cloud9 vs LYON (series 3000378), before game 4**, 30 champions used:

| Role | Cloud9 | Left / total | LYON | Left / total |
|---|---|---|---|---|
| Top | Thanatos (74 games) | 2 / 7 | Dhokla (54 games) | 1 / 5 |
| Jungle | Blaber (74 games) | 8 / 11 | Inspired (57 games) | 8 / 9 |
| Mid | Loki (28 games) | 3 / 6 | Saint (57 games) | 6 / 10 |
| Bot | Tactical (28 games) | 3 / 4 | Berserker (57 games) | 5 / 10 |
| Support | Vulcan (74 games) | 5 / 9 | Isles (57 games) | 5 / 9 |

- Dhokla has only Renekton left. Vi is still open for both junglers.

**C. Using it**
- On screen A, mark Ashe as used: Berserker becomes 5 / 10, Tactical's Ashe is also used, and the page shows "Edited". After restoring, it is 6 / 10 again.
- Own setup, Cloud9 vs LYON, cutoff September 19, no used champions: the games and regular champions of all ten players match A.
- After a refresh, the chosen series and game are still there.
- The page and tests from task 1 still work; `git status` shows no data or cache files.
