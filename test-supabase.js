#!/usr/bin/env node

/**
 * Supabase 连接测试脚本
 * 运行: node test-supabase.js
 */

const { createClient } = require('@supabase/supabase-js');

// 从环境变量读取配置
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://diiokbqxeogqabzbqhcr.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpaW9rYnF4ZW9ncWFiemJxaGNyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3MzczNjIsImV4cCI6MjA4OTMxMzM2Mn0.uPBudK6e5CRXoWYWLQEQfau8xCPPR5ovMG0k8hD9Ah8';

async function testSupabaseConnection() {
  console.log('🔗 测试 Supabase 连接...');
  console.log(`URL: ${supabaseUrl.substring(0, 30)}...`);
  console.log(`Key: ${supabaseAnonKey.substring(0, 20)}...`);

  try {
    // 创建客户端
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // 测试连接：查询 cities 表
    console.log('\n📊 测试数据库连接...');
    const { data, error } = await supabase
      .from('cities')
      .select('count')
      .limit(1);

    if (error) {
      console.error('❌ 数据库连接失败:', error.message);

      // 尝试创建表
      console.log('\n📝 尝试检查表是否存在...');
      const { error: tablesError } = await supabase
        .from('cities')
        .select('*')
        .limit(1);

      if (tablesError && tablesError.code === '42P01') {
        console.log('⚠️  cities 表不存在，需要执行 supabase-setup.sql');
        console.log('   在 Supabase SQL Editor 中运行:');
        console.log('   cat supabase-setup.sql | psql [你的数据库连接]');
      }

      return false;
    }

    console.log('✅ 数据库连接成功！');

    // 查询表数据
    console.log('\n📋 查询现有数据...');
    const { data: cities, error: citiesError } = await supabase
      .from('cities')
      .select('*')
      .limit(5);

    if (citiesError) {
      console.error('❌ 查询数据失败:', citiesError.message);
    } else {
      console.log(`📊 找到 ${cities.length} 条城市记录`);
      if (cities.length > 0) {
        console.log('   示例数据:');
        cities.forEach(city => {
          console.log(`   - ${city.city_name} ${city.year}: ${city.base_min}-${city.base_max} (${city.rate})`);
        });
      }
    }

    return true;

  } catch (error) {
    console.error('❌ 测试过程中发生错误:', error.message);
    console.error('完整错误:', error);
    return false;
  }
}

// 运行测试
testSupabaseConnection().then(success => {
  console.log('\n' + '='.repeat(50));
  if (success) {
    console.log('🎉 Supabase 连接测试通过！');
    console.log('✅ 可以继续部署到 Vercel');
  } else {
    console.log('🚨 Supabase 连接测试失败');
    console.log('🔧 请检查:');
    console.log('   1. Supabase URL 和密钥是否正确');
    console.log('   2. 数据库是否已初始化 (运行 supabase-setup.sql)');
    console.log('   3. 网络连接是否正常');
  }
  console.log('='.repeat(50));
  process.exit(success ? 0 : 1);
});