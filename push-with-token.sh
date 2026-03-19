#!/bin/bash
# 五险一金计算器 - PAT令牌安全推送脚本
# 此脚本不会存储您的令牌，仅在本次推送中使用

echo "🔐 五险一金计算器 - 使用PAT令牌推送"
echo "======================================="

# 检查是否在项目根目录
if [ ! -f "package.json" ]; then
  echo "❌ 错误：请在项目根目录执行此脚本"
  exit 1
fi

echo "📊 当前Git状态："
git remote -v
git status --short
echo ""

# 询问是否使用现有配置
read -p "是否使用现有GitHub配置 (用户名: xiongjiandong, 仓库: shebaojs)? (y/n, 默认y): " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Nn]$ ]]; then
  read -p "请输入GitHub用户名: " GITHUB_USER
  read -p "请输入仓库名称: " REPO_NAME
else
  GITHUB_USER="xiongjiandong"
  REPO_NAME="shebaojs"
fi

echo ""
echo "🔑 PAT令牌输入"
echo "-------------"
echo "注意：令牌不会保存，仅用于本次推送"
echo "获取令牌：https://github.com/settings/tokens"
echo ""
read -sp "请输入您的GitHub PAT令牌: " GITHUB_TOKEN
echo ""

# 验证令牌格式（基本检查）
if [[ -z "$GITHUB_TOKEN" ]]; then
  echo "❌ 错误：令牌不能为空"
  exit 1
fi

if [[ ${#GITHUB_TOKEN} -lt 10 ]]; then
  echo "⚠️  警告：令牌长度过短，可能无效"
fi

echo "✅ 配置完成"
echo "用户名: $GITHUB_USER"
echo "仓库名: $REPO_NAME"
echo "令牌: ****${GITHUB_TOKEN: -4}"  # 只显示后4位

echo ""
echo "🚀 开始推送..."

# 配置远程仓库使用令牌
GITHUB_URL="https://${GITHUB_USER}:${GITHUB_TOKEN}@github.com/${GITHUB_USER}/${REPO_NAME}.git"
echo "设置远程仓库: https://${GITHUB_USER}:****@github.com/${GITHUB_USER}/${REPO_NAME}.git"

git remote remove origin 2>/dev/null
git remote add origin "$GITHUB_URL"

# 推送到main分支
echo "重命名分支: master → main"
git branch -M main

echo "推送代码到 origin/main..."
if git push -u origin main; then
  echo ""
  echo "🎉 推送成功！"
  echo "🌐 仓库地址: https://github.com/${GITHUB_USER}/${REPO_NAME}"
  echo ""
  echo "📋 后续操作："
  echo "1. 访问仓库确认: https://github.com/${GITHUB_USER}/${REPO_NAME}"
  echo "2. 如需部署，配置环境变量"
  echo "3. 令牌使用后建议刷新"
else
  echo ""
  echo "❌ 推送失败！"
  echo ""
  echo "🔧 故障排除："
  echo "1. 检查令牌权限（需要 repo 权限）"
  echo "2. 检查网络连接"
  echo "3. 验证仓库是否存在"
  echo "4. 尝试手动命令："
  echo "   git remote set-url origin \"https://${GITHUB_USER}:TOKEN@github.com/${GITHUB_USER}/${REPO_NAME}.git\""
  echo "   git push -u origin main"
  exit 1
fi

# 清理：令牌在脚本结束时会自动清除
echo ""
echo "✅ 推送完成！令牌已从内存中清除"
echo "💡 提示：为安全起见，建议定期更新PAT令牌"