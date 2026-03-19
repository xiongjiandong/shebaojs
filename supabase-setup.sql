-- 五险一金计算器数据库初始化脚本
-- 在Supabase SQL编辑器中执行此脚本

-- 1. 创建cities表（城市标准）
CREATE TABLE IF NOT EXISTS cities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  city_name TEXT NOT NULL,
  year INTEGER NOT NULL,
  base_min DECIMAL(10,2) NOT NULL,
  base_max DECIMAL(10,2) NOT NULL,
  rate DECIMAL(5,4) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- 添加唯一约束，防止同一城市同一年份有重复数据
  CONSTRAINT unique_city_year UNIQUE(city_name, year)
);

COMMENT ON TABLE cities IS '城市社保标准表';
COMMENT ON COLUMN cities.city_name IS '城市名称';
COMMENT ON COLUMN cities.year IS '年份';
COMMENT ON COLUMN cities.base_min IS '社保基数下限';
COMMENT ON COLUMN cities.base_max IS '社保基数上限';
COMMENT ON COLUMN cities.rate IS '综合缴纳比例';

-- 2. 创建salaries表（员工工资）
CREATE TABLE IF NOT EXISTS salaries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  month DATE NOT NULL,
  salary_amount DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- 添加唯一约束，防止同一员工同一月份有重复工资记录
  CONSTRAINT unique_employee_month UNIQUE(employee_id, month)
);

COMMENT ON TABLE salaries IS '员工工资表';
COMMENT ON COLUMN salaries.employee_id IS '员工工号';
COMMENT ON COLUMN salaries.employee_name IS '员工姓名';
COMMENT ON COLUMN salaries.month IS '年份月份';
COMMENT ON COLUMN salaries.salary_amount IS '工资金额';

-- 3. 创建results表（计算结果）
CREATE TABLE IF NOT EXISTS results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_name TEXT NOT NULL,
  avg_salary DECIMAL(10,2) NOT NULL,
  contribution_base DECIMAL(10,2) NOT NULL,
  company_fee DECIMAL(10,2) NOT NULL,
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE results IS '五险一金计算结果表';
COMMENT ON COLUMN results.employee_name IS '员工姓名';
COMMENT ON COLUMN results.avg_salary IS '年度月平均工资';
COMMENT ON COLUMN results.contribution_base IS '最终缴费基数';
COMMENT ON COLUMN results.company_fee IS '公司缴纳金额';
COMMENT ON COLUMN results.calculated_at IS '计算时间';

-- 4. 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_cities_city_name ON cities(city_name);
CREATE INDEX IF NOT EXISTS idx_cities_year ON cities(year);
CREATE INDEX IF NOT EXISTS idx_salaries_employee_name ON salaries(employee_name);
CREATE INDEX IF NOT EXISTS idx_salaries_month ON salaries(month);
CREATE INDEX IF NOT EXISTS idx_results_employee_name ON results(employee_name);
CREATE INDEX IF NOT EXISTS idx_results_calculated_at ON results(calculated_at DESC);

-- 5. 插入示例数据（佛山社保标准）
INSERT INTO cities (city_name, year, base_min, base_max, rate)
VALUES
  ('佛山', 2024, 3958.00, 26421.00, 0.16),
  ('佛山', 2023, 3800.00, 25000.00, 0.155)
ON CONFLICT (city_name, year) DO UPDATE SET
  base_min = EXCLUDED.base_min,
  base_max = EXCLUDED.base_max,
  rate = EXCLUDED.rate;

-- 6. 插入示例工资数据（可选，用于测试）
INSERT INTO salaries (employee_id, employee_name, month, salary_amount)
VALUES
  ('EMP001', '张三', '2024-01-01', 8000.00),
  ('EMP001', '张三', '2024-02-01', 8200.00),
  ('EMP001', '张三', '2024-03-01', 8100.00),
  ('EMP002', '李四', '2024-01-01', 12000.00),
  ('EMP002', '李四', '2024-02-01', 12500.00),
  ('EMP002', '李四', '2024-03-01', 12200.00),
  ('EMP003', '王五', '2024-01-01', 5000.00),
  ('EMP003', '王五', '2024-02-01', 5200.00),
  ('EMP003', '王五', '2024-03-01', 5100.00)
ON CONFLICT (employee_id, month) DO UPDATE SET
  employee_name = EXCLUDED.employee_name,
  salary_amount = EXCLUDED.salary_amount;

-- 7. 查看表结构确认
SELECT
  'cities' as table_name,
  COUNT(*) as record_count
FROM cities
UNION ALL
SELECT
  'salaries' as table_name,
  COUNT(*) as record_count
FROM salaries
UNION ALL
SELECT
  'results' as table_name,
  COUNT(*) as record_count
FROM results;

-- 8. 启用行级安全（RLS）的示例（如果需要安全控制）
-- 注意：启用RLS后需要创建相应的策略
/*
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE salaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- 创建策略示例：允许所有用户读取，但只允许认证用户写入
CREATE POLICY "允许所有人读取cities" ON cities FOR SELECT USING (true);
CREATE POLICY "允许所有人读取salaries" ON salaries FOR SELECT USING (true);
CREATE POLICY "允许所有人读取results" ON results FOR SELECT USING (true);
*/