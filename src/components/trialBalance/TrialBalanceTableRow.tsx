import constants from './trialBalanceConstants';
import type { TrialBalanceRow } from '@/types';

const cellBorder = { borderColor: 'rgba(255,255,255,0.07)' } as const;

export interface TrialBalanceTableRowProps {
  row: TrialBalanceRow;
}

export default function TrialBalanceTableRow({ row }: TrialBalanceTableRowProps) {
  const money = (minor: number) => constants.money(minor, row.minor_unit_exponent);

  return (
    <tr
      style={{
        borderBottom: '1px solid rgba(255,255,255,0.07)',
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
      <td className="px-4 py-4" style={{ color: '#E4E4E7', fontSize: '13px', fontWeight: '600' }}>
        <span
          dir="ltr"
          style={{
            fontFamily: "'Vazirmatn Variable', Vazirmatn, 'JetBrains Mono', Consolas, monospace",
            fontSize: '12px',
            fontVariantNumeric: 'tabular-nums',
            color: '#E4E4E7',
            background: 'rgba(161, 161, 161, 0.12)',
            padding: '2px 8px',
            borderRadius: '6px',
            letterSpacing: '0.05em',
          }}
        >
          {row.code}
        </span>
      </td>
      <td
        className="px-4 py-4"
        style={{ ...cellBorder, color: '#E4E4E7', fontSize: '14px', fontWeight: '500' }}
      >
        {row.name}
      </td>
      <td className="px-4 py-4 text-center" style={cellBorder}>
        <span
          style={{
            fontSize: '12px',
            fontWeight: '600',
            background: 'rgba(161, 161, 161, 0.12)',
            color: '#A1A1AA',
            padding: '2px 8px',
            borderRadius: '6px',
          }}
        >
          {constants.currencyLabel(row.currency)}
        </span>
      </td>
      <td
        className="px-4 py-4 text-right"
        style={{
          ...cellBorder,
          fontVariantNumeric: 'tabular-nums',
          color: '#A1A1AA',
          fontSize: '13px',
        }}
      >
        {money(row.opening_minor)}
      </td>
      <td
        className="px-4 py-4 text-right"
        style={{
          ...cellBorder,
          fontVariantNumeric: 'tabular-nums',
          color: '#E4E4E7',
          fontSize: '13px',
        }}
      >
        {money(row.total_debit_minor)}
      </td>
      <td
        className="px-4 py-4 text-right"
        style={{
          ...cellBorder,
          fontVariantNumeric: 'tabular-nums',
          color: '#E4E4E7',
          fontSize: '13px',
        }}
      >
        {money(row.total_credit_minor)}
      </td>
      <td
        className="px-4 py-4 text-right"
        style={{
          ...cellBorder,
          fontVariantNumeric: 'tabular-nums',
          color: '#A1A1AA',
          fontSize: '13px',
        }}
      >
        {money(row.total_debit_minor - row.total_credit_minor)}
      </td>
      <td
        className="px-4 py-4 text-right"
        style={{
          ...cellBorder,
          fontVariantNumeric: 'tabular-nums',
          fontWeight: '600',
          color: '#E4E4E7',
          fontSize: '13px',
        }}
      >
        {money(row.opening_minor + row.total_debit_minor - row.total_credit_minor)}
      </td>
    </tr>
  );
}
