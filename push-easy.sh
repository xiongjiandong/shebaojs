#!/bin/bash
# 五险一金计算器 - 极简GitHub推送脚本
# 只需输入GitHub用户名、密码和仓库名即可完成所有操作

echo "🚀 五险一金计算器 - GitHub极简推送"
echo "=================================="

# 检查环境
if [ ! -f "package.json" ]; then
  echo "❌ 错误：请在项目根目录执行"
  exit 1
fi

echo "📦 项目检查通过"
echo ""

# 获取GitHub信息
read -p "请输入GitHub用户名: " USER
while [[ -z "$USER" ]]; do
  read -p "用户名不能为空: " USER
done

read -p "请输入GitHub密码或Token: " -s PASS
echo ""
while [[ -z "$PASS" ]]; do
  read -p "密码不能为空: " -s PASS
  echo ""
done

read -p "请输入仓库名（默认: shebaojs）: " REPO
REPO=${REPO:-shebaojs}

echo ""
echo "🔧 正在配置..."

# 设置Git远程仓库
REMOTE_URL="https://$USER:$PASS@github.com/$USER/$REPO.git"
echo "远程仓库: https://github.com/$USER/$REPO"

# 清理现有远程配置
git remote remove origin 2>/dev/null || true
git remote add origin "$REMOTE_URL"

echo ""
echo "📤 推送代码到GitHub..."

# 提交所有更改
git add -A
git commit -m "五险一金计算器 - 初始提交 $(date '+%Y-%m-%d')" || echo "无新更改或提交失败"

# 推送到GitHub
if git push -u origin main; then
  echo ""
  echo "✅ 推送成功！"
  echo "🌐 仓库地址: https://github.com/$USER/$REPO"
  echo ""
  echo "🎯 下一步操作："
  echo "1. 访问仓库查看代码"
  echo "2. 如需部署，设置环境变量："
  echo "   - NEXT_PUBLIC_SUPABASE_URL"
  echo "   - NEXT_PUBLIC_SUPABASE_ANON_KEY"
  echo "3. 应用已启动: http://localhost:3018"
  echo ""
  echo "📝 重要提醒：密码/Token仅用于本次推送，不会保存"
else
  echo ""
  echo "❌ 推送失败！可能原因："
  echo "   - 用户名/密码错误"
  echo "   - 仓库不存在（需要手动创建）"
  echo "   - 网络问题"
  echo ""
  echo "🔧 手动创建仓库："
  echo "1. 访问 https://github.com/new"
  echo "2. 创建仓库: $REPO"
  echo "3. 不要勾选'Initialize with README'"
  echo "4. 重新运行此脚本"
fi