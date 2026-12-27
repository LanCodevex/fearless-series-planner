# Task 4: Check it against played matches

Status: done (2026-12-26). Checks A, B and C passed. Reviewed by an agent that did not build it, then one round of changes.

## Goal
Let coaches and judges see how far the tool can be trusted: how well do the champions listed before each game match what the player then picked?
List both the matches and the misses.

## What is checked
The tool does not advise bans or picks, so there is no "right advice" to check. We check **whether the listed champion pool covers the real pick**.
Each real pick falls into one of three kinds, by the record before the series:

| Kind | Meaning | Text on the page |
|---|---|---|
| Regular | Used in at least 3 games before | `Regular pick` |
| Played | Used in 1–2 games before | `Played 1–2 times` |
| Not expected | Never used before for this team in LCS 2026 | `Not on record` |

The tool lists the first two kinds. It cannot see the third.
A player with no earlier games at all gets `No games on record yet`. That is a new player, not a miss.

## Important: 84% is not a selling point
Over the year, 555 of 661 picks (84%) were on the player's own list. But a list of the same length, made of the champions **other players** in that role used most, also covers about 84% (544–563 picks, depending on how ties are ordered).
A list holds 15 champions on average, and about 11 after removing used and banned ones. So the list shows what a player has used. It does not predict the next pick. The page says this directly, and the video and English texts must not call 84% accuracy.

## What to do

### 1. One game (on the main page)
- A loaded series gets the button `Show actual picks`, off by default, so people first see the state before the game.
- When pressed, each player shows the real pick and its kind, such as `Picked Garen: not on record`. If the champion is in the list, it is marked there too.
- One line at the top sums it up, such as `Game 4: 4 regular, 3 played 1–2 times, 3 not on record`.
- It closes when the game changes.

### 2. The whole year (new page `Track record`)
- The shares of the three kinds, by game number and by role. It says that only 32 of the 75 series, 29 players and 6 teams have the 30 games needed.
- Only players with at least 30 games before the series count, because there is no record at the start of the season. The number left out is shown.
- Every number shows its sample. Below 30, it says the sample is small.
- Lists every pick that was not expected: date, game, player, champion. A click opens that game and jumps to that player.

## Rules
- Only matches before the day of the series, not the day itself, as in task 2.
- Never write "they won because they picked X", and do not compare results with the kinds.
- Do not change the limits of 3 or 30 games to make the numbers look better.

## Not this time
Whether a ban was worth it, predicting the next pick, win rates. These need cause and effect, which the data cannot show.

## Numbers to check

**A. The whole year, players with at least 30 earlier games**: 661 picks (2120 in total, 1459 left out).

| | Picks | Regular | Played | Not expected |
|---|---|---|---|---|
| All | 661 | 353 (53%) | 202 (31%) | 106 (16%) |
| Game 1 | 218 | 131 (60%) | 57 (26%) | 30 (14%) |
| Game 2 | 218 | 118 (54%) | 69 (32%) | 31 (14%) |
| Game 3 | 148 | 72 (49%) | 46 (31%) | 30 (20%) |
| Game 4 | 57 | 28 (49%) | 20 (35%) | 9 (16%) |
| Game 5 | 20 (small sample) | 4 (20%) | 10 (50%) | 6 (30%) |

**B. The two main series**, all ten players, 40 picks each:

| Series | Regular | Played | Not expected |
|---|---|---|---|
| September 19 (3000372) | 19 | 16 | 5: Kalista, Skarner, Jayce (LYON), Kennen, Corki (Cloud9) |
| October 3 (3000378) | 21 | 12 | 7: Syndra, Kha'Zix, Qiyana, Garen (LYON), Vex, Taliyah, Aphelios (Cloud9) |

- October 3, game 4: 4 regular, 3 played, 3 not expected.

**C. Using it**
- `Show actual picks` is off by default and closes when the game changes.
- When used champions were edited, the comparison still follows the real match.
- The tests of tasks 1–3 still pass; `git status` shows no data or cache files.
