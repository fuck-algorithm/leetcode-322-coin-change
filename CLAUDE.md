# LeetCode 322 零钱兑换 · 算法演示仓库开发约定

## 本题专属约定

- 四种解法（dp / memo / greedy / brute）各自拥有独立步骤、代码锚点与画布状态；新增或修改动画时先改 `features/solutions/steps/<id>Steps.ts`，再同步 `codes/<id>Codes.ts` 与 `features/solutions/<id>Frame.ts`。
- 每步必须通过 `features/solutions/stepKit.ts` 的 `appendStep` 生成，并保留 `anchor`/双语/焦点上限；`validateSteps` 在生成阶段抛出错误，不允许跳过。
- 演示规模由 `features/solutions/input.ts` 的 `DP_LIMITS / MEMO_LIMITS / GREEDY_LIMITS / BRUTE_LIMITS` 控制；不得静默截断用户输入，超限必须在校验信息里说明。
- 贪心只作为“非最优”对照，任何文案都不能把它写成答案；dp 的 `choice` 记录尚未接线到重建动画，UI 不得声称已演示组合重建。
- 锚点写法：在真实代码行尾加 `//$anchor` 或 `#$anchor`，`buildCode` 会在显示前剔除。新增 anchor 必须同时出现在四语言代码里。
- 真相来自真实代码事件：`tests/unit/features/solutions/*Steps.test.ts` 对照独立 DP/贪心实现，修改分镜时先改测试期望。



## 产品入口与教学内容

- 界面右上角必须提供两个独立按钮：“题目描述”和“算法思路”（英文为Problem / Algorithm），题目描述在算法思路左侧。
- 题目描述点击后在本页弹窗展示完整题干、示例和逐条约束，不用外链代替。
- 算法思路点击后概述本题主要解题方法，包括核心做法、适用条件、时间/空间复杂度及取舍；标明当前动画使用的方法。已实现解法全部列出；仅介绍而未实现动画的备选方法必须明确标注，不伪造可播放解法。只有一种适用方法时如实说明，不凑数。
- 两个弹窗独立、互斥且可关闭；阅读不推进动画，关闭不自动续播。默认保持画布优先。

## 画布面积与单屏空间预算

- 算法演示是主内容：默认播放态实际绘图区占浏览器视口**至少80%，目标85%–90%或更高，不设90%上限**。不能为凑比例隐藏必要控件、压小字号或裁剪算法内容。
- 统一计算口径：**实际绘图区面积 / 浏览器视口面积**。SVG实现使用`svg.getBoundingClientRect()`的宽×高除以`window.innerWidth * window.innerHeight`；不能只测高度，不能把卡片边框、解说、图例或代码区算入绘图区，也不能用屏幕物理分辨率作分母。
- 在浏览器100%缩放、无页面滚动、弹窗/抽屉关闭的默认态，分别验收 **1366×768** 和 **1920×1080**。SVG完整位于视口内，内容不裁剪，节点与文字仍清晰可读；空白SVG很大不代表教学内容可懂。
- 代码、数据和解法设置默认收起、按需打开，不常驻侧栏挤占主画布。展开态单独检查操作与遮挡，不把被覆盖部分声称为可见绘图区；关闭后恢复画布面积并保留当前步骤。
- 布局修改后运行`tests/e2e/canvas-geometry.spec.ts`及通用验收，用真实浏览器矩形核对面积与内容边界；`qa:guard`只检查约定存在，不能代替几何实测。其他屏幕尺寸需另验，不将这两档结果推广为全部设备通过。

## 修改完成后必须重新部署 GitHub Pages

代码、动画、题面、样式、资源或配置修改完成后必须重新部署，不能以“本地改好了”或“构建成功”代替线上生效。

1. 先运行 `npm run qa:full`（guard、lint、类型检查、构建、覆盖率和E2E），修复失败，不跳过断言；发布前还须运行 `npm run qa:repo`。
2. 检查 `git status` 与 diff，只提交本次相关改动，不能夹带其他人的未提交内容。将通过验证的修改提交并推送到发布分支（模板为main），触发 `.github/workflows/deploy.yml`。遵守用户对提交/推送的授权与限制，不强推或擅自合并。
3. 若需手动重发已推送版本，使用 `gh workflow run deploy.yml --ref main`；这不能部署本地未提交修改。
4. 用 `gh run list --workflow deploy.yml --branch main` 找到本次提交对应的run，核对 `headSha`；执行 `gh run watch <run-id> --exit-status`，确认包括deploy步骤在内的整个GitHub Actions流程成功，不能只看build。
5. 打开本次deployment输出的GitHub Pages线上URL（注意仓库子路径），检查资源无404、右上两个弹窗可用，并复核本次修改的具体行为；保留commit SHA、run链接、线上URL及验证结果作为交付证据。
6. 未登录、无推送/Pages权限、缺少远端、工作流失败或线上验证失败时，如实报告阻塞与待完成步骤，不得写“已部署”或“线上已生效”。用户明确要求只做本地修改时可暂缓部署，但必须标明“未部署”。

本文件由脚手架生成；后续维护已有仓库也必须保留上述部署约定。仅有workflow文件不等于本次修改已发布。
