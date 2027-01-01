import DocumentsTableRow from './DocumentsTableRow';
import type { Document } from '@/types/document';
import type { DocumentsSortBy } from './documentsConstants';

export interface DocumentsDataTableProps {
  rows: Document[];
  sortBy: DocumentsSortBy | null;
  sortDir: 'asc' | 'desc';
  onSort: (key: DocumentsSortBy) => void;
  onEdit: (document: Document) => void;
  onDelete: (document: Document) => void;
}

const headerCell = (label: string, active: boolean, dir: 'asc' | 'desc', onClick: () => void) => {
  const indicator = active ? (dir === 'asc' ? '▲' : '▼') : '↕';
  return (
    <th
      scope="col"
      onClick={onClick}
      style={{
        color: active ? '#F59E0B' : '#A1A1AA',
        fontWeight: '600',
        borderBottom: active ? '2px solid #F59E0B' : 'none',
        paddingBottom: '12px',
        cursor: 'pointer',
        textAlign: 'right',
        padding: '14px 16px',
        fontSize: '13px',
        letterSpacing: '-0.01em',
      }}
    >
      {label}
      <span style={{ color: '#A1A1AA', fontWeight: '400', marginLeft: '6px', fontSize: '11px' }}>
        {indicator}
      </span>
    </th>
  );
};

const plainHeader = (label: string) => (
  <th
    scope="col"
    style={{
      color: '#A1A1AA',
      fontWeight: '600',
      padding: '14px 16px',
      fontSize: '13px',
      letterSpacing: '-0.01em',
      textAlign: 'right',
    }}
  >
    {label}
  </th>
);

export default function DocumentsDataTable({
  rows,
  sortBy,
  sortDir,
  onSort,
  onEdit,
  onDelete,
}: DocumentsDataTableProps) {
  return (
    <div
      style={{
        overflowX: 'auto',
        borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      <table className="w-full" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
        <thead>
          <tr>
            {headerCell('عنوان', sortBy === 'title', sortDir, () => onSort('title'))}
            {headerCell('فایل', sortBy === 'file_name', sortDir, () => onSort('file_name'))}
            {headerCell('حجم', sortBy === 'size_bytes', sortDir, () => onSort('size_bytes'))}
            {headerCell('تاریخ ساخت', sortBy === 'created_at', sortDir, () => onSort('created_at'))}
            {plainHeader('عملیات')}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <DocumentsTableRow key={row.id} row={row} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
