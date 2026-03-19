import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "五险一金计算器",
  description: "根据员工工资数据和城市社保标准，计算公司应为员工缴纳的五险一金金额",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${inter.className} antialiased bg-gray-50`}>
        {/* 导航栏 */}
        <nav className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex">
                <div className="flex-shrink-0 flex items-center">
                  <Link href="/" className="text-xl font-bold text-gray-900">
                    五险一金计算器
                  </Link>
                </div>
                <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                  <Link
                    href="/"
                    className="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                  >
                    首页
                  </Link>
                  <Link
                    href="/upload"
                    className="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                  >
                    数据上传
                  </Link>
                  <Link
                    href="/results"
                    className="border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                  >
                    计算结果
                  </Link>
                </div>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:items-center">
                <div className="text-sm text-gray-500">
                  v1.0.0
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* 主要内容 */}
        <main className="min-h-screen">
          {children}
        </main>

        {/* 页脚 */}
        <footer className="bg-white border-t border-gray-200">
          <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="text-sm text-gray-500">
                © 2024 五险一金计算器. 仅供演示使用。
              </div>
              <div className="mt-4 md:mt-0 flex space-x-6">
                <a href="#" className="text-sm text-gray-500 hover:text-gray-700">
                  使用说明
                </a>
                <a href="#" className="text-sm text-gray-500 hover:text-gray-700">
                  常见问题
                </a>
                <a href="#" className="text-sm text-gray-500 hover:text-gray-700">
                  联系支持
                </a>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
