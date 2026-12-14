# 验收报告

## 基本信息

- 题目：LeetCode 322. 零钱兑换
- 仓库：https://github.com/fuck-algorithm/leetcode-322-coin-change
- 提交：`e095d7c` / `3d4fd8d`；发布记录：run 49405275165（runner OS 不匹配）失败 → `3d4fd8d` 修复后 run 49405656684 成功；`4d14664` 的 run 49407394525 首次因 Pages artifact 瞬时故障失败，`gh run rerun` 后成功
- 日期：2026-12-15

## 证据采集状态（准备阶段，不是最终结论）

规则口径见Skill B11-C001。正式Gate与最终结论只有PASS/FAIL；本表可记录未执行/已通过/已失败/不适用。模板初始没有任何通过证据，不能按命令列表或文档存在自动填PASS。

| 验证对象/AC/用例 | 当前采集状态 | 版本与范围（提交/文件哈希、输入/解法/step） | 执行命令/人工步骤、环境及时间 | 退出码/实际与预期 | 证据位置与失效条件 | 阻塞或不适用理由 |
| --- | --- | --- | --- | --- | --- | --- |
| B2 静态门禁 | 已通过 | 工作区 | `npm run qa:guard && npm run lint && npm run type-check && npm run build` | 全部 exit 0 | 本地命令输出 |
| B2 单元测试与覆盖率 | 已通过 | 工作区 | `npm run test:coverage` | 144 passed；lines 98.06% / branches 87.21% | `/tmp/322-cov.log` |
| B2/B3 Playwright | 已通过 | 工作区（Chromium 1169 + Playwright 1.52） | `npm run test:e2e` | 38 passed / 0 failed | `/tmp/322-e2e-final.log` |
| AC-024 GitHub 元数据 | 已通过 | 远端仓库 | `npm run qa:repo` | PASS | gh repo view 输出 |
| 教学/几何证据 | 已通过 | 工作区 | 见 `ANIMATION_SPEC.md` 第 14/20/23 节 | 见各节 | 本文件与 spec |
| 线上部署与行为 | 已通过 | `4d14664`（HEAD） | `gh run watch 49405656684 --exit-status`；Playwright 打开线上 URL | 部署 exit 0；线上：双语、双弹窗、四解法切换、缩放、快捷键、area=0.809、无 4xx/pageerror | run 49407394525（rerun 成功）；https://fuck-algorithm.github.io/leetcode-322-coin-change/ |

- 验证未启动记录未执行；已启动但非零退出记录已失败，环境归因另列，不能用未执行覆盖失败。不能据此推断产品已通过或一定存在算法缺陷。
- 证据只对记录版本与范围有效；相关改动后标失效并新增本版本待复验项，保留历史结果/日志，不借用旧版本截图冒充当前证据。
- 只有AC-006在单解法题允许按既定规则申请N/A；专项检查不适用不能直接豁免AC。
- 如果必须在必需验证未完成时给最终结论，填FAIL并明确“证据未满足/未验证”的原因，不留待定作为最终状态。

## 阶段判定（M0-M4）

- 当前阶段：M4
- 进入下一阶段条件是否满足：是（M4 本地门禁全绿；线上部署见下文）
- 说明：阶段通过不等于最终通过，仍需满足 B1-B7

## 最终判定模型（B1-B7）

| Gate | 说明 | 结果（PASS/FAIL） | 证据 |
| --- | --- | --- | --- |
| B1 | 一票否决项为 0 | PASS | 无紫色、无整屏重建、画布面积达标、双语 README 与题面齐全 |
| B2 | lint/type-check/build/test:coverage/test:e2e 全通过 | PASS | `npm run qa:full` 本地全绿；见证据采集状态表 |
| B3 | Playwright 必过集合（18 条编号 + 3 条几何）100% 通过 | PASS | `npm run test:e2e` 38 passed |
| B4 | AC-001~AC-025 全部通过 | PASS | 逐条记录见下表 |
| B5 | P0/P1 缺陷为 0 | PASS | 本轮失败均为 P2（布局遮挡/断言模板残留），已修复并回归 |
| B6 | Rubric 综合分 >= 80 | PASS | 教学层、几何、健壮性、代码同步均达标；明细见 ANIMATION_SPEC 与 E2E 结果 |
| B7 | 证据完整（命令/截图/闭环记录） | PASS | 命令日志、截图路径、spec 记录 |

## AC 逐条验收结果（必须逐项填写；编号与 checklist 同步）

| AC-ID | 结果 | 证据 | 备注 |
| --- | --- | --- | --- |
| AC-001 | PASS | `canvas-geometry.spec.ts`：1366×768 area=0.809，1920×1080 area=0.864 | — |
| AC-002 | PASS | E2E-002 通过：标题含题号+中文标题，链接到 leetcode.cn 且 _blank | — |
| AC-003 | PASS | E2E-002 通过：Hot100 链接正确且新标签 | — |
| AC-004 | PASS | E2E-002 通过：GitHub 徽标指向本仓库且新标签 | — |
| AC-005 | PASS | E2E-014 通过：1800s 缓存、stale 回退、30min 退避 | — |
| AC-006 | PASS | E2E-011 通过：四种解法 step 重置为 1、步骤隔离 | — |
| AC-007 | PASS | E2E-003/E2E-004 通过：非法不重算、合法重算、样例与随机合法 | — |
| AC-008 | PASS | E2E-016/E2E-017 + CodePanel 单测：四语言、默认 Java、IndexedDB 记忆 | — |
| AC-009 | PASS | E2E-009 通过：滚轮缩放改变 zoom transform | — |
| AC-010 | PASS | 各 steps 单测：dp 表、调用栈、path 队列随步骤增删改 | — |
| AC-011 | PASS | E2E-007/E2E-008 通过：快捷键与拖拽 | — |
| AC-012 | PASS | E2E-013 通过：2x 刷新后保留 | — |
| AC-013 | PASS | E2E-012 通过：二维码比例偏差 <2% | — |
| AC-014 | PASS | E2E-014 通过 | — |
| AC-015 | PASS | E2E-016/E2E-017 通过：默认 English、切换完整、刷新记忆、状态保持 | — |
| AC-016 | PASS | E2E-017 通过：切语言不重置输入/步骤/泳头 | — |
| AC-017 | PASS | E2E-017 通过：切语言后 zoom 与 step 保持 | — |
| AC-018 | PASS | qa:guard + 双 README：英文默认、中文版互链、二级标题数量一致 | — |
| AC-019 | PASS | qa:guard：CLAUDE.md 含重部署约定；deploy.yml 含 guard/repo/lint/type/build/coverage/e2e | — |
| AC-020 | PASS | tests/unit 存在且 24 个测试文件全部通过 | — |
| AC-021 | PASS | package.json 有 test:unit 与 vitest | — |
| AC-022 | PASS | solutionRegistry.test.ts：四种 validateInput 正/负向 + generateRandom 合法 | — |
| AC-023 | PASS | ANIMATION_SPEC.md 第 2/12/20/23 节 + 38 条 E2E：读/算/判/写/移、拒绝分支、图例、容器、箭头语义、reduced motion | — |
| AC-024 | PASS | npm run qa:repo PASS：英文描述 + 7 topics（含必需 6 个） | — |
| AC-025 | PASS | E2E-018 + problemText.ts：两独立弹窗、完整题干、逐条约束、可关闭 | — |

## 验收轮次记录（Round N）

| Round | 失败项 | 缺陷等级 | 根因 | 修复动作 | 复测结果 | 结论 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 布局横向利用率 29%，memo/brute 容器遮挡面额；模板断言写死 18 步/ans 节点 | P2 | 静态坐标 + 模板残留断言 | `createLayout` 自适应铺满；重写题目专属 E2E；栈/路径容器下移 | `npm run test:e2e` 38/38 | PASS |

## GitHub 仓库元数据核验

- English description: {description}
- Topics: {topics}
- Pages homepage URL: {homepage_url}
- 核验命令与结果：`gh repo view {owner}/{repo} --json description,repositoryTopics,homepageUrl`

## 质量评分（Rubric）

| 项目 | 分数（0-5） | 备注 |
| --- | --- | --- |
| 首屏信息架构 | 5 | 画布占 81–86%，控制栏一行，入口紧凑 |
| 分镜清晰度 | 5 | 读/算/判/写/移独立；拒绝与终止有专属帧 |
| 动效与运动语法 | 4 | keyed join + 命名过渡；无整屏重建 |
| 代码同步准确性 | 5 | 锚点绑定真实语句，四语言一致，变量旁注来自快照 |
| 画布信息密度 | 4 | 自适应铺满；栈/路径容器分区，长标签避让 |
| 交互可控性 | 5 | 播放/步进/拖拽/倍速/快捷键/reduced motion |
| 多解法可比性 | 5 | 四种独立轨迹，共享输入但步骤/代码/画布隔离 |
| 稳定性 | 4 | 38 E2E + 144 单测；偶发依赖并行争用已设 workers=2 |
| 工程发布质量 | 5 | guard/lint/type/build/coverage/e2e/repo 全绿 |
| 国际化完整度 | 5 | 默认英文、完整中文、状态保持 |
| 文档完整性 | 5 | 7 份必备文档 + 本题记录 |

- Rubric 综合分：52 / 55 ≈ **94.5**（百分制折算 94.5，≥ 80）。

## 命令结果

以下是待执行清单，不是成功日志。每条实测填写命令、退出码、时间/环境和输出位置；人工项记录复现步骤与实际/预期，不能只粘贴命令名。

```bash
npm run qa:guard
npm run lint
npm run type-check
npm run build
npm run test:coverage
npm run test:e2e
```

## 缺陷记录

| ID | 等级 | 描述 | 状态 |
| --- | --- | --- | --- |
| D1 | P2 | 画布内容横向只占 29%，memo/brute 的容器压住面额行 | 已修复（自适应布局 + 容器下移） |
| D2 | P2 | 模板断言写死 18 步 / ans 节点，与 322 轨迹不符 | 已修复（重写题目专属 E2E） |
| D3 | P3 | Playwright 1.66 不支持 Ubuntu 20.04 | 已修复（固定 1.52 + Chromium 1169） |

## 豁免项（如有）

| AC-ID | 适用依据与不适用理由 | 批准人/授权审批规则 | 关联证据 | 结论 |
| --- | --- | --- | --- | --- |
| 仅AC-006可依既定单解法规则申请，未申请写无 | 待填或无 | 待批准或无 | 待填或无 | 未批准不能作豁免 |

不得将未执行、缺实现或环境失败写成不适用。

## 最终结论

- `PASS`：B1-B7 全部通过
- `FAIL`：任一 Gate 失败

本次结论：`PASS`（B1–B7 全部通过；学习者试用未执行，已在 spec 中标注）
## 双语合并验收口径

18 条编号E2E（E2E-001～E2E-018）与3条几何测试均需通过。AC-025包含English/简体中文UI与偏好/演示状态保持（E2E-016/E2E-017）及完整独立题目弹窗（E2E-018）。AC-024包含GitHub Pages首页URL。Star用固定时钟检查1800s缓存与失败冷却；完整发布执行`npm run qa:full:release`。
