import TrialBalanceTableRow from './TrialBalanceTableRow';
import type { TrialBalanceRow } from '@/types';
import type { TrialBalanceSortBy } from './trialBalanceConstants';

export interface TrialBalanceDataTableProps {
  rows: TrialBalanceRow[];
  sortBy: TrialBalanceSortBy | null;
  sortDir: 'asc' | 'desc';
  onSort: (key: TrialBalanceSortBy) => void;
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

export default function TrialBalanceDataTable({
  rows,
  sortBy,
  sortDir,
  onSort,
}: TrialBalanceDataTableProps) {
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
            {headerCell('کد', sortBy === 'code', sortDir, () => onSort('code'))}
            {headerCell('نام', sortBy === 'name', sortDir, () => onSort('name'))}
            {headerCell('ارز', sortBy === 'currency', sortDir, () => onSort('currency'))}
            {headerCell('مانده افتتاحیه', sortBy === 'opening_minor', sortDir, () =>
              onSort('opening_minor')
            )}
            {headerCell('گردش بدهکار', sortBy === 'total_debit_minor', sortDir, () =>
              onSort('total_debit_minor')
            )}
            {headerCell('گردش بستانکار', sortBy === 'total_credit_minor', sortDir, () =>
              onSort('total_credit_minor')
            )}
            {plainHeader('خالص')}
            {plainHeader('مانده پایانی')}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <TrialBalanceTableRow key={row.account_id} row={row} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
