# How this project was built with JetBrains Air and Claude Code

**In one sentence:** one League of Legends fan with no programming background made every draft decision, and an AI agent inside PyCharm wrote the code, with a written note and numbers to check for every task.

## The tools

| Tool | What it was used for |
|---|---|
| **PyCharm** | The project's development environment |
| **JetBrains Air**, inside PyCharm | Where the work with the AI agent took place |
| **Claude Code** (Anthropic), running in Air | Reading the data, writing the notes, code and tests, checking the pages, drafting the English texts, and recording and editing the demo video |
| **Claude desktop app** | One short conversation, to check the hackathon rules and answer questions. It changed no code |

## Who did what

| The author | The AI agent |
|---|---|
| Chose the problem: plan a whole Fearless series, not only the next pick | Read the match data and reported what it could and could not show |
| Set the draft rules and confirmed the champion pairs | Turned those rules into a written task, then into code |
| Approved each task before work on it began | Tested the result against numbers written down in the task |
| Looked at the pages and said what was unclear | Listed what was still weak or not checked |

## The workflow

Every task followed the same steps:

1. **Write it down.** The agent writes a short note: the goal, what to do, what not to do, and numbers to check.
2. **Explain it in plain words.** The author approves it or changes it. No code before that.
3. **Build it.**
4. **Check the numbers** from the note, on the page and in the tests.
5. **Ask a fresh critic.** For most tasks, a second AI agent that did not build the work looks for mistakes. Then one round of fixes.
6. **Commit** to Git after the author agrees, and update the plan.

![PyCharm with Air: the agent asks for approval and the author answers](docs/images/pycharm-approval.png)

*PyCharm with Air, cropped. Left: the project with one note per task. Right: before publishing, the agent lists what it will do, what becomes public and what is still open. Nothing is published until the author says yes.*

Two files keep this going from one conversation to the next. [`AGENTS.md`](AGENTS.md) holds the standing rules, such as "never commit match data" and "show the number of games behind every statistic". [`docs/00-plan.md`](docs/00-plan.md) holds the decisions, the progress and the known weak points, so a new conversation can start where the last one stopped.

The conversations were in Chinese, the author's language. The notes were first written in Chinese too, and translated into English on December 27 so that everyone can read them. The Chinese versions are in the earlier commits. Working in their own language is part of why someone without a programming background could stay in charge.

## Three examples

### 1. Draft knowledge became rules

Before the ban feature was written, the agent asked the author how to judge a ban. The answers are in [`docs/03-use-save-ban.md`](docs/03-use-save-ban.md). Two of them shaped the tool:

- *Do not ban a player's last champions just because few are left. First ask if that player is worth it.* So the page shows how many are left, and never suggests a ban.
- *Jungle and mid belong together, and so do bot and support.* So the page marks these roles as linked.

### 2. A good-looking number was turned down

We checked the champion lists against 661 real picks. The lists held 84% of them. That looks like a selling point.

Then we compared it with a simple alternative: a list of the same length, made of the champions that *other* players in the role used most. It also held about 84%. So the lists do not predict the next pick, and the [Track record page and its note](docs/04-check-against-history.md) say so. "Do not call 84% accuracy" became a written rule for every later conversation.

### 3. "I don't understand this" became a fix

The author opened the series plan and asked why it showed only games 4 and 5. The code was right, but the page did not explain itself. The agent proposed a fix, and the author approved it: one sentence beside the title, and grey columns with the champions already played.

The critic agent then found that a screen reader could not tell which game a grey champion belonged to. That was fixed in the same round. See [`docs/10-series-plan.md`](docs/10-series-plan.md).

![The series plan, with played games in grey](docs/images/series-plan.png)

## Checking the pages, not only the code

The agent opened the pages in a browser and measured them. One example from [`docs/06-polish.md`](docs/06-polish.md): with bans and real picks shown, the player list started 703 pixels down the page. After the redesign of the top area it started at 387, so the most important content was on the first screen.

## What did not work well

- **The browser tab in the IDE** was handy for a quick look. After its size was changed, clicks could land in the wrong place, so phone widths were checked in Chrome.
- **The agent cannot judge a draft.** Match data does not show how strong a player or a champion is right now. Those judgments had to come from the author.
- **Some things are still unchecked:** real phones, Firefox, Safari and screen readers.

## Follow it yourself

| To see | Open |
|---|---|
| The standing rules for the agent | [`AGENTS.md`](AGENTS.md) |
| Plan, decisions and progress | [`docs/00-plan.md`](docs/00-plan.md) |
| The notes for tasks 1 to 10 | [`docs/`](docs/) |
| Tests against the numbers in the notes | [`tests/`](tests/) |
| How the work moved forward | The Git history (the first commit messages are in Chinese) |
| The method behind the numbers | [`METHODOLOGY.md`](METHODOLOGY.md) |
