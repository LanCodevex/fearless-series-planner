# 任务 7（第二部分）：视频旁白稿

状态：初稿（2026-12-27），等用户念一遍计时后再改。总长控制在 2 分 50 秒内。

## 录之前
- **录在线演示版，不录完整版。** 演示版只有 Cloud9 对 LYON 两场，不会露出别的比赛。先运行 `.venv\Scripts\python -m app.export_demo`，再运行 `.venv\Scripts\python -m http.server 8010 --bind 127.0.0.1 --directory site`。
- 开好两个标签页：`http://127.0.0.1:8010/final.html` 和 `http://127.0.0.1:8010/?series=3000378&game=4`。
- 浏览器全屏，关掉书签栏、通知和聊天软件，别露出邮箱和账号。
- 不放音乐，不放比赛画面，不出现 Riot 或战队的标志。
- 先念一遍计时。超时就删标了“可删”的句子，不要念得更快。

## 1. 开场，0:00–0:25
画面：`Worlds final` 页，Cassiopeia 的四局经过亮着。

| 英文 | 中文 |
|---|---|
| In the Worlds final, BLG banned Cassiopeia in game one. | 世界赛决赛，BLG 第一局禁了 Cassiopeia。 |
| In game two, BLG picked it for Knight. | 第二局，BLG 选了它给 Knight。 |
| After that, nobody could play it again. | 之后谁都不能再用。 |
| This is Fearless draft. | 这就是 Fearless 选禁。 |
| A ban lasts one game. A pick lasts the whole series. | 禁用管一局，选用管整个系列赛。 |
| So a coach must plan more than one game. | 所以教练要计划的不只是一局。 |

## 2. 英雄池逐局变少，0:25–1:20
画面：切到主页面，10 月 3 日第 4 局前。慢慢往下滚到下路，鼠标依次指小柱子、Berserker、Tactical 的 `only 28 games`、黄底日期、`Focus`。

| 英文 | 中文 |
|---|---|
| This is Fearless Series Planner. I built it for Cloud9 coaches. | 这是 Fearless Series Planner，为 Cloud9 教练做的。 |
| Here is a real series: Cloud9 against LYON, on October third. | 这是一场真实的系列赛：10 月 3 日，Cloud9 对 LYON。 |
| We are before game four. LYON leads two to one. | 现在是第四局前，LYON 2 比 1 领先。 |
| Each row is one player. | 每一行是一名选手。 |
| The bars show how many regular champions are left, game by game. | 小柱子表示常用英雄逐局还剩几个。 |
| Regular means at least three games this season. | “常用”指这个赛季至少用过三局。 |
| Look at the bot lane. | 看下路。 |
| Berserker started with ten. Then eight, then six, and now five. | Berserker 开始有十个，然后八个、六个，现在五个。 |
| Tactical started with four, and now has three. | Tactical 开始有四个，现在三个。 |
| Tactical has only twenty-eight games on record, so the tool tells us. | Tactical 只有 28 局记录，工具会提示。 |
| A yellow date means more than three months without that champion. | 黄底日期表示超过三个月没用过。（可删） |
| The coach can choose which roles stand out. | 突出哪些位置，由教练决定。（可删） |

## 3. 禁掉和被选掉，1:20–1:50
画面：点 Vulcan 那一行的 Bard，底部出现对比。先指左栏，再指右栏。不要先按 `Load actual bans`，否则数字会变。

| 英文 | 中文 |
|---|---|
| Now I click Bard. Both supports use it. | 现在点 Bard，两边辅助都用它。 |
| If we ban it, both players go from five to four, but only for this game. | 禁掉它，两人都从五个变四个，但只管这一局。 |
| Next game, it is open again. | 下一局又能用了。 |
| If it gets picked, it is gone for both teams. | 如果被选掉，双方都不能再用。 |
| The tool shows both sides. The coach decides. | 工具把两边都摆出来，由教练决定。 |

## 4. 计划板，1:50–2:25
画面：点 `Close`，再点 `Go to series plan`。给 Vulcan 的 Game 4 和 Game 5 都放 Bard，两格变红；再把 Game 5 换成 Rakan，右边变成 5 → 3。

| 英文 | 中文 |
|---|---|
| This is the series plan. Grey columns are games already played. | 这是系列赛计划，灰色列是打过的局。 |
| Here is an example, not a recommendation. | 这只是例子，不是建议。 |
| I put Bard in game four, and again in game five. | 我把 Bard 放进第四局，再放进第五局。 |
| It turns red, because a champion can be picked only once. | 变红了，因为一个英雄只能选一次。 |
| So I change game five to Rakan. | 所以第五局换成 Rakan。 |
| With this plan, Vulcan goes from five regular champions to three. | 按这个计划，Vulcan 的常用英雄从五个变三个。 |
| The plan is saved in the link, so a coach can share it. | 计划存在链接里，教练可以发给别人。 |

## 5. 数据和局限，2:25–2:50
画面：切到 `Track record` 页，停住。

| 英文 | 中文 |
|---|---|
| The data comes from GRID: two hundred and twelve LCS games. | 数据来自 GRID，共 212 局 LCS 比赛。 |
| The tool does not predict the next pick, or say who to ban. | 工具不预测下一手，也不说该禁谁。 |
| It shows what each choice uses up. | 它告诉你每个选择会用掉什么。 |
| I built it in PyCharm, with Claude Code in JetBrains Air. | 我在 PyCharm 里，用 JetBrains Air 中的 Claude Code 做了它。 |
| Thank you for watching. | 谢谢观看。 |

## 读音
- Cassiopeia：kass-ee-oh-PEE-uh
- Isles（如果要念）：eyelz，s 不发音
- 选手名和 LYON 的念法，以 LCS 官方解说为准。

## YouTube 说明栏要写
- Riot 的两段声明（和 README 末尾一样）、数据来自 GRID、演示网址和仓库网址。
