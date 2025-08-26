#!/bin/sh

# AI批阅系统前端 Docker入口脚本

set -e

# 环境变量替换函数
replace_env_vars() {
    local file="$1"
    if [ -f "$file" ]; then
        echo "替换 $file 中的环境变量..."
        
        # 替换API_BASE_URL
        if [ -n "$API_BASE_URL" ]; then
            sed -i "s|http://backend:3000|$API_BASE_URL|g" "$file"
        fi
        
        # 替换CDN_BASE_URL
        if [ -n "$CDN_BASE_URL" ]; then
            sed -i "s|/assets/|$CDN_BASE_URL/assets/|g" "$file"
        fi
    fi
}

# 替换nginx配置中的环境变量
replace_env_vars "/etc/nginx/conf.d/default.conf"

# 替换HTML文件中的环境变量占位符
if [ -f "/usr/share/nginx/html/index.html" ]; then
    echo "替换HTML文件中的环境变量..."
    
    # 替换API基础URL
    if [ -n "$VITE_API_BASE_URL" ]; then
        sed -i "s|__VITE_API_BASE_URL__|$VITE_API_BASE_URL|g" /usr/share/nginx/html/index.html
    fi
    
    # 替换CDN基础URL
    if [ -n "$VITE_CDN_BASE_URL" ]; then
        sed -i "s|__VITE_CDN_BASE_URL__|$VITE_CDN_BASE_URL|g" /usr/share/nginx/html/index.html
    fi
    
    # 替换应用标题
    if [ -n "$VITE_APP_TITLE" ]; then
        sed -i "s|__VITE_APP_TITLE__|$VITE_APP_TITLE|g" /usr/share/nginx/html/index.html
    fi
fi

# 创建必要的目录
mkdir -p /var/cache/nginx
mkdir -p /var/log/nginx

# 设置权限
chown -R nginx:nginx /var/cache/nginx
chown -R nginx:nginx /var/log/nginx
chown -R nginx:nginx /usr/share/nginx/html

# 测试nginx配置
echo "测试Nginx配置..."
nginx -t

echo "启动应用..."
exec "$@"