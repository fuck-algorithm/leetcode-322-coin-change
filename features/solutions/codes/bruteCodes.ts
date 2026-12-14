import type { CodeArtifact, Language } from '../../../types';
import { buildCodes } from '../codeBuilder';

const JAVA = `class Solution {
    int[] coins;
    List<Integer> path;        // 当前这一条递归路径上的硬币
    List<Integer> bestPath;    // 已知最少硬币组合（副本）
    int bestCount;             // 最少硬币数，初始不可达                     //$init

    public int coinChange(int[] coins, int amount) {                   //$entry
        this.coins = coins;
        this.path = new ArrayList<>();
        this.bestPath = null;
        this.bestCount = Integer.MAX_VALUE;
        explore(amount);                                               //$start
        return bestCount == Integer.MAX_VALUE ? -1 : bestCount;        //$return
    }

    void explore(int remaining) {                                      //$recurse
        if (remaining == 0) {                                          //$complete
            if (path.size() < bestCount) {                             //$compare
                bestCount = path.size();                               //$record
                bestPath = new ArrayList<>(path);                      //$copy
            }
            return;
        }
        if (remaining < 0) {                                           //$negative
            return;                                                    //$negative_return
        }
        for (int coin : coins) {                                       //$loop_coin
            path.add(coin);
            explore(remaining - coin);                                 //$sub_call
            path.remove(path.size() - 1);                              //$undo
        }
    }
}`;

const PYTHON = `class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:        #$entry
        self.coins = coins
        self.path = []
        self.best_path = None
        self.best_count = float('inf')                                 #$init
        self.explore(amount)                                           #$start
        return -1 if self.best_count == float('inf') else self.best_count  #$return

    def explore(self, remaining: int) -> None:                         #$recurse
        if remaining == 0:                                             #$complete
            if len(self.path) < self.best_count:                       #$compare
                self.best_count = len(self.path)                       #$record
                self.best_path = list(self.path)                       #$copy
            return
        if remaining < 0:                                              #$negative
            return                                                     #$negative_return
        for coin in self.coins:                                        #$loop_coin
            self.path.append(coin)
            self.explore(remaining - coin)                             #$sub_call
            self.path.pop()                                            #$undo`;

const GO = `func coinChange(coins []int, amount int) int {                 //$entry
\tpath := []int{}
\tbestPath := []int{}
\tbestCount := int(^uint(0) >> 1)                                    //$init
\tvar explore func(int)
\texplore = func(remaining int) {                                    //$recurse
\t\tif remaining == 0 {                                            //$complete
\t\t\tif len(path) < bestCount {                                 //$compare
\t\t\t\tbestCount = len(path)                                  //$record
\t\t\t\tbestPath = append([]int{}, path...)                    //$copy
\t\t\t}
\t\t\treturn
\t\t}
\t\tif remaining < 0 {                                             //$negative
\t\t\treturn                                                     //$negative_return
\t\t}
\t\tfor _, coin := range coins {                                   //$loop_coin
\t\t\tpath = append(path, coin)
\t\t\texplore(remaining - coin)                                  //$sub_call
\t\t\tpath = path[:len(path)-1]                                  //$undo
\t\t}
\t}
\texplore(amount)                                                    //$start
\tif bestCount == int(^uint(0)>>1) {                                 //$return
\t\treturn -1
\t}
\treturn bestCount
}`;

const JAVASCRIPT = `function coinChange(coins, amount) {                            //$entry
  const path = [];
  let bestPath = null;
  let bestCount = Infinity;                                          //$init

  function explore(remaining) {                                      //$recurse
    if (remaining === 0) {                                           //$complete
      if (path.length < bestCount) {                                 //$compare
        bestCount = path.length;                                     //$record
        bestPath = [...path];                                        //$copy
      }
      return;
    }
    if (remaining < 0) {                                             //$negative
      return;                                                        //$negative_return
    }
    for (const coin of coins) {                                      //$loop_coin
      path.push(coin);
      explore(remaining - coin);                                     //$sub_call
      path.pop();                                                    //$undo
    }
  }

  explore(amount);                                                   //$start
  return bestCount === Infinity ? -1 : bestCount;                    //$return
}`;

const SOURCES: Record<Language, string> = {
  java: JAVA,
  python: PYTHON,
  go: GO,
  javascript: JAVASCRIPT
};

export function buildBruteCodes(): Record<Language, CodeArtifact> {
  return buildCodes(SOURCES);
}
