# Dify Frontend Clone

一个简化版的 Dify 前端应用，支持智能体开发和工作流低代码编排。

## 功能特性

### 🤖 智能体开发
- 创建和管理 AI 智能体
- 支持多种智能体类型（对话型、分析型、生成型、工具型）
- 灵活的模型配置（GPT-3.5、GPT-4、Claude-3 等）
- 自定义系统提示词
- 实时启停控制

### 🔀 工作流编排
- 可视化拖拽式工作流编辑器
- 多种节点类型：
  - 输入节点
  - AI 处理节点
  - 代码执行节点
  - HTTP 请求节点
  - 数据库节点
  - 数据转换节点
  - 输出节点
- 节点连接和配置
- 工作流保存和运行

### 📊 仪表板
- 智能体和工作流统计
- 使用率监控
- 最近活动展示

### 💬 聊天测试
- 实时智能体对话测试
- 多智能体切换
- 会话历史记录
- 消息统计分析

### 📚 模板中心
- 预制智能体模板
- 工作流模板库
- 模板预览和使用
- 社区贡献模板

### ⚙️ 系统设置
- 模型配置管理
- 界面个性化设置
- 工作流执行参数

## 技术栈

- **前端框架**: React 18 + TypeScript
- **UI 库**: Material-UI (MUI)
- **路由**: React Router
- **工作流编辑器**: ReactFlow
- **样式**: Tailwind CSS + CSS-in-JS
- **图标**: Material Icons + Lucide React

## 快速开始

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm start
```

应用将在 http://localhost:3000 打开。

### 构建生产版本
```bash
npm run build
```

## 项目结构

```
src/
├── components/          # 可复用组件
│   ├── Layout/         # 布局组件
│   └── UI/             # UI 组件
├── pages/              # 页面组件
│   ├── Dashboard.tsx   # 仪表板
│   ├── AgentDevelopment.tsx  # 智能体开发
│   ├── WorkflowEditor.tsx    # 工作流编辑器
│   ├── ChatTest.tsx    # 聊天测试
│   ├── Templates.tsx   # 模板中心
│   └── Settings.tsx    # 设置页面
├── App.tsx            # 应用主组件
├── App.css            # 全局样式
└── index.tsx          # 应用入口
```

## 主要页面

### 仪表板 (/)
- 显示系统概览和统计信息
- 快速访问最近的智能体和工作流

### 智能体开发 (/agents)
- 创建、编辑和管理智能体
- 配置模型参数和系统提示词
- 启停智能体服务

### 工作流编排 (/workflows)
- 可视化工作流编辑器
- 拖拽式节点创建和连接
- 节点配置和参数设置

### 聊天测试 (/chat)
- 智能体对话测试界面
- 实时消息交互
- 会话统计和管理

### 模板中心 (/templates)
- 浏览和搜索模板
- 模板预览功能
- 一键使用模板

### 系统设置 (/settings)
- 模型配置
- 界面设置
- 工作流参数

## 开发说明

### 添加新的节点类型
1. 在 `WorkflowEditor.tsx` 中的 `nodeTypes` 数组添加新类型
2. 在 `renderNodeConfig()` 函数中添加配置界面
3. 更新节点样式和图标

### 自定义主题
在 `App.tsx` 中修改 Material-UI 主题配置：

```typescript
const theme = createTheme({
  palette: {
    primary: {
      main: '#your-color',
    },
    // ... 其他配置
  },
});
```

## 注意事项

- 当前版本仅包含前端界面，不包含后端 API 集成
- 所有数据都存储在本地状态中，刷新页面会丢失数据
- 工作流执行功能为模拟实现

## 后续计划

- [ ] 集成后端 API
- [ ] 添加数据持久化
- [ ] 实现真实的工作流执行引擎
- [ ] 添加更多节点类型
- [ ] 支持工作流模板
- [ ] 添加用户认证和权限管理

## 许可证

MIT License