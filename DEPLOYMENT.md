# AI批阅系统前端部署文档

## 概述

本文档描述了AI批阅系统前端的部署流程和配置说明。

## 环境要求

### 开发环境
- Node.js 20.19.0+ 或 22.12.0+
- npm 9.0+
- Git

### 生产环境
- Docker 20.0+
- Docker Compose 2.0+
- Nginx 1.20+ (如果不使用Docker)

## 环境配置

### 环境变量说明

| 变量名 | 描述 | 开发环境 | 预发布环境 | 生产环境 |
|--------|------|----------|------------|----------|
| `VITE_API_BASE_URL` | API基础URL | `http://localhost:3000/api` | `https://staging-api.ai-grading.com/api` | `https://api.ai-grading.com/api` |
| `VITE_CDN_BASE_URL` | CDN基础URL | - | `https://cdn-staging.ai-grading.com` | `https://cdn.ai-grading.com` |
| `VITE_APP_TITLE` | 应用标题 | `AI批阅系统` | `AI批阅系统 (预发布)` | `AI批阅系统` |
| `VITE_APP_ENV` | 应用环境 | `development` | `staging` | `production` |
| `VITE_ENABLE_MOCK` | 启用Mock数据 | `true` | `false` | `false` |
| `VITE_ENABLE_ANALYTICS` | 启用分析 | `false` | `true` | `true` |

### 环境文件

- `.env` - 基础配置
- `.env.development` - 开发环境配置
- `.env.staging` - 预发布环境配置
- `.env.production` - 生产环境配置

## 构建和部署

### 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建开发版本
npm run build:dev
```

### 预发布环境部署

#### 方式1: 使用部署脚本

```bash
# Linux/macOS
./scripts/deploy.sh staging

# Windows
.\scripts\deploy.ps1 -Environment staging
```

#### 方式2: 使用Docker

```bash
# 构建镜像
docker-compose -f docker-compose.staging.yml build

# 启动服务
docker-compose -f docker-compose.staging.yml up -d

# 查看日志
docker-compose -f docker-compose.staging.yml logs -f
```

#### 方式3: 手动部署

```bash
# 构建项目
npm run build:staging

# 上传到服务器
rsync -avz --delete dist/ user@staging-server:/var/www/ai-grading/

# 重启Nginx
ssh user@staging-server "sudo systemctl reload nginx"
```

### 生产环境部署

#### 方式1: 使用部署脚本

```bash
# Linux/macOS
./scripts/deploy.sh production

# Windows
.\scripts\deploy.ps1 -Environment production
```

#### 方式2: 使用Docker

```bash
# 构建生产镜像
docker build -t ai-grading-frontend:latest --build-arg BUILD_ENV=production .

# 运行容器
docker run -d \
  --name ai-grading-frontend \
  -p 80:80 \
  -e VITE_API_BASE_URL=https://api.ai-grading.com/api \
  -e VITE_CDN_BASE_URL=https://cdn.ai-grading.com \
  ai-grading-frontend:latest
```

#### 方式3: 云服务部署

##### AWS S3 + CloudFront

```bash
# 构建项目
npm run build:prod

# 同步到S3
aws s3 sync dist/ s3://ai-grading-frontend-bucket/ --delete

# 清除CloudFront缓存
aws cloudfront create-invalidation --distribution-id E1234567890 --paths "/*"
```

##### 阿里云OSS + CDN

```bash
# 构建项目
npm run build:prod

# 上传到OSS
ossutil cp -r dist/ oss://ai-grading-frontend-bucket/ --update
```

## Nginx配置

### 基础配置

```nginx
server {
    listen 80;
    server_name ai-grading.com;
    root /var/www/ai-grading;
    index index.html;

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # SPA路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API代理
    location /api/ {
        proxy_pass http://backend:3000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### HTTPS配置

```nginx
server {
    listen 443 ssl http2;
    server_name ai-grading.com;
    
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    # SSL配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    
    # 其他配置...
}

# HTTP重定向到HTTPS
server {
    listen 80;
    server_name ai-grading.com;
    return 301 https://$server_name$request_uri;
}
```

## 性能优化

### 构建优化

1. **代码分割**: 已配置路由级别的懒加载
2. **资源压缩**: 使用Terser压缩JavaScript，cssnano压缩CSS
3. **Tree Shaking**: 自动移除未使用的代码
4. **Bundle分析**: 使用 `npm run analyze` 分析包大小

### 缓存策略

1. **静态资源**: 1年缓存，使用文件hash
2. **HTML文件**: 1小时缓存，必须重新验证
3. **API数据**: 使用Service Worker缓存
4. **CDN缓存**: 静态资源使用CDN分发

### 监控和日志

#### 应用监控

```javascript
// 性能监控
if (import.meta.env.VITE_ENABLE_PERFORMANCE_MONITORING === 'true') {
  // 集成性能监控工具
  // 例如: Sentry, DataDog, New Relic
}

// 错误监控
if (import.meta.env.VITE_ENABLE_ERROR_REPORTING === 'true') {
  // 集成错误报告工具
}
```

#### 服务器监控

```bash
# 查看Nginx访问日志
tail -f /var/log/nginx/access.log

# 查看Nginx错误日志
tail -f /var/log/nginx/error.log

# 查看Docker容器日志
docker logs -f ai-grading-frontend
```

## 故障排除

### 常见问题

1. **构建失败**
   - 检查Node.js版本是否符合要求
   - 清除node_modules重新安装依赖
   - 检查TypeScript类型错误

2. **部署后页面空白**
   - 检查构建文件是否正确生成
   - 检查Nginx配置是否正确
   - 查看浏览器控制台错误信息

3. **API请求失败**
   - 检查环境变量配置
   - 检查Nginx代理配置
   - 检查后端服务是否正常

4. **静态资源加载失败**
   - 检查CDN配置
   - 检查文件路径是否正确
   - 检查缓存策略

### 日志分析

```bash
# 分析访问日志
awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -nr | head -10

# 分析错误日志
grep "error" /var/log/nginx/error.log | tail -20

# 分析响应时间
awk '{print $NF}' /var/log/nginx/access.log | sort -n | tail -10
```

## 安全配置

### 安全头配置

```nginx
# 安全头
add_header X-Frame-Options DENY;
add_header X-Content-Type-Options nosniff;
add_header X-XSS-Protection "1; mode=block";
add_header Referrer-Policy "strict-origin-when-cross-origin";
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';";
```

### 访问控制

```nginx
# 限制访问频率
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

location /api/ {
    limit_req zone=api burst=20 nodelay;
    # 其他配置...
}
```

## 备份和恢复

### 备份策略

1. **代码备份**: 使用Git版本控制
2. **构建产物备份**: 定期备份dist目录
3. **配置文件备份**: 备份Nginx配置和环境变量

### 回滚流程

```bash
# 快速回滚到上一个版本
docker tag ai-grading-frontend:latest ai-grading-frontend:backup
docker pull ai-grading-frontend:previous
docker tag ai-grading-frontend:previous ai-grading-frontend:latest
docker-compose up -d
```

## 联系信息

如有部署相关问题，请联系开发团队。