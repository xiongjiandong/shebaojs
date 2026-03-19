import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { parseExcelData } from '@/lib/excel-parser';
import { getSupabaseClient } from '@/lib/supabase';

// 路由配置 - 文件上传需要动态处理和更长超时
export const dynamic = 'force-dynamic'; // 禁用静态优化
export const maxDuration = 30; // 最大执行时间30秒
export const runtime = 'nodejs'; // 使用Node.js运行时

// 最大文件大小：10MB
const MAX_FILE_SIZE = 10 * 1024 * 1024;

/**
 * POST /api/upload
 * 上传Excel文件并解析数据到数据库
 */
export async function POST(request: NextRequest) {
  try {
    // 解析multipart/form-data
    const formData = await request.formData();
    const file = formData.get('file') as File;

    // 验证文件
    if (!file) {
      return NextResponse.json(
        { success: false, error: '未提供文件' },
        { status: 400 }
      );
    }

    if (!file.name.match(/\.(xlsx|xls)$/i)) {
      return NextResponse.json(
        { success: false, error: '仅支持Excel文件格式 (.xlsx, .xls)' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: `文件大小超过限制 (最大 ${MAX_FILE_SIZE / 1024 / 1024}MB)` },
        { status: 400 }
      );
    }

    // 读取文件内容
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'buffer' });

    // 解析Excel数据
    const { citiesData, salariesData } = parseExcelData(workbook);

    console.log(`解析成功: ${citiesData.length} 条城市标准, ${salariesData.length} 条工资记录`);

    // 插入数据到Supabase（使用upsert，避免重复）
    let insertedCount = 0;
    let errorCount = 0;

    // 插入城市标准数据
    let citiesErrorDetails = null;
    let salariesErrorDetails = null;

    if (citiesData.length > 0) {
      const { error: citiesError, data: citiesInserted } = await getSupabaseClient()
        .from('cities')
        .upsert(citiesData, { onConflict: 'city_name,year' })
        .select();

      if (citiesError) {
        console.error('插入城市数据失败:', citiesError);
        console.error('城市数据内容:', JSON.stringify(citiesData, null, 2));
        citiesErrorDetails = citiesError;
        errorCount++;
      } else {
        console.log(`成功插入 ${citiesData.length} 条城市数据`);
        insertedCount += citiesData.length;
      }
    } else {
      console.log('城市数据为空，跳过插入');
    }

    // 插入工资数据
    if (salariesData.length > 0) {
      const { error: salariesError, data: salariesInserted } = await getSupabaseClient()
        .from('salaries')
        .upsert(salariesData, { onConflict: 'employee_id,month' })
        .select();

      if (salariesError) {
        console.error('插入工资数据失败:', salariesError);
        console.error('工资数据内容（前2条）:', JSON.stringify(salariesData.slice(0, 2), null, 2));
        salariesErrorDetails = salariesError;
        errorCount++;
      } else {
        console.log(`成功插入 ${salariesData.length} 条工资数据`);
        insertedCount += salariesData.length;
      }
    } else {
      console.log('工资数据为空，跳过插入');
    }

    if (errorCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: '部分数据插入失败',
          details: {
            inserted: insertedCount,
            failed: errorCount,
            total: citiesData.length + salariesData.length,
            citiesError: citiesErrorDetails?.message || null,
            salariesError: salariesErrorDetails?.message || null,
            parsedCitiesCount: citiesData.length,
            parsedSalariesCount: salariesData.length
          }
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '数据上传成功',
      data: {
        cities: citiesData.length,
        salaries: salariesData.length,
        total: insertedCount,
      },
    });

  } catch (error) {
    console.error('上传处理失败:', error);

    // 提供更有用的错误信息
    let errorMessage = '上传处理失败';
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
 * GET /api/upload
 * 提供上传状态信息（可选）
 */
export async function GET() {
  return NextResponse.json({
    message: 'Excel上传API',
    endpoints: {
      POST: {
        description: '上传Excel文件',
        parameters: {
          file: 'Excel文件 (multipart/form-data)',
        },
        limits: {
          maxFileSize: `${MAX_FILE_SIZE / 1024 / 1024}MB`,
          allowedFormats: ['.xlsx', '.xls'],
        },
      },
    },
  });
}