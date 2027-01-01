import commonConstants from './commonConstants';

export interface Column<T> {
  key: string;
  label: string;
  align: 'start' | 'end' | 'center';
  cell: (row: T) => React.ReactNode;
}

export interface TableActions<T> {
  view?: (row: T) => void;
  edit?: (row: T) => void;
  delete?: (id: string) => void;
  rowId: (row: T) => string;
}

export interface CommonDataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  sortBy?: string | null;
  sortDir?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  actions?: TableActions<T>;
  borderless?: boolean;
}

export default function CommonDataTable<T>({
  rows,
  columns,
  sortBy,
  sortDir,
  onSort,
  actions,
  borderless = false,
}: CommonDataTableProps<T>) {
  return (
    <div
      style={{
        overflowX: 'auto',
        ...(borderless ? {} : { borderRadius: '12px', border: commonConstants.BORDER }),
      }}
    >
      <table className="w-full" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
        <thead>
          <tr>
            {columns.map(col => (
              <th
                key={col.key}
                scope="col"
                onClick={onSort ? () => onSort(col.key) : undefined}
                style={{
                  color: sortBy === col.key ? '#F59E0B' : '#A1A1AA',
                  fontWeight: '600',
                  borderBottom: sortBy === col.key ? '2px solid #F59E0B' : commonConstants.BORDER,
                  padding: '12px 16px',
                  cursor: onSort ? 'pointer' : 'default',
                  textAlign:
                    col.align === 'end' ? 'right' : col.align === 'center' ? 'center' : 'left',
                  fontSize: '13px',
                  letterSpacing: '-0.01em',
                }}
              >
                {col.label}
                {sortBy === col.key && onSort && (
                  <span
                    style={{
                      color: '#A1A1AA',
                      fontWeight: '400',
                      marginLeft: '6px',
                      fontSize: '11px',
                    }}
                  >
                    {sortDir === 'asc' ? '▲' : '▼'}
                  </span>
                )}
              </th>
            ))}
            {actions && (
              <th
                scope="col"
                style={{
                  textAlign: 'center',
                  padding: '12px 16px',
                  fontSize: '13px',
                  fontWeight: '600',
                  letterSpacing: '-0.01em',
                  color: '#E4E4E7',
                  borderBottom: commonConstants.BORDER,
                }}
              >
                عملیات
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr
              key={actions ? actions.rowId(row) : String(row)}
              style={{
                borderBottom: commonConstants.BORDER,
                background: 'transparent',
                transition: 'background 150ms',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLTableRowElement).style.background = '#1A1D23';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLTableRowElement).style.background = 'transparent';
              }}
            >
              {columns.map(col => (
                <td
                  key={col.key}
                  style={{
                    padding: '12px 16px',
                    borderBottom: commonConstants.BORDER,
                    ...(col.align === 'end'
                      ? {
                          textAlign: 'right',
                          fontVariantNumeric: 'tabular-nums',
                          fontWeight: '600',
                          color: '#E4E4E7',
                        }
                      : {}),
                    ...(col.align === 'center' ? { textAlign: 'center', color: '#E4E4E7' } : {}),
                    ...(col.align === 'start'
                      ? { textAlign: 'left', color: '#E4E4E7', fontSize: '14px' }
                      : {}),
                  }}
                >
                  {col.cell(row)}
                </td>
              ))}
              {actions && (
                <td
                  style={{
                    padding: '12px 16px',
                    borderBottom: commonConstants.BORDER,
                    textAlign: 'center',
                  }}
                >
                  <div className="flex items-center justify-center gap-2">
                    {actions.view && (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          actions.view!(row);
                        }}
                        style={commonConstants.ghostBtn('#3B82F6')}
                        aria-label={`مشاهده ${actions.rowId(row)}`}
                        title="مشاهده"
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                    )}
                    {actions.edit && (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          actions.edit!(row);
                        }}
                        style={commonConstants.ghostBtn('#818CF8')}
                        aria-label={`ویرایش ${actions.rowId(row)}`}
                        title="ویرایش"
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                    )}
                    {actions.delete && (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          actions.delete!(actions.rowId(row));
                        }}
                        style={commonConstants.ghostBtnDelete()}
                        aria-label={`حذف ${actions.rowId(row)}`}
                        title="حذف"
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
