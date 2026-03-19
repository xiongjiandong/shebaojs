const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

// 创建城市标准数据
const citiesData = [
  {
    '城市名称': '佛山',
    '年份': 2024,
    '基数下限': 3958.00,
    '基数上限': 26421.00,
    '费率': 0.16
  },
  {
    '城市名称': '广州',
    '年份': 2024,
    '基数下限': 4588.00,
    '基数上限': 29661.00,
    '费率': 0.165
  }
];

// 创建工资数据
const salariesData = [
  {
    '员工ID': 'EMP001',
    '员工姓名': '张三',
    '月份': '2024-01-01',
    '工资': 8000.00
  },
  {
    '员工ID': 'EMP002',
    '员工姓名': '李四',
    '月份': '2024-01-01',
    '工资': 12000.00
  },
  {
    '员工ID': 'EMP003',
    '员工姓名': '王五',
    '月份': '2024-01-01',
    '工资': 5000.00
  },
  {
    '员工ID': 'EMP001',
    '员工姓名': '张三',
    '月份': '2024-02-01',
    '工资': 8200.00
  },
  {
    '员工ID': 'EMP002',
    '员工姓名': '李四',
    '月份': '2024-02-01',
    '工资': 12500.00
  }
];

// 创建工作簿
const wb = XLSX.utils.book_new();

// 创建城市标准工作表
const citiesWs = XLSX.utils.json_to_sheet(citiesData);
XLSX.utils.book_append_sheet(wb, citiesWs, '城市标准');

// 创建工资数据工作表
const salariesWs = XLSX.utils.json_to_sheet(salariesData);
XLSX.utils.book_append_sheet(wb, salariesWs, '工资数据');

// 设置列宽（可选）
citiesWs['!cols'] = [
  { wch: 15 }, // 城市名称
  { wch: 10 }, // 年份
  { wch: 15 }, // 基数下限
  { wch: 15 }, // 基数上限
  { wch: 10 }  // 费率
];

salariesWs['!cols'] = [
  { wch: 15 }, // 员工ID
  { wch: 15 }, // 员工姓名
  { wch: 15 }, // 月份
  { wch: 15 }  // 工资
];

// 确保public目录存在
const publicDir = path.join(__dirname, '..', 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// 写入文件
const outputPath = path.join(publicDir, 'template.xlsx');
XLSX.writeFile(wb, outputPath);

console.log(`✅ 模板文件已生成: ${outputPath}`);
console.log(`📊 包含数据:`);
console.log(`   - 城市标准: ${citiesData.length} 条记录`);
console.log(`   - 工资数据: ${salariesData.length} 条记录`);
console.log(`\n📝 使用说明:`);
console.log(`   1. 下载 template.xlsx 文件`);
console.log(`   2. 按照模板格式填写您的数据`);
console.log(`   3. 保留工作表名称: "城市标准" 和 "工资数据"`);
console.log(`   4. 列名可以使用中文或英文（系统会自动识别）`);
console.log(`   5. 月份格式: YYYY-MM-DD`);