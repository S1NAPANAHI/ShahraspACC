import MoneyText from '@/components/ui/MoneyText';
import constants from './trialBalanceConstants';

interface TrialBalanceCurrencyStripProps {
  summaries: Array<[string, { debit: number; credit: number; exponent: number }]>;
}

export default function TrialBalanceCurrencyStrip({
  summaries,
}: TrialBalanceCurrencyStripProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
        padding: '8px 4px',
      }}
    >
      {summaries.map(([currency, s]) => {
        const balanced = s.debit === s.credit;
        return (
          <span
            key={currency}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md"
            style={{
              background: '#1E1E1E',
              border: '1px solid #3A3A3A',
              color: '#F2F2F2',
              fontSize: '12px',
            }}
          >
            <span style={{ color: '#9A9A9A', fontSize: '11px' }}>جمع {constants.currencyLabel(currency)}:</span>
            <span style={{ color: '#F2F2F2', fontWeight: '600' }}>بدهکار </span>
            <MoneyText minor={s.debit} exponent={s.exponent} />
                        <span style={{ color: '#9A9A9A', fontSize: '12px' }}>{','}</span>
            <span style={{ color: '#F2F2F2', fontWeight: '600' }}>بستانکار </span>
            <MoneyText minor={s.credit} exponent={s.exponent} />
            <span
              style={{
                color: balanced ? '#34D399' : '#E0A030',
                fontWeight: '600',
                marginLeft: '4px',
              }}
            >
              {balanced ? '— متوازن' : '— نامتوازن'}
            </span>
          </span>
        );
      })}
    </div>
  );
}
