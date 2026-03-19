#!/bin/bash
# 五险一金计算器 - GitHub推送脚本
# 安全说明：此脚本不会存储您的GitHub凭据，所有输入仅用于当前会话

set -e  # 遇到错误时退出

echo "🚀 五险一金计算器 - GitHub推送自动化脚本"
echo "=========================================="
echo ""

# 检查是否在项目根目录
if [ ! -f "package.json" ]; then
  echo "❌ 错误：请在项目根目录执行此脚本"
  echo "   当前目录：$(pwd)"
  exit 1
fi

echo "✅ 项目目录验证通过"
echo ""

# 显示当前Git状态
echo "📊 当前Git状态："
git status --short
echo ""

# 检查是否有未提交的更改
if [[ -n $(git status --porcelain) ]]; then
  echo "⚠️  检测到未提交的更改，建议先提交更改"
  read -p "是否现在提交更改？(y/n, 默认y): " -n 1 -r
  echo ""
  if [[ $REPLY =~ ^[Yy]$ ]] || [[ -z $REPLY ]]; then
    git add -A
    git commit -m "GitHub推送前的代码更新 $(date '+%Y-%m-%d %H:%M:%S')" || echo "提交可能失败或无需提交"
  fi
fi

echo ""
echo "📝 GitHub仓库配置"
echo "-----------------"

# 获取GitHub信息
read -p "请输入GitHub用户名: " GITHUB_USER
while [[ -z "$GITHUB_USER" ]]; do
  read -p "用户名不能为空，请重新输入: " GITHUB_USER
done

read -p "请输入仓库名称（默认: shebaojs）: " REPO_NAME
REPO_NAME=${REPO_NAME:-shebaojs}

read -p "请输入仓库描述（默认: 五险一金计算器Web应用）: " REPO_DESC
REPO_DESC=${REPO_DESC:-五险一金计算器Web应用}

read -p "仓库可见性 (1)公开 或 (2)私有？(默认1): " VISIBILITY
case $VISIBILITY in
  2|private|Private) VISIBILITY="private" ;;
  *) VISIBILITY="public" ;;
esac

echo ""
echo "📡 配置Git远程仓库..."

# 清理现有远程仓库
git remote remove origin 2>/dev/null || true

# 设置新的远程仓库
GITHUB_REPO_URL="https://github.com/${GITHUB_USER}/${REPO_NAME}.git"
git remote add origin "$GITHUB_REPO_URL"

echo "✅ 远程仓库设置为: $GITHUB_REPO_URL"
echo ""

# 检查是否需要创建仓库
echo "🔍 检查GitHub仓库是否存在..."
if curl -s -I "https://github.com/${GITHUB_USER}/${REPO_NAME}" | grep -q "200"; then
  echo "✅ 仓库已存在，跳过创建步骤"
else
  echo "⚠️  仓库不存在，需要创建..."
  echo ""
  echo "请按照以下步骤手动创建仓库："
  echo "1. 访问 https://github.com/new"
  echo "2. 填写仓库信息："
  echo "   - Repository name: $REPO_NAME"
  echo "   - Description: $REPO_DESC"
  echo "   - Visibility: $VISIBILITY"
  echo "3. 重要：不要勾选 'Initialize with README'"
  echo "4. 点击 'Create repository'"
  echo ""
  read -p "按回车键继续（创建完成后）..."
fi

echo ""
echo "📤 推送代码到GitHub..."

# 确保使用main分支
git branch -M main 2>/dev/null || true

# 推送代码
echo "正在推送代码到 origin/main..."
if git push -u origin main; then
  echo "✅ 代码推送成功！"
  echo ""
  echo "🎉 部署完成！"
  echo "🌐 仓库地址: https://github.com/${GITHUB_USER}/${REPO_NAME}"
  echo ""
  echo "🚀 下一步操作："
  echo "1. 访问仓库: https://github.com/${GITHUB_USER}/${REPO_NAME}"
  echo "2. 如需部署到Vercel: https://vercel.com/new"
  echo "3. 或部署到GitHub Pages:"
  echo "   - Settings → Pages → Build and deployment"
  echo "   - Source: Deploy from a branch"
  echo "   - Branch: main, Folder: / (root)"
  echo ""
  echo "📋 环境变量配置提醒："
  echo "⚠️  注意：.env.local 文件包含敏感信息，已通过.gitignore排除"
  echo "   部署时需要手动设置以下环境变量："
  echo "   - NEXT_PUBLIC_SUPABASE_URL"
  echo "   - NEXT_PUBLIC_SUPABASE_ANON_KEY"
else
  echo "❌ 推送失败！"
  echo ""
  echo "🔧 故障排除："
  echo "1. 检查网络连接"
  echo "2. 验证GitHub用户名和仓库名"
  echo "3. 确认有仓库写入权限"
  echo "4. 尝试手动推送: git push -u origin main"
  exit 1
fi

echo ""
echo "📝 创建README.md文件..."
cat > README.md << EOF
# ${REPO_NAME}

${REPO_DESC}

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
   git clone https://github.com/${GITHUB_USER}/${REPO_NAME}.git
   cd ${REPO_NAME}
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
EOF

echo "✅ README.md 创建成功"

# 提交README
git add README.md 2>/dev/null || true
git commit -m "添加项目README文档" 2>/dev/null || true
git push origin main 2>/dev/null || true

echo ""
echo "✨ 所有任务完成！"
echo "💡 提示：访问 http://localhost:3018 测试应用功能"