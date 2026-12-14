# LeetCode 322. Coin Change — Algorithm Visualization

[简体中文](README.zh-CN.md) | **English**

An interactive, step-by-step visualization of LeetCode 322. Coin Change. The canvas replays a real execution trace of the chosen solution: one semantic operation per frame, with code-line anchors, variable values, and dependency/write-back arrows.

- Problem: https://leetcode.cn/problems/coin-change/
- Live demo: https://fuck-algorithm.github.io/leetcode-322-coin-change/

## What is animated

Four independent solutions share the same problem statement but never share steps or code:

- **Dynamic programming** — bottom-up complete-knapsack table. For every amount and coin: guard, dependency read, candidate calculation, strict `candidate < dp[i]` comparison, write-back, and the recorded `choice`.
- **Memoized search** — top-down `dfs(remaining)` with a real recursion stack. Cache hits, `-1` (computed but unreachable) and blank cells (not computed) are visually distinct.
- **Greedy** — descending coins, as many large coins as possible. It is shown honestly as a non-optimal heuristic; `[1,3,4]` with `6` demonstrates the gap.
- **Backtracking enumeration** — the full combination tree: base case, path append, recursion, return, and a separate undo step; the best result is stored as a copy.

## Teaching features

- **One fact per step** — read, calculate, compare, update and move are separate frames; rejected candidates and unreachable dependencies explain *why* nothing was written.
- **Fixed status palette** — `current / compare / visited / done / error` with a legend that never reorders, plus a stable camera across the whole trace.
- **Four languages** — Java, Python, Go and JavaScript, each anchored to the real statement that the current step executes.
- **Full playback** — play/pause, previous/next, draggable timeline, speed presets with persistence, keyboard shortcuts, and reduced-motion support.
- **Independent traces** — switching solutions rebuilds the steps, code anchors, camera bounds and canvas from the same committed input.
- **Problem statement and approach** — two separate, mutually exclusive modals.

## Demo input limits

The original problem allows up to 12 coin values and `amount` up to 10⁴. This page deliberately limits each solution's demo scale so every intermediate state stays readable; the limits are shown in the validation message instead of silently truncating input.

## Local development

```bash
npm install
npm run dev
```

Quality gates:

```bash
npm run qa:full
```

## Related links

- [LeetCode Hot 100 visualizations](https://fuck-algorithm.github.io/leetcode-hot-100/)
- [Problem statement](https://leetcode.cn/problems/coin-change/)
