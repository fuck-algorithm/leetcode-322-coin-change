import React, { useState, useEffect } from 'react';
import { FaGithub, FaStar, FaLightbulb, FaArrowLeft } from 'react-icons/fa';
import './Header.css';

// IndexedDB 工具函数
const DB_NAME = 'leetcode-coin-change-db';
const STORE_NAME = 'github-cache';
const CACHE_DURATION = 60 * 60 * 1000; // 1小时

interface CacheData {
  stars: number;
  timestamp: number;
}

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
      if (!db.objectStoreNames.contains('user-preferences')) {
        db.createObjectStore('user-preferences', { keyPath: 'key' });
      }
    };
  });
};

const getCachedStars = async (): Promise<CacheData | null> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get('stars');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? { stars: result.stars, timestamp: result.timestamp } : null);
      };
    });
  } catch {
    return null;
  }
};

const setCachedStars = async (stars: number): Promise<void> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put({ key: 'stars', stars, timestamp: Date.now() });
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch {
    // 忽略缓存错误
  }
};

interface HeaderProps {
  algorithmType: string;
  currentStep: number;
  totalSteps: number;
}

const Header: React.FC<HeaderProps> = ({ algorithmType, currentStep, totalSteps }) => {
  const [stars, setStars] = useState<number>(0);
  const [showAlgorithmModal, setShowAlgorithmModal] = useState(false);

  const GITHUB_REPO_URL = 'https://github.com/fuck-algorithm/leetcode-322-coin-change';
  const LEETCODE_URL = 'https://leetcode.cn/problems/coin-change/';
  const HOT100_URL = 'https://fuck-algorithm.github.io/leetcode-hot-100/';

  // 获取算法显示名称
  const getAlgorithmDisplayName = (type: string) => {
    const names: Record<string, string> = {
      'dp': '动态规划',
      'memo': '记忆化搜索',
      'greedy': '贪心算法',
      'brute': '暴力搜索'
    };
    return names[type] || type;
  };

  // 获取GitHub Star数
  useEffect(() => {
    const fetchStars = async () => {
      // 先检查缓存
      const cached = await getCachedStars();
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        setStars(cached.stars);
        return;
      }

      // 缓存过期或不存在，从API获取
      try {
        const response = await fetch('https://api.github.com/repos/fuck-algorithm/leetcode-322-coin-change');
        if (response.ok) {
          const data = await response.json();
          const starCount = data.stargazers_count || 0;
          setStars(starCount);
          await setCachedStars(starCount);
        } else if (cached) {
          // API请求失败，使用缓存
          setStars(cached.stars);
        }
      } catch {
        // 网络错误，使用缓存或默认值
        if (cached) {
          setStars(cached.stars);
        }
      }
    };

    fetchStars();
  }, []);

  // 算法思路内容
  const algorithmThoughts: Record<string, { title: string; content: string[] }> = {
    dp: {
      title: '动态规划解题思路',
      content: [
        '1. 定义状态：dp[i] 表示凑成金额 i 所需的最少硬币数',
        '2. 状态转移方程：dp[i] = min(dp[i], dp[i - coin] + 1)，其中 coin 是每种硬币面值',
        '3. 初始化：dp[0] = 0（凑成金额0需要0个硬币），其他初始化为无穷大',
        '4. 遍历顺序：从金额1遍历到目标金额，对每个金额尝试所有硬币',
        '5. 返回结果：dp[amount]，如果仍为无穷大则返回-1表示无解'
      ]
    },
    memo: {
      title: '记忆化搜索解题思路',
      content: [
        '1. 递归定义：dfs(amount) 返回凑成 amount 所需的最少硬币数',
        '2. 递归终止条件：amount = 0 返回 0，amount < 0 返回 -1',
        '3. 记忆化：使用哈希表存储已计算过的结果，避免重复计算',
        '4. 递归过程：对每种硬币，递归计算 dfs(amount - coin) + 1',
        '5. 取所有可行方案中的最小值作为当前金额的答案'
      ]
    },
    greedy: {
      title: '贪心算法解题思路',
      content: [
        '1. 贪心策略：优先使用面值最大的硬币',
        '2. 将硬币按面值从大到小排序',
        '3. 从最大面值开始，尽可能多地使用该硬币',
        '4. 剩余金额继续用次大面值的硬币',
        '⚠️ 注意：贪心算法不一定能得到最优解！',
        '例如：硬币[1,3,4]，金额6，贪心得到4+1+1=3枚，但最优是3+3=2枚'
      ]
    },
    brute: {
      title: '暴力搜索解题思路',
      content: [
        '1. 枚举所有可能的硬币组合',
        '2. 对每种硬币，尝试使用0个、1个、2个...直到超过目标金额',
        '3. 递归地处理剩余金额',
        '4. 记录所有能凑成目标金额的组合',
        '5. 返回使用硬币数最少的组合',
        '⚠️ 时间复杂度极高，仅适用于小规模数据'
      ]
    }
  };

  const currentThought = algorithmThoughts[algorithmType] || algorithmThoughts.dp;

  return (
    <>
      <header className="header">
        <div className="header-left">
          <a 
            href={HOT100_URL} 
            target="_blank" 
            rel="noopener noreferrer"
            className="back-link"
          >
            <FaArrowLeft className="back-icon" />
            <span>返回 LeetCode Hot 100</span>
          </a>
        </div>

        <div className="header-center">
          <a 
            href={LEETCODE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="title-link"
          >
            <h1 className="title">
              <span className="title-number">322.</span>
              <span className="title-text">零钱兑换</span>
              <span className="title-subtitle">Coin Change</span>
            </h1>
          </a>
        </div>

        <div className="header-right">
          <div className="header-info">
            <span className="algorithm-badge">
              {getAlgorithmDisplayName(algorithmType)}
            </span>
            <span className="progress-text">
              {totalSteps > 0 ? `${currentStep + 1}/${totalSteps}` : '等待开始'}
            </span>
          </div>

          <button 
            className="thought-button"
            onClick={() => setShowAlgorithmModal(true)}
            title="查看算法思路"
          >
            <FaLightbulb className="thought-icon" />
            <span>算法思路</span>
          </button>

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="github-link"
            title="去 GitHub 仓库 Star 支持一下"
          >
            <FaGithub className="github-icon" />
            <span className="star-count">
              <FaStar className="star-icon" />
              {stars}
            </span>
          </a>
        </div>
      </header>

      {/* 算法思路弹窗 */}
      {showAlgorithmModal && (
        <div className="modal-overlay" onClick={() => setShowAlgorithmModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{currentThought.title}</h2>
              <button 
                className="modal-close"
                onClick={() => setShowAlgorithmModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              {currentThought.content.map((line, index) => (
                <p key={index} className={line.startsWith('⚠️') ? 'warning-text' : ''}>
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
