# 部署脚本说明

## 脚本列表

### 1. deploy.sh (Linux/macOS)
用于Linux和macOS系统的部署脚本。

**使用方法:**
```bash
# 给脚本添加执行权限
chmod +x scripts/deploy.sh

# 部署到预发布环境
./scripts/deploy.sh staging

# 部署到生产环境
./scripts/deploy.sh production
```

### 2. deploy.ps1 (Windows)
用于Windows系统的PowerShell部署脚本。

**使用方法:**
```powershell
# 部署到预发布环境
.\scripts\deploy.ps1 -Environment staging

# 部署到生产环境
.\scripts\deploy.ps1 -Environment production
```

### 3. docker-entrypoint.sh
Docker容器启动脚本，用于容器化部署。

**使用方法:**
```bash
# 给脚本添加执行权限
chmod +x scripts/docker-entrypoint.sh

# 在Dockerfile中使用
COPY scripts/docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh
ENTRYPOINT ["/docker-entrypoint.sh"]
```

### 4. analyze-bundle.js
Bundle分析脚本，用于分析构建产物。

**使用方法:**
```bash
# 运行分析
node scripts/analyze-bundle.js

# 或使用npm脚本
npm run analyze
```

## 注意事项

1. 在Linux/macOS系统中，需要给shell脚本添加执行权限
2. 在Windows系统中，可能需要设置PowerShell执行策略
3. 部署前请确保已安装所需的依赖和工具
4. 生产环境部署前会有确认提示，请仔细检查

## 自定义部署

脚本中的部署命令是示例，请根据实际的部署环境修改：

- 修改服务器地址和路径
- 配置云服务CLI工具
- 添加自定义的部署步骤