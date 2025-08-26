# AI 批阅系统前端测试文档

## 测试概述

本项目采用 Vitest 作为测试框架，配合 Vue Test Utils 进行 Vue 组件测试。测试覆盖了单元测试、集成测试和端到端测试。

## 测试结构

```
src/__tests__/
├── setup.ts                    # 测试环境配置
├── components/                  # 组件测试
│   ├── FileUploader.spec.ts    # 文件上传组件测试
│   └── ProgressBar.spec.ts     # 进度条组件测试
├── composables/                 # 组合式函数测试
│   └── useErrorHandler.spec.ts # 错误处理测试
├── stores/                      # 状态管理测试
│   ├── upload.spec.ts          # 上传状态测试
│   └── grading.spec.ts         # 批改状态测试
├── utils/                       # 工具函数测试
│   └── validation.spec.ts      # 验证工具测试
├── api/                         # API 接口测试
│   └── upload.spec.ts          # 上传 API 测试
└── e2e/                         # 端到端测试
    └── upload-flow.spec.ts     # 上传流程测试
```

## 测试配置

### Vitest 配置 (vitest.config.ts)

- **测试环境**: jsdom (模拟浏览器环境)
- **覆盖率工具**: v8
- **覆盖率阈值**: 70% (分支、函数、行、语句)
- **测试设置文件**: `src/__tests__/setup.ts`

### 测试设置 (setup.ts)

模拟了以下浏览器 API：
- `matchMedia`
- `ResizeObserver`
- `IntersectionObserver`
- `URL.createObjectURL`
- `File` 和 `FileReader`
- `localStorage` 和 `sessionStorage`
- `WebSocket`
- `performance` API

## 测试类型

### 1. 单元测试

#### 组件测试
- **FileUploader**: 文件上传组件的完整测试
  - 渲染测试
  - 文件选择和拖拽
  - 文件验证
  - 事件处理
  - 错误处理

- **ProgressBar**: 进度条组件测试
  - 不同状态和尺寸
  - 动画效果
  - 可访问性
  - 响应式设计

#### 工具函数测试
- **validation.ts**: 数据验证工具
  - 邮箱、手机号、身份证验证
  - 密码强度检测
  - 表单验证
  - 数据清理

#### 组合式函数测试
- **useErrorHandler**: 错误处理逻辑
  - 不同类型错误处理
  - API 错误处理
  - 重试机制
  - 通知显示

### 2. 集成测试

#### 状态管理测试
- **Upload Store**: 上传状态管理
  - 作业创建
  - 文件上传
  - 进度跟踪
  - 错误处理

- **Grading Store**: 批改状态管理
  - 批改流程
  - 结果管理
  - 实时更新
  - 数据导出

#### API 接口测试
- **Upload API**: 上传相关接口
  - 文件上传
  - 进度查询
  - 错误处理
  - 网络异常

### 3. 端到端测试

#### 用户流程测试
- **Upload Flow**: 完整上传流程
  - 作业创建
  - 文件上传
  - 标准答案上传
  - 导航流程
  - 错误恢复

## 运行测试

### 基本命令

```bash
# 运行所有测试
npm run test:unit

# 监听模式运行测试
npm run test:unit:watch

# 生成覆盖率报告
npm run test:coverage

# 运行测试 UI
npm run test:ui
```

### 测试过滤

```bash
# 运行特定文件的测试
npx vitest FileUploader.spec.ts

# 运行特定测试套件
npx vitest --grep "FileUploader"

# 运行特定测试用例
npx vitest --grep "uploads files successfully"
```

## 测试最佳实践

### 1. 测试命名
- 使用描述性的测试名称
- 遵循 "should do something when condition" 格式
- 使用中文描述业务逻辑

### 2. 测试结构
- 使用 `describe` 组织相关测试
- 使用 `beforeEach` 设置测试环境
- 使用 `afterEach` 清理测试状态

### 3. 模拟和存根
- 模拟外部依赖 (API、第三方库)
- 使用 `vi.fn()` 创建模拟函数
- 使用 `vi.mock()` 模拟模块

### 4. 断言
- 使用具体的断言方法
- 测试正面和负面情况
- 验证副作用和状态变化

## 覆盖率报告

测试覆盖率报告生成在 `coverage/` 目录：
- `coverage/index.html`: HTML 格式报告
- `coverage/coverage-final.json`: JSON 格式数据
- `coverage/lcov.info`: LCOV 格式数据

### 覆盖率目标
- **分支覆盖率**: ≥ 70%
- **函数覆盖率**: ≥ 70%
- **行覆盖率**: ≥ 70%
- **语句覆盖率**: ≥ 70%

## 持续集成

测试在以下情况下自动运行：
- 代码提交时 (pre-commit hook)
- Pull Request 创建时
- 主分支合并时

## 故障排除

### 常见问题

1. **模拟失效**
   - 检查模拟路径是否正确
   - 确保在测试前清理模拟状态

2. **异步测试失败**
   - 使用 `await` 等待异步操作
   - 使用 `vi.waitFor()` 等待条件满足

3. **DOM 操作失败**
   - 确保使用 jsdom 环境
   - 检查元素选择器是否正确

4. **类型错误**
   - 更新 TypeScript 类型定义
   - 检查模拟对象的类型

### 调试技巧

1. **使用 console.log**
   ```typescript
   it('should debug test', () => {
     console.log(wrapper.html()) // 查看组件 HTML
     console.log(store.$state)   // 查看状态
   })
   ```

2. **使用 screen.debug()**
   ```typescript
   import { screen } from '@testing-library/vue'
   
   it('should debug with testing library', () => {
     screen.debug() // 打印当前 DOM
   })
   ```

3. **使用测试 UI**
   ```bash
   npm run test:ui
   ```

## 测试数据

### 模拟数据
测试中使用的模拟数据应该：
- 反映真实业务场景
- 包含边界情况
- 易于理解和维护

### 测试工厂
创建测试数据的工厂函数：

```typescript
// test-utils/factories.ts
export const createMockAssignment = (overrides = {}) => ({
  id: 'test-assignment-1',
  title: 'Test Assignment',
  type: AssignmentType.HOMEWORK,
  status: AssignmentStatus.UPLOADING,
  createdAt: new Date(),
  ...overrides
})
```

## 性能测试

### 组件性能
- 测试组件渲染时间
- 验证不必要的重新渲染
- 检查内存泄漏

### 状态管理性能
- 测试大数据集处理
- 验证状态更新效率
- 检查订阅和取消订阅

## 可访问性测试

使用 `@testing-library/jest-dom` 进行可访问性测试：

```typescript
import { axe, toHaveNoViolations } from 'jest-axe'

expect.extend(toHaveNoViolations)

it('should be accessible', async () => {
  const { container } = render(Component)
  const results = await axe(container)
  expect(results).toHaveNoViolations()
})
```

## 测试维护

### 定期维护
- 更新过时的测试
- 重构重复的测试代码
- 优化测试性能

### 测试审查
- 代码审查时检查测试质量
- 确保新功能有对应测试
- 验证测试覆盖率

## 参考资源

- [Vitest 官方文档](https://vitest.dev/)
- [Vue Test Utils 文档](https://test-utils.vuejs.org/)
- [Testing Library Vue](https://testing-library.com/docs/vue-testing-library/intro/)
- [Jest DOM 匹配器](https://github.com/testing-library/jest-dom)