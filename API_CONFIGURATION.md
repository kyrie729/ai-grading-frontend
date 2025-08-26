# API 配置说明

## 概述

本项目支持模拟数据和真实API两种模式，可以通过环境变量进行配置。当后端服务不可用时，系统会自动降级到模拟数据模式。

## 环境配置

### 开发环境 (.env.development)

```bash
# API基础URL
VITE_API_BASE_URL=http://localhost:3000/api

# 是否启用模拟数据
VITE_USE_MOCK_DATA=true

# 其他功能开关
VITE_ENABLE_MOCK=true
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_ERROR_REPORTING=false
VITE_ENABLE_PERFORMANCE_MONITORING=false
```

### 生产环境 (.env.production)

```bash
# API基础URL - 替换为实际的后端服务地址
VITE_API_BASE_URL=https://your-api-domain.com/api

# 生产环境关闭模拟数据
VITE_USE_MOCK_DATA=false

# 生产环境功能开关
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_ERROR_REPORTING=true
VITE_ENABLE_PERFORMANCE_MONITORING=true
```

## API 端点说明

### 分析数据相关

| 端点 | 方法 | 说明 | 模拟数据位置 |
|------|------|------|-------------|
| `/api/analytics/data` | GET | 获取分析数据 | `src/mock/analytics.ts` |
| `/api/analytics/classes` | GET | 获取班级列表 | `src/mock/analytics.ts` |
| `/api/analytics/assignment-types` | GET | 获取作业类型 | `src/mock/analytics.ts` |
| `/api/analytics/comparison` | POST | 获取对比数据 | 待实现 |
| `/api/analytics/export` | POST | 导出数据 | 待实现 |

### 请求参数格式

#### 获取分析数据 (GET /api/analytics/data)

```typescript
interface AnalyticsParams {
  timeRange: {
    start: string // ISO 8601 格式
    end: string   // ISO 8601 格式
  }
  classIds?: string[]
  assignmentTypes?: string[]
  includeKnowledgePoints?: boolean
  includeErrorAnalysis?: boolean
  includeTrends?: boolean
}
```

#### 响应数据格式

```typescript
interface AnalyticsData {
  overview: {
    totalAssignments: number
    totalStudents: number
    averageScore: number
    completionRate: number
  }
  scoreDistribution: Array<{
    range: string
    count: number
    percentage: number
  }>
  trends: {
    daily: Array<{
      date: string
      assignments: number
      avgScore: number
    }>
    weekly: Array<{
      week: string
      assignments: number
      avgScore: number
    }>
  }
  knowledgePoints: Array<{
    id: string
    name: string
    subject: string
    totalQuestions: number
    correctRate: number
    difficulty: 'easy' | 'medium' | 'hard'
    commonErrors: Array<{
      error: string
      count: number
      percentage: number
    }>
  }>
  errorAnalysis: {
    topErrors: Array<{
      id: string
      type: string
      count: number
      percentage: number
      subjects: string[]
      trend: 'increasing' | 'decreasing' | 'stable'
    }>
    errorTrends: Array<{
      date: string
      errors: number
    }>
  }
  classPerformance: Array<{
    classId: string
    className: string
    avgScore: number
    completionRate: number
    topStudents: number
    improvementRate: number
  }>
}
```

## 如何切换到真实API

### 1. 更新环境变量

修改 `.env.development` 或 `.env.production` 文件：

```bash
# 设置为false以使用真实API
VITE_USE_MOCK_DATA=false

# 更新API基础URL为实际后端地址
VITE_API_BASE_URL=https://your-backend-api.com/api
```

### 2. 后端API实现要求

后端需要实现以下API端点，并返回符合上述格式的数据：

#### 必需端点

1. **GET /api/analytics/data**
   - 查询参数：timeRange, classIds, assignmentTypes等
   - 返回：完整的分析数据

2. **GET /api/analytics/classes**
   - 返回：班级列表

3. **GET /api/analytics/assignment-types**
   - 返回：作业类型列表

#### 可选端点

1. **POST /api/analytics/comparison**
   - 用于对比分析

2. **POST /api/analytics/export**
   - 用于数据导出

### 3. 错误处理

系统已实现自动降级机制：
- 当API请求失败时，自动使用模拟数据
- 在控制台输出警告信息
- 用户界面正常显示，不会出现错误页面

### 4. 认证配置

如果后端需要认证，请确保：

1. 登录后将token存储在localStorage中：
```javascript
localStorage.setItem('token', 'your-jwt-token')
```

2. HTTP客户端会自动在请求头中添加Authorization字段：
```
Authorization: Bearer your-jwt-token
```

## 开发调试

### 查看网络请求

1. 打开浏览器开发者工具
2. 切换到Network标签
3. 筛选XHR/Fetch请求
4. 查看API请求和响应

### 模拟数据修改

模拟数据位于 `src/mock/analytics.ts`，可以根据需要修改：

```typescript
// 添加新的班级
export const mockClasses = [
  // ... 现有数据
  { id: '6', name: '高三(1)班', studentCount: 35 }
]

// 修改分析数据
export const mockAnalyticsData = {
  overview: {
    totalAssignments: 120, // 修改总作业数
    // ... 其他字段
  }
  // ... 其他数据
}
```

### 性能监控

系统包含性能监控功能，可以通过环境变量启用：

```bash
VITE_ENABLE_PERFORMANCE_MONITORING=true
```

启用后会监控：
- API请求性能
- 页面加载时间
- 内存使用情况
- 网络状态

## 部署注意事项

### 1. 环境变量

确保生产环境正确配置：
- `VITE_USE_MOCK_DATA=false`
- `VITE_API_BASE_URL` 指向正确的后端地址

### 2. CORS配置

后端需要配置CORS以允许前端域名访问：

```javascript
// Express.js 示例
app.use(cors({
  origin: ['https://your-frontend-domain.com'],
  credentials: true
}))
```

### 3. HTTPS配置

生产环境建议使用HTTPS：
- 前端部署到支持HTTPS的服务器
- 后端API也使用HTTPS
- 更新 `VITE_API_BASE_URL` 为https地址

## 故障排除

### 常见问题

1. **API请求失败**
   - 检查网络连接
   - 确认后端服务是否运行
   - 检查API地址是否正确
   - 查看浏览器控制台错误信息

2. **认证失败**
   - 检查token是否有效
   - 确认token格式是否正确
   - 检查后端认证逻辑

3. **数据格式错误**
   - 对比API响应格式与接口定义
   - 检查TypeScript类型定义
   - 确认数据转换逻辑

### 日志查看

系统会在控制台输出详细日志：
- API请求状态
- 错误信息
- 性能指标
- 降级提示

## 联系支持

如有问题，请提供以下信息：
- 错误截图
- 浏览器控制台日志
- 网络请求详情
- 环境配置信息