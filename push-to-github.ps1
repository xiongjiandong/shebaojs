# 五险一金计算器 - GitHub推送脚本 (PowerShell版本)
# 安全说明：此脚本不会存储您的GitHub凭据，所有输入仅用于当前会话

Write-Host "🚀 五险一金计算器 - GitHub推送自动化脚本" -ForegroundColor Green
Write-Host "=========================================="
Write-Host ""

# 检查是否在项目根目录
if (-not (Test-Path "package.json")) {
    Write-Host "❌ 错误：请在项目根目录执行此脚本" -ForegroundColor Red
    Write-Host "   当前目录：$((Get-Location).Path)" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ 项目目录验证通过" -ForegroundColor Green
Write-Host ""

# 显示当前Git状态
Write-Host "📊 当前Git状态：" -ForegroundColor Cyan
git status --short
Write-Host ""

# 检查是否有未提交的更改
$changes = git status --porcelain
if ($changes) {
    Write-Host "⚠️  检测到未提交的更改，建议先提交更改" -ForegroundColor Yellow
    $confirm = Read-Host "是否现在提交更改？(y/n, 默认y)"
    if ($confirm -eq "y" -or $confirm -eq "" -or $confirm -eq "Y") {
        git add -A
        git commit -m "GitHub推送前的代码更新 $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
        if ($LASTEXITCODE -ne 0) {
            Write-Host "提交可能失败或无需提交" -ForegroundColor Yellow
        }
    }
}

Write-Host ""
Write-Host "📝 GitHub仓库配置" -ForegroundColor Cyan
Write-Host "-----------------"

# 获取GitHub信息
$githubUser = Read-Host "请输入GitHub用户名"
while ([string]::IsNullOrWhiteSpace($githubUser)) {
    $githubUser = Read-Host "用户名不能为空，请重新输入"
}

$repoName = Read-Host "请输入仓库名称（默认: shebaojs）"
if ([string]::IsNullOrWhiteSpace($repoName)) { $repoName = "shebaojs" }

$repoDesc = Read-Host "请输入仓库描述（默认: 五险一金计算器Web应用）"
if ([string]::IsNullOrWhiteSpace($repoDesc)) { $repoDesc = "五险一金计算器Web应用" }

$visibility = Read-Host "仓库可见性 (1)公开 或 (2)私有？(默认1)"
switch ($visibility) {
    "2" { $visibility = "private" }
    "private" { $visibility = "private" }
    "Private" { $visibility = "private" }
    default { $visibility = "public" }
}

Write-Host ""
Write-Host "📡 配置Git远程仓库..." -ForegroundColor Cyan

# 清理现有远程仓库
git remote remove origin 2>$null

# 设置新的远程仓库
$githubRepoUrl = "https://github.com/$githubUser/$repoName.git"
git remote add origin $githubRepoUrl

Write-Host "✅ 远程仓库设置为: $githubRepoUrl" -ForegroundColor Green
Write-Host ""

# 检查是否需要创建仓库
Write-Host "🔍 检查GitHub仓库是否存在..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "https://github.com/$githubUser/$repoName" -Method Head -ErrorAction SilentlyContinue
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ 仓库已存在，跳过创建步骤" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  仓库不存在，需要创建..." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "请按照以下步骤手动创建仓库：" -ForegroundColor Yellow
    Write-Host "1. 访问 https://github.com/new" -ForegroundColor White
    Write-Host "2. 填写仓库信息：" -ForegroundColor White
    Write-Host "   - Repository name: $repoName" -ForegroundColor White
    Write-Host "   - Description: $repoDesc" -ForegroundColor White
    Write-Host "   - Visibility: $visibility" -ForegroundColor White
    Write-Host "3. 重要：不要勾选 'Initialize with README'" -ForegroundColor Red
    Write-Host "4. 点击 'Create repository'" -ForegroundColor White
    Write-Host ""
    Read-Host "按回车键继续（创建完成后）..."
}

Write-Host ""
Write-Host "📤 推送代码到GitHub..." -ForegroundColor Cyan

# 确保使用main分支
git branch -M main 2>$null

# 推送代码
Write-Host "正在推送代码到 origin/main..." -ForegroundColor Cyan
git push -u origin main
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ 代码推送成功！" -ForegroundColor Green
    Write-Host ""
    Write-Host "🎉 部署完成！" -ForegroundColor Green
    Write-Host "🌐 仓库地址: https://github.com/$githubUser/$repoName" -ForegroundColor Blue
    Write-Host ""
    Write-Host "🚀 下一步操作：" -ForegroundColor Cyan
    Write-Host "1. 访问仓库: https://github.com/$githubUser/$repoName" -ForegroundColor White
    Write-Host "2. 如需部署到Vercel: https://vercel.com/new" -ForegroundColor White
    Write-Host "3. 或部署到GitHub Pages:" -ForegroundColor White
    Write-Host "   - Settings → Pages → Build and deployment" -ForegroundColor White
    Write-Host "   - Source: Deploy from a branch" -ForegroundColor White
    Write-Host "   - Branch: main, Folder: / (root)" -ForegroundColor White
    Write-Host ""
    Write-Host "📋 环境变量配置提醒：" -ForegroundColor Yellow
    Write-Host "⚠️  注意：.env.local 文件包含敏感信息，已通过.gitignore排除" -ForegroundColor Red
    Write-Host "   部署时需要手动设置以下环境变量：" -ForegroundColor White
    Write-Host "   - NEXT_PUBLIC_SUPABASE_URL" -ForegroundColor White
    Write-Host "   - NEXT_PUBLIC_SUPABASE_ANON_KEY" -ForegroundColor White
} else {
    Write-Host "❌ 推送失败！" -ForegroundColor Red
    Write-Host ""
    Write-Host "🔧 故障排除：" -ForegroundColor Yellow
    Write-Host "1. 检查网络连接" -ForegroundColor White
    Write-Host "2. 验证GitHub用户名和仓库名" -ForegroundColor White
    Write-Host "3. 确认有仓库写入权限" -ForegroundColor White
    Write-Host "4. 尝试手动推送: git push -u origin main" -ForegroundColor White
    exit 1
}

Write-Host ""
Write-Host "📝 创建README.md文件..." -ForegroundColor Cyan
$readmeContent = @"
# $repoName

$repoDesc

## 🚀 功能特性
- 📊 员工工资数据上传（Excel格式）
- 🧮 五险一金自动计算
- 💾 计算结果存储与展示
- 🏙️ 城市社保标准管理
- 📱 响应式Web界面

## 🛠️ 技术栈
- **前端框架**: Next.js 16 + TypeScript
- **样式库**: Tailwind CSS 3.3.0
- **数据库**: Supabase (PostgreSQL)
- **文件处理**: Excel文件解析 (xlsx)
- **开发工具**: Node.js 18+

## 📋 快速开始

### 本地开发
1. 克隆仓库:
   \`\`\`bash
   git clone https://github.com/$githubUser/$repoName.git
   cd $repoName
   \`\`\`

2. 安装依赖:
   \`\`\`bash
   npm install
   \`\`\`

3. 配置环境变量:
   \`\`\`bash
   cp .env.example .env.local
   # 编辑.env.local，填写您的Supabase连接信息
   \`\`\`

4. 初始化数据库:
   - 登录Supabase控制台
   - 执行 \`supabase-setup.sql\` 脚本

5. 启动开发服务器:
   \`\`\`bash
   npm run dev
   \`\`\`

6. 访问应用: http://localhost:3018

### 生产部署
#### Vercel部署（推荐）
1. 导入仓库到Vercel
2. 配置环境变量
3. 自动部署

#### GitHub Pages
1. 仓库设置 → Pages
2. Source: GitHub Actions
3. 使用提供的 workflow 文件

## 📊 数据库结构
详细数据库设计见 [CLAUDE.md](CLAUDE.md)

### 数据表
1. **cities** - 城市社保标准
2. **salaries** - 员工工资记录
3. **results** - 计算结果存储

## 🎯 使用流程
1. 上传Excel文件（包含城市标准和工资数据）
2. 执行五险一金计算
3. 查看计算结果表格

## 📁 项目结构
\`\`\`
shebaojs/
├── app/                    # Next.js App Router
├── components/            # React组件
├── lib/                  # 工具函数和配置
├── public/               # 静态资源
├── scripts/              # 构建脚本
└── supabase-setup.sql    # 数据库初始化脚本
\`\`\`

## 🔧 开发指南
- 开发服务器: \`npm run dev\` (端口: 3018)
- 生产构建: \`npm run build\`
- 代码检查: \`npm run lint\`

## 📄 许可证
MIT License

## 🤝 贡献
欢迎提交 Issue 和 Pull Request！

---
*项目由Claude Code协助开发*
"@

$readmeContent | Out-File -FilePath "README.md" -Encoding UTF8
Write-Host "✅ README.md 创建成功" -ForegroundColor Green

# 提交README
git add README.md 2>$null
git commit -m "添加项目README文档" 2>$null
git push origin main 2>$null

Write-Host ""
Write-Host "✨ 所有任务完成！" -ForegroundColor Green
Write-Host "💡 提示：访问 http://localhost:3018 测试应用功能" -ForegroundColor Cyan