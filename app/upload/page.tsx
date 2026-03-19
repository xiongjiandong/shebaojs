'use client';

import { useState } from 'react';
import { FileUpload } from '@/components/upload/FileUpload';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function UploadPage() {
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message: string;
    details?: any;
  }>({ type: 'idle', message: '' });

  const [calculateStatus, setCalculateStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message: string;
    details?: any;
  }>({ type: 'idle', message: '' });

  const handleUpload = async (file: File) => {
    setUploadStatus({ type: 'loading', message: '上传中...' });

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setUploadStatus({
          type: 'success',
          message: `上传成功！共处理 ${data.data.total} 条数据`,
          details: data.data,
        });
      } else {
        setUploadStatus({
          type: 'error',
          message: `上传失败: ${data.error || '未知错误'}`,
          details: data.details,
        });
      }
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: '上传出错，请检查网络连接',
        details: error instanceof Error ? error.message : String(error),
      });
    }
  };

  const handleCalculate = async () => {
    setCalculateStatus({ type: 'loading', message: '计算中...' });

    try {
      const response = await fetch('/api/calculate', {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setCalculateStatus({
          type: 'success',
          message: `计算完成！共处理 ${data.data.count} 名员工`,
          details: data.data,
        });
      } else {
        setCalculateStatus({
          type: 'error',
          message: `计算失败: ${data.error || '未知错误'}`,
          details: data.suggestion || data.details,
        });
      }
    } catch (error) {
      setCalculateStatus({
        type: 'error',
        message: '计算出错，请检查网络连接',
        details: error instanceof Error ? error.message : String(error),
      });
    }
  };

  const getStatusColor = (type: 'idle' | 'loading' | 'success' | 'error') => {
    switch (type) {
      case 'success': return 'text-green-600 bg-green-50 border-green-200';
      case 'error': return 'text-red-600 bg-red-50 border-red-200';
      case 'loading': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (type: 'idle' | 'loading' | 'success' | 'error') => {
    switch (type) {
      case 'success':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'error':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      case 'loading':
        return (
          <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        );
      default:
        return null;
    }
  };

  const handleDownloadTemplate = () => {
    // 创建一个临时的a标签来下载模板文件
    const link = document.createElement('a');
    link.href = '/template.xlsx';
    link.download = '五险一金计算模板.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* 页眉 */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">数据上传与计算</h1>
          <p className="text-gray-600">
            上传Excel数据文件并执行五险一金计算
          </p>
        </header>

        <div className="space-y-8">
          {/* 数据上传部分 */}
          <Card>
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-1">上传Excel数据</h2>
                <p className="text-gray-600">上传包含城市标准和员工工资数据的Excel文件</p>
              </div>

              <FileUpload onFileSelect={handleUpload} />

              {uploadStatus.type !== 'idle' && (
                <div className={`p-4 rounded-lg border ${getStatusColor(uploadStatus.type)}`}>
                  <div className="flex items-start gap-3">
                    {getStatusIcon(uploadStatus.type)}
                    <div className="flex-1">
                      <p className="font-medium">{uploadStatus.message}</p>
                      {uploadStatus.details && (
                        <div className="mt-2 text-sm">
                          {uploadStatus.type === 'success' && (
                            <div className="grid grid-cols-2 gap-2">
                              <div className="text-gray-700">城市标准:</div>
                              <div className="font-medium">{uploadStatus.details.cities} 条</div>
                              <div className="text-gray-700">工资记录:</div>
                              <div className="font-medium">{uploadStatus.details.salaries} 条</div>
                            </div>
                          )}
                          {uploadStatus.type === 'error' && uploadStatus.details && (
                            <div className="text-gray-700">
                              {typeof uploadStatus.details === 'object' ? (
                                <pre className="text-xs mt-2 bg-white/50 p-2 rounded overflow-auto">
                                  {JSON.stringify(uploadStatus.details, null, 2)}
                                </pre>
                              ) : (
                                uploadStatus.details
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* 计算执行部分 */}
          <Card>
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-1">执行五险一金计算</h2>
                <p className="text-gray-600">基于已上传的数据，计算每位员工的五险一金缴纳金额</p>
              </div>

              <div className="space-y-4">
                <Button
                  onClick={handleCalculate}
                  disabled={calculateStatus.type === 'loading'}
                  variant="success"
                  size="lg"
                >
                  {calculateStatus.type === 'loading' ? '计算中...' : '执行计算并存储结果'}
                </Button>

                <div className="text-sm text-gray-500">
                  <p>计算将基于以下数据：</p>
                  <ul className="list-disc pl-5 mt-1 space-y-1">
                    <li>城市标准表中的"佛山"数据</li>
                    <li>工资表中的所有员工记录</li>
                    <li>计算每位员工的年度月平均工资</li>
                    <li>根据基数上下限确定缴费基数</li>
                    <li>计算公司应缴纳金额 = 缴费基数 × 费率</li>
                  </ul>
                </div>

                {calculateStatus.type !== 'idle' && (
                  <div className={`p-4 rounded-lg border ${getStatusColor(calculateStatus.type)}`}>
                    <div className="flex items-start gap-3">
                      {getStatusIcon(calculateStatus.type)}
                      <div className="flex-1">
                        <p className="font-medium">{calculateStatus.message}</p>
                        {calculateStatus.details && (
                          <div className="mt-2 text-sm">
                            {calculateStatus.type === 'success' && (
                              <div className="space-y-2">
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="text-gray-700">处理员工数:</div>
                                  <div className="font-medium">{calculateStatus.details.count} 名</div>
                                  <div className="text-gray-700">公司总缴费:</div>
                                  <div className="font-medium">
                                    ¥{calculateStatus.details.summary?.totalCompanyFee?.toFixed(2) || '0.00'}
                                  </div>
                                </div>
                                {calculateStatus.details.employees && (
                                  <div className="text-gray-700">
                                    员工列表: {calculateStatus.details.employees.slice(0, 5).join(', ')}
                                    {calculateStatus.details.employees.length > 5 && '...'}
                                  </div>
                                )}
                              </div>
                            )}
                            {calculateStatus.type === 'error' && calculateStatus.details && (
                              <div className="text-gray-700">
                                {calculateStatus.details}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* 模板说明部分 */}
          <Card className="bg-blue-50 border-blue-200">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Excel模板说明</h3>
              <div className="text-gray-700 space-y-3">
                <p>请下载模板文件，按照以下格式准备数据：</p>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">工作表1: 城市标准 (cities)</h4>
                    <div className="overflow-x-auto">
                      <table className="min-w-full bg-white rounded border">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-3 py-2 text-left text-sm font-medium text-gray-700 border">城市名称</th>
                            <th className="px-3 py-2 text-left text-sm font-medium text-gray-700 border">年份</th>
                            <th className="px-3 py-2 text-left text-sm font-medium text-gray-700 border">基数下限</th>
                            <th className="px-3 py-2 text-left text-sm font-medium text-gray-700 border">基数上限</th>
                            <th className="px-3 py-2 text-left text-sm font-medium text-gray-700 border">费率</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="px-3 py-2 text-sm border">佛山</td>
                            <td className="px-3 py-2 text-sm border">2024</td>
                            <td className="px-3 py-2 text-sm border">3958.00</td>
                            <td className="px-3 py-2 text-sm border">26421.00</td>
                            <td className="px-3 py-2 text-sm border">0.16</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">工作表2: 工资数据 (salaries)</h4>
                    <div className="overflow-x-auto">
                      <table className="min-w-full bg-white rounded border">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-3 py-2 text-left text-sm font-medium text-gray-700 border">员工ID</th>
                            <th className="px-3 py-2 text-left text-sm font-medium text-gray-700 border">员工姓名</th>
                            <th className="px-3 py-2 text-left text-sm font-medium text-gray-700 border">月份</th>
                            <th className="px-3 py-2 text-left text-sm font-medium text-gray-700 border">工资</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="px-3 py-2 text-sm border">EMP001</td>
                            <td className="px-3 py-2 text-sm border">张三</td>
                            <td className="px-3 py-2 text-sm border">2024-01-01</td>
                            <td className="px-3 py-2 text-sm border">8000.00</td>
                          </tr>
                          <tr>
                            <td className="px-3 py-2 text-sm border">EMP002</td>
                            <td className="px-3 py-2 text-sm border">李四</td>
                            <td className="px-3 py-2 text-sm border">2024-01-01</td>
                            <td className="px-3 py-2 text-sm border">12000.00</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-blue-200">
                  <button
                    onClick={handleDownloadTemplate}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    下载Excel模板
                  </button>
                  <p className="text-sm text-gray-600 mt-2">
                    注意：列名支持中英文，系统会自动识别。请确保数据格式正确。
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}