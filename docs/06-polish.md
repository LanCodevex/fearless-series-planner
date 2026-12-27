# Task 6: Polishing the pages

Status: the pages are done (2026-12-26). Reviewed by an agent that did not build them, then one round of changes. Trying it with players has not happened yet.

## Goal
A coach opens the main page and sees the key players without scrolling. A judge who comes from the final page does not find a contradiction.
Only layout and controls change, no method and no number.

## What we saw (2026-12-26, Chrome, computer 1440×900, phone width 390)

| Page | State |
|---|---|
| Series planner | Most problems. On October 3, game 4, with bans loaded and real picks shown, the player list starts at 703 pixels, and the first screen shows only the faded top role |
| Champion pools | Clear on a computer, no change. Not checked on a phone |
| Track record | Clear on a computer. On a phone the examples table is 681 wide and the screen gives 358, so the last two columns are hidden |
| Worlds final | Fine on both, no sideways overflow on a phone. The problem is the link to the main page |

`00-plan.md` had a doubt that a jump from Track record to a player showed no blue frame. This time the frame was there, in the right place, so nothing to change.

## What to change (most important first)

### 1. Shorten the top of the main page
- **Why:** the most important content is "which champions are left", and settings and buttons pushed it down.
- Put `Play through`, `Load actual bans`, `Show actual picks` and `Find a champion` on one row.
- Keep used champions and bans fully visible, but in one compact table: one row per game, bans at the end of the last row, team names only once.
- Shorten the long explanation to `Click a champion to compare banning it with letting it be picked.` and move the meaning of `Regular picks` below the list.
- Give both teams' numbers the same layout.

### 2. Make roles outside the focus smaller
- **Why:** a faded top role means "not now", yet it took the first row and about 250 pixels.
- The order stays top, jungle, mid, bot, support. Roles outside the focus keep only the name, games, number left and regular champions, still faded.
- `Played 1–2 times` folds into a button, such as `+ 14 played 1–2 times`, and opens with a click.
- With real picks shown, `Picked …` still appears. A jump from `Track record` opens that player.
- **This differs from an earlier decision:** `03-use-save-ban.md` said "faded but readable, not hidden". This hides champions played 1–2 times, so the author must agree.

### 3. From the final to the main page
- **Why:** the final has just explained how BLG gave resources to top, jungle and mid. The main page then highlights bot, with no explanation.
- The default stays `Bot side`, as the author decided.
- After `Our read`, beside the button, add: `In our read, BLG played through top side. The planner opens on Bot side; switch it with Play through.`
- Widen the title on a computer so that it fits on one line if possible.

### 4. Series length and game number in `Your own setup`
- **Why:** this is the mode a coach would use for the next match. It does not know which game it is, so it can only say `Later games, if any`.
- Add `BO3 / BO5` and `Before game 1–5`, with BO5 game 1 as the default. They stay after a refresh.
- The last game says `This is the last game, so nothing carries over.` The others say `Later games`.
- The title says `0 of 10 used champions marked` (10 are expected before game 2), to remind the coach without blocking anything.
- Changing the game keeps used champions and clears bans, the same as for played series.

### 5. Phone width
- **Why:** judges may open the link on a phone, but most will use a computer, so this comes last and can be dropped first.
- Main page: `Played 1–2 times` starts folded in every role, with the button from item 2.
- `Track record` examples: two lines each, no sideways scrolling.
- The four page links at the top fit on one line.

## Not this time
New colors or style, champion portraits, new statistics, a new `Champion pools` page.

## Numbers to check
- 1440×900, October 3, game 4, bans loaded and real picks shown: the list starts below 420 instead of 703, and the whole jungle row is visible without scrolling.
- September 19, game 2: the list starts below 360 instead of 520.
- The faded top row is under 130 high when folded, instead of about 250.
- The numbers stay the same: October 3, game 4, bans loaded: Tactical 3 → 1, Berserker 5 → 3, Vulcan 5 → 2, Isles 5 → 3.
- Own setup at BO3 game 3 or BO5 game 5: the panel says it is the last game. The choice stays after a refresh.
- Phone width 390: main page, `Track record` and `Worlds final` need no sideways scrolling, and the main page (September 19, game 2) is clearly shorter than 5494.
- The tests of tasks 1–5 still pass; `git status` shows no data or cache files.
- Afterwards an agent that did not build it looks for mistakes. At most two rounds.
- Then 2–3 people who know LoL try it, arranged by the author.

## Result
| Check | Before | After |
|---|---|---|
| October 3, game 4, start of the list | 703 | 387 |
| September 19, game 2, start of the list | 520 | 303 |
| Top row, folded | 254 | 85–122 |
| Phone, main page length, September 19, game 2 | 5494 | about 4050 |

- Exception: with bans loaded, real picks shown and `Top side` chosen, the faded bot and support rows are 141 high, slightly over 130.
- On a phone, October 3, game 4, the list still starts at about 1250, which is long.
- The small-sample note in `Champion pools` went from 10 to 30 games, the same as the main page (the author agreed).
- In the own setup, if switching from BO5 to BO3 changes the game number, the bans are cleared and do not come back.

## Decided by the author (2026-12-26)
1. Fold `Played 1–2 times` for roles outside the focus: yes.
2. The sentence on the final page: yes.
3. The small-sample note in `Champion pools` at 30 games: yes.
