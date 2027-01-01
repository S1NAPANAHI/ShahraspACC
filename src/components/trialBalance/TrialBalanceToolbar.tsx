import React from 'react';
import { Calendar } from 'lucide-react';
import { JalaliDatePicker } from '@/components/ui/JalaliDatePicker';
import FilterSelect from '@/components/shell/FilterSelect';

interface TrialBalanceToolbarProps {
  start: string;
  end: string;
  baseCurrency: string;
  currencies: string[];
  onStartChange: (date: string) => void;
  onEndChange: (date: string) => void;
  onBaseCurrencyChange: (currency: string) => void;
  onClear: () => void;
  count: number;
}

const TOOLBAR_STYLE: React.CSSProperties = {
  background: '#282828',
  borderBottom: '1px solid #363636',
  padding: '0 16px',
  height: '56px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
};

const COUNT_STYLE: React.CSSProperties = {
  color: '#9A9A9A',
  fontSize: '12px',
  whiteSpace: 'nowrap',
};

export default function TrialBalanceToolbar({
  start,
  end,
  baseCurrency,
  currencies,
  onStartChange,
  onEndChange,
  onBaseCurrencyChange,
  onClear,
  count,
}: TrialBalanceToolbarProps) {
  const hasActiveFilter = start !== '' || end !== '' || baseCurrency !== '';
  return (
    <div style={TOOLBAR_STYLE}>
      <div className="flex items-center gap-4" dir="ltr" style={{ minWidth: 0 }}>
        <div className="flex items-center gap-2" style={{ display: 'inline-flex', minWidth: 0 }}>
          <span style={{ color: '#9A9A9A', fontSize: '11px' }}>از تاریخ</span>
          <JalaliDatePicker
            placeholder="انتخاب تاریخ"
            value={start ? new Date(`${start}T00:00:00`) : null}
            onChange={(d: Date | null) => onStartChange(d ? d.toISOString().slice(0, 10) : '')}
            className="w-auto"
          />
          <Calendar className="size-4" style={{ color: '#9A9A9A' }} />
        </div>
        <div className="flex items-center gap-2" style={{ display: 'inline-flex', minWidth: 0 }}>
          <span style={{ color: '#9A9A9A', fontSize: '11px' }}>تا تاریخ</span>
          <JalaliDatePicker
            placeholder="انتخاب تاریخ"
            value={end ? new Date(`${end}T00:00:00`) : null}
            onChange={(d: Date | null) => onEndChange(d ? d.toISOString().slice(0, 10) : '')}
            className="w-auto"
          />
          <Calendar className="size-4" style={{ color: '#9A9A9A' }} />
        </div>
        <FilterSelect
          label="ارز پایه"
          value={baseCurrency}
          options={[
            { value: '', label: 'بدون تبدیل' },
            ...currencies.map((c) => ({ value: c, label: c })),
          ]}
          onChange={onBaseCurrencyChange}
        />
        {hasActiveFilter && (
          <button
            type="button"
            onClick={onClear}
            style={{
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
            }}
          >
            پاک‌کردن
          </button>
        )}
      </div>
      <div style={COUNT_STYLE}>{count} مورد</div>
    </div>
  );
}
