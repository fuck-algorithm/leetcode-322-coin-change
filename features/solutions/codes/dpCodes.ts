import type { CodeArtifact, Language } from '../../../types';
import { buildCodes } from '../codeBuilder';

const JAVA = `class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];                              //$init
        int[] choice = new int[amount + 1];
        Arrays.fill(dp, Integer.MAX_VALUE);
        Arrays.fill(choice, -1);
        dp[0] = 0;                                                   //$base
        for (int i = 1; i <= amount; i++) {                          //$loop_i
            for (int j = 0; j < coins.length; j++) {                 //$loop_coin
                int coin = coins[j];
                if (coin > i) {                                      //$guard
                    continue;                                        //$guard_skip
                }
                if (dp[i - coin] == Integer.MAX_VALUE) {             //$dep_guard
                    continue;                                        //$dep_skip
                }
                int candidate = dp[i - coin] + 1;                    //$calculate,dep_read
                if (candidate < dp[i]) {                             //$compare
                    dp[i] = candidate;                               //$commit
                    choice[i] = coin;                                //$choice
                }
            }
        }
        return dp[amount] == Integer.MAX_VALUE ? -1 : dp[amount];    //$return
    }

    // 仅用于教学展示：从算法保存的 choice 回溯组合，不参与返回值
    List<Integer> reconstruct(int[] choice, int amount) {
        List<Integer> used = new ArrayList<>();
        int remaining = amount;
        while (remaining > 0) {                                      //$reconstruct_loop
            int coin = choice[remaining];                            //$reconstruct_read
            used.add(coin);
            remaining -= coin;                                       //$reconstruct_remaining
        }
        return used;
    }
}`;

const PYTHON = `class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:
        dp = [float('inf')] * (amount + 1)                #$init
        choice = [-1] * (amount + 1)
        dp[0] = 0                                         #$base
        for i in range(1, amount + 1):                    #$loop_i
            for j, coin in enumerate(coins):              #$loop_coin
                if coin > i:                              #$guard
                    continue                              #$guard_skip
                if dp[i - coin] == float('inf'):          #$dep_guard
                    continue                              #$dep_skip
                candidate = dp[i - coin] + 1              #$calculate,dep_read
                if candidate < dp[i]:                     #$compare
                    dp[i] = candidate                     #$commit
                    choice[i] = coin                      #$choice
        return -1 if dp[amount] == float('inf') else dp[amount]  #$return

    # 仅用于教学展示：从 choice 回溯组合，不参与返回值
    def reconstruct(self, choice, amount):
        used = []
        remaining = amount
        while remaining > 0:                              #$reconstruct_loop
            coin = choice[remaining]                      #$reconstruct_read
            used.append(coin)
            remaining -= coin                             #$reconstruct_remaining
        return used`;

const GO = `func coinChange(coins []int, amount int) int {
\tmaxInt := int(^uint(0) >> 1)
\tdp := make([]int, amount+1)                                  //$init
\tchoice := make([]int, amount+1)
\tfor i := range dp {
\t\tdp[i] = maxInt
\t\tchoice[i] = -1
\t}
\tdp[0] = 0                                                      //$base
\tfor i := 1; i <= amount; i++ {                                 //$loop_i
\t\tfor j := 0; j < len(coins); j++ {                          //$loop_coin
\t\t\tcoin := coins[j]
\t\t\tif coin > i {                                          //$guard
\t\t\t\tcontinue                                           //$guard_skip
\t\t\t}
\t\t\tif dp[i-coin] == maxInt {                              //$dep_guard
\t\t\t\tcontinue                                           //$dep_skip
\t\t\t}
\t\t\tcandidate := dp[i-coin] + 1                            //$calculate,dep_read
\t\t\tif candidate < dp[i] {                                 //$compare
\t\t\t\tdp[i] = candidate                                  //$commit
\t\t\t\tchoice[i] = coin                                   //$choice
\t\t\t}
\t\t}
\t}
\tif dp[amount] == maxInt {                                      //$return
\t\treturn -1
\t}
\treturn dp[amount]
}

// 仅用于教学展示：从 choice 回溯组合，不参与返回值
func reconstruct(choice []int, amount int) []int {
\tused := []int{}
\tremaining := amount
\tfor remaining > 0 {                                            //$reconstruct_loop
\t\tcoin := choice[remaining]                                  //$reconstruct_read
\t\tused = append(used, coin)
\t\tremaining -= coin                                         //$reconstruct_remaining
\t}
\treturn used
}`;

const JAVASCRIPT = `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);        //$init
  const choice = new Array(amount + 1).fill(-1);
  dp[0] = 0;                                              //$base
  for (let i = 1; i <= amount; i++) {                     //$loop_i
    for (let j = 0; j < coins.length; j++) {              //$loop_coin
      const coin = coins[j];
      if (coin > i) {                                     //$guard
        continue;                                         //$guard_skip
      }
      if (dp[i - coin] === Infinity) {                    //$dep_guard
        continue;                                         //$dep_skip
      }
      const candidate = dp[i - coin] + 1;                 //$calculate,dep_read
      if (candidate < dp[i]) {                            //$compare
        dp[i] = candidate;                                //$commit
        choice[i] = coin;                                 //$choice
      }
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];       //$return
}

// 仅用于教学展示：从 choice 回溯组合，不参与返回值
function reconstruct(choice, amount) {
  const used = [];
  let remaining = amount;
  while (remaining > 0) {                                 //$reconstruct_loop
    const coin = choice[remaining];                       //$reconstruct_read
    used.push(coin);
    remaining -= coin;                                    //$reconstruct_remaining
  }
  return used;
}`;

const SOURCES: Record<Language, string> = {
  java: JAVA,
  python: PYTHON,
  go: GO,
  javascript: JAVASCRIPT
};

export function buildDpCodes(): Record<Language, CodeArtifact> {
  return buildCodes(SOURCES);
}

export const DP_CODE_SOURCES = SOURCES;
