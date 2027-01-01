import JalaliDatePicker from '@/components/forms/JalaliDatePicker';
import React from 'react';

interface TrialBalanceFilterRowProps {
  start: string;
  end: string;
  baseCurrency: string;
  currencies: string[];
  onStartChange: (date: string) => void;
  onEndChange: (date: string) => void;
  onBaseCurrencyChange: (currency: string) => void;
  onClear: () => void;
  hasActiveFilter: boolean;
  count: number;
}

function toLocalISODate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const ACTION_STYLE: React.CSSProperties = {
  background: '#282828',
  border: '1px solid #3A3A3A',
  color: '#F2F2F2',
  height: '40px',
  padding: '0 16px',
  borderRadius: '10px',
  fontSize: '13px',
  fontWeight: '600',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
};

const SELECT_STYLE: React.CSSProperties = {
  background: '#1A1A1A',
  border: '1px solid #3A3A3A',
  color: '#F2F2F2',
  height: '36px',
  borderRadius: '8px',
  fontSize: '13px',
  outline: 'none',
  cursor: 'pointer',
  width: '100%',
};

export default function TrialBalanceFilterRow({
  start,
  end,
  baseCurrency,
  currencies,
  onStartChange,
  onEndChange,
  onBaseCurrencyChange,
  onClear,
  hasActiveFilter,
  count,
}: TrialBalanceFilterRowProps) {
  return (
    <div
      className="bg-[#282828] border-b border-[#363636] px-4 h-14 flex items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-2" dir="ltr" style={{ minWidth: 0 }}>
        <div className="flex flex-col gap-1">
          <JalaliDatePicker
            id="trial-start"
            label="از تاریخ"
            value={start ? new Date(`${start}T00:00:00`) : null}
            onChange={d => onStartChange(d ? toLocalISODate(d) : '')}
          />
        </div>
        <div className="flex flex-col gap-1">
          <JalaliDatePicker
            id="trial-end"
            label="تا تاریخ"
            value={end ? new Date(`${end}T00:00:00`) : null}
            onChange={d => onEndChange(d ? toLocalISODate(d) : '')}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label style={{ color: '#9A9A9A', fontSize: '11px', fontWeight: '500', marginBottom: '2px', display: 'block', textAlign: 'right' }}>
            ارز پایه (اختیاری)
          </label>
          <select
            value={baseCurrency}
            onChange={e => onBaseCurrencyChange(e.target.value)}
            dir="ltr"
            className="w-full"
            style={SELECT_STYLE}
          >
            <option value="">— بدون تبدیل —</option>
            {currencies.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        {hasActiveFilter && (
          <button type="button" onClick={onClear} style={ACTION_STYLE}>
            پاک‌کردن
          </button>
        )}
        <span
          style={{
            color: '#9A9A9A',
            fontSize: '12px',
            background: '#1E1E1E',
            border: '1px solid #3A3A3A',
            padding: '4px 10px',
            borderRadius: '6px',
            whiteSpace: 'nowrap',
            marginLeft: 'auto',
          }}
        >
          {count} مورد
        </span>
      </div>
    </div>
  );
}
