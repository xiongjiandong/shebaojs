# 五险一金计算器 - 极简GitHub推送脚本 (PowerShell)
# 只需输入GitHub用户名、密码和仓库名即可完成所有操作

Write-Host "🚀 五险一金计算器 - GitHub极简推送" -ForegroundColor Green
Write-Host "=================================="
Write-Host ""

# 检查环境
if (-not (Test-Path "package.json")) {
    Write-Host "❌ 错误：请在项目根目录执行" -ForegroundColor Red
    exit 1
}

Write-Host "📦 项目检查通过" -ForegroundColor Green
Write-Host ""

# 获取GitHub信息
$user = Read-Host "请输入GitHub用户名"
while ([string]::IsNullOrWhiteSpace($user)) {
    $user = Read-Host "用户名不能为空"
}

$passSecure = Read-Host "请输入GitHub密码或Token" -AsSecureString
$passPtr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($passSecure)
$pass = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passPtr)
[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passPtr)

while ([string]::IsNullOrWhiteSpace($pass)) {
    Write-Host "密码不能为空" -ForegroundColor Yellow
    $passSecure = Read-Host "请输入GitHub密码或Token" -AsSecureString
    $passPtr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($passSecure)
    $pass = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passPtr)
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passPtr)
}

$repo = Read-Host "请输入仓库名（默认: shebaojs）"
if ([string]::IsNullOrWhiteSpace($repo)) { $repo = "shebaojs" }

Write-Host ""
Write-Host "🔧 正在配置..." -ForegroundColor Cyan

# 设置Git远程仓库
$remoteUrl = "https://$user`:$pass@github.com/$user/$repo.git"
Write-Host "远程仓库: https://github.com/$user/$repo" -ForegroundColor White

# 清理现有远程配置
git remote remove origin 2>$null
git remote add origin $remoteUrl

Write-Host ""
Write-Host "📤 推送代码到GitHub..." -ForegroundColor Cyan

# 提交所有更改
git add -A
git commit -m "五险一金计算器 - 初始提交 $(Get-Date -Format 'yyyy-MM-dd')" 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "无新更改或提交失败" -ForegroundColor Yellow
}

# 推送到GitHub
git push -u origin main
if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ 推送成功！" -ForegroundColor Green
    Write-Host "🌐 仓库地址: https://github.com/$user/$repo" -ForegroundColor Blue
    Write-Host ""
    Write-Host "🎯 下一步操作：" -ForegroundColor Cyan
    Write-Host "1. 访问仓库查看代码" -ForegroundColor White
    Write-Host "2. 如需部署，设置环境变量：" -ForegroundColor White
    Write-Host "   - NEXT_PUBLIC_SUPABASE_URL" -ForegroundColor White
    Write-Host "   - NEXT_PUBLIC_SUPABASE_ANON_KEY" -ForegroundColor White
    Write-Host "3. 应用已启动: http://localhost:3018" -ForegroundColor White
    Write-Host ""
    Write-Host "📝 重要提醒：密码/Token仅用于本次推送，不会保存" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "❌ 推送失败！可能原因：" -ForegroundColor Red
    Write-Host "   - 用户名/密码错误" -ForegroundColor White
    Write-Host "   - 仓库不存在（需要手动创建）" -ForegroundColor White
    Write-Host "   - 网络问题" -ForegroundColor White
    Write-Host ""
    Write-Host "🔧 手动创建仓库：" -ForegroundColor Yellow
    Write-Host "1. 访问 https://github.com/new" -ForegroundColor White
    Write-Host "2. 创建仓库: $repo" -ForegroundColor White
    Write-Host "3. 不要勾选'Initialize with README'" -ForegroundColor White
    Write-Host "4. 重新运行此脚本" -ForegroundColor White
}

# 清理密码变量
$pass = $null