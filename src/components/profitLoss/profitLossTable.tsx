import type { ReactNode } from 'react';
import { currencyLabel, money } from './profitLossConstants';
import type { ProfitLossRow } from '@/types';

const TH_STYLE: React.CSSProperties = {
  padding: '8px 16px',
  textAlign: 'right' as const,
  color: '#9A9A9A',
  fontSize: '12px',
  fontWeight: '600',
  borderBottom: '1px solid #363636',
  background: '#262626',
};

const TD_STYLE: React.CSSProperties = {
  padding: '8px 16px',
  color: '#F2F2F2',
  fontSize: '13px',
};

const SUBTOTAL_ROW_STYLE: React.CSSProperties = {
  background: '#282828',
  borderTop: '1px solid #3A3A3A',
};

const currencyBadge = (currency: string) => (
  <span
    dir="ltr"
    style={{
      fontSize: '11px',
      fontWeight: '600',
      padding: '2px 8px',
      borderRadius: '6px',
      background: '#262626',
      color: '#F2F2F2',
      fontFamily: "'JetBrains Mono', Consolas, monospace",
      whiteSpace: 'nowrap',
    }}
  >
    {currencyLabel(currency)}
  </span>
);

const AmountCell = ({
  minor,
  exponent,
  mutedZero = false,
}: {
  minor: number;
  exponent: number;
  mutedZero?: boolean;
}) => (
  <span
    dir="ltr"
    style={{
      fontVariantNumeric: 'tabular-nums',
      fontFamily: "'JetBrains Mono', Consolas, monospace",
      color: minor === 0 && mutedZero ? '#9A9A9A' : '#F2F2F2',
      fontSize: '13px',
      whiteSpace: 'nowrap',
    }}
  >
    {money(minor, exponent)}
  </span>
);

export const renderSection = ({
  rows,
  label,
}: {
  rows: ProfitLossRow[];
  label: string;
}) => {
  const byCurrency = new Map<string, { total: number; exponent: number }>();
  for (const r of rows) {
    const g = byCurrency.get(r.currency) ?? { total: 0, exponent: r.minor_unit_exponent };
    g.total += r.net_minor;
    byCurrency.set(r.currency, g);
  }

  const sorted = [...rows].sort((a, b) => a.code.localeCompare(b.code, 'fa'));

  const headerCell = (text: string) => (
    <th
      scope="col"
      style={{
        ...TH_STYLE,
        textAlign: 'right',
      }}
    >
      {text}
    </th>
  );

  const bodyCell = (
    content: ReactNode,
    options: { bold?: boolean; mono?: boolean; muted?: boolean } = {}
  ) => (
    <td
      style={{
        ...TD_STYLE,
        fontSize: options.bold ? '14px' : '13px',
        fontWeight: options.bold ? '600' : options.mono ? '400' : '500',
        color: options.muted ? '#9A9A9A' : '#F2F2F2',
        fontFamily: options.mono ? "'JetBrains Mono', Consolas, monospace" : undefined,
        whiteSpace: 'nowrap',
      }}
    >
      {content}
    </td>
  );

  return (
    <table className="w-full" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
      <thead>
        <tr>
          {headerCell('کد')}
          {headerCell('نام حساب')}
          {headerCell('ارز')}
          {headerCell('بدهکار')}
          {headerCell('بستانکار')}
          {headerCell('خالص')}
        </tr>
      </thead>
      <tbody>
        {sorted.map(r => (
            <tr
              key={r.account_id}
              style={{
                borderBottom: '1px solid #2E2E2E',
                background: '#222222',
                transition: 'background 150ms',
              }}
            >
              {bodyCell(r.code, { mono: true, muted: true })}
              {bodyCell(r.name, { bold: true })}
              {bodyCell(currencyBadge(r.currency))}
              {bodyCell(
                <AmountCell
                  minor={r.total_debit_minor}
                  exponent={r.minor_unit_exponent}
                  mutedZero
                />,
                { mono: true }
              )}
              {bodyCell(
                <AmountCell
                  minor={r.total_credit_minor}
                  exponent={r.minor_unit_exponent}
                  mutedZero
                />,
                { mono: true }
              )}
              {bodyCell(
                <AmountCell minor={r.net_minor} exponent={r.minor_unit_exponent} mutedZero />,
                { mono: true, bold: true }
              )}
            </tr>
          ))}
        {Array.from(byCurrency.entries()).map(([currency, { total, exponent }]) => (
          <tr
            key={currency}
            style={SUBTOTAL_ROW_STYLE}
          >
            <td
              colSpan={5}
              style={{
                padding: '8px 16px',
                borderBottom: '1px solid #333333',
                textAlign: 'right',
                color: '#9A9A9A',
                fontSize: '13px',
                fontWeight: '600',
              }}
            >
              {label} ({currencyLabel(currency)}):
            </td>
            <td
              style={{
                padding: '8px 16px',
                borderBottom: '1px solid #333333',
                textAlign: 'right',
                color: '#F2F2F2',
                fontSize: '13px',
                fontWeight: '700',
                fontVariantNumeric: 'tabular-nums',
                fontFamily: "'JetBrains Mono', Consolas, monospace",
                whiteSpace: 'nowrap',
              }}
            >
              <AmountCell minor={total} exponent={exponent} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
