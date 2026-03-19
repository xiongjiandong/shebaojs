import { getSupabaseClient } from './supabase';

// 计算结果的接口定义
export interface CalculationResult {
  employee_name: string;
  avg_salary: number;
  contribution_base: number;
  company_fee: number;
}

// 默认城市名称（硬编码，可以从数据库查询或让用户选择）
const DEFAULT_CITY_NAME = '佛山';

/**
 * 执行五险一金计算
 * 步骤：
 * 1. 从cities表获取佛山社保标准
 * 2. 从salaries表获取所有员工工资数据
 * 3. 按员工分组计算平均工资
 * 4. 确定每位员工的缴费基数（根据基数上下限）
 * 5. 计算公司应缴金额
 * 6. 返回计算结果数组
 */
export async function calculateInsurance(): Promise<CalculationResult[]> {
  try {
    // 1. 获取佛山社保标准（获取最新年份的数据）
    const { data: cityData, error: cityError } = await getSupabaseClient()
      .from('cities')
      .select('*')
      .eq('city_name', DEFAULT_CITY_NAME)
      .order('year', { ascending: false })
      .limit(1);

    if (cityError) {
      console.error('城市标准查询错误详情:', cityError);
      throw new Error(`获取城市标准数据失败: ${cityError.message}`);
    }
    if (!cityData || cityData.length === 0) {
      console.error(`未找到城市"${DEFAULT_CITY_NAME}"的标准数据，请先上传城市数据`);
      throw new Error(`未找到城市"${DEFAULT_CITY_NAME}"的标准数据，请先上传城市标准数据`);
    }

    const cityRecord = cityData[0];
    const { base_min, base_max, rate } = cityRecord;

    // 2. 获取所有员工工资数据
    const { data: salariesData, error: salariesError } = await getSupabaseClient()
      .from('salaries')
      .select('employee_name, salary_amount');

    if (salariesError) {
      throw new Error(`获取工资数据失败: ${salariesError.message}`);
    }
    if (!salariesData || salariesData.length === 0) {
      throw new Error('工资数据为空，请先上传数据');
    }

    // 3. 按员工分组计算平均工资
    const employeeGroups = salariesData.reduce((groups, record) => {
      const { employee_name, salary_amount } = record;
      if (!groups[employee_name]) {
        groups[employee_name] = {
          total: 0,
          count: 0,
        };
      }
      groups[employee_name].total += salary_amount;
      groups[employee_name].count += 1;
      return groups;
    }, {} as Record<string, { total: number; count: number }>);

    // 4. 计算每位员工的结果
    const results: CalculationResult[] = Object.entries(employeeGroups).map(([employeeName, data]) => {
      const avgSalary = data.total / data.count;

      // 确定缴费基数（根据基数上下限）
      let contributionBase: number;
      if (avgSalary < base_min) {
        contributionBase = base_min;
      } else if (avgSalary > base_max) {
        contributionBase = base_max;
      } else {
        contributionBase = avgSalary;
      }

      // 计算公司应缴金额
      const companyFee = contributionBase * rate;

      return {
        employee_name: employeeName,
        avg_salary: parseFloat(avgSalary.toFixed(2)),
        contribution_base: parseFloat(contributionBase.toFixed(2)),
        company_fee: parseFloat(companyFee.toFixed(2)),
      };
    });

    // 按员工姓名排序
    results.sort((a, b) => a.employee_name.localeCompare(b.employee_name));

    console.log(`计算完成，共处理 ${results.length} 名员工`);
    return results;

  } catch (error) {
    console.error('五险一金计算失败:', error);
    throw error;
  }
}

/**
 * 验证计算逻辑的辅助函数（用于测试）
 */
export function testCalculationLogic(
  salaries: number[],
  baseMin: number,
  baseMax: number,
  rate: number
): { avgSalary: number; contributionBase: number; companyFee: number } {
  const avgSalary = salaries.reduce((sum, salary) => sum + salary, 0) / salaries.length;

  let contributionBase: number;
  if (avgSalary < baseMin) {
    contributionBase = baseMin;
  } else if (avgSalary > baseMax) {
    contributionBase = baseMax;
  } else {
    contributionBase = avgSalary;
  }

  const companyFee = contributionBase * rate;

  return {
    avgSalary: parseFloat(avgSalary.toFixed(2)),
    contributionBase: parseFloat(contributionBase.toFixed(2)),
    companyFee: parseFloat(companyFee.toFixed(2)),
  };
}