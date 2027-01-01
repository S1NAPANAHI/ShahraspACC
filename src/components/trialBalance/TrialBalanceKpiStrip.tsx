import { useMemo } from 'react';
import MoneyText from '@/components/ui/MoneyText';
import constants from './trialBalanceConstants';
import type { TrialBalanceRow } from '@/types';

interface Props {
  className?: string;
  rows: TrialBalanceRow[];
}

export default function TrialBalanceKpiStrip({ className, rows }: Props) {
  const summaries = useMemo(() => {
    const byCurrency = new Map<
      string,
      { debit: number; credit: number; exponent: number; count: number }
    >();
    for (const row of rows) {
      const entry = byCurrency.get(row.currency) ?? {
        debit: 0,
        credit: 0,
        exponent: row.minor_unit_exponent,
        count: 0,
      };
      entry.debit += row.total_debit_minor;
      entry.credit += row.total_credit_minor;
      entry.count += 1;
      byCurrency.set(row.currency, entry);
    }
    return Array.from(byCurrency.entries());
  }, [rows]);

  const accountCount = rows.length;
  const currencyCount = summaries.length;
  const balancedCount = summaries.filter(([, s]) => s.debit === s.credit).length;

  const kpi = (title: string, value: string | number, tone?: string) => (
    <div
      className="rounded-xl p-4"
      style={{
        background: constants.SURFACE,
        border: constants.BORDER,
        borderRadius: '12px',
        padding: '16px',
      }}
    >
      <div
        className="text-xs font-medium"
        style={{ color: constants.MUTED, fontSize: '13px', fontWeight: '500' }}
      >
        {title}
      </div>
      <div
        className="mt-1 text-xl font-bold tabular-nums"
        style={{
          color: tone ?? constants.TEXT,
          fontSize: '20px',
          fontWeight: '700',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {value}
      </div>
    </div>
  );

  return (
    <div className={`mb-6 ${className ?? ''}`}>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4" style={{ marginBottom: '16px' }}>
        {kpi('تعداد حساب‌ها', accountCount)}
        {kpi('تعداد ارزها', currencyCount)}
        {kpi('ارزهای متوازن', balancedCount, constants.EMERALD_TEXT)}
        {kpi(
          'ارزهای نامتوازن',
          currencyCount - balancedCount,
          currencyCount - balancedCount > 0 ? '#F87171' : constants.MUTED
        )}
      </div>
      {summaries.length > 0 && (
        <div
          role="status"
          className="flex flex-wrap gap-2 rounded-md border px-3 py-2 text-sm"
          style={{
            borderColor: 'rgba(255,255,255,0.07)',
            background: constants.SURFACE,
            color: constants.MUTED,
          }}
        >
          {summaries.map(([currency, s]) => {
            const balanced = s.debit === s.credit;
            return (
              <span key={currency} className="inline-flex items-center gap-1">
                <span className="font-medium" style={{ color: constants.TEXT }}>
                  جمع {constants.currencyLabel(currency)}:
                </span>
                بدهکار <MoneyText minor={s.debit} exponent={s.exponent} />، بستانکار{' '}
                <MoneyText minor={s.credit} exponent={s.exponent} />
                {balanced ? (
                  <strong style={{ color: constants.EMERALD_TEXT }}>— متوازن</strong>
                ) : (
                  <strong style={{ color: '#F87171' }}>— نامتوازن</strong>
                )}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
