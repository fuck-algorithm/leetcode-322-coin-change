# Requirements Document

## Introduction

本项目是一个基于TypeScript+React+D3.js的算法可视化教学网站，用于展示LeetCode 322题"零钱兑换"的多种解法。网站采用单屏幕设计，通过分步骤动画演示帮助用户直观理解算法执行过程。项目部署在GitHub Pages上，面向算法学习者和教育工作者。

## Glossary

- **Algorithm Visualization System**: 算法可视化系统，负责将算法执行过程以动画形式展示
- **Step Frame**: 分镜步骤，算法执行的最小可视化单元，与代码行绑定
- **Canvas**: 画布，D3.js绑定的SVG区域，用于绘制数据结构和动画
- **Playback Control Panel**: 播放控制面板，包含播放/暂停、上一步、下一步、重置等控制按钮
- **Progress Bar**: 进度条，可拖拽的时间轴，用于跳转到指定步骤
- **Code Highlighter**: 代码高亮器，支持多语言语法高亮和行级调试效果
- **IndexedDB Cache**: 浏览器本地数据库缓存，用于存储用户偏好和GitHub Star数
- **GitHub Star Badge**: GitHub星标徽章，显示仓库Star数量
- **Algorithm Selector**: 算法选择器，用于切换不同解法的Tab组件
- **Input Validator**: 输入验证器，校验用户输入数据的合法性
- **Variable Inspector**: 变量检查器，在代码行后显示变量当前值

## Requirements

### Requirement 1: Page Header and Navigation

**User Story:** As a user, I want to see a clear page header with the LeetCode problem title and navigation links, so that I can understand what problem this visualization demonstrates and easily navigate to related resources.

#### Acceptance Criteria

1. WHEN the page loads THEN the System SHALL display the title "322. 零钱兑换" centered at the top of the page
2. WHEN a user clicks on the problem title THEN the System SHALL open the LeetCode problem page (https://leetcode.cn/problems/coin-change/) in a new browser tab
3. WHEN the page loads THEN the System SHALL display a "返回 Leetcode Hot 100" link in the top-left corner
4. WHEN a user clicks the "返回 Leetcode Hot 100" link THEN the System SHALL open https://fuck-algorithm.github.io/leetcode-hot-100/ in a new browser tab
5. WHEN the page loads THEN the System SHALL display a GitHub icon in the top-right corner that links to the project repository
6. WHEN a user hovers over the GitHub icon THEN the System SHALL display a tooltip saying "去 GitHub 仓库 Star 支持一下"
7. WHEN the page loads THEN the System SHALL display the repository Star count next to the GitHub icon
8. WHEN fetching the Star count THEN the System SHALL cache the result in IndexedDB for one hour to avoid repeated API calls
9. IF the GitHub API request fails THEN the System SHALL display the cached Star count from IndexedDB
10. IF no cached Star count exists and the API fails THEN the System SHALL display "0" as the default Star count


### Requirement 2: Algorithm Idea Modal

**User Story:** As a user, I want to view the algorithm's problem-solving approach, so that I can understand the core idea before watching the visualization.

#### Acceptance Criteria

1. WHEN the page loads THEN the System SHALL display an "算法思路" button to the left of the GitHub icon
2. WHEN a user clicks the "算法思路" button THEN the System SHALL display a modal dialog with the current algorithm's problem-solving approach
3. WHEN the modal is displayed THEN the System SHALL show algorithm-specific content based on the currently selected algorithm tab
4. WHEN a user clicks outside the modal or presses Escape THEN the System SHALL close the modal

### Requirement 3: Data Input Section

**User Story:** As a user, I want to input custom test data or select preset examples, so that I can test the algorithm with different inputs.

#### Acceptance Criteria

1. WHEN the page loads THEN the System SHALL display an input section below the header with compact layout
2. WHEN the page loads THEN the System SHALL display input fields for coins array and target amount
3. WHEN the page loads THEN the System SHALL display preset example buttons that users can click to populate inputs
4. WHEN the page loads THEN the System SHALL display a "随机生成" button to generate valid random test data
5. WHEN a user clicks a preset example button THEN the System SHALL populate the input fields with that example's values
6. WHEN a user clicks the "随机生成" button THEN the System SHALL generate random valid data according to LeetCode constraints (1 <= coins.length <= 12, 1 <= coins[i] <= 2^31-1, 0 <= amount <= 10^4)
7. WHEN a user submits input data THEN the System SHALL validate the input against LeetCode problem constraints
8. IF the input data is invalid THEN the System SHALL display an error message and prevent algorithm execution

### Requirement 4: Algorithm Code Display

**User Story:** As a user, I want to see the algorithm code with syntax highlighting and debug-like features, so that I can follow along with the visualization and understand the code execution.

#### Acceptance Criteria

1. WHEN the page loads THEN the System SHALL display the algorithm code panel with line numbers
2. WHEN the page loads THEN the System SHALL support Java, Python, Golang, and JavaScript language options
3. WHEN a user selects a programming language THEN the System SHALL save the preference to IndexedDB and restore it on next visit
4. WHEN the algorithm executes a step THEN the System SHALL highlight the corresponding code line(s) for the current step
5. WHEN a variable value changes during execution THEN the System SHALL display the variable's current value inline after the corresponding code line
6. WHEN displaying code THEN the System SHALL apply syntax highlighting appropriate for the selected language
7. WHEN displaying code THEN the System SHALL ensure proper alignment without horizontal or vertical scrollbars where possible
8. WHEN the step frame changes THEN the System SHALL synchronize the code highlight with the canvas animation


### Requirement 5: Canvas Visualization

**User Story:** As a user, I want to see the algorithm execution visualized on an interactive canvas, so that I can understand how the algorithm processes data step by step.

#### Acceptance Criteria

1. WHEN the page loads THEN the System SHALL allocate the majority of screen space to the canvas area
2. WHEN the canvas displays content THEN the System SHALL center all visualized elements within the canvas
3. WHEN the user interacts with the canvas THEN the System SHALL support pan (drag) and zoom operations
4. WHEN visualizing data structures THEN the System SHALL draw arrays, trees, graphs, and other structures with clear labels
5. WHEN a value changes during algorithm execution THEN the System SHALL display an arrow indicating the data flow direction with explanatory text
6. WHEN state transitions occur THEN the System SHALL display text annotations above or beside affected nodes/elements
7. WHEN the algorithm uses data structures like stacks, queues, or hash maps THEN the System SHALL visualize them separately with clear key-value representations
8. WHEN visualizing binary trees THEN the System SHALL also draw null child nodes for leaf nodes
9. WHEN visualizing pointers THEN the System SHALL label them appropriately (L/R for left/right, fast/slow for fast/slow pointers)
10. WHEN elements would overlap THEN the System SHALL distribute them across the canvas to prevent visual collision
11. WHEN the algorithm step changes THEN the System SHALL highlight the current operation elements with distinct colors and animations

### Requirement 6: Playback Control Panel

**User Story:** As a user, I want to control the algorithm animation playback, so that I can learn at my own pace and review specific steps.

#### Acceptance Criteria

1. WHEN the page loads THEN the System SHALL display a playback control panel at the bottom of the screen
2. WHEN the control panel loads THEN the System SHALL display "上一步" button with "←" keyboard shortcut indicator bound to Left Arrow key
3. WHEN the control panel loads THEN the System SHALL display "下一步" button with "→" keyboard shortcut indicator bound to Right Arrow key
4. WHEN the control panel loads THEN the System SHALL display "播放/暂停" button with "Space" keyboard shortcut indicator bound to Spacebar
5. WHEN the control panel loads THEN the System SHALL display "重置" button with "R" keyboard shortcut indicator bound to R key
6. WHEN the control panel loads THEN the System SHALL display a speed control with default 1.0x speed (not using native browser controls)
7. WHEN a user changes playback speed THEN the System SHALL save the preference to IndexedDB and restore it on next visit
8. WHEN the control panel loads THEN the System SHALL display a progress bar at the bottom spanning 100% width
9. WHEN the user drags the progress bar THEN the System SHALL jump to the corresponding algorithm step
10. WHEN displaying the progress bar THEN the System SHALL show played portion in green and unplayed portion in gray
11. WHEN the user presses keyboard shortcuts THEN the System SHALL execute the corresponding control action


### Requirement 7: Multi-Algorithm Support

**User Story:** As a user, I want to switch between different algorithm solutions, so that I can compare and understand different approaches to solving the same problem.

#### Acceptance Criteria

1. WHEN the page loads THEN the System SHALL display algorithm tabs for Dynamic Programming, Memoization, Greedy, and Brute Force solutions
2. WHEN a user switches algorithm tabs THEN the System SHALL preserve the input data (coins and amount)
3. WHEN a user switches algorithm tabs THEN the System SHALL load the corresponding algorithm's code, canvas visualization, and step frames
4. WHEN displaying each algorithm THEN the System SHALL provide independent canvas rendering, step division, and code display
5. WHEN the algorithm changes THEN the System SHALL reset the playback state to the beginning

### Requirement 8: Step Frame and Code Binding

**User Story:** As a user, I want the visualization steps to be synchronized with code execution, so that I can understand which code is being executed at each step.

#### Acceptance Criteria

1. WHEN defining step frames THEN the System SHALL bind each frame to specific code line numbers for all supported languages
2. WHEN the step frame advances THEN the System SHALL highlight the bound code lines in the code panel
3. WHEN multiple languages have different line numbers for the same logic THEN the System SHALL maintain separate line mappings per language
4. WHEN the step frame changes THEN the System SHALL update both the canvas animation and code highlight simultaneously

### Requirement 9: WeChat Community Floating Button

**User Story:** As a user, I want to join an algorithm study group, so that I can discuss problems with other learners.

#### Acceptance Criteria

1. WHEN the page loads THEN the System SHALL display a floating button in the bottom-right corner with "交流群" text and a group chat icon
2. WHEN a user hovers over the floating button THEN the System SHALL display a WeChat QR code image
3. WHEN displaying the QR code THEN the System SHALL maintain the original image aspect ratio without distortion
4. WHEN displaying the QR code THEN the System SHALL show a prompt "使用微信扫码发送'leetcode'加入算法交流群"

### Requirement 10: Single Screen Layout

**User Story:** As a user, I want all content to fit on a single screen without scrolling, so that I can focus on the visualization without distraction.

#### Acceptance Criteria

1. WHEN the page loads THEN the System SHALL display all content within a single viewport without page-level scrollbars
2. WHEN the window is resized THEN the System SHALL adapt the layout to maintain single-screen display
3. WHEN content would overflow THEN the System SHALL use canvas zoom/pan rather than page scrolling


### Requirement 11: Color Scheme

**User Story:** As a user, I want a visually harmonious interface, so that I can focus on learning without visual distraction.

#### Acceptance Criteria

1. WHEN rendering the page THEN the System SHALL use a coordinated color palette across all elements
2. WHEN rendering the page THEN the System SHALL NOT use any purple colors
3. WHEN highlighting elements THEN the System SHALL use distinct but harmonious colors for different states

### Requirement 12: GitHub Pages Deployment

**User Story:** As a developer, I want automatic deployment to GitHub Pages, so that changes are published without manual intervention.

#### Acceptance Criteria

1. WHEN code is pushed to the repository THEN the GitHub Action SHALL automatically build and deploy to GitHub Pages
2. WHEN building the project THEN the System SHALL have no compilation errors or linter errors
3. WHEN deploying THEN the System SHALL use GitHub Action deployment method (not branch deployment)

### Requirement 13: README Documentation

**User Story:** As a visitor, I want a concise README, so that I can quickly understand what this project is about.

#### Acceptance Criteria

1. WHEN viewing the README THEN the System SHALL display only the problem title and GitHub Pages deployment link
2. WHEN viewing the README THEN the System SHALL NOT include excessive documentation or setup instructions

### Requirement 14: File Size Management

**User Story:** As a developer, I want manageable file sizes, so that the codebase remains maintainable.

#### Acceptance Criteria

1. WHEN a single file becomes too large THEN the System SHALL split it into smaller, focused modules
2. WHEN organizing code THEN the System SHALL follow modular architecture principles

### Requirement 15: Development Server Port

**User Story:** As a developer, I want the development server to use a non-default port, so that it does not conflict with other services on my machine.

#### Acceptance Criteria

1. WHEN starting the development server THEN the System SHALL use a random port between 30000 and 65535
2. WHEN the port is configured THEN the System SHALL NOT use default ports like 3000 or 5173

### Requirement 16: Code Commit Standards

**User Story:** As a developer, I want clean commits without errors, so that the CI/CD pipeline runs successfully.

#### Acceptance Criteria

1. WHEN committing code THEN the System SHALL verify no compilation errors exist
2. WHEN committing code THEN the System SHALL verify no linter errors exist
3. WHEN committing code THEN the System SHALL NOT include node_modules or other generated files
4. WHEN making changes THEN the System SHALL create multiple focused commits rather than one large commit
