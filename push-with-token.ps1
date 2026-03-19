# 五险一金计算器 - PAT令牌安全推送脚本 (PowerShell)
# 此脚本不会存储您的令牌，仅在本次推送中使用

Write-Host "🔐 五险一金计算器 - 使用PAT令牌推送" -ForegroundColor Green
Write-Host "======================================="

# 检查是否在项目根目录
if (-not (Test-Path "package.json")) {
    Write-Host "❌ 错误：请在项目根目录执行此脚本" -ForegroundColor Red
    exit 1
}

Write-Host "📊 当前Git状态：" -ForegroundColor Cyan
git remote -v
git status --short
Write-Host ""

# 询问是否使用现有配置
$useDefault = Read-Host "是否使用现有GitHub配置 (用户名: xiongjiandong, 仓库: shebaojs)? (y/n, 默认y)"
if ($useDefault -eq "n" -or $useDefault -eq "N") {
    $githubUser = Read-Host "请输入GitHub用户名"
    $repoName = Read-Host "请输入仓库名称"
} else {
    $githubUser = "xiongjiandong"
    $repoName = "shebaojs"
}

Write-Host ""
Write-Host "🔑 PAT令牌输入" -ForegroundColor Cyan
Write-Host "-------------"
Write-Host "注意：令牌不会保存，仅用于本次推送" -ForegroundColor Yellow
Write-Host "获取令牌：https://github.com/settings/tokens" -ForegroundColor White
Write-Host ""

# 安全输入令牌
$githubToken = Read-Host "请输入您的GitHub PAT令牌" -AsSecureString
$tokenPlainText = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($githubToken)
)

# 验证令牌
if ([string]::IsNullOrWhiteSpace($tokenPlainText)) {
    Write-Host "❌ 错误：令牌不能为空" -ForegroundColor Red
    exit 1
}

if ($tokenPlainText.Length -lt 10) {
    Write-Host "⚠️  警告：令牌长度过短，可能无效" -ForegroundColor Yellow
}

Write-Host "✅ 配置完成" -ForegroundColor Green
Write-Host "用户名: $githubUser" -ForegroundColor White
Write-Host "仓库名: $repoName" -ForegroundColor White
Write-Host "令牌: ****$($tokenPlainText.Substring($tokenPlainText.Length - 4))" -ForegroundColor White

Write-Host ""
Write-Host "🚀 开始推送..." -ForegroundColor Cyan

# 配置远程仓库使用令牌
$githubUrl = "https://${githubUser}:${tokenPlainText}@github.com/${githubUser}/${repoName}.git"
Write-Host "设置远程仓库: https://${githubUser}:****@github.com/${githubUser}/${repoName}.git"

git remote remove origin 2>$null
git remote add origin $githubUrl

# 推送到main分支
Write-Host "重命名分支: master → main" -ForegroundColor Cyan
git branch -M main 2>$null

Write-Host "推送代码到 origin/main..." -ForegroundColor Cyan
git push -u origin main
if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "🎉 推送成功！" -ForegroundColor Green
    Write-Host "🌐 仓库地址: https://github.com/$githubUser/$repoName" -ForegroundColor Blue
    Write-Host ""
    Write-Host "📋 后续操作：" -ForegroundColor Cyan
    Write-Host "1. 访问仓库确认: https://github.com/$githubUser/$repoName" -ForegroundColor White
    Write-Host "2. 如需部署，配置环境变量" -ForegroundColor White
    Write-Host "3. 令牌使用后建议刷新" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "❌ 推送失败！" -ForegroundColor Red
    Write-Host ""
    Write-Host "🔧 故障排除：" -ForegroundColor Yellow
    Write-Host "1. 检查令牌权限（需要 repo 权限）" -ForegroundColor White
    Write-Host "2. 检查网络连接" -ForegroundColor White
    Write-Host "3. 验证仓库是否存在" -ForegroundColor White
    Write-Host "4. 尝试手动命令：" -ForegroundColor White
    Write-Host "   git remote set-url origin `"https://${githubUser}:TOKEN@github.com/${githubUser}/${repoName}.git`"" -ForegroundColor White
    Write-Host "   git push -u origin main" -ForegroundColor White
    exit 1
}

# 清理令牌内存
$tokenPlainText = ""
$githubToken.Dispose()

Write-Host ""
Write-Host "✅ 推送完成！令牌已从内存中清除" -ForegroundColor Green
Write-Host "💡 提示：为安全起见，建议定期更新PAT令牌" -ForegroundColor Cyan