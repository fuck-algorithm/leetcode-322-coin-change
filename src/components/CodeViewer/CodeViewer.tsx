import React, { useState, useEffect } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import './CodeViewer.css';

// IndexedDB 工具函数
const DB_NAME = 'leetcode-coin-change-db';
const STORE_NAME = 'user-preferences';

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 2);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('github-cache')) {
        db.createObjectStore('github-cache', { keyPath: 'key' });
      }
    };
  });
};

const getPreference = async (key: string): Promise<string | null> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(key);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        resolve(request.result?.value || null);
      };
    });
  } catch {
    return null;
  }
};

const setPreference = async (key: string, value: string): Promise<void> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put({ key, value });
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch {
    // 忽略错误
  }
};

type Language = 'java' | 'python' | 'go' | 'javascript';

interface VariableState {
  [key: string]: string | number | boolean | null | undefined;
}

interface CodeViewerProps {
  algorithmType: string;
  highlightLine?: number;
  variables?: VariableState;
}

// 各语言的代码实现
const codeSnippets: Record<string, Record<Language, { code: string; lineMapping: Record<number, number[]> }>> = {
  dp: {
    java: {
      code: `public int coinChange(int[] coins, int amount) {
    // dp[i] 表示凑成金额 i 所需的最少硬币数
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, amount + 1);
    dp[0] = 0;  // 凑成金额0需要0个硬币
    
    // 遍历每个金额
    for (int i = 1; i <= amount; i++) {
        // 尝试每种硬币
        for (int coin : coins) {
            if (coin <= i) {
                // 状态转移：取当前值和使用该硬币后的值的最小值
                dp[i] = Math.min(dp[i], dp[i - coin] + 1);
            }
        }
    }
    
    // 如果dp[amount]仍为初始值，说明无解
    return dp[amount] > amount ? -1 : dp[amount];
}`,
      lineMapping: { 1: [1], 2: [2, 3], 3: [4], 4: [5, 6], 5: [7, 8], 6: [9, 10, 11, 12], 7: [13, 14] }
    },
    python: {
      code: `def coinChange(coins: List[int], amount: int) -> int:
    # dp[i] 表示凑成金额 i 所需的最少硬币数
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0  # 凑成金额0需要0个硬币
    
    # 遍历每个金额
    for i in range(1, amount + 1):
        # 尝试每种硬币
        for coin in coins:
            if coin <= i:
                # 状态转移：取当前值和使用该硬币后的值的最小值
                dp[i] = min(dp[i], dp[i - coin] + 1)
    
    # 如果dp[amount]仍为初始值，说明无解
    return -1 if dp[amount] > amount else dp[amount]`,
      lineMapping: { 1: [1], 2: [2, 3], 3: [4], 4: [5, 6], 5: [7, 8], 6: [9, 10, 11], 7: [12, 13] }
    },
    go: {
      code: `func coinChange(coins []int, amount int) int {
    // dp[i] 表示凑成金额 i 所需的最少硬币数
    dp := make([]int, amount+1)
    for i := range dp {
        dp[i] = amount + 1
    }
    dp[0] = 0 // 凑成金额0需要0个硬币
    
    // 遍历每个金额
    for i := 1; i <= amount; i++ {
        // 尝试每种硬币
        for _, coin := range coins {
            if coin <= i {
                // 状态转移
                dp[i] = min(dp[i], dp[i-coin]+1)
            }
        }
    }
    
    // 如果dp[amount]仍为初始值，说明无解
    if dp[amount] > amount {
        return -1
    }
    return dp[amount]
}`,
      lineMapping: { 1: [1], 2: [2, 3, 4, 5], 3: [6], 4: [7, 8, 9], 5: [10, 11, 12], 6: [13, 14, 15], 7: [16, 17, 18, 19] }
    },
    javascript: {
      code: `function coinChange(coins, amount) {
    // dp[i] 表示凑成金额 i 所需的最少硬币数
    const dp = new Array(amount + 1).fill(amount + 1);
    dp[0] = 0;  // 凑成金额0需要0个硬币
    
    // 遍历每个金额
    for (let i = 1; i <= amount; i++) {
        // 尝试每种硬币
        for (const coin of coins) {
            if (coin <= i) {
                // 状态转移：取当前值和使用该硬币后的值的最小值
                dp[i] = Math.min(dp[i], dp[i - coin] + 1);
            }
        }
    }
    
    // 如果dp[amount]仍为初始值，说明无解
    return dp[amount] > amount ? -1 : dp[amount];
}`,
      lineMapping: { 1: [1], 2: [2, 3], 3: [4], 4: [5, 6], 5: [7, 8], 6: [9, 10, 11, 12], 7: [13, 14] }
    }
  },
  memo: {
    java: {
      code: `public int coinChange(int[] coins, int amount) {
    if (amount < 0) return -1;
    if (amount == 0) return 0;
    
    Map<Integer, Integer> memo = new HashMap<>();
    return dfs(coins, amount, memo);
}

private int dfs(int[] coins, int amount, Map<Integer, Integer> memo) {
    if (amount < 0) return -1;
    if (amount == 0) return 0;
    if (memo.containsKey(amount)) return memo.get(amount);
    
    int minCoins = Integer.MAX_VALUE;
    for (int coin : coins) {
        int result = dfs(coins, amount - coin, memo);
        if (result >= 0) {
            minCoins = Math.min(minCoins, result + 1);
        }
    }
    
    int ans = minCoins == Integer.MAX_VALUE ? -1 : minCoins;
    memo.put(amount, ans);
    return ans;
}`,
      lineMapping: { 1: [1, 2, 3], 2: [4, 5], 3: [8, 9, 10, 11], 4: [12, 13, 14, 15, 16, 17], 5: [18, 19, 20] }
    },
    python: {
      code: `def coinChange(coins: List[int], amount: int) -> int:
    memo = {}
    
    def dfs(remaining):
        if remaining < 0:
            return -1
        if remaining == 0:
            return 0
        if remaining in memo:
            return memo[remaining]
        
        min_coins = float('inf')
        for coin in coins:
            result = dfs(remaining - coin)
            if result >= 0:
                min_coins = min(min_coins, result + 1)
        
        ans = -1 if min_coins == float('inf') else min_coins
        memo[remaining] = ans
        return ans
    
    return dfs(amount)`,
      lineMapping: { 1: [1, 2], 2: [3, 4, 5, 6, 7, 8], 3: [9, 10, 11, 12, 13, 14], 4: [15, 16, 17], 5: [18, 19] }
    },
    go: {
      code: `func coinChange(coins []int, amount int) int {
    memo := make(map[int]int)
    return dfs(coins, amount, memo)
}

func dfs(coins []int, amount int, memo map[int]int) int {
    if amount < 0 {
        return -1
    }
    if amount == 0 {
        return 0
    }
    if val, ok := memo[amount]; ok {
        return val
    }
    
    minCoins := math.MaxInt32
    for _, coin := range coins {
        result := dfs(coins, amount-coin, memo)
        if result >= 0 && result+1 < minCoins {
            minCoins = result + 1
        }
    }
    
    ans := -1
    if minCoins != math.MaxInt32 {
        ans = minCoins
    }
    memo[amount] = ans
    return ans
}`,
      lineMapping: { 1: [1, 2, 3], 2: [5, 6, 7, 8, 9, 10, 11, 12], 3: [13, 14, 15, 16, 17, 18, 19], 4: [20, 21, 22, 23, 24, 25] }
    },
    javascript: {
      code: `function coinChange(coins, amount) {
    const memo = new Map();
    
    function dfs(remaining) {
        if (remaining < 0) return -1;
        if (remaining === 0) return 0;
        if (memo.has(remaining)) return memo.get(remaining);
        
        let minCoins = Infinity;
        for (const coin of coins) {
            const result = dfs(remaining - coin);
            if (result >= 0) {
                minCoins = Math.min(minCoins, result + 1);
            }
        }
        
        const ans = minCoins === Infinity ? -1 : minCoins;
        memo.set(remaining, ans);
        return ans;
    }
    
    return dfs(amount);
}`,
      lineMapping: { 1: [1, 2], 2: [3, 4, 5, 6], 3: [7, 8, 9, 10, 11, 12, 13], 4: [14, 15, 16, 17], 5: [18, 19] }
    }
  },
  greedy: {
    java: {
      code: `public int coinChange(int[] coins, int amount) {
    // 按面值从大到小排序
    Arrays.sort(coins);
    int count = 0;
    int remaining = amount;
    
    // 从最大面值开始贪心选择
    for (int i = coins.length - 1; i >= 0; i--) {
        if (remaining >= coins[i]) {
            int num = remaining / coins[i];
            count += num;
            remaining -= num * coins[i];
        }
    }
    
    // 注意：贪心不一定能得到最优解
    return remaining == 0 ? count : -1;
}`,
      lineMapping: { 1: [1, 2], 2: [3, 4], 3: [5, 6, 7, 8, 9, 10, 11], 4: [12, 13] }
    },
    python: {
      code: `def coinChange(coins: List[int], amount: int) -> int:
    # 按面值从大到小排序
    coins.sort(reverse=True)
    count = 0
    remaining = amount
    
    # 从最大面值开始贪心选择
    for coin in coins:
        if remaining >= coin:
            num = remaining // coin
            count += num
            remaining -= num * coin
    
    # 注意：贪心不一定能得到最优解
    return count if remaining == 0 else -1`,
      lineMapping: { 1: [1, 2], 2: [3, 4], 3: [5, 6, 7, 8, 9, 10], 4: [11, 12] }
    },
    go: {
      code: `func coinChange(coins []int, amount int) int {
    // 按面值从大到小排序
    sort.Sort(sort.Reverse(sort.IntSlice(coins)))
    count := 0
    remaining := amount
    
    // 从最大面值开始贪心选择
    for _, coin := range coins {
        if remaining >= coin {
            num := remaining / coin
            count += num
            remaining -= num * coin
        }
    }
    
    // 注意：贪心不一定能得到最优解
    if remaining == 0 {
        return count
    }
    return -1
}`,
      lineMapping: { 1: [1, 2], 2: [3, 4], 3: [5, 6, 7, 8, 9, 10, 11], 4: [12, 13, 14, 15] }
    },
    javascript: {
      code: `function coinChange(coins, amount) {
    // 按面值从大到小排序
    coins.sort((a, b) => b - a);
    let count = 0;
    let remaining = amount;
    
    // 从最大面值开始贪心选择
    for (const coin of coins) {
        if (remaining >= coin) {
            const num = Math.floor(remaining / coin);
            count += num;
            remaining -= num * coin;
        }
    }
    
    // 注意：贪心不一定能得到最优解
    return remaining === 0 ? count : -1;
}`,
      lineMapping: { 1: [1, 2], 2: [3, 4], 3: [5, 6, 7, 8, 9, 10, 11], 4: [12, 13] }
    }
  },
  brute: {
    java: {
      code: `public int coinChange(int[] coins, int amount) {
    return dfs(coins, amount);
}

private int dfs(int[] coins, int amount) {
    if (amount < 0) return -1;
    if (amount == 0) return 0;
    
    int minCoins = Integer.MAX_VALUE;
    for (int coin : coins) {
        int result = dfs(coins, amount - coin);
        if (result >= 0) {
            minCoins = Math.min(minCoins, result + 1);
        }
    }
    
    return minCoins == Integer.MAX_VALUE ? -1 : minCoins;
}`,
      lineMapping: { 1: [1, 2], 2: [4, 5, 6], 3: [7, 8, 9, 10, 11, 12, 13], 4: [14, 15] }
    },
    python: {
      code: `def coinChange(coins: List[int], amount: int) -> int:
    def dfs(remaining):
        if remaining < 0:
            return -1
        if remaining == 0:
            return 0
        
        min_coins = float('inf')
        for coin in coins:
            result = dfs(remaining - coin)
            if result >= 0:
                min_coins = min(min_coins, result + 1)
        
        return -1 if min_coins == float('inf') else min_coins
    
    return dfs(amount)`,
      lineMapping: { 1: [1], 2: [2, 3, 4, 5], 3: [6, 7, 8, 9, 10, 11], 4: [12, 13, 14] }
    },
    go: {
      code: `func coinChange(coins []int, amount int) int {
    return dfs(coins, amount)
}

func dfs(coins []int, amount int) int {
    if amount < 0 {
        return -1
    }
    if amount == 0 {
        return 0
    }
    
    minCoins := math.MaxInt32
    for _, coin := range coins {
        result := dfs(coins, amount-coin)
        if result >= 0 && result+1 < minCoins {
            minCoins = result + 1
        }
    }
    
    if minCoins == math.MaxInt32 {
        return -1
    }
    return minCoins
}`,
      lineMapping: { 1: [1, 2], 2: [4, 5, 6, 7, 8, 9], 3: [10, 11, 12, 13, 14, 15, 16], 4: [17, 18, 19, 20] }
    },
    javascript: {
      code: `function coinChange(coins, amount) {
    function dfs(remaining) {
        if (remaining < 0) return -1;
        if (remaining === 0) return 0;
        
        let minCoins = Infinity;
        for (const coin of coins) {
            const result = dfs(remaining - coin);
            if (result >= 0) {
                minCoins = Math.min(minCoins, result + 1);
            }
        }
        
        return minCoins === Infinity ? -1 : minCoins;
    }
    
    return dfs(amount);
}`,
      lineMapping: { 1: [1], 2: [2, 3, 4], 3: [5, 6, 7, 8, 9, 10, 11], 4: [12, 13, 14, 15] }
    }
  }
};

const languageNames: Record<Language, string> = {
  java: 'Java',
  python: 'Python',
  go: 'Go',
  javascript: 'JavaScript'
};

const CodeViewer: React.FC<CodeViewerProps> = ({ 
  algorithmType, 
  highlightLine = -1,
  variables = {}
}) => {
  const [language, setLanguage] = useState<Language>('java');

  // 从IndexedDB加载用户语言偏好
  useEffect(() => {
    const loadPreference = async () => {
      const savedLang = await getPreference('codeLanguage');
      if (savedLang && ['java', 'python', 'go', 'javascript'].includes(savedLang)) {
        setLanguage(savedLang as Language);
      }
    };
    loadPreference();
  }, []);

  // 切换语言时保存偏好
  const handleLanguageChange = async (lang: Language) => {
    setLanguage(lang);
    await setPreference('codeLanguage', lang);
  };

  const currentCode = codeSnippets[algorithmType]?.[language] || codeSnippets.dp[language];
  const codeLines = currentCode.code.split('\n');

  // 获取需要高亮的行号
  const getHighlightedLines = (): number[] => {
    if (highlightLine < 0) return [];
    const mapping = currentCode.lineMapping[highlightLine];
    return mapping || [];
  };

  const highlightedLines = getHighlightedLines();

  // 格式化变量值显示
  const formatVariableValue = (value: unknown): string => {
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    if (Array.isArray(value)) return `[${value.join(', ')}]`;
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  // 获取某行应该显示的变量
  const getLineVariables = (lineIndex: number): string | null => {
    if (!highlightedLines.includes(lineIndex + 1)) return null;
    if (Object.keys(variables).length === 0) return null;
    
    const varStrings = Object.entries(variables)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `${k}=${formatVariableValue(v)}`);
    
    return varStrings.length > 0 ? varStrings.join(', ') : null;
  };

  return (
    <div className="code-viewer">
      <div className="code-header">
        <div className="language-tabs">
          {(Object.keys(languageNames) as Language[]).map(lang => (
            <button
              key={lang}
              className={`language-tab ${language === lang ? 'active' : ''}`}
              onClick={() => handleLanguageChange(lang)}
            >
              {languageNames[lang]}
            </button>
          ))}
        </div>
      </div>
      
      <div className="code-content">
        <div className="line-numbers">
          {codeLines.map((_, index) => (
            <div 
              key={index} 
              className={`line-number ${highlightedLines.includes(index + 1) ? 'highlighted' : ''}`}
            >
              {index + 1}
            </div>
          ))}
        </div>
        
        <div className="code-lines">
          {codeLines.map((line, index) => {
            const isHighlighted = highlightedLines.includes(index + 1);
            const lineVars = getLineVariables(index);
            
            return (
              <div 
                key={index} 
                className={`code-line ${isHighlighted ? 'highlighted' : ''}`}
              >
                <SyntaxHighlighter
                  language={language === 'go' ? 'go' : language}
                  style={vscDarkPlus}
                  customStyle={{
                    margin: 0,
                    padding: 0,
                    background: 'transparent',
                    fontSize: '13px',
                    lineHeight: '1.5',
                  }}
                  codeTagProps={{
                    style: {
                      fontFamily: "'Fira Code', 'Consolas', monospace",
                    }
                  }}
                >
                  {line || ' '}
                </SyntaxHighlighter>
                
                {isHighlighted && lineVars && (
                  <span className="variable-annotation">
                    // {lineVars}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CodeViewer;
