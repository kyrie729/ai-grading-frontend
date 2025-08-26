#!/bin/bash

# AI批阅系统前端部署脚本
# 使用方法: ./scripts/deploy.sh [staging|production]

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查参数
if [ $# -eq 0 ]; then
    log_error "请指定部署环境: staging 或 production"
    echo "使用方法: ./scripts/deploy.sh [staging|production]"
    exit 1
fi

ENVIRONMENT=$1

# 验证环境参数
if [ "$ENVIRONMENT" != "staging" ] && [ "$ENVIRONMENT" != "production" ]; then
    log_error "无效的环境参数: $ENVIRONMENT"
    echo "支持的环境: staging, production"
    exit 1
fi

log_info "开始部署到 $ENVIRONMENT 环境..."

# 检查Node.js版本
NODE_VERSION=$(node --version)
log_info "Node.js版本: $NODE_VERSION"

# 检查npm版本
NPM_VERSION=$(npm --version)
log_info "npm版本: $NPM_VERSION"

# 清理旧的构建文件
log_info "清理旧的构建文件..."
npm run clean

# 安装依赖
log_info "安装依赖..."
npm ci

# 运行代码检查
log_info "运行代码检查..."
npm run lint

# 运行类型检查
log_info "运行类型检查..."
npm run type-check

# 运行测试
log_info "运行单元测试..."
npm run test:unit

# 构建项目
log_info "构建项目 ($ENVIRONMENT 环境)..."
if [ "$ENVIRONMENT" = "staging" ]; then
    npm run build:staging
elif [ "$ENVIRONMENT" = "production" ]; then
    npm run build:prod
fi

# 检查构建结果
if [ ! -d "dist" ]; then
    log_error "构建失败，dist目录不存在"
    exit 1
fi

log_info "构建完成，文件大小统计:"
du -sh dist/*

# 压缩构建文件
log_info "压缩构建文件..."
tar -czf "dist-$ENVIRONMENT-$(date +%Y%m%d-%H%M%S).tar.gz" -C dist .

# 根据环境执行不同的部署逻辑
if [ "$ENVIRONMENT" = "staging" ]; then
    log_info "部署到预发布环境..."
    # 这里可以添加具体的预发布环境部署逻辑
    # 例如: rsync, scp, 或调用云服务API
    echo "# 预发布环境部署命令示例:"
    echo "# rsync -avz --delete dist/ user@staging-server:/var/www/ai-grading/"
    echo "# 或使用云服务CLI工具上传"
    
elif [ "$ENVIRONMENT" = "production" ]; then
    log_info "部署到生产环境..."
    # 生产环境部署前的额外检查
    log_warn "即将部署到生产环境，请确认:"
    echo "1. 代码已经过充分测试"
    echo "2. 数据库迁移已完成"
    echo "3. 相关服务已准备就绪"
    
    read -p "确认部署到生产环境? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        log_info "部署已取消"
        exit 0
    fi
    
    # 这里可以添加具体的生产环境部署逻辑
    echo "# 生产环境部署命令示例:"
    echo "# rsync -avz --delete dist/ user@prod-server:/var/www/ai-grading/"
    echo "# 或使用云服务CLI工具上传"
fi

log_info "部署脚本执行完成!"
log_info "请根据实际情况修改脚本中的部署命令"