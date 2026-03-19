import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 禁用严格模式以避免构建时的警告
  reactStrictMode: false,

  // 允许使用服务器组件
  experimental: {
    serverActions: {
      allowedOrigins: ['*'],
    },
  },

  // 输出配置
  output: 'standalone',

  // 编译忽略（可选）
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
};

export default nextConfig;
