import Link from 'next/link';
import { Card } from '@/components/ui/Card';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* 页眉 */}
        <header className="mb-8 md:mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            五险一金计算器
          </h1>
          <p className="text-gray-600">
            根据员工工资数据和城市社保标准，计算公司应为员工缴纳的五险一金金额
          </p>
        </header>

        {/* 功能卡片网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
          {/* 数据上传卡片 */}
          <Link href="/upload" className="block">
            <Card className="h-full hover:shadow-xl transition-shadow duration-300">
              <div className="flex flex-col h-full">
                <div className="mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">数据上传</h2>
                  <p className="text-gray-600">
                    上传Excel数据文件，包含城市社保标准和员工工资数据
                  </p>
                </div>
                <div className="mt-auto pt-4 border-t border-gray-100">
                  <span className="text-blue-600 font-medium">开始上传 →</span>
                </div>
              </div>
            </Card>
          </Link>

          {/* 结果查询卡片 */}
          <Link href="/results" className="block">
            <Card className="h-full hover:shadow-xl transition-shadow duration-300">
              <div className="flex flex-col h-full">
                <div className="mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">计算结果</h2>
                  <p className="text-gray-600">
                    查看五险一金计算结果，包括缴费基数和公司应缴金额
                  </p>
                </div>
                <div className="mt-auto pt-4 border-t border-gray-100">
                  <span className="text-green-600 font-medium">查看结果 →</span>
                </div>
              </div>
            </Card>
          </Link>
        </div>

        {/* 使用说明 */}
        <div className="mt-12 max-w-4xl">
          <Card className="bg-blue-50 border-blue-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">使用流程</h3>
            <ol className="list-decimal pl-5 space-y-2 text-gray-700">
              <li>准备Excel文件，包含城市标准和工资数据（下载模板文件）</li>
              <li>点击"数据上传"卡片，上传Excel文件</li>
              <li>在数据上传页面点击"执行计算并存储结果"按钮</li>
              <li>点击"计算结果"卡片查看五险一金计算结果</li>
            </ol>
            <div className="mt-4">
              <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                下载Excel模板 →
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
