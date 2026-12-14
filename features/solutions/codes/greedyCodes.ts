import type { CodeArtifact, Language } from '../../../types';
import { buildCodes } from '../codeBuilder';

const JAVA = `class Solution {
    public int coinChange(int[] coins, int amount) {                 //$entry
        Integer[] sorted = Arrays.stream(coins).boxed().toArray(Integer[]::new);
        Arrays.sort(sorted, Collections.reverseOrder());              //$sort
        int remaining = amount;                                       //$remaining
        int used = 0;                                                 //$used
        for (int coin : sorted) {                                     //$loop_coin
            while (remaining >= coin) {                                //$guard
                remaining -= coin;                                     //$take
                used += 1;                                             //$count
            }
        }
        return remaining == 0 ? used : -1;                             //$return
    }
}`;

const PYTHON = `class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:        #$entry
        sorted_coins = sorted(coins, reverse=True)                     #$sort
        remaining = amount                                             #$remaining
        used = 0                                                       #$used
        for coin in sorted_coins:                                      #$loop_coin
            while remaining >= coin:                                   #$guard
                remaining -= coin                                      #$take
                used += 1                                              #$count
        return used if remaining == 0 else -1                          #$return`;

const GO = `func coinChange(coins []int, amount int) int {                 //$entry
\tsorted := make([]int, len(coins))
\tcopy(sorted, coins)
\tsort.Sort(sort.Reverse(sort.IntSlice(sorted)))                     //$sort
\tremaining := amount                                                //$remaining
\tused := 0                                                          //$used
\tfor _, coin := range sorted {                                      //$loop_coin
\t\tfor remaining >= coin {                                        //$guard
\t\t\tremaining -= coin                                          //$take
\t\t\tused++                                                     //$count
\t\t}
\t}
\tif remaining == 0 {                                                //$return
\t\treturn used
\t}
\treturn -1
}`;

const JAVASCRIPT = `function coinChange(coins, amount) {                            //$entry
  const sorted = [...coins].sort((a, b) => b - a);                   //$sort
  let remaining = amount;                                            //$remaining
  let used = 0;                                                      //$used
  for (const coin of sorted) {                                       //$loop_coin
    while (remaining >= coin) {                                      //$guard
      remaining -= coin;                                             //$take
      used += 1;                                                     //$count
    }
  }
  return remaining === 0 ? used : -1;                                //$return
}`;

const SOURCES: Record<Language, string> = {
  java: JAVA,
  python: PYTHON,
  go: GO,
  javascript: JAVASCRIPT
};

export function buildGreedyCodes(): Record<Language, CodeArtifact> {
  return buildCodes(SOURCES);
}
