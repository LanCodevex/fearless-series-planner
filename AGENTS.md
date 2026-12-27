# Project guide (for AI coding agents)

## What this is
An entry for the Cloud9 x JetBrains hackathon, Category 2 (League of Legends). It helps Cloud9's coaches prepare a best-of-five in Fearless draft:
which regular champions each opposing player still has, and which champions to use now, save for later or ban.
Submission deadline: 2027-01-13 03:00 (GMT+8).

## Before you start
Read `docs/00-plan.md` first: the goal, the decisions, the progress and the schedule are there.
For a new task, write a note and explain it to the author first. Write code only after the author agrees. Update "Progress" there when done.

## The author
The author knows professional LoL well but has no programming background. Talk to the author in Chinese, with few technical terms, and say clearly what each step did and how to run it.
The author's view decides every draft question. Do not make up reasons.

## Language
Everything in the repository is in English: pages, notes, code comments and commit messages. The first commits are in Chinese.

## Data (most important)
- The official data is outside the project: environment variable `STL_DATA_DIR`, default `../stl-hackathon-2026-grid-starter`. Read the `AGENTS.md` there first.
- **Never commit the data, or any cache made from it, to Git**, not even to a private repository. Write caches only to `cache/`. Check `git diff --cached --name-only` before a commit, and do not use `git add -A`.
- Do not upload the data to any website or service.

## Technology
- Python 3.12, packages in `.venv`. Read `.zst` files with `zstandard`.
- FastAPI for the server; plain HTML, CSS and JavaScript for the pages, no large front-end framework.

## Facts checked in the data
- Bans and picks: `draftActions` of each game, with `type` (ban/pick), `sequenceNumber`, `drafter.id` and `draftable.name`. Use the last `seriesState` with `includesFullState: true` and `games`. Some events have no `seriesState`, so allow for that.
- Who used which champion: `meta/rosters.csv`, without opening the match files.
- The players' `roles` field was empty in every sample we checked, so roles are worked out. The method is in `docs/01-team-pool.md`.
- Player names can have extra spaces (such as `Loki `). Compare by `player_id`, and trim names before showing them.
- Teams can change players during the year (Cloud9 2026: APA→Loki, Zven→Tactical). Count champion pools by player, not only by team.

## Honesty rules
- Show the number of games behind every statistic, and mark small samples.
- Do not say "they lost because X was not banned". Only say what can be seen.
- Do not say "the champion pool is empty". List what is left.
- When checking the tool against past matches, use only data from before that match.
