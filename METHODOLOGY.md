# Methodology

**Category 2: League of Legends**

## The problem

In Fearless draft, two kinds of loss work differently:

- A **ban** removes a champion for one game.
- A **pick** removes it for the rest of the series, for both teams.

So every pick in game 1 changes what is possible in game 5. A coach has to ask more than "what is good now?" The coach also has to ask "what does this use up, for us and for them?"

The Worlds 2026 final shows it. BLG banned Cassiopeia in game 1 and picked it in game 2. After that, neither team could use it. Across the four games, 11 champions were banned in one game and picked in a later one.

## Our approach

Many draft tools help with the next pick. We chose to plan the **whole series**, with three questions before each game:

1. Which regular champions does each player still have?
2. What changes if we ban this champion, and what changes if it gets picked?
3. Which champions do we use now, and which do we save?

The tool **shows facts and leaves the decision to the coach**. It gives no score, win chance or recommended ban. The match data does not show current champion strength, matchups or what a team practiced, so a single score would hide what we do not know.

## From match files to champion pools

**Data.** The official GRID data for all 75 LCS 2026 series, 212 games.

**Roles.** The data does not name roles, so we work them out for every game and team:

1. The jungler has the most neutral minion kills.
2. Of the other four, the support has the fewest minion kills.
3. The last three are sorted by their usual position on the map between 2:30 and 10:00: top, mid, bot.

If a role is not clear, the program stops instead of guessing.

**Regular picks.** A champion is a regular pick if the player used it in at least 3 LCS 2026 games for this team and role. Champions played once or twice are listed separately. Pools belong to players, not to teams, because lineups change during a season.

**No looking ahead.** For a past series, only matches before that day count.

**Honest samples.** Each champion shows its number of games and last date. Players with fewer than 30 games are marked. Dates more than 3 months before the series are shaded.

## What the coach sees

**1. Pools that shrink.** Before game 4 on October 3, LYON's Berserker had gone from 10 regular picks to 8, 6 and then 5. Cloud9's Vulcan had gone from 9 to 8, 6 and 5.

**2. Ban or pick, side by side.** The same moment, for Bard, before any bans:

| | This game | Later games |
|---|---|---|
| **If banned** | Vulcan 5 → 4, Isles 5 → 4 | Open again: Vulcan 5, Isles 5 |
| **If picked** | One team plays it | Gone: Vulcan 5 → 4, Isles 5 → 4 |

![Bard before game 4: banned or picked](docs/images/ban-or-pick.png)

Only Bard is counted here. Other picks in the same game use up more.

**3. A plan for the remaining games.** The coach places a main and a backup champion for each player and game. The board points out champions that are planned twice, banned this game, already gone, not on record, or also used by the opponent.

**The coach's knowledge comes first.** The roles that stand out and the champion pairs come from the author's knowledge of the game, not from a model. The coach can change the roles with one click.

## How we checked it

We replayed the season. For every game, we compared the real picks with what the tool would have shown before that series. We used only players with at least 30 earlier games: 661 picks, by 29 players on 6 teams, in 32 series. The other 1,459 picks were left out.

| The champion that was picked | Picks | Share |
|---|---|---|
| Was a regular pick | 353 | 53% |
| Had been played once or twice | 202 | 31% |
| Was not on record | 106 | 16% |

**This is not prediction accuracy.** The lists held 84% of the picks. But a list of the same length, made of the champions that other players in the role used most, also held about 84%. The lists tell a coach what a player has used. They do not tell what the player will pick next.

We publish this result in the tool, on the **Track record** page. In the full version, that page lists every pick that was not on record.

We also do not claim that a draft choice won or lost a game. The data cannot show that.

## Limits

- Only LCS 2026 matches. No scrims, solo queue or other leagues.
- "At least 3 games" and "fewer than 30 games" are our choices, not facts about the game.
- No champion strength, matchups or player form.
- The order of picks and bans inside one draft is not covered.
- The online demo holds only the two Cloud9 and LYON series, because the data license does not allow sharing the full data.

## What could come next

- Feedback from coaches and analysts on what they need during a real series.
- More leagues, to follow a player's pool before an international event.
