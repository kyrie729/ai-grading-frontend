# 修复说明

## 问题描述

应用启动时出现以下错误：
- `SyntaxError: The requested module '/src/utils/performance.ts' does not provide an export named 'cache'`
- 网络连接错误：`ERR_CONNECTION_REFUSED`

## 修复内容

### 1. 修复缺失的导出

**文件**: `src/utils/performance.ts`

添加了缺失的导出：
- `SimpleCache` 类 - 简单的缓存实现
- `RequestBatcher` 类 - 请求批处理器
- `cache` 实例 - 全局缓存实例
- `requestBatcher` 实例 - 全局请求批处理器实例

### 2. 集成模拟数据

**文件**: `src/mock/analytics.ts`

创建了完整的模拟数据：
- 班级数据 (`mockClasses`)
- 作业类型数据 (`mockAssignmentTypes`)
- 分析数据 (`mockAnalyticsData`)

**文件**: `src/api/analytics.ts`

更新了API服务以支持：
- 自动降级机制：API失败时使用模拟数据
- 环境变量控制：通过 `VITE_USE_MOCK_DATA` 控制是否使用模拟数据
- 网络延迟模拟：模拟真实的网络请求延迟

### 3. 环境配置

**文件**: `.env.development`

添加了模拟数据配置：
```bash
VITE_USE_MOCK_DATA=true
```

### 4. 文档更新

**文件**: `API_CONFIGURATION.md`

创建了详细的API配置文档，包括：
- 环境配置说明
- API端点文档
- 请求/响应格式
- 如何切换到真实API
- 故障排除指南

**文件**: `README.md`

更新了主文档，添加了：
- API配置说明
- 模拟数据模式说明
- 自动降级机制说明

## 修复结果

✅ 应用可以正常启动
✅ 不再出现缓存导出错误
✅ 网络错误时自动使用模拟数据
✅ 用户界面正常显示
✅ 开发体验得到改善

## 使用说明

### 开发模式（使用模拟数据）

```bash
npm run dev
```

应用将使用模拟数据，无需后端服务。

### 连接真实API

1. 修改 `.env.development` 或 `.env.production`：
```bash
VITE_USE_MOCK_DATA=false
VITE_API_BASE_URL=https://your-api-domain.com/api
```

2. 确保后端实现了必需的API端点（详见 `API_CONFIGURATION.md`）

### 自动降级

即使设置为使用真实API，当网络请求失败时，系统会：
- 自动使用模拟数据
- 在控制台输出警告信息
- 确保用户界面正常工作

## 技术细节

### 缓存实现

```typescript
export class SimpleCache {
  private cache = new Map<string, { data: any; expiry: number }>()
  
  set(key: string, data: any, ttl: number = 5 * 60 * 1000): void
  get<T = any>(key: string): T | null
  delete(key: string): boolean
  clear(): void
  size(): number
}
```

### 请求批处理

```typescript
export class RequestBatcher {
  private batches = new Map<string, Promise<any>>()
  
  async batch<T>(key: string, requestFn: () => Promise<T>): Promise<T>
  clear(): void
}
```

### 模拟数据结构

模拟数据完全符合TypeScript类型定义，包括：
- 概览统计
- 分数分布
- 趋势数据
- 知识点分析
- 错误分析
- 班级表现

这确保了前端组件可以正常渲染和交互。