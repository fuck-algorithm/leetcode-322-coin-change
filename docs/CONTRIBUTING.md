# 贡献指南

感谢您对零钱兑换问题可视化项目的关注！我们欢迎各种形式的贡献，包括但不限于代码改进、文档编写、bug修复和功能建议。

## 贡献流程

### 1. Fork 并克隆仓库

```bash
git clone https://github.com/your-username/fuck-algorithm.git
cd fuck-algorithm/leetcode-322-coin-change
```

### 2. 设置开发环境

```bash
npm install
```

### 3. 创建功能分支

```bash
git checkout -b feature/your-feature-name
```

### 4. 编码

请确保您的代码符合以下规范：

- 遵循现有代码风格
- 添加适当的注释
- 包含必要的测试
- 保持代码简洁清晰

### 5. 测试

```bash
npm test
```

### 6. 提交更改

```bash
git add .
git commit -m "feat: 添加了XX功能"
```

我们使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范来格式化提交信息：

- `feat:`：新功能
- `fix:`：Bug修复
- `docs:`：文档更改
- `style:`：不影响代码逻辑的格式更改
- `refactor:`：代码重构
- `perf:`：性能优化
- `test:`：添加或修改测试
- `chore:`：构建过程或辅助工具的变动

### 7. 推送到远程仓库

```bash
git push origin feature/your-feature-name
```

### 8. 提交 Pull Request

前往GitHub页面，提交Pull Request，并详细描述您的更改。

## 代码规范

### JavaScript/TypeScript

- 使用 TypeScript 编写新代码
- 遵循 ESLint 配置的规范
- 使用2个空格进行缩进
- 类型定义尽量详细
- 避免使用 `any` 类型

### React 组件

- 使用函数组件和 Hooks
- 组件文件名使用 PascalCase
- 每个文件只包含一个组件
- 使用 CSS 模块或 styled-components 进行样式设计

### 可视化相关

- 使用 D3.js 实现可视化效果
- 保持可视化简洁明了
- 确保视觉元素有足够的对比度
- 添加适当的交互反馈

## 文档规范

- 更新相关文档以反映您的更改
- 使用清晰简洁的语言
- 为复杂功能提供示例

## 测试规范

- 为新功能添加单元测试
- 确保所有测试通过
- 测试应覆盖边界情况

## 问题报告

如果您发现Bug或有新功能建议，请在GitHub Issues中提出，并尽可能提供：

- 问题的详细描述
- 复现步骤
- 预期行为与实际行为
- 环境信息（浏览器、操作系统等）
- 可能的解决方案

## 行为准则

请保持友善、尊重和包容。我们希望创建一个积极、开放的社区，欢迎各种背景和技能水平的贡献者。

## 许可

通过提交代码，您同意您的贡献将在项目的 MIT 许可下发布。 