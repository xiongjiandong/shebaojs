import { createClient, SupabaseClient } from '@supabase/supabase-js';

// 延迟创建Supabase客户端实例
let supabaseInstance: SupabaseClient | null = null;

/**
 * 获取Supabase客户端实例
 * 延迟验证环境变量，避免构建时立即失败
 */
export function getSupabaseClient(): SupabaseClient {
  if (!supabaseInstance) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // 验证环境变量是否已设置
    if (!supabaseUrl) {
      throw new Error('Missing environment variable: NEXT_PUBLIC_SUPABASE_URL');
    }
    if (!supabaseAnonKey) {
      throw new Error('Missing environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY');
    }

    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false, // 不需要持久化会话（无用户认证）
      },
    });
  }
  return supabaseInstance;
}