import React from 'react';

export interface Column<T> {
  key: string;
  header: string;
  align?: 'left' | 'center' | 'right';
  width?: string;
  render: (row: T, index: number) => React.ReactNode;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  keyFn: (row: T) => string | number;
  onRowClick?: (row: T) => void;
  emptyText?: string;
  footer?: React.ReactNode;
}

/** Generic typed data table — works with any DTO */
function DataTable<T>({ columns, data, keyFn, onRowClick, emptyText = 'No data', footer }: Props<T>) {
  return (
    <div className="table-wrap">
      <table className="dt">
        <thead>
          <tr>
            {columns.map(c => (
              <th key={c.key} style={{ textAlign: c.align || 'left', width: c.width }}>{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr><td colSpan={columns.length} className="empty-state">{emptyText}</td></tr>
          ) : data.map((row, idx) => (
            <tr key={keyFn(row)} className={onRowClick ? 'clickable-row' : ''} onClick={() => onRowClick?.(row)}>
              {columns.map(c => (
                <td key={c.key} style={{ textAlign: c.align }}>{c.render(row, idx)}</td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer && <tfoot>{footer}</tfoot>}
      </table>
    </div>
  );
}

export default DataTable;
