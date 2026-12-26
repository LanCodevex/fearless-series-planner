# 项目说明（给 AI 编程助手）

## 这是什么
Cloud9 x JetBrains 黑客松作品，类别 2（League of Legends）。帮助 Cloud9 教练准备 BO5 的 Fearless Draft：
看对手每个位置还剩哪些常用英雄，哪些英雄该现在用、留到后面或禁掉。
提交截止：2027-01-13 03:00（GMT+8）。

## 每次开始前
先读 `docs/00-plan.md`：目标、已定的决定、进度和时间安排都在里面。
新任务先写说明并讲给用户听，用户同意后再写代码。做完更新那里的“进度”。

## 使用者
用户很懂 LoL 比赛，但没有编程基础。用中文交流，少用术语，每一步说清楚做了什么、怎么运行。
BP 上的判断以用户的意见为准，不要自己编造理由。

## 数据（最重要）
- 官方数据在项目外：环境变量 `STL_DATA_DIR`，默认 `../stl-hackathon-2026-grid-starter`。先读那里的 `AGENTS.md`。
- **绝不能把数据或由它生成的缓存提交到 Git**，私有仓库也不行。缓存只写到 `cache/`。提交前检查 `git diff --cached --name-only`，不要用 `git add -A`。
- 不要把数据上传到任何网站或服务。

## 技术
- Python 3.12，依赖装在 `.venv`。读 `.zst` 用 `zstandard`。
- 后端 FastAPI，前端用普通 HTML/CSS/JS，不用大型前端框架。
- 界面文字用英文（评委是英文读者）。

## 已核实的数据事实
- 选禁：每局 `draftActions`，含 `type`（ban/pick）、`sequenceNumber`、`drafter.id`、`draftable.name`。取最后一个 `includesFullState: true` 且带 `games` 的 `seriesState`；有些事件没有 `seriesState`，读取时要允许缺失。
- 谁用了哪个英雄：`meta/rosters.csv`，不用打开比赛文件。
- 选手的 `roles` 字段抽查全是空的，位置要推算，方法见 `docs/01-team-pool.md`。
- 选手名可能带多余空格（如 `Loki `），比较时用 `player_id`，显示前去掉空格。
- 队伍可能中途换人（Cloud9 2026：APA→Loki，Zven→Tactical），英雄池要按选手统计，不要只按队伍。

## 诚实原则
- 每个统计都要显示样本局数，样本少要提示。
- 不说“因为没禁 X 所以输了”，只说看到了什么。
- 不说“英雄池空了”，要列出还剩哪几个。
- 用历史比赛检验建议时，只能用那场比赛之前的数据。
