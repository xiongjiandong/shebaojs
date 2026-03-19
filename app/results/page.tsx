'use client';

import { useEffect, useState } from 'react';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface ResultRecord {
  id: string;
  employee_name: string;
  avg_salary: number;
  contribution_base: number;
  company_fee: number;
  calculated_at: string;
}

export default function ResultsPage() {
  const [results, setResults] = useState<ResultRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<{
    totalEmployees: number;
    totalCompanyFee: number;
    avgContributionBase: number;
    lastCalculated: string | null;
  }>({
    totalEmployees: 0,
    totalCompanyFee: 0,
    avgContributionBase: 0,
    lastCalculated: null,
  });

  const fetchResults = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/results');
      const data = await response.json();

      if (response.ok && data.success) {
        setResults(data.data);

        // 计算统计信息
        if (data.data.length > 0) {
          const totalCompanyFee = data.data.reduce((sum: number, r: ResultRecord) => sum + r.company_fee, 0);
          const avgContributionBase = data.data.reduce((sum: number, r: ResultRecord) => sum + r.contribution_base, 0) / data.data.length;
          const lastCalculated = data.data[0]?.calculated_at || null;

          setStats({
            totalEmployees: data.data.length,
            totalCompanyFee,
            avgContributionBase,
            lastCalculated,
          });
        }
      } else {
        setError(data.error || '获取数据失败');
      }
    } catch (error) {
      setError('网络错误，请检查连接');
      console.error('获取结果失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  const columns = [
    {
      key: 'employee_name',
      header: '员工姓名',
      width: '20%',
    },
    {
      key: 'avg_salary',
      header: '平均工资',
      width: '20%',
      align: 'right' as const,
      format: (value: number) => (
        <span className="font-medium">¥{value.toFixed(2)}</span>
      ),
    },
    {
      key: 'contribution_base',
      header: '缴费基数',
      width: '20%',
      align: 'right' as const,
      format: (value: number) => (
        <span className="font-medium text-blue-600">¥{value.toFixed(2)}</span>
      ),
    },
    {
      key: 'company_fee',
      header: '公司应缴金额',
      width: '20%',
      align: 'right' as const,
      format: (value: number) => (
        <span className="font-medium text-green-600">¥{value.toFixed(2)}</span>
      ),
    },
    {
      key: 'calculated_at',
      header: '计算时间',
      width: '20%',
      format: (value: string) => {
        const date = new Date(value);
        return (
          <div className="text-sm text-gray-600">
            <div>{date.toLocaleDateString()}</div>
            <div className="text-xs">{date.toLocaleTimeString()}</div>
          </div>
        );
      },
    },
  ];

  const formatCurrency = (amount: number) => {
    return `¥${amount.toFixed(2)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* 页眉 */}
        <header className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">计算结果</h1>
              <p className="text-gray-600">五险一金计算结果总览</p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={fetchResults}
                disabled={loading}
                variant="secondary"
              >
                {loading ? '刷新中...' : '刷新数据'}
              </Button>
              <Button
                onClick={() => window.open('/upload', '_self')}
                variant="primary"
              >
                上传新数据
              </Button>
            </div>
          </div>
        </header>

        {/* 统计卡片 */}
        {results.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <div className="space-y-2">
                <div className="text-sm text-gray-500">员工总数</div>
                <div className="text-3xl font-bold text-gray-900">{stats.totalEmployees}</div>
                <div className="text-sm text-gray-600">已计算员工数量</div>
              </div>
            </Card>

            <Card>
              <div className="space-y-2">
                <div className="text-sm text-gray-500">公司总缴费</div>
                <div className="text-3xl font-bold text-green-600">
                  {formatCurrency(stats.totalCompanyFee)}
                </div>
                <div className="text-sm text-gray-600">所有员工公司应缴总额</div>
              </div>
            </Card>

            <Card>
              <div className="space-y-2">
                <div className="text-sm text-gray-500">平均缴费基数</div>
                <div className="text-3xl font-bold text-blue-600">
                  {formatCurrency(stats.avgContributionBase)}
                </div>
                <div className="text-sm text-gray-600">
                  最后计算: {stats.lastCalculated ? new Date(stats.lastCalculated).toLocaleString() : '未知'}
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* 主要内容 */}
        <Card>
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">计算结果详情</h2>
                <p className="text-gray-600">每位员工的五险一金计算明细</p>
              </div>
              {results.length > 0 && (
                <div className="text-sm text-gray-500">
                  共 {results.length} 条记录，最后更新: {
                    stats.lastCalculated ? new Date(stats.lastCalculated).toLocaleString() : '未知'
                  }
                </div>
              )}
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                <p className="text-gray-600">加载数据中...</p>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 mx-auto mb-4 text-red-500">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-gray-900 font-medium mb-2">获取数据失败</p>
                <p className="text-gray-600 mb-4">{error}</p>
                <Button onClick={fetchResults} variant="primary">
                  重试
                </Button>
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 mx-auto mb-4 text-gray-400">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-gray-900 font-medium mb-2">暂无计算结果</p>
                <p className="text-gray-600 mb-4">请先上传数据并执行计算</p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button onClick={() => window.open('/upload', '_self')} variant="primary">
                    前往上传数据
                  </Button>
                  <Button onClick={fetchResults} variant="secondary">
                    刷新页面
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <Table
                  data={results}
                  columns={columns}
                  className="mt-4"
                  striped
                />

                {/* 导出和操作按钮 */}
                <div className="flex flex-col sm:flex-row gap-3 justify-between pt-6 border-t border-gray-200">
                  <div className="text-sm text-gray-600">
                    提示：计算结果已自动保存到数据库，可随时查看
                  </div>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => {
                        // 简单导出为CSV
                        const headers = ['员工姓名', '平均工资', '缴费基数', '公司应缴金额', '计算时间'];
                        const csvContent = [
                          headers.join(','),
                          ...results.map(r => [
                            r.employee_name,
                            r.avg_salary,
                            r.contribution_base,
                            r.company_fee,
                            new Date(r.calculated_at).toLocaleString()
                          ].join(','))
                        ].join('\n');

                        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                        const link = document.createElement('a');
                        link.href = URL.createObjectURL(blob);
                        link.download = `五险一金计算结果_${new Date().toISOString().split('T')[0]}.csv`;
                        link.click();
                      }}
                      variant="secondary"
                      size="sm"
                    >
                      导出CSV
                    </Button>
                    <Button
                      onClick={fetchResults}
                      variant="secondary"
                      size="sm"
                    >
                      刷新数据
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </Card>

        {/* 计算说明 */}
        {results.length > 0 && (
          <Card className="mt-8 bg-blue-50 border-blue-200">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">计算说明</h3>
              <div className="text-gray-700 space-y-3">
                <p>五险一金计算基于以下规则：</p>
                <ul className="list-disc pl-5 space-y-2">
                  <li>
                    <span className="font-medium">平均工资计算</span>：计算每位员工所有月份工资的平均值
                  </li>
                  <li>
                    <span className="font-medium">缴费基数确定</span>：
                    <ul className="list-circle pl-5 mt-1 space-y-1">
                      <li>平均工资低于基数下限 → 使用下限</li>
                      <li>平均工资高于基数上限 → 使用上限</li>
                      <li>平均工资在上下限之间 → 使用平均工资</li>
                    </ul>
                  </li>
                  <li>
                    <span className="font-medium">公司应缴金额</span>：缴费基数 × 费率（当前使用佛山费率）
                  </li>
                  <li>
                    <span className="font-medium">数据来源</span>：城市标准表和员工工资表
                  </li>
                </ul>
                <div className="pt-4 border-t border-blue-200 text-sm text-gray-600">
                  注：当前计算仅使用"佛山"的城市标准。如需其他城市，请在Excel中上传相应标准。
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}