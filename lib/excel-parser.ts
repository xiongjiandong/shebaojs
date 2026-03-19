import * as XLSX from 'xlsx';

// 城市标准数据的接口
export interface CityData {
  city_name: string;
  year: number;
  base_min: number;
  base_max: number;
  rate: number;
}

// 员工工资数据的接口
export interface SalaryData {
  employee_id: string;
  employee_name: string;
  month: string; // YYYY-MM-DD格式
  salary_amount: number;
}

// Excel解析结果
export interface ExcelParseResult {
  citiesData: CityData[];
  salariesData: SalaryData[];
}

/**
 * 解析Excel文件数据
 * @param workbook - XLSX Workbook对象
 * @returns 解析后的城市标准和工资数据
 */
export function parseExcelData(workbook: XLSX.WorkBook): ExcelParseResult {
  try {
    // 检查是否有至少两个sheet
    if (workbook.SheetNames.length < 2) {
      throw new Error('Excel文件需要至少两个工作表：城市标准和工资数据');
    }

    // 尝试通过名称查找工作表，而不是假设顺序
    let citiesSheet: XLSX.WorkSheet | undefined;
    let salariesSheet: XLSX.WorkSheet | undefined;

    // 常见的工作表名称变体
    const citySheetNames = ['城市标准', '城市', 'cities', 'Cities', '城市数据', '社保标准'];
    const salarySheetNames = ['工资数据', '工资', 'salaries', 'Salaries', '员工工资', '工资记录'];

    for (const sheetName of workbook.SheetNames) {
      const trimmedName = sheetName.trim();
      if (citySheetNames.some(name => trimmedName.includes(name))) {
        citiesSheet = workbook.Sheets[sheetName];
      } else if (salarySheetNames.some(name => trimmedName.includes(name))) {
        salariesSheet = workbook.Sheets[sheetName];
      }
    }

    // 如果没通过名称找到，使用前两个工作表
    if (!citiesSheet) {
      citiesSheet = workbook.Sheets[workbook.SheetNames[0]];
      console.log(`使用第一个工作表作为城市标准: ${workbook.SheetNames[0]}`);
    }
    if (!salariesSheet) {
      salariesSheet = workbook.Sheets[workbook.SheetNames[1]];
      console.log(`使用第二个工作表作为工资数据: ${workbook.SheetNames[1]}`);
    }

    const citiesData = parseCitiesSheet(citiesSheet);
    const salariesData = parseSalariesSheet(salariesSheet);

    return { citiesData, salariesData };
  } catch (error) {
    console.error('Excel解析失败:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);

    // 提供更友好的错误信息
    if (errorMessage.includes('工资数据sheet为空')) {
      throw new Error(`工资数据sheet为空或格式不正确。请确保：
      1. Excel文件包含"工资数据"工作表
      2. 工作表中包含以下列：员工ID、员工姓名、月份、工资
      3. 至少有1行数据（不包括表头）
      4. 可以使用中英文列名，如：员工ID/employee_id, 员工姓名/employee_name, 月份/month, 工资/salary_amount`);
    }

    if (errorMessage.includes('城市标准sheet为空')) {
      throw new Error(`城市标准sheet为空或格式不正确。请确保：
      1. Excel文件包含"城市标准"工作表
      2. 工作表中包含以下列：城市名称、年份、基数下限、基数上限、费率
      3. 至少有1行数据（不包括表头）
      4. 可以使用中英文列名`);
    }

    throw new Error(`Excel解析失败: ${errorMessage}`);
  }
}

/**
 * 解析城市标准sheet
 */
function parseCitiesSheet(sheet: XLSX.WorkSheet): CityData[] {
  const jsonData = XLSX.utils.sheet_to_json(sheet);

  if (!Array.isArray(jsonData) || jsonData.length === 0) {
    // 检查sheet是否真的完全为空
    const range = sheet['!ref'];
    if (!range || range === 'A1') {
      throw new Error('城市标准sheet为空，请检查Excel文件中是否存在"城市标准"工作表，并且该工作表包含数据');
    }
    throw new Error('城市标准sheet为空或格式不正确');
  }

  return jsonData.map((row: any, index: number) => {
    // 尝试多种可能的列名（英文和中文）
    const cityName = getCellValue(row, ['city_name', 'cityName', '城市名称', '城市名', '城市']);
    const year = getCellValue(row, ['year', 'Year', '年份', '年度']);
    const baseMin = getCellValue(row, ['base_min', 'baseMin', '基数下限', '下限', 'min']);
    const baseMax = getCellValue(row, ['base_max', 'baseMax', '基数上限', '上限', 'max']);
    const rate = getCellValue(row, ['rate', 'Rate', '费率', '比例', 'rate_value']);

    // 验证必需字段
    if (!cityName) {
      throw new Error(`第${index + 2}行：缺少城市名称`);
    }
    if (year === undefined || year === null) {
      throw new Error(`第${index + 2}行：缺少年份`);
    }
    if (baseMin === undefined || baseMin === null) {
      throw new Error(`第${index + 2}行：缺少基数下限`);
    }
    if (baseMax === undefined || baseMax === null) {
      throw new Error(`第${index + 2}行：缺少基数上限`);
    }
    if (rate === undefined || rate === null) {
      throw new Error(`第${index + 2}行：缺少费率`);
    }

    return {
      city_name: String(cityName),
      year: parseInt(String(year)),
      base_min: parseFloat(String(baseMin)),
      base_max: parseFloat(String(baseMax)),
      rate: parseFloat(String(rate)),
    };
  });
}

/**
 * 解析工资数据sheet
 */
function parseSalariesSheet(sheet: XLSX.WorkSheet): SalaryData[] {
  const jsonData = XLSX.utils.sheet_to_json(sheet);

  if (!Array.isArray(jsonData) || jsonData.length === 0) {
    // 检查sheet是否真的完全为空
    const range = sheet['!ref'];
    if (!range || range === 'A1') {
      throw new Error('工资数据sheet为空，请检查Excel文件中是否存在"工资数据"工作表，并且该工作表包含数据');
    }
    throw new Error('工资数据sheet为空或格式不正确');
  }

  return jsonData.map((row: any, index: number) => {
    // 尝试多种可能的列名
    const employeeId = getCellValue(row, ['employee_id', 'employeeId', '员工ID', '员工编号', '工号']);
    const employeeName = getCellValue(row, ['employee_name', 'employeeName', '员工姓名', '姓名', '员工']);
    const month = getCellValue(row, ['month', 'Month', '月份', '日期', 'month_date']);
    const salaryAmount = getCellValue(row, ['salary_amount', 'salaryAmount', '工资', '工资金额', '金额', 'salary']);

    // 验证必需字段
    if (!employeeId) {
      throw new Error(`第${index + 2}行：缺少员工ID`);
    }
    if (!employeeName) {
      throw new Error(`第${index + 2}行：缺少员工姓名`);
    }
    if (month === undefined || month === null) {
      throw new Error(`第${index + 2}行：缺少月份`);
    }
    if (salaryAmount === undefined || salaryAmount === null) {
      throw new Error(`第${index + 2}行：缺少工资金额`);
    }

    // 处理月份格式（可能是Excel日期序列号或字符串）
    let monthFormatted: string;
    if (typeof month === 'number') {
      // Excel日期序列号（1900年日期系统）
      const date = XLSX.SSF.parse_date_code(month);
      monthFormatted = `${date.y}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
    } else {
      // 字符串，尝试解析
      const dateStr = String(month).trim();
      // 尝试常见的日期格式
      const dateMatch = dateStr.match(/(\d{4})[-\/]?(\d{1,2})[-\/]?(\d{1,2})?/);
      if (dateMatch) {
        const year = dateMatch[1];
        const monthNum = dateMatch[2].padStart(2, '0');
        const day = dateMatch[3] ? dateMatch[3].padStart(2, '0') : '01';
        monthFormatted = `${year}-${monthNum}-${day}`;
      } else {
        // 如果无法解析，使用原始字符串
        monthFormatted = dateStr;
      }
    }

    return {
      employee_id: String(employeeId),
      employee_name: String(employeeName),
      month: monthFormatted,
      salary_amount: parseFloat(String(salaryAmount)),
    };
  });
}

/**
 * 从行对象中获取单元格值，支持多个可能的列名
 */
function getCellValue(row: any, possibleKeys: string[]): any {
  for (const key of possibleKeys) {
    if (row[key] !== undefined && row[key] !== null && row[key] !== '') {
      return row[key];
    }
  }
  return undefined;
}

/**
 * 验证Excel文件结构的辅助函数
 */
export function validateExcelStructure(workbook: XLSX.WorkBook): boolean {
  if (workbook.SheetNames.length < 2) {
    return false;
  }

  // 检查两个sheet是否有数据
  const sheet1 = workbook.Sheets[workbook.SheetNames[0]];
  const sheet2 = workbook.Sheets[workbook.SheetNames[1]];

  const sheet1Json = XLSX.utils.sheet_to_json(sheet1);
  const sheet2Json = XLSX.utils.sheet_to_json(sheet2);

  return sheet1Json.length > 0 && sheet2Json.length > 0;
}