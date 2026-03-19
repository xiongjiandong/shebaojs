import { ReactNode } from 'react';

interface Column<T> {
  key: keyof T | string;
  header: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  format?: (value: any, row: T) => ReactNode;
}

interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  emptyMessage?: string;
  className?: string;
  striped?: boolean;
  compact?: boolean;
}

export function Table<T extends Record<string, any>>({
  data,
  columns,
  emptyMessage = '暂无数据',
  className = '',
  striped = true,
  compact = false,
}: TableProps<T>) {
  if (!data || data.length === 0) {
    return (
      <div className={`text-center py-8 text-gray-500 ${className}`}>
        {emptyMessage}
      </div>
    );
  }

  const tableClasses = `min-w-full divide-y divide-gray-200 ${className}`;
  const headerClasses = compact ? 'px-3 py-2' : 'px-6 py-3';
  const cellClasses = compact ? 'px-3 py-2' : 'px-6 py-4';
  const rowClasses = striped ? 'even:bg-gray-50' : '';

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className={tableClasses}>
        <thead className="bg-gray-50">
          <tr>
            {columns.map((column, index) => (
              <th
                key={column.key as string}
                scope="col"
                className={`${headerClasses} text-left text-xs font-medium text-gray-500 uppercase tracking-wider`}
                style={{
                  width: column.width || 'auto',
                  textAlign: column.align || 'left',
                }}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((row, rowIndex) => (
            <tr key={rowIndex} className={`${rowClasses} hover:bg-gray-50`}>
              {columns.map((column) => {
                const cellValue = row[column.key as keyof T];
                const formattedValue = column.format
                  ? column.format(cellValue, row)
                  : cellValue;

                return (
                  <td
                    key={column.key as string}
                    className={`${cellClasses} whitespace-nowrap text-sm text-gray-900`}
                    style={{ textAlign: column.align || 'left' }}
                  >
                    {formattedValue}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}