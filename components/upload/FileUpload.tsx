'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSizeMB?: number;
  label?: string;
  disabled?: boolean;
}

export function FileUpload({
  onFileSelect,
  accept = '.xlsx,.xls',
  maxSizeMB = 10,
  label = '选择Excel文件',
  disabled = false,
}: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setError('');

    if (!file) {
      return;
    }

    // 验证文件类型
    if (!accept.split(',').some(ext => file.name.toLowerCase().endsWith(ext.replace('.', '')))) {
      setError(`仅支持 ${accept} 格式的文件`);
      return;
    }

    // 验证文件大小
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setError(`文件大小不能超过 ${maxSizeMB}MB`);
      return;
    }

    setFileName(file.name);
    onFileSelect(file);
  };

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleClear = () => {
    setFileName('');
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept={accept}
          className="hidden"
          disabled={disabled}
        />
        <Button
          onClick={handleButtonClick}
          variant="primary"
          disabled={disabled}
        >
          {label}
        </Button>

        {fileName && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">已选择: {fileName}</span>
            <button
              type="button"
              onClick={handleClear}
              className="text-sm text-red-600 hover:text-red-800"
            >
              清除
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
          {error}
        </div>
      )}

      <div className="text-sm text-gray-500 space-y-1">
        <p>支持格式: {accept}</p>
        <p>最大文件大小: {maxSizeMB}MB</p>
        <p>Excel文件应包含两个工作表: 城市标准和工资数据</p>
      </div>
    </div>
  );
}