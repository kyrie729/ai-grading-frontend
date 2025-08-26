# AI批阅系统前端部署脚本 (PowerShell版本)
# 使用方法: .\scripts\deploy.ps1 -Environment [staging|production]

param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("staging", "production")]
    [string]$Environment
)

# 颜色函数
function Write-ColorOutput($ForegroundColor) {
    $fc = $host.UI.RawUI.ForegroundColor
    $host.UI.RawUI.ForegroundColor = $ForegroundColor
    if ($args) {
        Write-Output $args
    }
    $host.UI.RawUI.ForegroundColor = $fc
}

function Write-Info($message) {
    Write-ColorOutput Green "[INFO] $message"
}

function Write-Warn($message) {
    Write-ColorOutput Yellow "[WARN] $message"
}

function Write-Error($message) {
    Write-ColorOutput Red "[ERROR] $message"
}

try {
    Write-Info "开始部署到 $Environment 环境..."

    # 检查Node.js版本
    $nodeVersion = node --version
    Write-Info "Node.js版本: $nodeVersion"

    # 检查npm版本
    $npmVersion = npm --version
    Write-Info "npm版本: $npmVersion"

    # 清理旧的构建文件
    Write-Info "清理旧的构建文件..."
    npm run clean

    # 安装依赖
    Write-Info "安装依赖..."
    npm ci

    # 运行代码检查
    Write-Info "运行代码检查..."
    npm run lint

    # 运行类型检查
    Write-Info "运行类型检查..."
    npm run type-check

    # 运行测试
    Write-Info "运行单元测试..."
    npm run test:unit

    # 构建项目
    Write-Info "构建项目 ($Environment 环境)..."
    switch ($Environment) {
        "staging" { npm run build:staging }
        "production" { npm run build:prod }
    }

    # 检查构建结果
    if (!(Test-Path "dist")) {
        Write-Error "构建失败，dist目录不存在"
        exit 1
    }

    Write-Info "构建完成，检查构建文件..."
    Get-ChildItem -Path "dist" -Recurse | Measure-Object -Property Length -Sum | ForEach-Object {
        Write-Info "总文件大小: $([math]::Round($_.Sum / 1MB, 2)) MB"
    }

    # 创建压缩包
    $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $archiveName = "dist-$Environment-$timestamp.zip"
    Write-Info "创建压缩包: $archiveName"
    Compress-Archive -Path "dist\*" -DestinationPath $archiveName -Force

    # 根据环境执行不同的部署逻辑
    switch ($Environment) {
        "staging" {
            Write-Info "部署到预发布环境..."
            Write-Host "# 预发布环境部署命令示例:"
            Write-Host "# 使用SCP或云服务CLI工具上传文件"
            Write-Host "# 例如: aws s3 sync dist/ s3://staging-bucket/ --delete"
        }
        "production" {
            Write-Info "部署到生产环境..."
            Write-Warn "即将部署到生产环境，请确认:"
            Write-Host "1. 代码已经过充分测试"
            Write-Host "2. 数据库迁移已完成"
            Write-Host "3. 相关服务已准备就绪"
            
            $confirmation = Read-Host "确认部署到生产环境? (y/N)"
            if ($confirmation -ne "y" -and $confirmation -ne "Y") {
                Write-Info "部署已取消"
                exit 0
            }
            
            Write-Host "# 生产环境部署命令示例:"
            Write-Host "# 使用SCP或云服务CLI工具上传文件"
            Write-Host "# 例如: aws s3 sync dist/ s3://production-bucket/ --delete"
        }
    }

    Write-Info "部署脚本执行完成!"
    Write-Info "请根据实际情况修改脚本中的部署命令"

} catch {
    Write-Error "部署过程中发生错误: $($_.Exception.Message)"
    exit 1
}