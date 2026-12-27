# Task 7 (part 1): Online demo

Status: built and checked on this computer (2026-12-26), not published yet.

## Goal
Judges open a link and can use the tool, with nothing to install and no match data to download.

## What is in it (the author agreed to publish it on 2026-12-26)
- Picks and bans of every game in the two Cloud9 vs LYON series (3000372, 3000378).
- The summed champion pools of these two teams' players: the full year, and before each of the two series.
- The season totals of `Track record`. Only the 8 examples from these two series.
- The final page, whose data comes from public websites.

**Not in it:** original files, the cache, other series, other teams.

## Basis
The README of the data set says that summed results and charts may be submitted. `LICENSE.md` 4(b) allows small excerpts needed to show the project, and 3(a) forbids giving derivatives of the data to third parties. The two do not fully settle whether a public page is fine, and we have not seen a written answer from the organizers. If they say no, we take it down and use made-up teams instead.

## How
- `python -m app.export_demo` exports the pages and one `demo-data.json` to `site/`. The page code is the same as in the full version.
- `site/` stays out of the main branch and is published separately. After a change to pages or data, export and publish again.
- The demo has no date filter. `Your own setup` uses the full year and only these two teams.
- Every page says that it is a demo, that the data comes from GRID, and that it is not linked to Riot. It asks search engines not to list it.

## Result
- All 19 sets of data in the demo were compared one by one with the full version and match (the lists of series, teams and examples are cut to the scope above).
- A test confirms that there are no other series numbers and no other team names.
- All four pages, the jump from an example to a player, and the link from the final to the main page were clicked through without errors.
- Not checked: the published address, a real phone, Firefox, Safari.
