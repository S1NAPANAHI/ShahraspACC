import React from 'react';
import constants from './trialBalanceConstants';
import { formatMoneyFa } from '@/lib/formatMoney';

interface TrialBalanceBalanceStripProps {
  summaries: Array<[string, { debit: number; credit: number; exponent: number }]>;
}

const BALANCE_BAR_STYLE: React.CSSProperties = {
  background: '#282828',
  borderBottom: '1px solid #363636',
  padding: '4px 16px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '8px',
  flexWrap: 'wrap',
};

export default function TrialBalanceBalanceStrip({
  summaries,
}: TrialBalanceBalanceStripProps) {
  if (!summaries || summaries.length === 0) return null;
  return (
    <div style={BALANCE_BAR_STYLE}>
      {summaries.map(([currency, s]) => {
        const balanced = s.debit === s.credit;
        return (
          <span
            key={currency}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontVariantNumeric: 'tabular-nums',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ color: '#9A9A9A', fontSize: '11px' }}>
              جمع {constants.currencyLabel(currency)}:
            </span>
            <span
              style={{
                color: balanced ? '#34D399' : '#E0A030',
                fontWeight: '600',
              }}
            >
              {formatMoneyFa(s.debit, s.exponent)} — {formatMoneyFa(s.credit, s.exponent)}
            </span>
            <span
              style={{
                background: '#142E23',
                color: '#34D399',
                fontSize: '11px',
                fontWeight: '600',
                padding: '1px 6px',
                borderRadius: '6px',
                whiteSpace: 'nowrap',
              }}
            >
              {balanced ? 'متوازن' : 'نامتوازن'}
            </span>
          </span>
        );
      })}
    </div>
  );
}
