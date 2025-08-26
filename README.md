# AI批阅系统前端

基于Vue 3 + TypeScript + Vite构建的AI批阅系统前端应用。

## 技术栈

- **框架**: Vue 3 (Composition API)
- **语言**: TypeScript 4.9+
- **构建工具**: Vite 6.0+
- **状态管理**: Pinia
- **路由管理**: Vue Router 4
- **UI组件库**: Element Plus
- **图表库**: ECharts 5 + Vue-ECharts
- **HTTP客户端**: Axios
- **样式预处理**: SCSS
- **代码规范**: ESLint + Prettier

## 项目结构

```
src/
├── api/                    # API接口定义
├── assets/                 # 静态资源
├── components/             # 公共组件
├── composables/           # 组合式函数
├── layouts/               # 布局组件
├── pages/                 # 页面组件
├── router/                # 路由配置
├── stores/                # Pinia状态管理
├── types/                 # TypeScript类型定义
├── utils/                 # 工具函数
└── main.ts               # 应用入口
```

## 功能模块

- **批量上传**: 支持拖拽上传多种格式文件
- **AI批改**: 智能批改和人工修改功能
- **报告导出**: 多格式报告生成和导出
- **数据分析**: 可视化图表和数据分析
- **智能建议**: 基于分析结果的智能建议

## 开发指南

### 环境要求

- Node.js >= 20.19.0 或 >= 22.12.0
- npm >= 8.0.0

### 安装依赖

```sh
npm install
```

### 开发环境运行

```sh
npm run dev
```

### 构建生产版本

```sh
npm run build
```

### 类型检查

```sh
npm run type-check
```

### 代码检查和格式化

```sh
npm run lint
npm run format
```

### 运行单元测试

```sh
npm run test:unit
```

## 环境配置

项目支持多环境配置，通过环境变量文件进行配置：

- `.env` - 通用配置
- `.env.development` - 开发环境配置
- `.env.production` - 生产环境配置

主要配置项：

- `VITE_API_BASE_URL` - API基础URL
- `VITE_USE_MOCK_DATA` - 是否使用模拟数据
- `VITE_UPLOAD_MAX_SIZE` - 文件上传最大大小
- `VITE_SUPPORTED_FORMATS` - 支持的文件格式
- `VITE_ENABLE_MOCK` - 是否启用Mock数据
- `VITE_ENABLE_PERFORMANCE_MONITORING` - 是否启用性能监控

## API配置说明

### 模拟数据模式

项目默认使用模拟数据，无需后端服务即可运行：

```bash
# 开发环境默认启用模拟数据
VITE_USE_MOCK_DATA=true
```

### 真实API模式

要连接真实后端API，请：

1. 修改环境变量：
```bash
VITE_USE_MOCK_DATA=false
VITE_API_BASE_URL=https://your-api-domain.com/api
```

2. 确保后端实现了必需的API端点（详见 [API_CONFIGURATION.md](./API_CONFIGURATION.md)）

### 自动降级

系统具有自动降级机制：
- 当API请求失败时，自动使用模拟数据
- 确保应用在任何情况下都能正常运行
- 在控制台输出相应的警告信息

详细的API配置说明请参考：[API_CONFIGURATION.md](./API_CONFIGURATION.md)

## 开发规范

- 使用TypeScript进行类型检查
- 遵循ESLint和Prettier代码规范
- 使用Composition API编写组件
- 统一使用Pinia进行状态管理
- API接口统一封装在api目录下
- 公共工具函数放在utils目录下
