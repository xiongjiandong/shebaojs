# 五险一金计算器 - Vercel 部署指南

## 部署失败解决方案

根据你的日志，项目构建成功但部署失败。这通常是由于以下原因：

### 🔍 常见问题及解决方案

#### 1. **环境变量未配置**
**问题**：`.env.local` 文件只在本地有效，Vercel 上需要手动配置环境变量。

**解决方案**：
1. 登录 [Vercel Dashboard](https://vercel.com/dashboard)
2. 进入项目设置 → **Environment Variables**
3. 添加以下变量：

| 变量名 | 值 | 说明 |
|--------|----|------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://diiokbqxeogqabzbqhcr.supabase.co` | Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIs...` | Supabase 匿名密钥 |
| `NODE_VERSION` | `18` 或 `20` | Node.js 版本 |

> ⚠️ **注意**：`.env.local` 中的 Supabase 配置是测试用的，如果创建了自己的 Supabase 项目，请使用真实的 URL 和密钥。

#### 2. **数据库未初始化**
**问题**：Supabase 数据库表不存在。

**解决方案**：
1. 登录 [Supabase Dashboard](https://supabase.com/dashboard)
2. 进入你的项目 → **SQL Editor**
3. 复制 [supabase-setup.sql](supabase-setup.sql) 的全部内容
4. 粘贴并点击 **Run** 执行

#### 3. **Node.js 版本不兼容**
**问题**：Vercel 默认可能使用较旧的 Node 版本。

**解决方案**：
- 在 Vercel 项目设置中添加 `NODE_VERSION: 18`
- 或在 `package.json` 中添加：
  ```json
  "engines": {
    "node": ">=18"
  }
  ```

#### 4. **构建配置问题**
**问题**：Next.js 配置需要适配 Vercel。

**已修复的配置**：
- ✅ 已添加 `vercel.json` 配置文件
- ✅ 已更新 `next.config.ts` 配置
- ✅ 已移除 `start` 脚本中的端口指定

---

## 📋 完整部署步骤

### 第一步：准备环境
1. **确保代码已提交到 GitHub**
   ```bash
   git add .
   git commit -m "准备Vercel部署"
   git push origin main
   ```

2. **创建自己的 Supabase 项目**（可选但推荐）
   - 访问 [supabase.com](https://supabase.com)
   - 创建新项目
   - 获取 **Project URL** 和 **anon key**

### 第二步：Vercel 部署
1. **登录 Vercel**：[vercel.com](https://vercel.com)
2. **导入项目**：
   - 点击 **Add New Project**
   - 选择你的 GitHub 仓库
   - 点击 **Import**

3. **配置项目**：
   - **Framework Preset**: Next.js（自动检测）
   - **Root Directory**: `/`（默认）
   - **Build Command**: `npm run build`（默认）
   - **Output Directory**: `.next`（默认）

4. **设置环境变量**：
   - 在项目设置中添加上述环境变量
   - 点击 **Deploy**

### 第三步：验证部署
1. **检查部署日志**：
   - 进入 Vercel 项目 → **Deployments**
   - 点击最新部署查看详细日志

2. **测试应用功能**：
   - 访问部署的 URL
   - 测试上传功能
   - 测试计算结果展示

---

## 🚨 故障排除

### 错误类型 1：构建失败
**症状**：部署日志显示 `Build failed`。

**解决**：
```bash
# 本地测试构建
npm run build
```

如果本地构建成功，检查：
- Vercel 环境变量是否正确
- Node.js 版本是否兼容
- 依赖包是否需要更新

### 错误类型 2：运行时错误
**症状**：页面可以访问但功能异常。

**解决**：
1. 浏览器开发者工具查看 **Console** 和 **Network** 错误
2. 检查 Supabase 连接：
   ```javascript
   // 在浏览器控制台测试
   console.log(process.env.NEXT_PUBLIC_SUPABASE_URL);
   ```
3. 验证数据库表是否存在

### 错误类型 3：API 路由错误
**症状**：上传或计算功能报错。

**解决**：
1. 检查 API 路由日志（Vercel Functions）
2. 验证 Supabase 密钥权限
3. 检查数据库表结构是否匹配

---

## 📞 获取帮助

### 查看完整错误日志
在 Vercel Dashboard 中：
1. 进入 **Deployments** 页面
2. 点击失败的部署
3. 查看 **Build Logs** 和 **Function Logs**

### 常见错误代码
| 错误代码 | 可能原因 | 解决方案 |
|----------|----------|----------|
| `ENOENT` | 文件路径错误 | 检查文件引用路径 |
| `ECONNREFUSED` | 数据库连接失败 | 检查 Supabase URL 和密钥 |
| `MODULE_NOT_FOUND` | 依赖缺失 | 重新安装依赖：`rm -rf node_modules && npm install` |
| `JWT expired` | Supabase 密钥过期 | 生成新的 anon key |

---

## ✅ 部署检查清单

- [ ] GitHub 仓库已连接
- [ ] Vercel 环境变量已设置
- [ ] Supabase 数据库已初始化
- [ ] 本地构建成功：`npm run build`
- [ ] 本地运行正常：`npm run dev`
- [ ] 部署日志无错误

---

## 🔗 相关链接
- [Vercel 文档](https://vercel.com/docs)
- [Supabase 文档](https://supabase.com/docs)
- [Next.js 部署指南](https://nextjs.org/docs/app/building-your-application/deploying)

---

**需要帮助？** 提供 Vercel 部署日志的完整截图，我会帮你分析具体错误。