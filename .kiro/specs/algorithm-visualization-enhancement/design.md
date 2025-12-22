# Design Document

## Overview

本设计文档描述了LeetCode 322零钱兑换算法可视化教学网站的技术架构和实现方案。系统采用TypeScript+React+D3.js技术栈，实现单屏幕、分步骤的算法动画演示，支持四种解法（动态规划、记忆化搜索、贪心、暴力）的独立可视化。

### 核心设计目标

1. **单屏幕体验**: 所有内容在一个视口内展示，无页面级滚动
2. **分步骤动画**: 算法执行过程分解为离散步骤，支持前进/后退/跳转
3. **代码同步**: 每个步骤与多语言代码行精确绑定
4. **交互式画布**: 支持拖拽、缩放的D3.js可视化画布
5. **用户偏好持久化**: 使用IndexedDB存储语言选择、播放速度等偏好

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        React Application                         │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Header    │  │  Algorithm  │  │      Main Content       │  │
│  │  Component  │  │   Tabs      │  │  ┌─────────┬─────────┐  │  │
│  └─────────────┘  └─────────────┘  │  │  Code   │ Canvas  │  │  │
│  ┌─────────────────────────────┐   │  │  Panel  │  Area   │  │  │
│  │      Input Section          │   │  └─────────┴─────────┘  │  │
│  └─────────────────────────────┘   └─────────────────────────┘  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                  Playback Control Panel                      ││
│  └─────────────────────────────────────────────────────────────┘│
├─────────────────────────────────────────────────────────────────┤
│                        State Management                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Redux     │  │  Algorithm  │  │     IndexedDB           │  │
│  │   Store     │  │   Engine    │  │     Cache               │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### 技术栈

- **前端框架**: React 18 + TypeScript
- **状态管理**: Redux Toolkit
- **可视化**: D3.js v7
- **动画**: Framer Motion
- **代码高亮**: react-syntax-highlighter
- **样式**: Tailwind CSS
- **构建工具**: Vite
- **本地存储**: IndexedDB (via idb library)

## Components and Interfaces

### 1. Header Component

```typescript
interface HeaderProps {
  title: string;
  problemUrl: string;
  backUrl: string;
  githubUrl: string;
}

interface GitHubStarBadgeProps {
  repoOwner: string;
  repoName: string;
  cacheDuration: number; // milliseconds, default 3600000 (1 hour)
}
```

### 2. Algorithm Tabs Component

```typescript
type AlgorithmType = 'dp' | 'memo' | 'greedy' | 'brute';

interface AlgorithmTabsProps {
  activeAlgorithm: AlgorithmType;
  onAlgorithmChange: (algorithm: AlgorithmType) => void;
}
```

### 3. Input Section Component

```typescript
interface InputSectionProps {
  coins: number[];
  amount: number;
  onCoinsChange: (coins: number[]) => void;
  onAmountChange: (amount: number) => void;
  onValidate: () => ValidationResult;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

interface PresetExample {
  name: string;
  coins: number[];
  amount: number;
}

```

### 4. Code Panel Component

```typescript
type ProgrammingLanguage = 'java' | 'python' | 'golang' | 'javascript';

interface CodePanelProps {
  algorithm: AlgorithmType;
  language: ProgrammingLanguage;
  currentStep: number;
  onLanguageChange: (language: ProgrammingLanguage) => void;
}

interface CodeLineMapping {
  stepId: number;
  lines: {
    java: number[];
    python: number[];
    golang: number[];
    javascript: number[];
  };
  variables?: VariableState[];
}

interface VariableState {
  name: string;
  value: string | number | boolean | null;
  line: number; // line number to display the variable value
}
```

### 5. Canvas Component

```typescript
interface CanvasProps {
  algorithm: AlgorithmType;
  currentStep: number;
  coins: number[];
  amount: number;
  onZoom: (scale: number) => void;
  onPan: (x: number, y: number) => void;
}

interface CanvasState {
  scale: number;
  translateX: number;
  translateY: number;
}

interface VisualizationElement {
  id: string;
  type: 'node' | 'edge' | 'array' | 'label' | 'arrow';
  x: number;
  y: number;
  data: Record<string, unknown>;
  highlighted: boolean;
  annotation?: string;
}
```

### 6. Playback Control Panel Component

```typescript
interface PlaybackControlProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  onPrevStep: () => void;
  onNextStep: () => void;
  onPlayPause: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onSeek: (step: number) => void;
}

interface KeyboardShortcut {
  key: string;
  action: () => void;
  label: string;
}
```

### 7. Algorithm Engine Interface

```typescript
interface StepFrame {
  id: number;
  description: string;
  codeLines: CodeLineMapping;
  canvasState: CanvasState;
  variables: VariableState[];
  dataStructures: DataStructureState[];
  annotations: Annotation[];
}

interface DataStructureState {
  type: 'array' | 'stack' | 'queue' | 'hashmap' | 'tree';
  name: string;
  data: unknown;
  highlights: number[]; // indices to highlight
}

interface Annotation {
  targetId: string;
  text: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  arrow?: {
    from: { x: number; y: number };
    to: { x: number; y: number };
  };
}

interface AlgorithmEngine {
  generateSteps(coins: number[], amount: number): StepFrame[];
  getCodeForLanguage(language: ProgrammingLanguage): string;
  getAlgorithmDescription(): string;
}
```

### 8. IndexedDB Cache Interface

```typescript
interface CacheEntry<T> {
  key: string;
  value: T;
  timestamp: number;
  ttl: number; // time to live in milliseconds
}

interface IndexedDBCache {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttl?: number): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
}

interface UserPreferences {
  language: ProgrammingLanguage;
  playbackSpeed: number;
}
```

## Data Models

### Step Frame Data Model

```typescript
// Complete step frame for algorithm visualization
interface CompleteStepFrame {
  // Step identification
  id: number;
  algorithmType: AlgorithmType;
  
  // Description for user understanding
  description: string;
  detailedExplanation?: string;
  
  // Code synchronization
  codeLines: {
    java: number[];
    python: number[];
    golang: number[];
    javascript: number[];
  };
  
  // Variable states at this step
  variables: Array<{
    name: string;
    value: unknown;
    previousValue?: unknown;
    displayLine: {
      java: number;
      python: number;
      golang: number;
      javascript: number;
    };
  }>;
  
  // Canvas visualization state
  visualization: {
    // DP table state (for DP algorithm)
    dpTable?: {
      values: number[];
      highlightedCells: number[];
      currentCell?: number;
    };
    
    // Recursion tree state (for memo/brute algorithms)
    recursionTree?: {
      nodes: TreeNode[];
      edges: TreeEdge[];
      currentNode?: string;
      visitedNodes: string[];
    };
    
    // Coin selection state (for greedy algorithm)
    coinSelection?: {
      selectedCoins: number[];
      remainingAmount: number;
      currentCoin?: number;
    };
    
    // Data flow arrows
    arrows: Array<{
      from: { x: number; y: number };
      to: { x: number; y: number };
      label: string;
      animated: boolean;
    }>;
    
    // Text annotations
    annotations: Array<{
      x: number;
      y: number;
      text: string;
      type: 'info' | 'highlight' | 'warning';
    }>;
  };
}

interface TreeNode {
  id: string;
  value: number;
  label: string;
  x: number;
  y: number;
  isNull: boolean;
  highlighted: boolean;
  memoized?: boolean;
}

interface TreeEdge {
  source: string;
  target: string;
  label?: string;
}
```

### Algorithm Code Data Model

```typescript
interface AlgorithmCode {
  algorithmType: AlgorithmType;
  codes: {
    java: string;
    python: string;
    golang: string;
    javascript: string;
  };
  // Line number mappings for each step
  stepLineMappings: CodeLineMapping[];
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the prework analysis, the following correctness properties have been identified:

### Property 1: Star Count Caching Behavior

*For any* GitHub API response (success or failure), the system should correctly handle caching:
- On successful fetch, the value should be cached with 1-hour TTL
- On subsequent requests within TTL, the cached value should be returned without API call
- On API failure with existing cache, the cached value should be returned
- On API failure without cache, "0" should be returned

**Validates: Requirements 1.8, 1.9, 1.10**

### Property 2: Random Data Generation Validity

*For any* randomly generated test data, the generated coins array and amount should satisfy all LeetCode constraints:
- 1 <= coins.length <= 12
- 1 <= coins[i] <= 2^31 - 1
- 0 <= amount <= 10^4
- All coin values should be unique positive integers

**Validates: Requirements 3.6**

### Property 3: Input Validation Correctness

*For any* user input, the validation function should:
- Return valid=true for inputs satisfying all LeetCode constraints
- Return valid=false with appropriate error messages for inputs violating any constraint

**Validates: Requirements 3.7, 3.8**

### Property 4: User Preference Persistence

*For any* user preference change (language selection or playback speed), the preference should be:
- Saved to IndexedDB immediately after change
- Restored correctly on page reload

**Validates: Requirements 4.3, 6.7**

### Property 5: Step-Code Synchronization

*For any* step frame change, the system should:
- Highlight the correct code lines for the current language
- Update the canvas visualization to match the step
- Display correct variable values inline with code
- Maintain synchronization between code panel and canvas

**Validates: Requirements 4.4, 4.5, 4.8, 8.2, 8.4**

### Property 6: Multi-Language Step Binding Consistency

*For any* step frame, the code line mappings should:
- Define line numbers for all four supported languages (Java, Python, Go, JavaScript)
- Map to semantically equivalent code sections across languages
- Maintain consistent step-to-line relationships when language is switched

**Validates: Requirements 8.1, 8.3**

### Property 7: Canvas Element Non-Overlap

*For any* visualization state, all rendered elements should:
- Have non-overlapping bounding boxes
- Be distributed across the canvas to prevent visual collision
- Remain within the visible canvas area (or be accessible via pan/zoom)

**Validates: Requirements 5.10**

### Property 8: Algorithm Execution Visual Feedback

*For any* algorithm step with value changes or state transitions, the system should:
- Display arrows indicating data flow direction with explanatory text
- Show text annotations for state changes
- Highlight currently active elements with distinct colors

**Validates: Requirements 5.5, 5.6, 5.11**

### Property 9: Algorithm Tab Switching State Management

*For any* algorithm tab switch, the system should:
- Preserve the input data (coins and amount)
- Load the correct algorithm's code, canvas, and step frames
- Reset playback state to the beginning
- Maintain independent state for each algorithm

**Validates: Requirements 7.2, 7.3, 7.4, 7.5**

### Property 10: Progress Bar Step Mapping

*For any* progress bar drag position, the system should:
- Calculate the correct step index based on position
- Jump to that exact step
- Update both code highlight and canvas visualization

**Validates: Requirements 6.9**

### Property 11: Keyboard Shortcut Binding

*For any* keyboard shortcut press (←, →, Space, R), the system should:
- Execute the corresponding action (prev step, next step, play/pause, reset)
- Not interfere with other keyboard interactions (e.g., input fields)

**Validates: Requirements 6.11**

### Property 12: Single-Screen Layout Constraint

*For any* viewport size (minimum 1024x768), the system should:
- Display all content without page-level scrollbars
- Adapt layout responsively to maintain single-screen display
- Use canvas zoom/pan for overflow content rather than page scrolling

**Validates: Requirements 10.1, 10.2, 10.3**

### Property 13: No Purple Color Constraint

*For any* rendered element in the application, the computed color values should:
- Not contain purple hues (hue values approximately 270-330 in HSL)
- Use only the approved color palette

**Validates: Requirements 11.2**

### Property 14: Algorithm Modal Content Matching

*For any* algorithm tab selection, when the "算法思路" modal is opened, the content should:
- Match the currently selected algorithm
- Display algorithm-specific problem-solving approach

**Validates: Requirements 2.3**

## Error Handling

### Input Validation Errors

```typescript
enum InputValidationError {
  EMPTY_COINS = 'EMPTY_COINS',
  TOO_MANY_COINS = 'TOO_MANY_COINS',
  INVALID_COIN_VALUE = 'INVALID_COIN_VALUE',
  DUPLICATE_COINS = 'DUPLICATE_COINS',
  NEGATIVE_AMOUNT = 'NEGATIVE_AMOUNT',
  AMOUNT_TOO_LARGE = 'AMOUNT_TOO_LARGE',
  INVALID_FORMAT = 'INVALID_FORMAT',
}

const errorMessages: Record<InputValidationError, string> = {
  [InputValidationError.EMPTY_COINS]: '硬币数组不能为空',
  [InputValidationError.TOO_MANY_COINS]: '硬币种类不能超过12种',
  [InputValidationError.INVALID_COIN_VALUE]: '硬币面值必须是正整数',
  [InputValidationError.DUPLICATE_COINS]: '硬币面值不能重复',
  [InputValidationError.NEGATIVE_AMOUNT]: '目标金额不能为负数',
  [InputValidationError.AMOUNT_TOO_LARGE]: '目标金额不能超过10000',
  [InputValidationError.INVALID_FORMAT]: '输入格式不正确',
};
```

### API Error Handling

```typescript
interface APIError {
  code: string;
  message: string;
  fallbackValue?: unknown;
}

// GitHub API error handling with fallback
async function fetchGitHubStars(owner: string, repo: string): Promise<number> {
  try {
    const cached = await cache.get<number>(`github-stars-${owner}-${repo}`);
    if (cached !== null) {
      return cached;
    }
    
    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }
    
    const data = await response.json();
    const stars = data.stargazers_count;
    
    await cache.set(`github-stars-${owner}-${repo}`, stars, 3600000); // 1 hour TTL
    return stars;
  } catch (error) {
    // Try to get cached value on error
    const cached = await cache.get<number>(`github-stars-${owner}-${repo}`);
    return cached ?? 0; // Default to 0 if no cache
  }
}
```

### Canvas Rendering Errors

```typescript
// Graceful degradation for canvas rendering
function renderCanvas(state: CanvasState): void {
  try {
    // Attempt full rendering
    renderFullVisualization(state);
  } catch (error) {
    console.error('Canvas rendering error:', error);
    // Fall back to simplified rendering
    renderSimplifiedVisualization(state);
  }
}
```


## Testing Strategy

### Testing Framework

- **Unit Testing**: Vitest (compatible with Vite)
- **Property-Based Testing**: fast-check
- **Component Testing**: React Testing Library
- **E2E Testing**: Playwright

### Unit Testing Approach

Unit tests will cover:
- Input validation functions
- Algorithm step generation
- Code line mapping calculations
- IndexedDB cache operations
- Utility functions

### Property-Based Testing Approach

Property-based tests will be implemented using fast-check library with a minimum of 100 iterations per property. Each property test will be tagged with a comment referencing the correctness property from this design document.

**Test File Structure:**
```
src/
├── __tests__/
│   ├── properties/
│   │   ├── starCountCaching.property.test.ts
│   │   ├── randomDataGeneration.property.test.ts
│   │   ├── inputValidation.property.test.ts
│   │   ├── userPreferencePersistence.property.test.ts
│   │   ├── stepCodeSync.property.test.ts
│   │   ├── multiLanguageBinding.property.test.ts
│   │   ├── canvasNonOverlap.property.test.ts
│   │   ├── algorithmTabSwitching.property.test.ts
│   │   ├── progressBarMapping.property.test.ts
│   │   ├── keyboardShortcuts.property.test.ts
│   │   ├── singleScreenLayout.property.test.ts
│   │   └── noPurpleColor.property.test.ts
│   └── unit/
│       ├── inputValidation.test.ts
│       ├── algorithmEngine.test.ts
│       └── cache.test.ts
```

**Property Test Example:**
```typescript
import { fc } from 'fast-check';
import { describe, it, expect } from 'vitest';
import { validateInput } from '../utils/validation';

describe('Input Validation', () => {
  /**
   * Feature: algorithm-visualization-enhancement, Property 3: Input Validation Correctness
   * Validates: Requirements 3.7, 3.8
   */
  it('should validate inputs correctly', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 1, max: 1000 }), { minLength: 1, maxLength: 12 }),
        fc.integer({ min: 0, max: 10000 }),
        (coins, amount) => {
          const result = validateInput(coins, amount);
          // Valid inputs should pass validation
          expect(result.isValid).toBe(true);
          expect(result.errors).toHaveLength(0);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Integration Testing

Integration tests will verify:
- Component interactions
- State management flow
- Canvas-code synchronization
- Keyboard shortcut handling

### E2E Testing

Playwright tests will cover:
- Full user workflows
- Cross-browser compatibility
- Responsive layout verification
- Accessibility compliance

## Mermaid Diagrams

### Component Hierarchy

```mermaid
graph TD
    App[App]
    App --> Header[Header]
    App --> InputSection[InputSection]
    App --> MainContent[MainContent]
    App --> PlaybackControl[PlaybackControl]
    App --> FloatingButton[FloatingButton]
    
    Header --> BackLink[BackLink]
    Header --> Title[Title]
    Header --> AlgorithmIdeaButton[AlgorithmIdeaButton]
    Header --> GitHubBadge[GitHubBadge]
    
    InputSection --> CoinsInput[CoinsInput]
    InputSection --> AmountInput[AmountInput]
    InputSection --> PresetButtons[PresetButtons]
    InputSection --> RandomButton[RandomButton]
    
    MainContent --> AlgorithmTabs[AlgorithmTabs]
    MainContent --> CodePanel[CodePanel]
    MainContent --> Canvas[Canvas]
    
    CodePanel --> LanguageSelector[LanguageSelector]
    CodePanel --> CodeHighlighter[CodeHighlighter]
    CodePanel --> VariableInspector[VariableInspector]
    
    PlaybackControl --> PrevButton[PrevButton]
    PlaybackControl --> PlayPauseButton[PlayPauseButton]
    PlaybackControl --> NextButton[NextButton]
    PlaybackControl --> ResetButton[ResetButton]
    PlaybackControl --> SpeedControl[SpeedControl]
    PlaybackControl --> ProgressBar[ProgressBar]
```

### State Flow

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> InputValidation: User enters data
    InputValidation --> Ready: Valid input
    InputValidation --> Idle: Invalid input (show error)
    Ready --> Playing: Click Play
    Playing --> Paused: Click Pause
    Paused --> Playing: Click Play
    Playing --> StepComplete: Step animation done
    StepComplete --> Playing: More steps
    StepComplete --> Finished: No more steps
    Finished --> Idle: Click Reset
    Paused --> Idle: Click Reset
    Playing --> Idle: Click Reset
    
    Ready --> StepForward: Click Next
    StepForward --> Ready: Update step
    Ready --> StepBackward: Click Prev
    StepBackward --> Ready: Update step
    Ready --> SeekStep: Drag progress bar
    SeekStep --> Ready: Jump to step
```

### Data Flow

```mermaid
flowchart LR
    subgraph User Input
        UI[User Interface]
    end
    
    subgraph State Management
        Redux[Redux Store]
        IDB[IndexedDB]
    end
    
    subgraph Algorithm Engine
        AE[Algorithm Engine]
        SG[Step Generator]
    end
    
    subgraph Visualization
        CP[Code Panel]
        CV[Canvas]
    end
    
    UI -->|Input data| Redux
    Redux -->|Preferences| IDB
    IDB -->|Restore| Redux
    Redux -->|coins, amount| AE
    AE -->|Generate| SG
    SG -->|Step frames| Redux
    Redux -->|Current step| CP
    Redux -->|Current step| CV
    CP -->|Highlight lines| UI
    CV -->|Render animation| UI
```
