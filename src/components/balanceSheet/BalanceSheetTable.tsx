import type { BalanceSheetRow } from '@/types';
import {
  badgeStyle,
  amountStyle,
  formatMagnitude,
  formatMinor,
  mutedAmountStyle,
  strongAmountStyle,
  currencyLabel,
} from './balanceSheetConstants';

type Kind = 'asset' | 'liability' | 'equity';

const KIND_SUBTOTAL: Record<Kind, string> = {
  asset: 'جمع دارایی‌ها',
  liability: 'جمع بدهی‌ها',
  equity: 'جمع حقوق مالکین',
};

const COL_GROUP = (
  <>
    <col style={{ width: '96px' }} />
    <col />
    <col style={{ width: '110px' }} />
    <col style={{ width: '220px' }} />
  </>
);

const header = (
  <tr style={{ background: '#262626', borderBottom: '1px solid #363636' }}>
    <th scope="col" style={{ padding: '8px 16px', textAlign: 'right', color: '#9A9A9A', fontSize: '12px', fontWeight: '600' }}>
      کد
    </th>
    <th scope="col" style={{ padding: '8px 16px', textAlign: 'right', color: '#9A9A9A', fontSize: '12px', fontWeight: '600' }}>
      نام
    </th>
    <th scope="col" style={{ padding: '8px 16px', textAlign: 'right', color: '#9A9A9A', fontSize: '12px', fontWeight: '600' }}>
      ارز
    </th>
    <th scope="col" style={{ padding: '8px 16px', textAlign: 'right', color: '#9A9A9A', fontSize: '12px', fontWeight: '600' }}>
      مانده
    </th>
  </tr>
);

const row = (r: BalanceSheetRow, kind: Kind) => {
  const signed = kind === 'asset' ? r.balance_minor : -r.balance_minor;
  const displayed = formatMagnitude(signed, r.minor_unit_exponent);
  const amountCell = displayed === null ? (
    <span style={mutedAmountStyle}>—</span>
  ) : (
    <span dir="ltr" style={strongAmountStyle}>
      {displayed}
    </span>
  );
  return (
    <tr
      key={r.code + r.currency}
      style={{
        borderBottom: '1px solid #2E2E2E',
        background: '#222222',
        transition: 'background 150ms',
      }}
    >
      <td style={{ padding: '8px 16px', textAlign: 'right' }}>
        <span style={badgeStyle} dir="ltr">
          {r.code}
        </span>
      </td>
      <td style={{ padding: '8px 16px', textAlign: 'right', fontSize: '14px', color: '#E4E4E7' }}>
        {r.name}
      </td>
      <td style={{ padding: '8px 16px', textAlign: 'right' }}>
        <span
          style={{
            ...badgeStyle,
            background: '#2D2D2D',
            border: '1px solid #3A3A3A',
            fontSize: '11px',
            padding: '2px 8px',
            color: '#D4D4D4',
          }}
          dir="ltr"
        >
          {r.currency}
        </span>
      </td>
      <td style={{ padding: '8px 16px', ...amountStyle }}>{amountCell}</td>
    </tr>
  );
};

const subtotal = (kind: Kind, currency: string, total: number, exponent: number) => {
  const signedTotal = kind === 'asset' ? total : -total;
  const displayed = formatMinor(signedTotal, exponent);
  return (
    <tr
      style={{
        background: '#282828',
        borderTop: '1px solid #3A3A3A',
      }}
    >
      <td
        colSpan={3}
        style={{
          padding: '8px 16px',
          borderBottom: '1px solid #333333',
          textAlign: 'right',
          color: '#9A9A9A',
          fontSize: '13px',
          fontWeight: '600',
        }}
      >
        {KIND_SUBTOTAL[kind]} ({currencyLabel(currency)}):
      </td>
      <td style={{ padding: '8px 16px', ...amountStyle }}>
        {displayed === null ? (
          <span style={mutedAmountStyle}>—</span>
        ) : (
          <span dir="ltr" style={{ ...strongAmountStyle, fontWeight: '700' }}>
            {displayed}
          </span>
        )}
      </td>
    </tr>
  );
};

interface BalanceSheetTableProps {
  kind: Kind;
  blocks: { currency: string; exponent: number; rows: BalanceSheetRow[]; total: number }[];
}

export default function BalanceSheetTable({ kind, blocks }: BalanceSheetTableProps) {
  return (
    <table className="w-full" style={{ borderCollapse: 'separate', borderSpacing: 0, tableLayout: 'fixed' }}>
      <colgroup>
        {COL_GROUP}
      </colgroup>
      <thead>{header}</thead>
      <tbody>
        {blocks.flatMap((b) => [
          ...b.rows.map((r) => row(r, kind)),
          subtotal(kind, b.currency, b.total, b.exponent),
        ])}
      </tbody>
    </table>
  );
}
