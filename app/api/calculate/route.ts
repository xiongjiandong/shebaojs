import { NextRequest, NextResponse } from 'next/server';
import { calculateInsurance } from '@/lib/calculator';
import { getSupabaseClient } from '@/lib/supabase';

// 路由配置 - 计算可能需要较长时间
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/**
 * POST /api/calculate
 * 执行五险一金计算并存储结果
 */
export async function POST(request: NextRequest) {
  try {
    console.log('开始执行五险一金计算...');

    // 执行计算逻辑
    const results = await calculateInsurance();

    if (results.length === 0) {
      return NextResponse.json(
        { success: false, error: '没有可计算的数据，请先上传工资数据' },
        { status: 400 }
      );
    }

    console.log(`计算完成，共 ${results.length} 条结果，开始存储...`);

    // 清空旧结果表（可选：可以保留历史记录，这里简单清空）
    const { error: deleteError } = await getSupabaseClient()
      .from('results')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // 删除所有记录

    if (deleteError) {
      console.error('清空旧结果失败:', deleteError);
      // 不立即返回错误，尝试继续插入（可能表是空的）
    }

    // 插入新计算结果
    const { error: insertError } = await getSupabaseClient()
      .from('results')
      .insert(results);

    if (insertError) {
      console.error('插入计算结果失败:', insertError);
      return NextResponse.json(
        {
          success: false,
          error: '存储计算结果失败',
          details: insertError.message
        },
        { status: 500 }
      );
    }

    console.log('计算结果存储成功');

    return NextResponse.json({
      success: true,
      message: '五险一金计算完成',
      data: {
        count: results.length,
        employees: results.map(r => r.employee_name),
        summary: {
          totalCompanyFee: results.reduce((sum, r) => sum + r.company_fee, 0),
          avgContributionBase: results.reduce((sum, r) => sum + r.contribution_base, 0) / results.length,
        },
      },
    });

  } catch (error) {
    console.error('计算执行失败:', error);

    let errorMessage = '计算执行失败';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    // 根据错误类型提供更有用的信息
    if (errorMessage.includes('未找到城市')) {
      return NextResponse.json(
        { success: false, error: errorMessage, suggestion: '请先上传城市标准数据' },
        { status: 400 }
      );
    }

    if (errorMessage.includes('工资数据为空')) {
      return NextResponse.json(
        { success: false, error: errorMessage, suggestion: '请先上传员工工资数据' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}

/**
 * GET /api/calculate
 * 获取计算状态信息（可选）
 */
export async function GET() {
  try {
    // 获取最近的计算结果统计
    const { data: recentResults, error } = await getSupabaseClient()
      .from('results')
      .select('calculated_at')
      .order('calculated_at', { ascending: false })
      .limit(1);

    let lastCalculated = null;
    if (recentResults && recentResults.length > 0) {
      lastCalculated = recentResults[0].calculated_at;
    }

    return NextResponse.json({
      message: '五险一金计算API',
      endpoints: {
        POST: {
          description: '触发五险一金计算并存储结果',
          notes: '需要先上传城市标准和工资数据',
        },
      },
      status: {
        hasResults: !error && recentResults && recentResults.length > 0,
        lastCalculated,
      },
    });
  } catch (error) {
    return NextResponse.json({
      message: '五险一金计算API',
      error: '无法获取状态信息',
    });
  }
}