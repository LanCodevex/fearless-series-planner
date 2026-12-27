# Task 7 (part 2): Video script

Status: first draft (2026-12-27). The author will read it aloud with a timer, then it may change. The limit is 2:50.

## Before recording
- **Record the online demo, not the full version.** The demo holds only the two Cloud9 vs LYON series, so no other match can be seen. Run `.venv\Scripts\python -m app.export_demo`, then `.venv\Scripts\python -m http.server 8010 --bind 127.0.0.1 --directory site`.
- Open two tabs: `http://127.0.0.1:8010/final.html` and `http://127.0.0.1:8010/?series=3000378&game=4`.
- Use full screen. Close the bookmarks bar, notifications and chat apps. Show no email address or account.
- No music, no match footage, no Riot or team logos.
- Read it once with a timer. If it is too long, cut the sentences marked "can be cut" instead of reading faster.

## 1. Opening, 0:00–0:25
On screen: the `Worlds final` page, with Cassiopeia's path through the four games lit up.

- In the Worlds final, BLG banned Cassiopeia in game one.
- In game two, BLG picked it for Knight.
- After that, nobody could play it again.
- This is Fearless draft.
- A ban lasts one game. A pick lasts the whole series.
- So a coach must plan more than one game.

## 2. Pools shrink game by game, 0:25–1:20
On screen: switch to the main page, October 3, before game 4. Scroll slowly to the bot lane. Point at the bars, Berserker, Tactical's `only 28 games`, a shaded date, then `Focus`.

- This is Fearless Series Planner. I built it for Cloud9 coaches.
- Here is a real series: Cloud9 against LYON, on October third.
- We are before game four. LYON leads two to one.
- Each row is one player.
- The bars show how many regular champions are left, game by game.
- Regular means at least three games this season.
- Look at the bot lane.
- Berserker started with ten. Then eight, then six, and now five.
- Tactical started with four, and now has three.
- Tactical has only twenty-eight games on record, so the tool tells us.
- A yellow date means more than three months without that champion. *(can be cut)*
- The coach can choose which roles stand out. *(can be cut)*

## 3. Banned or picked, 1:20–1:50
On screen: click Bard in Vulcan's row, and the comparison opens at the bottom. Point at the left column, then the right. Do not press `Load actual bans` first, because the numbers would change.

- Now I click Bard. Both supports use it.
- If we ban it, both players go from five to four, but only for this game.
- Next game, it is open again.
- If it gets picked, it is gone for both teams.
- The tool shows both sides. The coach decides.

## 4. The series plan, 1:50–2:25
On screen: click `Close`, then `Go to series plan`. Place Bard for Vulcan in Game 4 and Game 5; both turn red. Change Game 5 to Rakan; the right side shows 5 → 3.

- This is the series plan. Grey columns are games already played.
- Here is an example, not a recommendation.
- I put Bard in game four, and again in game five.
- It turns red, because a champion can be picked only once.
- So I change game five to Rakan.
- With this plan, Vulcan goes from five regular champions to three.
- The plan is saved in the link, so a coach can share it.

## 5. Data and limits, 2:25–2:50
On screen: switch to the `Track record` page and stay there.

- The data comes from GRID: two hundred and twelve LCS games.
- The tool does not predict the next pick, or say who to ban.
- It shows what each choice uses up.
- I built it in PyCharm, with Claude Code in JetBrains Air.
- Thank you for watching.

## Pronunciation
- Cassiopeia: kass-ee-oh-PEE-uh
- Isles: eyelz, with a silent first s
- For player names and LYON, follow the official LCS casters.

## For the YouTube description
- Both Riot notices (the same as at the end of the README), that the data comes from GRID, and the addresses of the demo and the repository.
