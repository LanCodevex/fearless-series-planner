# 任务 5：决赛开场例子，和两种体系的切换

状态：完成（2026-12-26），标准 A、B 已核对，并请没参与的 agent 审查、改过一轮。

## 目标
用 2026 世界赛决赛 BLG 3-1 Gen.G，在十几秒内让评委看懂：**禁用只管一局，选过的英雄整个系列赛都没了。** 然后自然接到 Cloud9 对 LYON。

## 用户定下的解读（2026-12-26 问答）
1. **主线：Cassiopeia。** 第 1 局 BLG 自己禁掉，第 2 局 BLG 先选，拿给 Knight，用强势、能 C 的中单接管比赛。
2. **资源分配：** Viper 让出资源，下路优先级低于上中野。
3. **以抢代禁：** 第 4 局 Bin 拿走 Gwen，不让 Kiin 用。
4. **上单和 AD 谁更重要，要看队伍的体系。** 工具加两个一键切换。

这些是用户的解读，页面写 `Our read`，不写成 Daeny 的想法。查到的 Daeny 原话没有谈到这几手。

## 做什么

### 1. 新的一页 `Worlds final`
- 四局横排，每局写胜方、双方五个位置的选用和各自的五个禁用。哪队先选也写上。
- 点一个英雄，它在四局里的经过会一起亮起来，并有一句话，例如 `Cassiopeia: banned by BLG in game 1, picked by BLG in game 2, then gone for both teams.`
- 打开时默认亮着 Cassiopeia。另一个按钮看 Gwen。每个按钮旁有一句 `Our read`。
- 一行数字：`11 champions were banned in one game and picked in a later one.`
- 例子按钮旁边有一个按钮进入主案例：Cloud9 对 LYON。
- 页面底部写来源和链接：gol.gg、英文维基。

### 2. 主页面加体系切换
- 两个按钮，放在选手列表上方，旁边写明现在突出哪些位置、数字不变，一点就换好重点位置：

| 按钮 | 突出的位置 |
|---|---|
| `Play through: Top side` | Top、Jungle、Mid |
| `Play through: Bot side` | Jungle、Mid、Bot、Support（和现在的默认一样） |

- 默认 `Bot side`。教练仍可单独点 `Focus` 改，改成别的组合时两个按钮都不亮。
- 从决赛页进入主案例时用默认的 `Bot side`。

## 规则
- 官方数据里没有 BLG 和 Gen.G 2026 年的比赛，所以**不显示英雄池，也不写“还剩几个常用英雄”**，页面上说明原因。
- 选人先后顺序没有查到，不写“第几手选”，也不说“优先级高低有数据证明”。只有“哪队先选”有记录（gol.gg）。
- 红蓝方只有一家媒体写了，不显示。
- 不写“因为这一手所以赢了”。
- 这一页的数据是手动录入的公开信息，不来自官方数据包，可以提交到 Git，单独存成一个文件。

## 这次不做
决赛的“禁掉和被选掉”对比面板、选手英雄池、经济或战斗数据、其他世界赛比赛。

## 完成标准

**A. 录入的数据**

| 局 | 胜 | 先选 | BLG 选（上/野/中/下/辅） | BLG 禁 | Gen.G 选（上/野/中/下/辅） | Gen.G 禁 |
|---|---|---|---|---|---|---|
| 1 | Gen.G | Gen.G | K'Sante、Jarvan IV、Locke、Kalista、Renata Glasc | Qiyana、Cassiopeia、Lulu、Ezreal、Seraphine | Olaf、Lee Sin、Syndra、Corki、Nami | Nocturne、Orianna、Vi、Jax、Camille |
| 2 | BLG | BLG | Gnar、Naafiri、Cassiopeia、Ziggs、Camille | Jayce、Vi、Galio、Renekton、Viktor | Vayne、Cho'Gath、Orianna、Ezreal、Karma | Nocturne、Qiyana、Nautilus、Lulu、Akali |
| 3 | BLG | Gen.G | Jax、Vi、Viktor、Taliyah、Alistar | Qiyana、Jayce、Lulu、Xayah、Poppy | Ambessa、Wukong、Annie、Jhin、Rakan | Nautilus、Renekton、Seraphine、Kai'Sa、Sivir |
| 4 | BLG | Gen.G | Gwen、Nocturne、Twisted Fate、Yunara、Neeko | Qiyana、Jayce、Seraphine、Sylas、Rumble | Aurora、Pantheon、Akali、Xayah、Lulu | Nautilus、Skarner、Kindred、Renekton、Galio |

- 40 个选用没有重复；40 个禁用，涉及 24 个英雄；没有英雄用过之后又被禁。
- 11 个先禁后选：Cassiopeia、Lulu、Ezreal、Nocturne、Orianna、Vi、Jax、Camille、Viktor、Akali、Xayah。
- 四局都被禁的只有 Qiyana。Gwen 在被选之前没有被禁过。

**B. 操作**
- 点 Lulu：显示被禁三局、第 4 局由 Gen.G 选用。
- 主页面按 `Top side`：上单变亮，下路和辅助变淡；刷新后还在。
- 任务 1–4 的测试仍然通过；`git status` 里看不到官方数据或缓存。

## 来源
- 选禁、胜负、先选：[gol.gg](https://gol.gg/game/stats/83722/page-summary/)。
- 胜负、选禁核对：[英文维基](https://en.wikipedia.org/wiki/2026_League_of_Legends_World_Championship_final)，和 gol.gg 完全一致。
- 游民星空第 2 局的列表把 Kiin 的 Vayne 写成 Olaf，和它自己的正文不符，不采用。
- Daeny 赛后采访：[Inven](https://www.inven.co.kr/webzine/news/?news=323391)。他说第 1 局的 Kalista + Renata Glasc 只要没有 Lulu 就可以接受。
- 两种体系的说法：[虎扑译文](https://bbs.hupu.com/643949282.html)，二手翻译。
