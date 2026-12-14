/**
 * 题面数据：由 scaffold-project.mjs 从 fetch-leetcode-problem.py 的输出注入。
 * 必须保留完整题面（题目 + 示例/输入输出 + 说明），禁止留空、禁止缩写、
 * 禁止改写成“详见题目链接”之类的占位文案（AC-025）。
 */
export const PROBLEM_DESCRIPTION = "给你一个整数数组 coins ，表示不同面额的硬币；以及一个整数 amount，表示总金额。\n\n计算并返回可以凑成总金额所需的 最少 的硬币个数。如果没有任何一种硬币组合能组成总金额，返回 -1 。\n\n你可以认为每种硬币的数量是无限的。\n\n示例 1：\n\n输入：coins = [1, 2, 5], amount = 11\n输出：3\n解释：11 = 5 + 5 + 1\n\n示例 2：\n\n输入：coins = [2], amount = 3\n输出：-1\n\n示例 3：\n\n输入：coins = [1], amount = 0\n输出：0\n\n提示：\n\n1 <= coins.length <= 12\n\n1 <= coins[i] <= 2^31 - 1\n\n0 <= amount <= 10^4";

/** 题面中的约束条件，逐条独立展示 */
export const PROBLEM_CONSTRAINTS: string[] = ["1 <= coins.length <= 12","1 <= coins[i] <= 2^31 - 1","0 <= amount <= 10^4"];
