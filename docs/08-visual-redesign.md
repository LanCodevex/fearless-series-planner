# Task 8: A new look

Status: done (2026-12-26). The author saw two drafts, chose the light one and agreed to champion portraits.

## Goal
See at a glance that this tool is about Fearless: champion pools shrink game by game. All ten players fit on about one screen. No method and no number changes.

## Main page
- One row per player, with the two teams' players of a role next to each other. From left to right: player, small bars that shrink game by game with the number left, champions still open, those banned this game, and those used in games 3, 2 and 1.
- A strip at the top: the champions both teams used in each game, and the bans of this game.
- After clicking a champion, the ban-or-pick comparison stays at the bottom of the screen instead of popping up.
- The first team is blue, the second orange. Red only means banned.
- `Played 1–2 times` starts folded in every role, and the button says how many are open.
- Pairs move below the list. Only pairs the two players have used together are listed, with the number of times (the author's decision, 2026-12-26).
- Portraits have the same size in every role (the author's decision, 2026-12-26).
- Search, loading bans, showing real picks, `Focus`, `Top side`/`Bot side` and `Your own setup` all stay.

## The other three pages
The same top bar, fonts, colors and portraits. The content does not change.

## Portraits
- From Riot's Data Dragon, loaded directly from the official address and not stored in the repository. Exception: they can be seen in the screenshots (the author agreed, 2026-12-26). Setting `SHOW_PORTRAITS` to `false` in `common.js` turns them all off.
- If a portrait fails to load or is turned off, the champion's name is shown and everything still works.
- The bottom of each page says that the project is not linked to Riot.
- Basis: the [developer policy](https://developer.riotgames.com/policies/general) says products may use Data Dragon. Open questions: the [2018 policy](https://www.riotgames.com/en/legal) says apps may not use their assets; the policy asks for products to be registered; and it does not say whether a hackathon prize is commercial use.
- No Riot or team logos.

## Numbers to check
- The numbers stay the same. October 3, game 4, bans loaded: Tactical 4, 3, 3, 3, 1; Berserker 10, 8, 6, 5, 3; Vulcan 9, 8, 6, 5, 2; Isles 9, 7, 5, 5, 3.
- At 1440 wide in the same state, the page is clearly shorter than about 1780.
- Phone width 390 needs no sideways scrolling, and the list starts higher than the earlier 1250 or so.
- With portraits off, all four pages still work.
- All earlier tests pass, and the online demo can be exported again.
- An agent that did not build it reviews it. At most two rounds.

## Changed after the review
- With no regular champion left, the open champions "played 1–2 times" are listed directly, so nobody thinks there is nothing to play.
- Team and champion names are under the portraits at the top. The column titles on the right say the champions were used by either team.
- After clicking a champion, that player's row moves above the panel at the bottom.
- "Selected" has a blue frame, "really picked" a black one.

## Still weak
- On a phone the list starts at about 884 pixels (it was about 1250), so no player is visible on the first screen.
- The small portraits of used and banned champions on the right of a row have no names; the names are at the top.
- Not checked: a real phone, Firefox, Safari, screen readers, and what happens when Riot's picture address really is down.
