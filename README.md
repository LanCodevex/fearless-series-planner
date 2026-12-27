# Fearless Series Planner

A draft planning tool for League of Legends coaches, built for **Category 2** of the Cloud9 x JetBrains "Sky's the Limit" hackathon 2026.

In a Fearless series, a ban removes a champion for **one game**. A pick removes it for **the rest of the series, for both teams**. Most draft tools help with the next pick. This one helps with the whole series.

![The series planner before game 4 of Cloud9 against LYON on October 3](docs/images/planner.png)

**[Open the online demo](https://lancodevex.github.io/fearless-series-planner/)**: nothing to install. It holds the two Cloud9 vs LYON series.

**[Watch the 2-minute video](https://youtu.be/P94g3KvaYNc)**

It answers three questions before each game:

1. Which regular champions does each player still have?
2. What changes if we ban a champion, and what changes if it gets picked?
3. Which champions do we use now, and which do we save?

The tool shows facts from past matches and always shows how many games they come from. The coach makes the decision. It does not predict picks or recommend bans.

## What is in it

| Page | What it does |
|---|---|
| **Series planner** | All ten players on one board: how each champion pool shrinks game by game, what is still open, and when each champion was last played. Click a champion to compare banning it with letting it be picked. |
| **Series plan** (on the same page) | Place a main and a backup champion for every player in every remaining game. The board points out champions that are used twice, banned this game, already gone, not on record, or also played by the opponent. The plan is kept in the link, so it can be shared. |
| **Champion pools** | Every champion a team's players used in LCS 2026, with a date filter. |
| **Track record** | A check against real drafts: how often the champion that was picked was already on the player's list. |
| **Worlds final** | The Worlds 2026 final, BLG 3–1 Gen.G, as an example of why a ban and a pick cost different things. |

![A series plan for games 4 and 5](docs/images/series-plan.png)

*An example plan, not a recommendation.*

The main case is Cloud9 against LYON: two best-of-five series two weeks apart, one won 3–1 and one lost 1–3.

You can also build **your own setup**: any two LCS teams, best of three or five, any players, any used champions and bans.

## Run it

You need Python 3.12 and the hackathon's starter repository, which holds the match data. The data is not included here because its license does not allow it.

1. Put the two folders next to each other:

   ```
   some-folder/
     fearless-series-planner/          this project
     stl-hackathon-2026-grid-starter/  the hackathon data
   ```

   If the data is somewhere else, set the environment variable `STL_DATA_DIR` to its path.

2. Install and start, from this project's folder. On Windows:

   ```
   py -3.12 -m venv .venv
   .venv\Scripts\python -m pip install -r requirements.txt
   .venv\Scripts\python run.py
   ```

   On macOS or Linux:

   ```
   python3.12 -m venv .venv
   .venv/bin/python -m pip install -r requirements.txt
   .venv/bin/python run.py
   ```

3. The browser opens http://127.0.0.1:8000. The first start reads the LCS 2026 match files, which took a few seconds on our computer. Later starts use a local cache.

Champion portraits load from Riot's Data Dragon, so they need an internet connection. Without it, the names are shown instead.

### Things to try

- `/?series=3000378&game=4`: October 3, before game 4. Press **Load actual bans**, then click Bard.
- On the same page, press **Go to series plan** and place Bard for Vulcan in both games.
- `/?series=3000372&game=2`: September 19, before game 2. Click Ryze to compare a ban with a pick.

## How the numbers are made

The reasoning behind these choices is in [METHODOLOGY.md](METHODOLOGY.md).

- **Data:** the official GRID match data for all 75 LCS 2026 series, 212 games.
- **Roles:** the data does not name each player's role, so it is worked out for every game. The jungler has the most jungle minions, the support has the fewest lane minions, and the other three are separated by where they stand between 2:30 and 10:00.
- **Regular pick:** a champion the player used in at least 3 LCS 2026 games for this team and role.
- **No looking ahead:** for a past series, only matches before that day are counted.
- **Small samples:** players with fewer than 30 games are marked.
- **Older picks:** a last-played date more than 3 months before the series is shaded.
- **Focus roles and champion pairs** come from the author's own knowledge of the game, not from a model.

### What the check showed

Across 661 picks by players with at least 30 games on record, 353 (53%) were regular picks, 202 (31%) had been played once or twice, and 106 (16%) were not on record.

The lists do **not** predict the next pick. Together they held 84% of the picks, but a list of the same length with the role's most-played champions among other players also held 84%. The value of the tool is in showing what each choice uses up, not in guessing.

### Limits

- It only knows LCS 2026 matches. Scrims, solo queue and other leagues are not included.
- It does not judge champion strength, matchups or player skill.
- New champions have to be added by hand to `EXTRA_CHAMPIONS` in `app/planner.py`.

## How it was built

- **PyCharm** was the development environment. **Claude Code** (Anthropic), the AI coding agent, ran in **JetBrains Air** inside PyCharm.
- The AI agent wrote the code. The author chose the problem, set the draft rules, judged the champions and pairs, and approved each task before work on it began.
- One short conversation in the Claude desktop app checked the hackathon rules and answered questions. It changed no code.
- The full story, with examples, is in [AI_SHOWCASE.md](AI_SHOWCASE.md).
- Every task has a short note in `docs/` with its goal, limits and numbers to check. They were first written in Chinese, the author's language, and then translated.
- Python and FastAPI for the calculations; plain HTML, CSS and JavaScript for the pages.

Run the tests, which also need the match data:

```
.venv\Scripts\python -m unittest
```

| Folder or file | Contents |
|---|---|
| `app/build_cache.py`, `app/positions.py` | Read the match files and work out roles |
| `app/planner.py`, `app/pool.py` | The counts behind each page |
| `app/static/` | The web pages |
| `app/export_demo.py` | Builds the online demo, limited to the two Cloud9 and LYON series |
| `tests/` | Checks against numbers worked out separately |

## License and credits

The code is under the [MIT License](LICENSE). That license does not cover:

- **Match data**, owned by GRID eSports GmbH, Riot Games and Cloud9, and used under the hackathon's data license.
- **Worlds 2026 final** picks and bans, typed in by hand from the public pages named in `app/static/worlds-final.json`.
- **Champion portraits**, owned by Riot Games, loaded from Data Dragon and visible in the screenshots.
- **Barlow fonts**, under the SIL Open Font License in `app/static/fonts/OFL.txt`.

Fearless Series Planner was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.

This project isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
