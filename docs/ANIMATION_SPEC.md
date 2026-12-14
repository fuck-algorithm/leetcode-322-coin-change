# 动画规格说明（ANIMATION_SPEC）

> 对应验收项：AC-023（动效语法与教学层完整）。
> 最终PASS须满足B1–B7及全部适用AC；AC-024（仓库元数据）证据归验收报告，AC-025（双语UI与独立题目描述）证据含E2E-016/017/018和problemText.ts。本文件只记录动画相关执行证据，不代替整站验收。
> 本文件在实现画布前填写，验收时逐条核对。
> 方法论见 Skill 规范书 B04（分镜）、B05（视觉语言）、B06（布局）；旧 `references/08-animation-motion-design.md` 仅为兼容导航。调用 Skill 时可通过 `book.mjs route step-design`、`route element-design`、`route visual-annotations` 按需定位。以下表格是本题执行记录，不是模板已实现的业务能力，也不允许把“待实测”直接改为“通过”。

## 1. 本题结构与焦点

| 项目 | 内容 |
| --- | --- |
| 主数据结构 | 一维 dp 表（金额下标→最少硬币数），横向铺满世界坐标 130–990 |
| 辅助结构 | 面额行、变量取值卡片（i/coin/旧值/candidate）、已选硬币队列；memo 解法另有递归调用栈，暴力解法另有调用栈与共享 path 队列 |
| 必须画出的标量 | `i`、`coin`、`dp[i]` 旧值、`candidate`、`choice[i]`、`remaining`、`used`、`memo[remaining]`、`best` |
| 每步焦点上限 | 1 个 `current`，最多 2 个 `compare`（校验器在生成阶段强制） |
| 步骤总数 | 按真实代码事件生成：默认样例 dp 68 步、memo 68 步、贪心 16 步、暴力 121 步；不合并循环 |

### 1.1 原理学习目标（每个真实解法填写）

| 字段 | 本题内容与证据 |
| --- | --- |
| 看完能解释什么（可观察动作） | 能指出 dp[i] 由哪个依赖 dp[i-coin] 产生、候选为何先于写回、严格小于为 false 时为何不覆盖，并把同一规则迁移到其他金额 |
| 必要前提和首次概念引入帧 | 首帧说明 dp[i] 表示“凑成金额 i 的最少硬币数”，并解释 ∞=暂不可达；dp[0]=0 由单独一帧提交 |
| 不变量与适用阶段 | 循环头：只读已计算格；计算：目标仍为旧值；判断：true/false 已算出但未分支；写回：旧值→新值同屏 |
| 终止为何推出答案 | 循环从 1 到 amount 覆盖每个金额；结束条件 `i=amount+1 ≤ amount` 为 false 成帧说明；dp[amount] 为 ∞ 才返回 -1 |
| 辨别样例与错误规则 | coins=[2],amount=3（依赖不可达，返回 -1）；coins=[1,2],amount=3（i=3、coin=2 时 2<2=false 保留旧值）；coins=[1,3,4],amount=6（贪心 3 枚 vs 最优 2 枚） |
| 暂停预测与迁移结果 | 开发者自查：在 calculate 帧暂停，目标格仍显示旧值、卡片显示候选（`tests/e2e/teaching-trace.spec.ts`）；学习者试用未执行 |

本题四个解法各有自己的状态语义：dp 的 `dp[i]` 是“已提交的最少枚数”，候选卡片是“尚未提交的候选”，choice 是“已记录的选择”；贪心的 remaining 是“已提交的剩余金额”；暴力的 path 是“共享可变路径”，best 是“保存的副本”。这些数值都是真实算法变量，不是为动画虚构的读数。设计方法归 B04-C005。

## 2. 步骤规划表

必须为**每个解法**填写实际分镜（不能保留本示例）；先逐步推演一轮完整迭代、关键成功/失败分支、终止与返回。方法见 08 §2、§8。

DP（默认 `{"coins":[1,2,5],"amount":4}`，前 10 个事件）：

| step | operation | 对象与动作 | 动作前 → 动作后 | 条件/公式及结果 | 箭头来源 → 目标 / 文字 | 解说与代码锚点 |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | init | 建表 | 全 ∞ | 每格对应一个金额 | 无 | 初始状态 / init |
| 1 | update | 置边界 | dp[0]: ∞ → 0 | 凑 0 元需 0 枚 | 无 | 边界依据 / base |
| 2 | compare | 外层边界 | i=1 | 1 ≤ 4 = true | 无 | 进入本轮 / loop_i |
| 3 | read | 取面额 | coin=1 | coin ≤ 1 | 无 | 循环取面额 / loop_coin |
| 4 | read | 读依赖 | 读 dp[0]=0 | 目标仍为 ∞ | dp[0] → dp[1]，dp[0]=0 | 只读依赖 / calculate,dep_read |
| 5 | calculate | 候选 | dp[1] 仍 ∞ | candidate=0+1=1 | dp[0] → dp[1] | 候选未提交 / calculate,dep_read |
| 6 | compare | 严格小于 | ∞ | 1 < ∞ = true | 无 | 判断依据 / compare |
| 7 | update | 写回 | dp[1]: ∞ → 1 | 来源 dp[0]+1 | dp[0] → dp[1]；candidate → dp[1] | 写回旧→新 / commit |
| 8 | update | 记录选择 | choice[1]=1 | 独立于最优值 | 无 | choice 记录 / choice |
| 9 | read | 取面额 | coin=2 | coin > 1 | 无 | 下一枚面额 / loop_coin |

完整逐步表由生成器直接产出，可用 `npx tsx -e "import {createSolutionRegistry} from './features/solutions/solutionRegistry'; ..."` 打印；每个 step 的 `binding.anchorIds` 与 `binding.variables` 是表中“代码锚点/实际值”的来源。

MEMO（`{"coins":[1,2],"amount":4}`）事件顺序：recurse → 缓存检查（未命中/命中）→ 取 coin → recurse → 子结果比较 → best 更新 → memo 写回 → return；缓存命中没有展开新的递归分支。

GREEDY（`{"coins":[1,3,4],"amount":6}`）：sort → remaining/used 初始化 → 每个面额 compare `remaining ≥ coin` → take（扣减）→ count（+1）→ 面额耗尽后的 false 判断 → return（`[1,3,4]` 得 3 枚，不证明最优）。

BRUTE（`{"coins":[1,2],"amount":4}`）：recurse → complete 判断 → 记录 best → 保存副本 → child return → **单独**的 undo → 下一个面额；负数分支只剪枝，不记录结果。

要求：

- 一行一个独立算法动作，按B04-C011判定粒度：read可以按真实代码给接收变量赋值，不能夹带独立累加/移动；派生显示可同步；简单累加可用update展示完整算式与写回；原子swap不机械拆成字段帧。
- 不得因数据未变而过滤掉判断、公式、终止解释帧；不得按“40 步上限”压缩循环或回溯。
- compare 展示实际条件与 true/false，后续一步才执行分支；未命中、跳过、剪枝均说明原因。
- 快照记录动作完成后的完整状态并深拷贝；必要时标注旧值→新值，不靠转场瞬间传递信息。
- 相邻步骤至少 60% 的元素位置保持不变（稳定布局）。
- 焦点离开后转 `visited`，不得直接恢复 `idle`。

### 2.1 画布元素字典（逐个实际元素填写）

| 元素 ID / 区域 | 表示什么（值/下标/指针/结构） | 名称、单位/方向、空态 | 首次出现步骤 | 更新/消失的原因 |
| --- | --- | --- | --- | --- |
| `coin-i` | 第 i 枚面额（身份是输入下标，不是面额值） | `coins[i]`，状态 idle/compare/visited/done | 0 | 输入替换时才变身份 |
| `dp-i` | 金额 i 的 dp 状态单元格 | badge `dp[i]`，sublabel 不可达/用面额 x | 0 | 值变化只改 label，身份不变 |
| `card-*` | 本步公式操作数/结果（i、coin、旧值、candidate、remaining） | 圆角卡片：badge 变量名，label 取值 | read/calculate 后出现 | 事件不适用时整卡退场 |
| `combo` / `current-path` | 已选硬币队列 / 共享 path | 容器标题 + 槽位 + 队首队尾 | 首次选中 | 撤销时移除成员，外壳保留 |
| `explore-stack` / `call-stack` | 递归调用栈 | 调用实例 callId、参数、等待状态 | 首次 recurse | 返回时弹出帧 |
| `result` / `best` | 返回结果 / 已知最优副本 | 数值 + 含义 + 返回标记 | return/记录时出现 | 保持到结束 |
| `table-caption` / `write-i` | dp 语义标题 / 写回旧→新标注 | 两行：是什么 + 下一步 | 常驻 / 写回帧 | 标签按目标节点避让 |

每帧必须回答：在哪、操作谁、依据是什么、来源/去向、结果含义。辅助结构的 key/value、顺序、存储意义须标明；结果是值/下标/长度/路径必须说清。

### 2.2 输入重算与理解评审记录

四个解法都通过 `buildSteps(parsed)` 从已提交输入重建完整轨迹；`teaching-trace.spec.ts` 与 `dpSteps/memoSteps/greedySteps/bruteSteps.test.ts` 使用 322 的真实数值断言，没有保留模板累计和示例。

| 检查 | 本题实际输入/步骤 | 预期事实 | 证据/状态 |
| --- | --- | --- | --- |
| 两组长度/答案不同的输入 | `{"coins":[1,2,5],"amount":4}` → 2；`{"coins":[2],"amount":3}` → -1 | 节点、中间状态、步数与结果按输入重建 | 单测 `dpSteps.test.ts`、`solutionRegistry.test.ts` 通过 |
| 旧末帧提交短输入 | 末帧 → 提交 `{"coins":[2],"amount":3}` | 回到新 init，dp 表恰好 4 格，无旧结果 | `teaching-trace.spec.ts` 通过 |
| 提交前暂停与回退 | calculate 帧暂停/回退/跳入 | 目标格仍为 ∞，候选卡片可见，commit 后才出现 1 | `teaching-trace.spec.ts` 双 motion 模式通过 |
| 说明卡内部避让 | 1366×768 逐帧检查 | 标签不出画布、不压节点值/指标 | `teaching-trace.spec.ts` en/zh 通过 |
| 复述与下一步预测 | calculate 帧 | 能指出依赖、候选、目标旧值 | 开发者自查通过；学习者试用未执行 |

评审方法归B11-C017-R07；未做学习者试用不得写“用户已看懂”。

## 3. 运动语法

| 变化 | 实现 | 时长（1x） | 缓动 |
| --- | --- | --- | --- |
| 入场 | 0.6 倍缩放 + 淡入 | 220ms | easeBackOut |
| 移动 | `transform` 平移 | 360ms | easeCubicOut |
| 状态切换 | CSS 颜色过渡 | 240ms | ease |
| 退场 | 淡出后由 `fadeOutAndRemove` 移除 | 180ms | easeCubicIn |
| 箭头 | `pathLength=1` + dash offset 生长 | 420ms | easeCubicOut |

时间 token 统一来自 `features/animation/motion.ts` 的 `MOTION`，禁止在各个组件里散落魔法数字。

### 3.1 1x停留与代表帧阅读复核

可用`AlgorithmStep.dwellMs`显式配置该帧的1x完整停留（包含转场）；App以同一轨迹传入`stepDwellMs`，`features/playback/timing.ts`统一倍速/下限。缺省沿用1000ms基线，复杂公式可延长，reduced motion不缩短阅读预算。语言切换不重启计时；手动暂停/seek后明确续播、或修改倍速，给当前帧完整的新窗口。

模板示例公式2600ms不是“所有人读懂”的保证，真实题目需替换或复核。不要新造重复事件延时，不把播放时长当算法复杂度。

| 实际step/输入 | 需定位对象与需读内容 | 1x完整停留ms | 普通/降级、English/中文结果 | 自查/学习者反馈与调整 |
| --- | --- | --- | --- | --- |
| init 与 dp[0] | 表语义、∞ 含义 | 2200 | 普通/降级、EN/ZH 均显示完整 | 开发者自查通过 |
| calculate（候选） | 依赖值、+1、候选未提交 | 2600 | 同上 | 开发者自查通过 |
| compare（相等拒绝） | 2<2=false、不写回 | 1800 | 同上 | 开发者自查通过 |

计时合同归B09-C002-R01；阅读评审归B04-C008-R04，不以可控时钟测试替代真实阅读反馈。

## 4. 状态图例

| 状态 | 含义 | 本题是否使用 |
| --- | --- | --- |
| `current` | 当前焦点 | 是（当前 dp 格 / 正在执行帧） |
| `compare` | 正在比较 | 是（正在尝试的面额、正在比较的路径项） |
| `visited` | 已访问/已排除 | 是（已处理金额、依赖、被拒绝面额） |
| `done` | 已确认结果 | 是（已写回格、已返回帧、最优副本） |
| `path` | 最终路径 | 是（暴力解法高亮的路径硬币） |
| `error` | 冲突/剪枝 | 是（memo=-1、无解返回 -1、贪心缺口） |

- 图例固定在画布内，所有步骤共用同一组，顺序不变。
- 颜色不是唯一信号：`current` 有光晕，`done`/`path` 加粗描边。
- 禁止紫色系；同屏高饱和色不超过 3 种。

## 5. 辅助结构容器（栈 / 队列）

本题是否使用栈/队列：是（dp 使用已选硬币队列；memo/brute 使用调用栈，brute 另有共享 path 队列）

| 项目 | 内容 |
| --- | --- |
| 容器类型 | 队列 `combo`/`current-path`；栈 `call-stack`/`explore-stack` |
| 固定容量 | combo: max(1, min(amount,8))；path: max(2, min(8, amount))；调用栈: max(4, 活跃帧数) |
| 元素顺序 | 栈底→栈顶；队首→队尾 |
| 指针 | 渲染层统一输出 `栈顶/栈底` 或 `队首/队尾`，随 EN/ZH 切换 |
| 空状态文案 | “尚未选出硬币” / “No coin yet”；“路径为空” / “Empty path”；“没有活跃调用” / “No active call” |
| 入/出方向 | 从哪个方向飞入/飞出，对应哪条箭头文字 |
| 布局 API | `createStack` / `createQueue`（`features/animation/structures.ts`） |

要求：

- 必须画出外框、槽位、标题、占用计数 `n/capacity` 与方向指针。
- 出栈/出队后其余元素的 ID 不变，位置平移补位。
- 禁止只用一排裸节点或纯文字表示栈/队列。
- 容器标题、空态文案用 `LocalizedText`（`{ 'zh-CN', en }`）；`栈顶/栈底/队首/队尾` 由渲染层按 locale 输出，不要把中文写死在中文文案里靠翻译蒙混。英文界面下指针必须是 `Top/Bottom/Head/Tail`。
- 教学标签可以锚定容器：`targetId` 写成容器 id（如 `bracket-stack`），渲染层必须保留并放在容器外侧、计入相机边界；不能因为没有同名节点就整层丢弃标签。

## 6. 箭头与标注规范

| 项目 | 规则 |
| --- | --- |
| 必须有方向线索的动作 | 读取传递、写回、指针移动、重连、入出容器、返回、DP 依赖；用箭头或具名有向边；init/done 无传递可省略 |
| 箭头端点 | 指向真实来源/接收对象外沿，不指向空白；结构边与当前操作箭头区分；本步静态快照中持续可见 |
| 箭头文字 | 每条箭头必须有 `text`（动作 + 对象）或明确的 `kind: 'pointer'` |
| 箭头走向 | 重叠时用 `curve` 让开；`labelPosition` 控制文字落点 |
| 标注文字 | `text` 说明是什么，`detail` 说明下一步/原因 |
| 标注位置 | 按标签尺寸 + 节点半径 + 14px 间距计算；用 `placeLabels` 做避让，不写死偏移 |
| 碰撞处理 | 首选 `position` 冲突时依次尝试 `top→bottom→left→right`；全部冲突取重叠面积最小，并人工检查，不等于自动无碰撞 |
| 边界钳制 | 标签框保持在本解法 `layoutBounds` 的安全区内（边距 8 世界单位）；1200×720 仅为旧场景默认范围，与第7节坐标表一致 |
| 引导线 | `variant: 'pointer'` 时画，从标签框边缘连到节点外沿，不得穿过节点或其它文字 |
| 节点文字 | 用 `fitNodeLabel` 缩小（12→9px）/截断，完整文字写入 `<title>` + `aria-label` |
| 层级 | 容器 < 边 < 箭头 < 节点 < 标签 |

## 7. 布局、空间预算与坐标

**画布优先**：默认实际SVG面积 / 视口面积 ≥80%，目标85–90%+；1366×768及1920×1080均实测，代码/数据设置默认收起，解说与图例常驻。不可用卡片或高度比例代替面积。

| 坐标/预算项 | 本题必须填写 |
| --- | --- |
| 世界坐标 | 原点左上，x向右、y向下，单位=世界单位；节点中心用 x/y |
| 结构局部坐标 | `createLayout(input)`：dp 表铺满 130–990，格间距=860/amount；面额行平均分布；卡片按 5 槽平均分布 |
| SVG viewport | 外层 `preserveAspectRatio` 等比；viewBox 与 CSS rect 同尺寸，不乘 DPR |
| 自动camera | `solutionBounds(全部帧) → fitCamera(viewport - 28px 标题安全带, 24px padding)` |
| 用户zoom | 外层 `zoom-layer` 由 d3.zoom 持有；切步/切语言不重置；切换解法时按 solution.id 重置 |
| 标签区域 | `layoutBounds = 1100×700`，与 placeLabels / sceneBounds 共用 |
| 箭头端点 | `circlePorts` 取真实节点外沿；卡片与 dp 格重叠时返回 null 而不画零长线 |
| 字号 | 逻辑 16px × camera scale：1366×768 实测 16.6px，1920×1080 实测 26.0px |
| 面积实测 | 1366×768: area=0.809；1920×1080: area=0.864（`canvas-geometry.spec.ts`） |
| 参考代码 | `features/animation/coordinates.ts`、`sceneBounds.ts`、`features/solutions/layout322.ts` 及坐标单测 |

本题主结构布局：dp 表 `x=130+i*860/amount`；面额行 `x=130+i*860/(coins-1)`；取值卡片 `x=130+slotIndex*215`。相机对全部帧的联合边界 fit 一次，所以任意一帧都不会把稀疏内容挤到左侧；宽度不再靠长箭头撑包围盒。

## 8. 教学层

- 步骤标题：`Step N / 总数：标题`
- 操作徽标：由 `step.operation` 渲染。
- 解说：`narration` 使用“动作 + 对象 + 原因/结果”，1–2 句。
- 指标：`frame.metrics` 提供 2–3 个（已访问、当前索引、累计值等）。
- 代码同步：每步至少绑定一个 `anchorIds`；变量旁注只展示 2–4 个关键变量。
- 图例与指标必须来自当前快照，不能按动画进度临时计算。

## 9. 无障碍

- `prefers-reduced-motion: reduce` 时 JS 过渡时长归零，CSS 过渡关闭。
- 关闭动画后状态、解说、图例、代码高亮仍完整更新。
- 节点文字与背景对比度满足可读性；不仅靠颜色区分状态。

## 10. 验收清单

- [ ] 相邻步骤位置稳定，无整屏重绘闪烁。
- [ ] 每步只有一个焦点，旧焦点转 `visited`。
- [ ] 每步有 `operation` 徽标与独立解说。
- [ ] 图例始终可见且跨步骤稳定。
- [ ] 代码高亮、变量旁注、画布、解说四者同步。
- [ ] 1x 完整播放节奏可读；3x 播放过渡不排队、不闪回。
- [ ] 随机跳步 10 次、快速切换解法 3 次，画面与目标步骤一致且无残留元素。
- [ ] reduced motion 下信息完整。
- [ ] 无紫色、无重叠、无箭头穿过节点中心。
- [ ] 栈/队列的槽位、计数、指针、空状态逐帧正确。
- [ ] 每条箭头有语义文字，每个标注都能解释“是什么/下一步”。

### 10.1 教学可读性验收证据（AC-023）

- [ ] 首次完整迭代逐步截图：read 不提前写回，compare 后才执行分支，move 不跳位置。
- [ ] 成功/失败分支及终止帧的条件、数值与代码一致；pop/返回/撤销有中间态。
- [ ] 不看代码和思路弹窗，仅凭画布与解说即可解释“为什么操作、从哪到哪、结果是什么”。
- [ ] 1366×768、1920×1080 默认全览下，关键节点/箭头/公式屏幕有效字号 ≥12px（优先 14–16px），次要说明 ≥11px；不靠拉长箭头撑满画布。
- [ ] 每条数据流有真实源/目标与语义文字；暂停、跳步、回退、reduced motion 都不丢信息。
- [ ] 逐解法记录上述截图/录屏路径、样例输入、人工审查结论；不能只用步数和字段非空测试代替。

## 11. 低负荷细分与100项检查点

按B04/B05/B06/B07/B08/B11相关专题逐项选择适用规则（book.mjs route detailed-animation）。每步写一个“用户新知道的事实”；read不写回、compare不执行分支、每次pop/返回/撤销独立，失败与终止不可跳过。

| 规则ID | 适用/不适用原因 | 对应步骤或代码 | 实测/截图证据 | 结论 |
| --- | --- | --- | --- | --- |
| B06-C013-R01 | 适用：client→world 逆变换 | `canvas-geometry.spec.ts` getScreenCTM 往返 | 误差 <0.01px 通过 | 通过 |
| B04-C011-R01 | 适用：read 不夹带写回 | dpSteps 的 read 帧目标为旧值 | `dpSteps.test.ts` | 通过 |
| B04-C011-R03 | 适用：短路/失败分支 | guard、dep_guard 各自成帧，箭头为空 | `dpSteps.test.ts`、`teaching-trace.spec.ts` | 通过 |
| B05-C005-R03 | 适用：真假直接写出 | compare 帧 result=true/false + 解说 | `dpSteps.test.ts` tie 用例 | 通过 |
| B07-C017-R03 | 适用：候选/提交职责分离 | calculate 后 compare 后 update | `dpSteps.test.ts` | 通过 |
| B09-C003 | 适用：keyed join | `data-node-id` 复用，exitCleanup 单测 | `exitCleanup.test.ts` | 通过 |

本表是项目执行证据，不能只勾“已读100项”代替实际验证。

## 12. 拆步审查记录（每个解法填写）

参考 B04-C011；这些列是设计记录，不要求在运行时增加同名字段。逐步规划表仍需完整，本表聚焦首次迭代、关键写回、短路和终止，避免重复抄全表。

| 解法 / step / anchor | 本步唯一的新事实 | 读取集合及实际值 | 写入集合 old→new | 必须保持不变的状态 | 拆分/原子操作依据 |
| --- | --- | --- | --- | --- | --- |
| dp / read / calculate,dep_read | 读到依赖 dp[i-coin]=v | dp[i-coin]、dp[i] 旧值 | 无 | dp[i] 仍为旧值、choice 不变 | 只读依赖与候选 |
| dp / calculate / calculate | candidate=v+1 | 卡片 i、coin、旧值 | 无 | 目标格仍为旧值 | 公式可见但未提交 |
| dp / compare / compare | candidate<old 的真假 | candidate、old | 无 | 未执行分支 | 只求值 |
| dp / skip / dep_skip | 依赖不可达，候选不存在 | dp[i-coin]=∞ | 无 | dp[i]、choice 不变 | 拒绝不等于候选更差 |
| dp / update / commit | dp[i] 旧→新 | 卡片候选值 | dp[i]: old→new | 其他格与 choice | 写回与记录分开 |
| memo / compare / memo_check | 命中/空白 | memo[remaining] | 无 | 调用栈不展开 | 命中不递归 |
| brute / pop / undo | path 少一枚 | path 长度 | path 移除 | best 副本 | 撤销与返回分开 |

- [ ] 每次 compare 只求值，不提前执行分支；实际 true/false 或短路“未求值”可见。
- [ ] 每次 read 不修改无关累计值；纯教学读数不冒充额外程序变量。
- [ ] swap 等原子操作不机械拆成无效半状态，也不夹带下一次扫描。
- [ ] 动画子阶段不成为伪造算法事件；过渡取消后仍得到完整目标快照。
- [ ] 终止/提前返回说明真实原因，不为凑步骤生成代码未执行的事件。

### 12.1 分支与不执行事件

| 解法 / 分支 | 合法样例与实际触发条件 | compare step / 分支 step范围 | 本路径不应执行什么 | 语义测试与截图路径 | 结论 |
| --- | --- | --- | --- | --- | --- |
| dp / 面额过大 | coins=[2], amount=3, i=1, coin=2 | 4 个 guard step | 不读 dp[-1] | `dpSteps.test.ts` 箭头为空断言 | 通过 |
| dp / 依赖不可达 | 同上，i=3, coin=2 | dep_guard → dep_skip | ∞+1 不当作枚数 | `dpSteps.test.ts` | 通过 |
| dp / 相等拒绝 | coins=[1,2], amount=3, i=3, coin=2 | compare → skip | 不写回、不改 choice | `dpSteps.test.ts` tie 用例 | 通过 |
| greedy / 缺口 | coins=[3,4], amount=6 | return -1 | 不假装最优 | `greedySteps.test.ts` | 通过 |
| brute / 负数分支 | coins=[2], amount=3 | negative return | 不记录结果 | `bruteSteps.test.ts` | 通过 |

## 13. 元素生命周期与视觉职责

参考 B05-C009，结合第2.1节字典填写；ID按身份而非值或step编号。以下是项目设计字段，不意味着模板有 owner/lifetime 等接口。

| 元素/ID规则 | 业务对象与职责层 | owner/区域 | 首次/更新/退出条件 | 样式来自哪个事实 | 可被谁引用/端口 | 最长内容与证据 |
| --- | --- | --- | --- | --- | --- | --- |
| coin-i | 结构 | 面额行 | 输入替换才退出 | 输入下标 + 执行状态 | 前台额卡片 → 可被取用 | 面额重复值不可得（validator 拒绝） |
| dp-i | 结构 | dp 表 | 始终存在 | 算法值 + 焦点 | 依赖/写回箭头端点 | 长数字用 fitNodeLabel |
| card-* | 因果解释 | 卡片行 | 事件不适用即退场 | 本步公式 | 只被本步箭头引用 | 长变量名截断进 title |
| combo/path/stack | 辅助结构 | 左下/右上 | 空态外壳常驻 | items 真实顺序 | 容器可锚定标签 | 容量上限见第 5 节 |

### 13.1 空态与结果类型

| 对象 | 真实业务值/类型 | 可见文案 | 与其它空态如何区分 | 参与哪些指标 | 对应step与证据 |
| --- | --- | --- | --- | --- | --- |
| 未计算格 / 不可达格 | Infinity / 'uncomputed' | `∞` + “不可达”；memo 空白显示 `—` | ∞ 不是 0；-1 不是未计算 | 不增加“已访问”计数 | init / dep_guard 帧 |
| 候选 / 已提交 / 返回值 | 数值 + 单位（枚） | candidate 卡片；写回标签；result 节点 | 候选不是 done | 只统计真实提交 | calculate/commit/return 帧 |

- [ ] 容器0→1→0时保留名称、用途与区域；查询缺失键不伪造数据行。
- [ ] 图例状态、对象类型、身份与结构关系使用不同通道，不抢用同一种颜色。
- [ ] 已访问轨迹与最终答案分开；返回区能说明“返回什么、给谁”。
- [ ] 压力内容已覆盖本题适用项：重复值、长数、长条件、共点指针、空态及终止位置。
- [ ] 所有关键公式、真假、旧→新、方向线索在暂停和reduced motion下仍可见。

## 14. 静态快照与非顺序播放证据

每个解法选首次迭代、最容易误读的中间态、失败/终止和返回帧，填写实际step。不得仅使用正序录屏推断跳步正确。

| 样例 / 解法 | viewport / step序列 | 检查对象 | 自动测试结果 | 人工截图/录屏与结论 |
| --- | --- | --- | --- | --- |
| dp `1,2,5→4` | 1366×768 / 1920×1080 | area 0.809 / 0.864，最小字号 16.6 / 26.0px | 自动通过 | 截图见 test-results |
| dp `1,2,5→4` | 末帧→init→calculate→commit | 无未来结果；calculate 时 dp[2]=∞ | 自动通过 | `teaching-trace.spec.ts` |
| 四种解法 | reduced motion | 公式/旧→新/图例完整 | 自动通过 | 各 steps 单测 + E2E |

报告分别说明“文档已填写、单测已运行、浏览器已验证、教学已审查”；任一层未执行不标通过。模板提供的是填写结构，不能把示例行当真实证据。

## 15. 本题结构专项契约

按实际结构填写适用项；不适用写明原因，不把每一种结构都当成本题需要实现的功能。Skill章节：B07-C009（二叉树）、B07-C011（图）、B07-C012（网格）、B07-C017（DP表）。

| 结构 | 必须明确的本题含义 | 常见边界样例 | 实现/证据或不适用依据 |
| --- | --- | --- | --- |
| 二叉树 | 不适用（本题无树结构） | — | 无树 renderer，不伪造 |
| 图 | 不适用（本题无图结构） | — | 无图 renderer，不伪造 |
| 网格 | 不适用（本题无二维网格） | — | 无 grid renderer，不伪造 |
| DP表 | 一维表，轴=金额，单位=硬币枚数；∞=不可达；候选/提交分离；遍历 i=1..amount | 已计算 0、边界 dp[0]=0、相等拒绝 | `features/solutions/dpFrame.ts` + 单测 |

- [ ] 主结构与队列/调用栈的业务引用一致，但不同图元不共用同一ID。
- [ ] 合法结构关系不因未访问/拒绝而被删掉；访问轨迹不冒充最终路径。
- [ ] 越界候选先判断，不读取非法格，不用钳制坐标冒充合法邻居。
- [ ] 同一数字在输入、状态、权值、距离中分别具名；DP物理槽注明逻辑版本。
- [ ] 所需类型/renderer/边界测量已实现并测试；未支持自环/曲线/矩形表等不能静默丢弃。

## 16. 代表帧与遮挡审查

按B11-C017填写：先检查“对象/依据/流向/写入/不变项/结果”，再量几何。与第14节共用截图和日志，不必重复保存。

| 解法 / 样例 / step | 场景（首次读写、结构峰值、最长公式、共点指针等） | 语义问答结论 | 对象对与遮挡结果 | 两档测量/截图 | 修复与复验 |
| --- | --- | --- | --- | --- | --- |
| dp / 4 / calculate | 首次候选 | 依赖 dp[0]、候选 1、目标 ∞ 可分别读出 | card-candidate 不压 dp 格 | 1366/1920 截图 | 通过 |
| dp / 4 / commit | 写回旧→新 | 旧值在卡片、新值在格、标签写 → | 标签在格下方，不盖 badge | 同上 | 通过 |
| brute / 峰值 | 调用栈 + path 同屏 | 栈底→栈顶、path 顺序可读 | 两个容器左右分区 | 同上 | 通过 |

- [ ] 测量统一到屏幕坐标；getBBox不完整包含stroke/marker，必要时补边界并人工复核。
- [ ] 文字–文字、箭头尖端–目标、路径–无关节点、路径–文字、overlay–数据分别检查。
- [ ] 容器内含或可辨线交叉有具体依据；不以“允许重叠”豁免关键误读。
- [ ] 同一目标step从直接跳入/从返回帧回退/随机跳入后，业务值、引用、箭头和条件一致。
- [ ] 暂停后resize、打开再关闭抽屉，不改变输入、step、指针、结果和anchor；面积恢复。
- [ ] 普通、灰度、reduced motion下仍可识别角色与状态，不依赖hover或闪烁。

本表是本题执行记录，不声称已有通用碰撞检测或像素级视觉回归；表中“通过”均来自本次实际运行的命令或浏览器用例。

## 17. 递归帧与中断压力场景

递归场景参考B07-C016；渲染中断/退场参考B09-C009、B09-C011。下表是本题已实现的设计记录；callId 由步骤生成器确定，renderer 不随机生成。

### 17.1 调用帧所有权（非递归写不适用）

| callId规则 | function/参数 | caller与returnTo | 局部值/共享引用 | 当前阶段 | 返回/接收/撤销对应step |
| --- | --- | --- | --- | --- | --- |
| `dfs:<path>:<remaining>` / `main/...` | `dfs(remaining)` / `explore(remaining)` | 返回给父帧的接收区（子结果卡片/returning 节点） | 每帧自有 best；path 是共享状态，best 保存副本 | 执行中/等待子调用/已返回 | recurse / compare / update / return / undo 各自成帧 |

- [ ] 主数据、活跃栈与搜索历史分开；返回不删除原数据或全部历史。
- [ ] null参数、返回0、未赋值局部量与空栈可区分；同名局部量有帧归属。
- [ ] 子调用return后共享path尚未undo；已保存结果副本不受后续撤销影响。
- [ ] 从任意step直接进入可得到完整活跃调用链，不依赖之前正序入栈。

### 17.2 渲染写入者与退出清理

| 图层/对象 | 过渡名/属性/子选择集 | 中断/重入时恢复哪些属性 | timer/RAF/异步任务失效策略 | 完成后的DOM清理断言 |
| --- | --- | --- | --- | --- |
| nodes/edges/arrows/labels/containers | move/enter/enter-radius/radius/exit/exit-radius/exit-ring/fade/label/line/draw | transform/opacity/r/尺寸/文字 | 同步渲染，无异步写回 | `data-node-id` 集合与目标帧一致 |

### 17.3 压力序列执行记录

| 实际step/输入/解法与操作序列 | 目标业务状态 | 退出/重入和motion检查 | 证据路径与结论 |
| --- | --- | --- | --- |
| 入场未完→退出→同key重入 | 最后请求的完整frame | 旧end回调不得删新对象 | `exitCleanup.test.ts` 通过 |
| 最后帧→init→中间帧 | 条件/边/结果与目标一致 | 无未来残留、不排队补播 | `teaching-trace.spec.ts` 通过 |
| 普通运动中→reduce→普通 | 当前业务值/step不变 | 旧命名过渡及子过渡失效 | `modeSwitch.test.ts`、`data-flow.spec.ts` 通过 |
| 解法X→Y→X / 输入I→J | 仅当前命名空间有效 | 步骤与锚点按解法重建 | `solutionRegistry.test.ts` 通过 |
| 非空→全空目标→非空 | 所有图层与目标相符 | 空队列外壳保留 | `structures.test.ts` 通过 |

每条序列在旧运动原定结束时间之后再确认目标不被旧回调破坏；单测用可控时间，浏览器用实际稳定条件，不靠随意长sleep。未执行的时序不标通过。

## 18. 解法变体与题型适配

实现分镜前先按B08-C033为每个真实解法填表，再选对应算法章；不能根据题目关键词直接复用上一解法动画。planned条目不是现行配方，不在下表把未实现解法写成已有能力。

| 解法ID/准确名称 | 适用前提与输出契约 | 选用章节/具体变体 | 区间/相等/更新时机/复用/遍历次序 | 不变量与核心可见关系 | 成功/失败辨别样例 |
| --- | --- | --- | --- | --- | --- |
| dp | 完全背包（硬币无限次），返回最少枚数或 -1 | B08-C027 完全背包 + B07-C017 DP 表 | 严格小于；i 正序；复用 dp[i-coin] 本轮值 | 每个金额都已处理才能提交 | `[1,2],3` 相等拒绝；`[2],3` 不可达 |
| memo | 自顶向下 + 缓存，递归深度 ≤ amount | B07-C016 递归栈 + B08-C027 | `memo` 命中即返回；-1 与空白区分 | 子结果返回后才写缓存 | `[1,2],4` 命中；`[2],3` 返回 -1 |
| greedy | 只按面额顺序，不保证最优/不可行判定 | B08-C029 贪心区间（对照） | 严格 `remaining ≥ coin`；不回头 | 剩余只能单调减少 | `[1,3,4],6`：贪心 3 vs 最优 2 |
| brute | 枚举全部组合，指数级 | B08-C024 回溯 | 加入 → 递归 → 返回 → 撤销 | best 副本与 path 分离 | `[1,2],4` 多路径；`[2],3` 负值剪枝 |

### 18.1 多解法语义对照（单解写不适用）

| 共享输入/输出合法性 | 语义里程碑 | 解法A实际step/anchor/状态 | 解法B实际step/anchor/状态 | 独立结果对照与证据 |
| --- | --- | --- | --- | --- |
| 相同输入下 dp/memo 应给出相同最优枚数，greedy 允许不同且标注非最优 | 依赖读取、候选生成、严格比较、提交、终止 | dp 68 步 / 16 个写回；memo 按递归顺序 | greedy 16 步；brute 121 步 | `solutionRegistry.test.ts` 对照独立 DP 实现；贪心独立实现 |

- [ ] 双指针明确相向淘汰/同向赋值/快慢引用；排序副本保留原下标映射。
- [ ] 二分区分命中与边界，答案二分有真实predicate子步骤；窗口区分固定/最长/最短/lastSeen跳跃。
- [ ] 前缀Map明确频次或位置、空前缀和查询前插入时机；哈希一遍/两遍不共享错误不变量。
- [ ] 排序明确交换/候选更新/持有与搬移；树遍历明确记录与返回聚合；DFS区分visited/onPath/撤销。
- [ ] 最短路明确权值前提、候选/定案、过期项及终止；背包明确目标、初值、复用、方向与版本。
- [ ] 区间明确调度/合并/覆盖、排序依据和接触语义；不以“贪心”代替理由。
- [ ] 上述不适用项写原因；教学帧数、影子历史、播放秒数不当算法复杂度证据。

## 19. 框选、箭头指向与视觉标注决策

按B04-C012的方法逐个解法填写；范围语义归B05-C010，箭头/引导线选型归B05-C011。不要求每帧同时使用所有通道；不适用写理由，不为装饰虚构flow。这里的框选是教学范围强调，不默认新增拖拽交互。

### 19.1 标注语义与生命周期

| 解法/实际step | 主学习问题 | 标注ID与角色 | 成员ID / 来源→目标ID及字段 | 区间约定/实际文字/旧→新 | 出现、更新与退出条件 | 快照来源与实现映射 |
| --- | --- | --- | --- | --- | --- | --- |
| dp read/calculate | 候选从哪个依赖来 | `read-<dep>-<i>` flow 箭头 | dp[dep] → dp[i]，字段 dp[i-coin] | `dp[dep]=v`；候选=v+1 | 只在 read/calculate/commit 帧；下一事件移除 | `dependencyArrow()` + circlePorts |
| dp commit | 写回从哪来、旧值是什么 | `write-<i>` callout + `commit-*` transfer | card-candidate → dp[i] | `dp[i]: old → new` | 只在 update 帧 | `commitArrow()` |

- 连续范围明确包含/不包含哪些边界；非连续集合不能用大矩形暗示中间全是成员；空范围无伪成员。
- 指针定位、旧→新移动线、说明引导线与数据传递分别命名；箭头目标精确到槽位/条目/字段，不指向标题或空白。
- 与节点状态、框/括号、条件式并用时标注各自职责；不能将全部范围成员设current，不能用done表示尚未提交的候选。
- 当前模板没有通用regions/selection字段或范围图层；CanvasContainer仅支持stack/queue，不得伪装成范围框。需要扩展时同步类型、快照、keyed渲染、双语、场景边界、中断/空join与测试；文档字段不等于已有API。

### 19.2 标注边界与非顺序验证

| 实际输入/step与标注ID | 情形或N/A理由 | 预期成员/身份/方向/实际值 | 几何与静态可读性 | 测试/截图证据及结论 |
| --- | --- | --- | --- | --- |
| 无范围框/框选交互 | 不适用：本题只需单点依赖与写回 | — | 仅箭头 + 标签 | 不需要 region 图层；扩展前不伪造 |
| dp 依赖箭头 | 相邻格与远距离格（i−coin 可隔多格） | dp[dep]→dp[i]，端点取圆外沿 | 曲线让开 label 与 badge | `data-flow.spec.ts` 双语言通过 |
| dp compare→update→return→回计算帧 | 数值与时机 | 回计算帧时 dp[i] 恢复旧值 | 写回标签不残留 | `teaching-trace.spec.ts` 双 motion 通过 |
| 两档 viewport + resize + 中英 + reduced | 面积/字号/遮挡 | 同一节点身份与端点 | 不 hover 也能读 | `canvas-geometry.spec.ts` 通过 |

本题没有范围框或框选交互，已在第一行写不适用原因；箭头方向、端点身份和静态可读性仍按上表执行。

## 20. 同一事实的跨投影审查与辨别样例

按 B11-C012-R06/R07 填写；下表是 322 的实际审查记录，不是模板新增的自动门禁，也不改变 AC 编号或 B1–B7。

### 20.1 同一事实与提交时机

| 解法/输入/实际step/anchor | 独立预期事实与允许写集合 | frame / binding.variables / metrics | 条件操作数（身份/字段/版本/单位）与实际真假 | 解说/代码/结果一致性 | 证据与结论 |
| --- | --- | --- | --- | --- | --- |
| dp / `[2],3` / read,dep_read → calculate → compare → skip | 读活 dp[1]=∞ 后不应产生有限候选 | read 帧卡片无 candidate；compare 帧 result=false | 金额 i=3 与面额 coin=2 的身份分开 | 解说、代码 anchor、`variables.candidate` 一致 | `dpSteps.test.ts` 通过 |
| dp / `[1,2],3` / compare → skip | 2<2=false，保留旧值 2 与 choice | 目标格仍 2；`variables.kept='2'` | candidate=2、old='2' | 解说写“没有严格小于” | `dpSteps.test.ts` 通过 |
| dp / `[1,2,5],4` / commit | dp[4]: ∞→2，来源是 dp[2]+1 | 目标格 2，卡片旧值 ∞，标签 ∞→2 | 依赖 dp[2]=1（本轮可能刚写回） | anchor=commit；代码 `dp[i] = candidate` | `dpSteps.test.ts`、E2E 通过 |

- 预计算结果不等于当前已提交状态；候选、来源副本和寄存器分开核对。
- 图输入元组语义、内部邻接/入度、几何箭头和文字方向一致；窗口范围与目标统计的键域分开。
- 同一目标从直接seek/从return回退后投影一致；静态与reduced motion不隐藏事实。

### 20.2 辨别样例与负向对照

| 本题核心风险与适用理由 | 最小辨别输入/独立预期 | 故意破坏的字段/关系 | 应失败的实际测试断言 | 撤销变异后正常回归与浏览器证据 |
| --- | --- | --- | --- | --- |
| 相等候选被误判为改善 | `[1,2],3` 的 2<2 | 把 compare 改成 `<=` 或恒 true | `dpSteps.test.ts` 的 tie 用例（result='false' + 下一帧 skip） | 撤销变异后全套单测回归通过 |
| 不可达依赖被当成有限枚数 | `[2],3` 的依赖 dp[1]=∞ | 去掉 dep_guard，直接算 ∞+1 | `dpSteps.test.ts` 断言 dep_guard 帧存在、narration 含 ∞、返回 -1 | 回归通过 |
| 贪心被冒充为最优 | `[1,3,4],6` | 把贪心返回 3 改成 2 | `greedySteps.test.ts` 断言返回 3 且 narration 含“不证明” | 回归通过 |

独立预期不能复用同源错误的建模工具。至少覆盖本题核心风险，额外建议按风险补样例；无适用风险写依据。未运行浏览器、未做负向对照必须保持未执行，不能用目录测试或现有coverage替代。

## 21. 轨迹完整性与复合结构检查（按题型选填）

对应B11-C012-R08，实例B13-C010；双向链表按B07-C005、BFS按B08-C020。不适用写原因，不要求每题实现无关结构，也不表示模板已有专项renderer/自动测试。

| 风险 | 本题输入/step/anchor与独立期望 | 生成/投影/渲染检查 | 实际测试与证据 |
| --- | --- | --- | --- |
| 终止不清空 | return 帧仍显示全部 dp 格与已选队列；memo/brute 的活跃栈返回后为空但历史留在画布语义中 | 返回不删除主结构，只弹调用帧 | `memoSteps.test.ts`、`bruteSteps.test.ts` 通过 |
| BFS层界 | 不适用：本题无 BFS | — | 未实现，不伪造 |
| 重复边/身份 | 调用 callId 按调用路径唯一；同输入重建步骤完全相等 | 不按参数值合并调用 | `memoSteps.test.ts` callId 唯一；`dpSteps.test.ts` 确定性重建 |
| LRU复合投影 | 不适用：本题无双向链表 | — | 未实现，不伪造 |
| 循环作用域 | 递归题显示真实 `dfs/explore` 调用栈；dp/贪心不显示调用栈 | 标题写“调用栈/递归调用栈”，不冒充控制流 | `memoFrame`/`bruteFrame` title |
| DP拒绝 | `[2],3` 面值过大与不可达依赖；`[1,2],3` 相等 | 不读 dp[-1]；∞ 符号；null 箭头 | `dpSteps.test.ts` 通过 |

层边界表与操作完成表仅为检查点，不代替完整事件表。非递归题可不显示调用栈；若显示必须真实。若演示路径恢复，补保存choice版本与remaining更新事件，不能直接闪现最终物品。

## 22. 实现一致性、输入隔离与方案合同

按B04-C004-R01、B01-C005-R01、B11-C012-R09填写；实例B13-C011，线性DP用B08-C025。以下是设计/证据表，不是模板已有运行时校验或新增AC编号。

| 审查点 | 本题实际合同/输入/step与独立预期 | 代码与快照来源 | 测试/证据及结论 |
| --- | --- | --- | --- |
| 当前入口 | App → createSolutionRegistry → buildXSteps → renderer → codes | 真实调用链 | 人工逐文件核对完成（App.tsx / solutionRegistry.ts / steps/* / render/*） |
| 代码替身 | 四语言都实现同一变体：dp 保存 choice、memo 用 -1、贪心排序降序、暴力复制 bestPath | anchor 绑定真实语句，非方法声明行 | `solutionRegistry.test.ts` 锚点覆盖通过 |
| 实现成本 | dp O(amount·n) 时间/O(amount) 空间；memo 递归深度 ≤ amount；贪心 O(n log n + amount)；暴力指数级 | 不用内置 sort 冒充贪心过程，贪心排序本身单独成帧 | 思路弹窗与代码一致 |
| 输入污染 | `buildSteps` 只读 parsed 的 coins 并复制数组；源输入不变 | A→B→A 重建；随机构建 | `dpSteps.test.ts` 断言输入不变；brave 用例同一输入连续构建 |
| 节点登记表 | 不适用：无链表/图 | — | N/A |
| 方案与相等策略 | dp 展示 choice 记录但**未**播放重建过程（代码中 reconstruct 仅教学展示，且未生成步骤），UI 不声称已演示 | 不把 final combination 提前放进计算帧 | 思路说明与代码注释均写明“仅教学展示” |

若展示路径恢复，逐步列来源版本、选择判断、索引移动和结果提交；局部take不能累加为最终已选。记录错误合法anchor、共享源图、删断链节点、替换同一路径等适用负向fixture与实际失败断言。未接入helper的差异不能写成已复现当前UI问题，函数级检查不能代替浏览器切解法/seek/reduced motion验证。


## 23. 操作数来源与运行时运动切换

| 审查点 | 本题实际输入/step与预期 | 证据与状态 |
| --- | --- | --- |
| 操作数贡献≠结果赋值 | dp commit 帧：箭头文字“写回 dp[i]”，标签 `dp[i]: old → new`，来源 D[dep]=v | `data-flow.spec.ts` 通过 |
| 写回可独立解释 | 从末帧 seek 到 commit 帧，标签与卡片自带来源；回 calculate 帧目标仍为 ∞ | `teaching-trace.spec.ts` 通过 |
| 暂停时切reduce | 暂停的箭头立即完成，step 不变，zoom 不变 | `data-flow.spec.ts` 通过 |
| 旧过渡不回写 | 入场/移动/退场中切 reduce，等旧时长后属性与 ID 不变 | `modeSwitch.test.ts` 通过 |

规范归 B05-C003-R01、B09-C008 与 B09-C009。本题 `data-flow.spec.ts` 已改为 322 的依赖/写回箭头；`arrowInterruption.test.ts`、`modeSwitch.test.ts`、`useReducedMotion.test.ts` 覆盖指定时序，不冒充全部无障碍验收。


## 24. 可选预测停留（不新增AC）

按B04-C005-R06选择少量关键事件，在结果揭示**之前**的完整帧提供双语`predictionPrompt`；默认关闭，未配置不出现开关。App将当前轨迹映射为`pauseAtSteps`，语言/等值新数组不重停或续播；“看下一步”走真实next并暂停。预测帧静态提交，不把旧答案淡出叠在问题上，不改算法事件和anchor。

| 核查项 | 本题实际输入/问题前置状态与下一事件 | 证据/状态 |
| --- | --- | --- |
| 预测目标 | 本题未配置 predictionPrompt，因此不显示“先想再看”开关 | N/A：无预测功能，不伪造 |
| 用户控制 | 手动步进精确暂停；关闭弹窗不自动续播 | `learning-control.spec.ts` 通过 |
| 可见与可点 | 两种 motion、中英、两档 viewport、社群浮层避让 | `teaching-trace.spec.ts` 通过 |
| 证据边界 | 开发回归与真实学习者回答分开，无评分即不宣称测验通过率 | 未进行学习者试用 |
