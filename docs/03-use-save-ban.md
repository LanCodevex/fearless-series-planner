# 任务 3：现在用、留着还是禁掉

状态：完成（2026-12-26），标准 A、B、C 已核对，并请没参与的 agent 审查、改过一轮。

## 目标
在任务 2 的页面上加入“这一局的禁用”。教练点一个英雄，就能看到“禁掉”和“让它被用掉”对这一局和后面几局各有什么影响。
页面只摆事实，由教练做决定。

## 用户定下的判断标准（2026-12-26 问答）

| # | 标准 | 例子 |
|---|---|---|
| 1 | 不能因为对手快没常用英雄了，就去禁剩下的。先看这个选手值不值得。 | 10 月 3 日第 4 局，Dhokla 只剩 Renekton，不管他 |
| 2 | 位置影响力要算进去，不能光看选手实力。中单影响力远大于上单，当前版本 AD 是后期兜底。 | LYON 值得针对的是打野 Inspired 和 AD Berserker |
| 3 | 中野挂钩。要限制打野，也可以针对较弱的中单。 | 针对 Saint 来限制 Inspired |
| 3b | 辅助和 AD 挂钩，要当成一组来看。 | Ashe + Seraphine、Lucian + Milio、Kalista + Renata Glasc、Yunara + Lulu |
| 4 | 英雄强不强要看体系，不能单看一个英雄。 | Ryze 本身不强势，配 Nocturne、Pantheon 这类打野抓边才强 |
| 5 | 对手有体系可用，不等于一定要禁，可以靠自己的阵容克制。 | 10 月 3 日第 4 局，不专门防 Ryze 体系 |
| 6 | 拿下第 1 局重要，强势英雄该用就用。 | 9 月 19 日第 1 局直接用 Ezreal |

选手强弱、版本强势和怎么克制，数据里都看不出来，由教练判断，工具不猜。

## 做什么

### 1. 这一局的禁用
- 英雄多一种状态：可用 / 这局被禁 / 已用掉。被禁的留在原处，样子要和“已用掉”明显不同。
- 载入打过的系列赛时，默认不显示这局的禁用，因为看的是开局前。按 `Load actual bans` 填入实际的 10 个禁用，并标明是哪队禁的。
- 换到另一局，禁用自动清空。
- 任务 2 的 `Regular picks left` 不变，禁用另写一行，例如 `3 left after bans`。

### 2. 点英雄，对比两种做法
现在点一下就标成已用。改成点一下打开小面板，里面有两栏和两个按钮：

| | Ban it | If it gets picked |
|---|---|---|
| **This game** | 双方都不能用 | 被其中一方用掉 |
| **Later games** | 又能用了 | 双方都不能再用 |

- 每栏写出双方谁的常用英雄会变少，例如 `Saint 10 → 9`、`Loki 4 → 3`，并带上局数。
- 按钮：`Ban this game`、`Mark as picked`。已禁或已用的，按钮变成恢复。
- 最后一局（BO3 第 3 局、BO5 第 5 局）写 `This is the last game, so nothing carries over.`
- 常用英雄会变成 0 时，列出他玩过、还能用的其他英雄。

### 3. 重点位置
- 每个对位可以标成 `Focus`，默认标 Jungle、Mid、Bot、Support，教练可以改（标准 1、2）。
- 重点位置正常显示，其他位置变淡但仍看得清。任务 6 起，变淡位置的 `Played 1–2 times` 和组合默认收起，点一下展开（用户同意）。
- 某人只剩 1 个常用英雄时，只显示数量，不提示去禁。
- Jungle 和 Mid、Bot 和 Support 都是重点时，标出 `Linked with …`（标准 3、3b）。

### 4. 体系
- 一张手写的小表，只放用户确认过的组合。第一版：中单 Ryze + 打野 Nocturne 或 Pantheon（`Side-lane picks`），以及标准 3b 的四组下路组合（`Bot lane pair`）。表在 `app/planner.py` 的 `COMBOS`。
- 某队中单和打野都用过其中的英雄、且都还能用时，在中单和辅助那一行列出，**先写两人在同一局一起用过几次**，再写各自局数。各自会用不等于搭配过。 任务 8 起，一次都没一起用过的组合不再显示（用户决定）。
- 只写“还能用”，不写“该禁”（标准 5）。

## 这次不做
- 总分、胜率预测、“推荐禁 X”这类结论。
- 提醒教练留英雄（标准 6）。面板会写出用掉之后还剩几个，留不留由教练定。
- 局内的选禁先后顺序、红蓝方、克制关系。
- 英雄的版本强度、自动找体系。

## 技术
- 缓存里每局加上 `bans`（英雄和队伍），`CACHE_VERSION` 加 1，会自动重读一遍 75 个系列赛。缓存仍然只在 `cache/`。
- 影响对比放在网页里算，和任务 2 一样。

## 完成标准

**A. 9 月 19 日（3000372）第 2 局开始前，点 Ryze**
- 点之前：Saint 10 / 10，Loki 4 / 4。
- 禁掉：这一局 Saint 剩 9、Loki 剩 3；后面几局回到 10 和 4。
- 让它被用掉：后面几局 Saint 剩 9、Loki 剩 3。

**B. 10 月 3 日（3000378）第 4 局开始前，载入实际禁用**
- 10 个禁用。Cloud9：Olaf、Caitlyn、Annie、Volibear、Corki；LYON：Seraphine、Nocturne、Ziggs、Rakan、Neeko。
- 常用英雄剩余，禁用前 → 禁用后：

| 位置 | Cloud9 | LYON |
|---|---|---|
| Top | Thanatos 2 → 2 | Dhokla 1 → 1 |
| Jungle | Blaber 8 → 7 | Inspired 8 → 7 |
| Mid | Loki 3 → 3 | Saint 6 → 6 |
| Bot | Tactical 3 → 1 | Berserker 5 → 3 |
| Support | Vulcan 5 → 2 | Isles 5 → 3 |

- LYON 的体系：载入前 Ryze + Nocturne、Ryze + Pantheon 都列在 `Pairs still open`；载入后只剩 Ryze + Pantheon。
- 页面上没有任何地方建议禁 Renekton。

**C. 操作**
- 9 月 19 日第 1 局前把 Ezreal 标成已用：Tactical 2 → 1，Berserker 10 → 9。
- 换一局后禁用清空；刷新网页后，禁用和重点位置还在。
- 任务 1、2 的测试仍然通过；`git status` 里看不到数据或缓存。

## 说明
- 默认重点位置用在所有战队上；选手强弱的评价只针对 LYON，换对手要教练自己改。

## 参考资料
- [Inven 2025-01](https://www.inven.co.kr/webzine/news/?news=302197)：T1 教练说二线英雄到下一局可能变成一线。
- [国民日报 2025-01](https://www.kmib.co.kr/article/20250109500274)：匿名指导者说第 3 局起变化大，可以先选来不让对手拿到。
- [虎扑 2026-11](https://bbs.hupu.com/643949282.html)：Daeny 谈两种核心体系，二手翻译。
- [Hotspawn 2026-05](https://www.hotspawn.com/league-of-legends/news/c9-iwdominate-lcs-spring-2026-interview)：Cloud9 教练说韩国队能玩的英雄更多。
- 没找到教练系统讲“禁、用、留”取舍的原文，也没找到讲北美节奏的好材料。
