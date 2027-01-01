import EntriesTableRow from './EntriesTableRow';
import type { JournalEntry } from '@/types';
import commonConstants from '@/components/shell/commonConstants';

export type EntrySortBy = 'date' | 'description' | 'status' | 'total';

interface EntriesDataTableProps {
  rows: JournalEntry[];
  sortBy: EntrySortBy | null;
  sortDir: 'asc' | 'desc';
  onSort: (key: EntrySortBy) => void;
  selected: Set<string>;
  onToggle: (id: string, checked: boolean) => void;
  onPost: (id: string) => void;
  onReverse: (entry: JournalEntry) => void;
  reasons: Record<string, string>;
  onReasonChange: (id: string, value: string) => void;
  busy: boolean;
  exponentByCurrency: Map<string, number>;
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

export default function EntriesDataTable({
  rows,
  sortBy,
  sortDir,
  onSort,
  selected,
  onToggle,
  onPost,
  onReverse,
  reasons,
  onReasonChange,
  busy,
  exponentByCurrency,
}: EntriesDataTableProps) {
  return (
    <div style={{ overflowX: 'auto', borderRadius: '12px', border: commonConstants.BORDER }}>
      <table className="w-full" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
        <thead>
          <tr>
            <th
              scope="col"
              style={{
                textAlign: 'center',
                padding: '14px 16px',
                fontSize: '13px',
                fontWeight: '600',
                letterSpacing: '-0.01em',
                color: '#E4E4E7',
              }}
            >
              انتخاب
            </th>
            {headerCell('تاریخ', sortBy === 'date', sortDir, () => onSort('date'))}
            {headerCell('شرح', sortBy === 'description', sortDir, () => onSort('description'))}
            {headerCell('وضعیت', sortBy === 'status', sortDir, () => onSort('status'))}
            {headerCell('جمع بدهکار', sortBy === 'total', sortDir, () => onSort('total'))}
            <th
              scope="col"
              style={{
                textAlign: 'center',
                padding: '14px 16px',
                fontSize: '13px',
                fontWeight: '600',
                letterSpacing: '-0.01em',
                color: '#E4E4E7',
              }}
            >
              عملیات
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(entry => (
            <EntriesTableRow
              key={entry.id}
              entry={entry}
              selected={selected.has(entry.id)}
              onToggle={checked => onToggle(entry.id, checked)}
              onPost={() => onPost(entry.id)}
              onReverse={() => onReverse(entry)}
              reason={reasons[entry.id] ?? ''}
              onReasonChange={value => onReasonChange(entry.id, value)}
              busy={busy}
              exponentByCurrency={exponentByCurrency}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
