# 五险一金计算器 Web 应用 - 项目上下文

## 项目概述
本项目是一个迷你的"五险一金"计算器 Web 应用，用于根据员工工资数据和城市社保标准，计算公司应为员工缴纳的"五险一金"金额。应用提供数据上传、计算执行和结果展示功能。

## 技术栈
- **前端框架**：Next.js (App Router) with TypeScript
- **样式库**：Tailwind CSS
- **数据库/后端**：Supabase (PostgreSQL)
- **核心依赖**：
  - `@supabase/supabase-js`：Supabase 客户端
  - `xlsx`：Excel 文件解析
  - `react-icons`：图标库

## 数据库结构 (Supabase)

### cities 表 (城市标准)
| 字段名 | 类型 | 描述 |
|--------|------|------|
| id | UUID (主键) | 唯一标识 |
| city_name | TEXT | 城市名称 |
| year | INTEGER | 年份 |
| base_min | DECIMAL(10,2) | 社保基数下限 |
| base_max | DECIMAL(10,2) | 社保基数上限 |
| rate | DECIMAL(5,4) | 综合缴纳比例 |
| created_at | TIMESTAMPTZ | 创建时间 |

### salaries 表 (员工工资)
| 字段名 | 类型 | 描述 |
|--------|------|------|
| id | UUID (主键) | 唯一标识 |
| employee_id | TEXT | 员工工号 |
| employee_name | TEXT | 员工姓名 |
| month | DATE | 年份月份 (YYYY-MM-DD) |
| salary_amount | DECIMAL(10,2) | 工资金额 |
| created_at | TIMESTAMPTZ | 创建时间 |

### results 表 (计算结果)
| 字段名 | 类型 | 描述 |
|--------|------|------|
| id | UUID (主键) | 唯一标识 |
| employee_name | TEXT | 员工姓名 |
| avg_salary | DECIMAL(10,2) | 年度月平均工资 |
| contribution_base | DECIMAL(10,2) | 最终缴费基数 |
| company_fee | DECIMAL(10,2) | 公司缴纳金额 |
| calculated_at | TIMESTAMPTZ | 计算时间 |

## 核心业务逻辑

### 计算步骤
1. **数据准备**：从 `salaries` 表读取所有员工工资数据。
2. **分组计算**：按员工姓名分组，计算每位员工的年度月平均工资。
3. **获取标准**：从 `cities` 表获取"佛山"的社保标准（基数下限、上限、费率）。
4. **确定基数**：对每位员工：
   - 平均工资 < 基数下限 → 使用下限
   - 平均工资 > 基数上限 → 使用上限
   - 否则 → 使用平均工资
5. **计算金额**：公司应缴纳金额 = 最终缴费基数 × 费率
6. **存储结果**：将计算结果存入 `results` 表。

### 关键假设
- 城市标准仅支持"佛山"（硬编码）
- Excel 上传使用固定模板格式
- 无需用户身份验证

## 前端页面

### 主页 (`/`)
- **功能**：导航中枢，提供两个功能卡片
- **卡片1**：数据上传 → 跳转到 `/upload`
- **卡片2**：结果查询 → 跳转到 `/results`

### 数据上传页 (`/upload`)
- **功能1**：上传 Excel 文件
  - 支持 `.xlsx`、`.xls` 格式
  - 解析数据并插入 `cities` 和 `salaries` 表
- **功能2**：执行计算
  - 触发核心业务逻辑计算
  - 将结果存入 `results` 表
- **状态反馈**：显示上传和计算状态

### 结果查询页 (`/results`)
- **功能**：展示计算结果
  - 页面加载时自动从 `results` 表获取数据
  - 使用表格展示所有计算结果
  - 支持手动刷新数据
- **表格列**：员工姓名、平均工资、缴费基数、公司应缴金额、计算时间

## 项目结构
```
insurance-calculator/
├── app/
│   ├── page.tsx                    # 主页
│   ├── upload/
│   │   └── page.tsx                # 上传页面
│   ├── results/
│   │   └── page.tsx                # 结果页面
│   ├── api/
│   │   ├── upload/
│   │   │   └── route.ts            # Excel上传API
│   │   ├── calculate/
│   │   │   └── route.ts            # 计算触发API
│   │   └── results/
│   │       └── route.ts            # 结果查询API
│   └── layout.tsx                  # 根布局
├── lib/
│   ├── supabase.ts                 # Supabase客户端配置
│   ├── calculator.ts               # 核心计算逻辑
│   └── excel-parser.ts             # Excel解析工具
├── components/
│   ├── ui/
│   │   ├── Card.tsx                # 卡片组件
│   │   ├── Button.tsx              # 按钮组件
│   │   └── Table.tsx               # 表格组件
│   └── upload/
│       └── FileUpload.tsx          # 文件上传组件
├── public/
│   └── template.xlsx               # Excel模板文件（待创建）
├── .env.local                      # 环境变量（从.example复制）
└── package.json
```

## 环境变量
创建 `.env.local` 文件（不提交到版本控制）：
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 开发与部署

### 本地开发
1. 安装依赖：`npm install`
2. 配置环境变量：复制 `.env.example` 为 `.env.local` 并填写 Supabase 连接信息
3. 启动开发服务器：`npm run dev`
4. 访问：http://localhost:3018

### 数据库初始化
1. 在 Supabase 控制台执行 SQL 脚本创建表
2. 插入佛山标准数据（示例）：
   ```sql
   INSERT INTO cities (city_name, year, base_min, base_max, rate)
   VALUES ('佛山', 2024, 3958.00, 26421.00, 0.16);
   ```

### 构建与部署
1. 构建：`npm run build`
2. 启动：`npm start`
3. 部署平台：Vercel、Netlify 或任何支持 Next.js 的平台

## 使用流程
1. **数据准备**：按照模板格式准备 Excel 文件
2. **数据上传**：访问 `/upload` 页面，上传 Excel 文件
3. **执行计算**：点击"执行计算并存储结果"按钮
4. **查看结果**：访问 `/results` 页面查看计算结果

## 扩展计划
1. **多城市支持**：支持从 `cities` 表选择不同城市标准
2. **历史记录**：保存每次计算的历史版本
3. **导出功能**：将结果导出为 Excel 或 PDF
4. **用户认证**：添加登录功能，隔离不同用户数据
5. **API 文档**：提供完整的 API 接口文档

---
*最后更新：2026-03-18*