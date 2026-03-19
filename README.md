# 🏦 五险一金计算器 Web 应用

一个完整的Web应用，用于计算公司应为员工缴纳的"五险一金"金额。支持Excel数据上传、自动计算和结果展示。

## 🚀 功能特性
- 📊 **Excel数据上传** - 支持城市标准和工资数据批量上传
- 🧮 **智能计算** - 自动计算社保基数和公司应缴金额
- 💾 **数据存储** - 使用Supabase (PostgreSQL) 存储数据
- 📱 **响应式界面** - 适配桌面和移动设备
- 🔄 **实时预览** - 计算结果即时展示

## 🛠️ 技术栈
- **前端框架**: Next.js 16 + TypeScript (App Router)
- **样式系统**: Tailwind CSS 3.3.0
- **数据库**: Supabase (PostgreSQL)
- **文件处理**: xlsx (Excel解析)
- **图标库**: react-icons
- **开发工具**: Node.js 18+, Git

## 📋 快速开始

### 1. 克隆项目
```bash
git clone https://github.com/你的用户名/仓库名.git
cd 仓库名
```

### 2. 安装依赖
```bash
npm install
```

### 3. 配置环境变量
```bash
# 复制环境变量模板
cp .env.example .env.local
# 编辑.env.local，填写您的Supabase连接信息
```

### 4. 初始化数据库
1. 登录 [Supabase控制台](https://supabase.com)
2. 进入项目 → SQL编辑器
3. 执行 `supabase-setup.sql` 脚本

### 5. 启动开发服务器
```bash
npm run dev
```
应用将在 http://localhost:3018 启动

## 🗄️ 数据库结构

### 核心数据表
1. **cities** - 城市社保标准
2. **salaries** - 员工工资记录
3. **results** - 计算结果存储

详细表结构见 [supabase-setup.sql](supabase-setup.sql)

## 🎯 使用流程

### 1. 准备数据
1. 访问 http://localhost:3018/upload
2. 下载Excel模板
3. 按照模板格式填写数据

### 2. 上传数据
1. 选择填写好的Excel文件
2. 点击"上传数据"
3. 查看上传状态

### 3. 执行计算
1. 点击"执行计算并存储结果"
2. 等待计算完成
3. 查看计算状态

### 4. 查看结果
1. 访问 http://localhost:3018/results
2. 查看所有计算结果
3. 支持手动刷新

## 📁 项目结构
```
shebaojs/
├── app/                    # Next.js App Router
│   ├── api/               # API路由
│   │   ├── upload/        # 文件上传API
│   │   ├── calculate/     # 计算触发API
│   │   └── results/       # 结果查询API
│   ├── upload/            # 上传页面
│   ├── results/           # 结果页面
│   └── layout.tsx         # 根布局
├── components/            # React组件
│   ├── ui/               # 通用UI组件
│   └── upload/           # 上传相关组件
├── lib/                   # 工具函数和配置
│   ├── supabase.ts       # Supabase客户端
│   ├── calculator.ts     # 核心计算逻辑
│   └── excel-parser.ts   # Excel解析器
├── public/                # 静态资源
│   └── template.xlsx     # Excel模板文件
├── scripts/              # 构建和部署脚本
├── .github/workflows/    # GitHub Actions工作流
└── supabase-setup.sql    # 数据库初始化脚本
```

## 🚀 一键推送到GitHub

### 方法一：使用极简脚本 (推荐)
```bash
# 使用Bash (Git Bash/MINGW64)
bash push-easy.sh

# 或使用PowerShell
powershell -ExecutionPolicy Bypass -File push-easy.ps1
```

### 方法二：手动推送
```bash
# 1. 初始化Git仓库
git init
git add -A
git commit -m "五险一金计算器初始提交"

# 2. 创建GitHub仓库
# 访问 https://github.com/new 创建空仓库

# 3. 添加远程仓库
git remote add origin https://github.com/你的用户名/仓库名.git

# 4. 推送到GitHub
git branch -M main
git push -u origin main
```

## 🌐 部署选项

### Vercel部署 (推荐)
1. 导入GitHub仓库到 [Vercel](https://vercel.com/new)
2. 配置环境变量：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. 自动部署完成

### GitHub Pages
1. 仓库设置 → Pages
2. 选择"GitHub Actions"作为Source
3. 使用提供的 `.github/workflows/deploy.yml`

### 传统服务器部署
```bash
npm run build
npm start
```

## 🔧 开发指南

### 开发服务器
```bash
npm run dev          # 启动开发服务器 (端口: 3018)
```

### 生产构建
```bash
npm run build        # 构建生产版本
npm start            # 启动生产服务器
```

### 代码检查
```bash
npm run lint         # ESLint检查
```

## 📄 许可证
MIT License

## 🤝 贡献
欢迎提交 Issue 和 Pull Request！

## 📞 支持
- 问题反馈: GitHub Issues
- 功能建议: 提交 Feature Request

---
*项目由Claude Code协助开发*
