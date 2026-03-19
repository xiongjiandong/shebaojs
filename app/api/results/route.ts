import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabase';

// 路由配置 - 动态数据
export const dynamic = 'force-dynamic';
export const maxDuration = 10;

/**
 * GET /api/results
 * 获取所有计算结果
 */
export async function GET(request: NextRequest) {
  try {
    // 可选：添加分页或过滤参数
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = (page - 1) * limit;

    // 查询结果数据
    const { data: results, error, count } = await getSupabaseClient()
      .from('results')
      .select('*', { count: 'exact' })
      .order('employee_name', { ascending: true })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('查询计算结果失败:', error);
      return NextResponse.json(
        { success: false, error: '查询数据失败', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: results || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: count ? Math.ceil(count / limit) : 1,
      },
    });

  } catch (error) {
    console.error('获取结果失败:', error);

    let errorMessage = '获取结果失败';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/results
 * 清空所有计算结果（可选，用于测试）
 */
export async function DELETE() {
  try {
    const { error } = await getSupabaseClient()
      .from('results')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');

    if (error) {
      return NextResponse.json(
        { success: false, error: '清空结果失败', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '所有计算结果已清空',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: '清空结果失败' },
      { status: 500 }
    );
  }
}