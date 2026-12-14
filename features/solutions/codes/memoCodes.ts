import type { CodeArtifact, Language } from '../../../types';
import { buildCodes } from '../codeBuilder';

const JAVA = `class Solution {
    private int[] coins;
    private int[] memo;               // 0 = 未计算，-1 = 不可达

    public int coinChange(int[] coins, int amount) {                   //$entry
        this.coins = coins;
        this.memo = new int[amount + 1];
        int result = dfs(amount);                                      //$top_call
        return result;
    }

    private int dfs(int remaining) {                                    //$recurse
        if (remaining < 0) {                                           //$negative
            return -1;                                                 //$negative_return
        }
        if (remaining == 0) {                                          //$zero
            return 0;                                                  //$zero_return
        }
        if (memo[remaining] != 0) {                                    //$memo_check
            return memo[remaining];                                    //$memo_hit
        }
        int best = Integer.MAX_VALUE;
        for (int coin : coins) {                                       //$loop_coin
            int sub = dfs(remaining - coin);                           //$sub_call
            if (sub != -1 && sub + 1 < best) {                         //$compare
                best = sub + 1;                                        //$update
            }
        }
        memo[remaining] = (best == Integer.MAX_VALUE) ? -1 : best;      //$memo_write
        return memo[remaining];                                        //$return
    }
}`;

const PYTHON = `class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:        #$entry
        self.coins = coins
        self.memo = {}
        return self.dfs(amount)                                        #$top_call

    def dfs(self, remaining: int) -> int:                              #$recurse
        if remaining < 0:                                              #$negative
            return -1                                                  #$negative_return
        if remaining == 0:                                             #$zero
            return 0                                                   #$zero_return
        if remaining in self.memo:                                     #$memo_check
            return self.memo[remaining]                                #$memo_hit
        best = float('inf')
        for coin in self.coins:                                        #$loop_coin
            sub = self.dfs(remaining - coin)                           #$sub_call
            if sub != -1 and sub + 1 < best:                           #$compare
                best = sub + 1                                         #$update
        self.memo[remaining] = -1 if best == float('inf') else best     #$memo_write
        return self.memo[remaining]                                    #$return`;

const GO = `func coinChange(coins []int, amount int) int {
\tmemo := make(map[int]int)                                          //$entry
\tvar dfs func(int) int
\tdfs = func(remaining int) int {                                    //$recurse
\t\tif remaining < 0 {                                             //$negative
\t\t\treturn -1                                                  //$negative_return
\t\t}
\t\tif remaining == 0 {                                            //$zero
\t\t\treturn 0                                                   //$zero_return
\t\t}
\t\tif value, ok := memo[remaining]; ok {                          //$memo_check
\t\t\treturn value                                               //$memo_hit
\t\t}
\t\tbest := int(^uint(0) >> 1)
\t\tfor _, coin := range coins {                                   //$loop_coin
\t\t\tsub := dfs(remaining - coin)                               //$sub_call
\t\t\tif sub != -1 && sub+1 < best {                             //$compare
\t\t\t\tbest = sub + 1                                         //$update
\t\t\t}
\t\t}
\t\tif best == int(^uint(0)>>1) {                                  //$memo_write
\t\t\tmemo[remaining] = -1
\t\t} else {
\t\t\tmemo[remaining] = best
\t\t}
\t\treturn memo[remaining]                                         //$return
\t}
\treturn dfs(amount)                                                 //$top_call
}`;

const JAVASCRIPT = `function coinChange(coins, amount) {
  const memo = new Map();                                           //$entry

  function dfs(remaining) {                                          //$recurse
    if (remaining < 0) {                                             //$negative
      return -1;                                                     //$negative_return
    }
    if (remaining === 0) {                                           //$zero
      return 0;                                                      //$zero_return
    }
    if (memo.has(remaining)) {                                       //$memo_check
      return memo.get(remaining);                                    //$memo_hit
    }
    let best = Infinity;
    for (const coin of coins) {                                      //$loop_coin
      const sub = dfs(remaining - coin);                             //$sub_call
      if (sub !== -1 && sub + 1 < best) {                            //$compare
        best = sub + 1;                                              //$update
      }
    }
    memo.set(remaining, best === Infinity ? -1 : best);              //$memo_write
    return memo.get(remaining);                                      //$return
  }

  return dfs(amount);                                                //$top_call
}`;

const SOURCES: Record<Language, string> = {
  java: JAVA,
  python: PYTHON,
  go: GO,
  javascript: JAVASCRIPT
};

export function buildMemoCodes(): Record<Language, CodeArtifact> {
  return buildCodes(SOURCES);
}
