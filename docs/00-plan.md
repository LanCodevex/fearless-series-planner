# The plan

Read this file before starting work, and update "Progress" after each task.
Anything marked "suggested" has not been confirmed by the author. It can change, but ask first.

## What we are building
A web page for Cloud9's coaches: plan the champions for the **whole series** in a Fearless best-of-five, not only the next pick.

A coach who opens it should be able to answer three questions:
1. Which regular champions does each side still have in each role?
2. Which champions do we use now, and which do we save for later games?
3. Which do we ban? A ban lasts one game. A picked champion is gone for the whole series. The two cost different things.

## Why this way
- Last year's winner in this category, [Cloud9 Draft Assistant](https://devpost.com/software/cloud9-draft-assistant), suggested single picks and bans. We do not repeat that. Our focus is **planning across games**.
- The author's experience of watching the game is what makes this project different. Draft judgments come from the author; the data checks and shows.
- One main screen that a coach understands without an explanation. Rather fewer features than too many.

## Decided by the author
- Category 2 (League of Legends), one participant.
- Main case: Cloud9 vs LYON, two best-of-five series in two weeks, one win and one loss.
  - 2026-09-19, series 3000372, Cloud9 won 3-1.
  - 2026-10-03, series 3000378, Cloud9 lost 1-3.
- Opening example: the Worlds 2026 final, BLG 3-1 Gen.G, with the drafts of BLG coach Daeny. The official data has no Worlds or LPL matches, so the public picks and bans are typed in by hand, with sources. The story the author chose: BLG bans Cassiopeia in game 1, then has first pick in game 2 and takes it for Knight.
- The online demo may publish the picks and bans of the two Cloud9 vs LYON series, and the two teams' summed champion pools, results, last dates and ban counts by opponents (2026-12-26). Other match data, original files and the cache must still not be uploaded.
- Whether top or bot matters more depends on the team's plan. The tool can switch between "Top side" and "Bot side".
- Everything that is shown is in English (2026-12-27).
- No trial with other people before submitting. The video uses a computer voice that the author made with a text-to-speech website. Submit on 2026-12-27 if possible.

## Progress

| Task | Content | State |
|---|---|---|
| 1 | Regular champions by role, see `01-team-pool.md` | Done, numbers checked |
| 2 | Regular champions left during a series, see `02-series-planner.md` | Done, numbers checked |
| 3 | Use now, save or ban, see `03-use-save-ban.md` | Done, numbers checked |
| 4 | Check against played matches, see `04-check-against-history.md` | Done, numbers checked. The lists cannot predict the next pick; do not call 84% accuracy |
| 5 | The final as an opening, and switching plans, see `05-worlds-final.md` | Done, data checked |
| 6 | Polishing, see `06-polish.md`; trying it with people who know LoL | Pages done. The trial with other people was dropped by the author, so nobody outside the project has tried it |
| 7 | Online demo, see `07-online-demo.md`; video, English texts, submission | Demo published at https://lancodevex.github.io/fearless-series-planner/ . README, `AI_SHOWCASE.md`, `METHODOLOGY.md` and the script (`11-video-script.md`) are written, and the video is finished. The video is at https://youtu.be/P94g3KvaYNc . Submitted on 2026-12-27: https://devpost.com/software/fearless-series-planner-uilfvn |
| 8 | A new look: light, portraits, pools that shrink, see `08-visual-redesign.md` | Done, reviewed, one round of changes |
| 9 | Last date, results and opponents' bans, see `09-champion-history.md` | Done, numbers checked |
| 10 | The series plan, see `10-series-plan.md` | Done, reviewed, one round of changes. Played games (grey columns) and an explanation added on 2026-12-27 |

## The pages (open them with `run.py`)

| Page | Files (in `app/static/`) | Purpose |
|---|---|---|
| Series planner (main page) | `index.html`, `planner.js`, `plan.js`, `planner.css` | Champions left, bans, ban or pick, focus roles, pairs, the series plan, real picks |
| Champion pools | `pools.html`, `pools.js` | One team's champion pools for the year |
| Track record | `track.html`, `track.js`, `track.css` | How many real picks the lists cover |
| Worlds final | `final.html`, `final.js`, `final.css`, `worlds-final.json` | The opening of the video |

Shared styles are in `style.css`, and the calculations in `app/planner.py`.

**Useful addresses for checking** (after `http://127.0.0.1:8000`):
- `/?series=3000372&game=2`: click Ryze for the comparison.
- `/?series=3000378&game=4`: press `Load actual bans`, then `Show actual picks`.
- `/?mode=custom&left=47351&right=54198&before=2026-09-19`: own setup.

**Decisions to keep:**
- Draft judgments come from the author and are in `03-use-save-ban.md` and `05-worlds-final.md`. Only show facts, never "ban X", and never explain a result by the draft.
- The author's readings are labeled `Our read`, never as the words of Daeny or a team.
- 84% is not accuracy: a list of the same length with the champions other players in the role used most also covers about 84%.
- Pairs first say how often they were played together, then each player's games. Pairs never played together are not shown.

**When working:**
- After changing a Python file, restart the program. For page files, a refresh is enough.
- After the IDE browser changes its size, clicks can land in the wrong place, and phone simulation sometimes does not work. Use Chrome for phone widths.

**Known weak points:**
- On a phone the main page is long, and the player list starts below the first screen.
- Not checked: a real phone, Firefox, Safari, screen readers.

## Schedule (suggested)
Submitted on December 27, 2026: public repository, online demo, YouTube and the Devpost form.

The deadline is **2027-01-13 03:00 (GMT+8)**, so mistakes can still be corrected until then.

## Questions for the author
- Is "at least 3 games" right for a regular champion?
- Is "fewer than 30 games" right for a small sample?
- September 19, game 3: why did LYON take Jayce bot? Berserker still had 5 regular champions that were neither used nor banned.
- September 19: Cloud9 banned Lucian in all four games. Was it worth it?
- October 3, game 4: LYON did not ban Vi. On purpose? It is the only one of the eight games without that ban.

## How each task is done
1. First write `docs/0N-name.md`: goal, what to do, what not to do, and what counts as done, with numbers that can be checked.
2. Explain it to the author in a few sentences. **Start the code only after the author agrees.**
3. When done, go through the checks one by one. Tell the author how to open it, what is still weak and what was not checked.
4. Update "Progress" and add important new decisions here.
5. Commit after the author agrees. At least one commit per task, so it is easy to go back.

## Submission checklist
Before submitting, open the [hackathon page](https://cloud9.devpost.com/) and the rules again. The website decides.

Main points of the rules (from the 2026 rules the author shared):
- Deadline 2027-01-13 03:00 (GMT+8). Nothing can change after that.
- At least one JetBrains tool. Submitting the `.idea`, `.junie` or `.air` folder is encouraged.
- The demo must be free and open until judging ends: 2027-02-04 07:00 Beijing time.
- The AI workflow prize can be won together with a category prize. It needs a direct link; a file in the repository is fine.
- Five criteria with equal weight: technical implementation (including how fully JetBrains tools are used), design, potential impact, creativity, presentation.

To do:
- [x] The participant is of legal age (confirmed by the author, 2026-12-27)
- [x] Training on inputs is turned off in the AI tool (confirmed by the author, 2026-12-27)
- [x] `.idea` is committed
- [x] English description: features, method, use of data (`README.md`), with the demo address
- [x] Methodology write-up (required): `METHODOLOGY.md`, first draft
- [x] Say honestly which AI tools were used (README and `AI_SHOWCASE.md`)
- [x] Notes, `AGENTS.md` and code comments in English
- [x] `AI_SHOWCASE.md`: a screenshot of PyCharm with the conversation in English
- [x] Language of the material: everything in English (the author checked the rules)
- [x] Riot policies (first look on 2026-12-27, see below): the project is registered with the author's account and the website is verified
- [ ] Riot's review and its answer about portraits in the video. Keep `riot.txt` on the `gh-pages` branch when the demo is published again
- [x] Public repository with an open-source license that shows in its About section: https://github.com/LanCodevex/fearless-series-planner
- [x] No match data or cache in the repository, including earlier commits
- [x] A demo address that judges can open
- [x] Public YouTube video: https://youtu.be/P94g3KvaYNc . The rules say shorter than 3 minutes; we stay within 2:50. It must show the tool running, with no unlicensed trademarks, music or other protected material (script: `11-video-script.md`)
- [x] Enter the AI workflow prize with a link to `AI_SHOWCASE.md`
- [x] Submit on Devpost (2026-12-27)
- [ ] Take the online demo down when judging ends (2027-02-04 07:00 Beijing time): section 6 of the data license ends the permission then

Riot policies (summarized by an agent; the original text decides):
- The [developer policy](https://developer.riotgames.com/policies/general) says all products must be registered. It is not clear if that covers a product without Riot's API. Registering is the safe choice.
- Portraits: the developer policy allows Data Dragon in products and their marketing. The [fan project policy](https://www.riotgames.com/en/legal) is stricter, and the two do not fully agree. Neither says directly whether portraits may appear in a video. We keep them for now and ask when registering. `SHOW_PORTRAITS` in `common.js` turns them off.
- No Riot logos or trademarks in the video, the pages, the project name or the address.
- Each policy asks for its own notice. Both are at the bottom of the pages and in the README.
