import JalaliDatePicker from '@/components/forms/JalaliDatePicker';
import constants from './trialBalanceConstants';

interface Props {
  className?: string;
  start: string;
  end: string;
  baseCurrency: string;
  currencies: string[];
  onStartChange: (date: string) => void;
  onEndChange: (date: string) => void;
  onBaseCurrencyChange: (currency: string) => void;
  onClear: () => void;
}

function toLocalISODate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export default function TrialBalanceFilterBar({
  className,
  start,
  end,
  baseCurrency,
  currencies,
  onStartChange,
  onEndChange,
  onBaseCurrencyChange,
  onClear,
}: Props) {
  return (
    <div
      className={`mb-6 flex flex-wrap items-end gap-3 rounded-xl p-4 ${className ?? ''}`}
      style={{
        background: constants.SURFACE,
        border: constants.BORDER,
        borderRadius: '12px',
        padding: '16px 20px',
        marginBottom: '24px',
      }}
    >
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
        <label className="text-xs" style={{ color: constants.MUTED }}>
          ارز پایه (اختیاری)
        </label>
        <select
          value={baseCurrency}
          onChange={e => onBaseCurrencyChange(e.target.value)}
          style={constants.selectStyle}
          dir="ltr"
        >
          <option value="">— بدون تبدیل —</option>
          {currencies.map(c => (
            <option key={c} value={c}>
              {constants.currencyLabel(c)}
            </option>
          ))}
        </select>
      </div>
      {(start !== '' || end !== '' || baseCurrency !== '') && (
        <button type="button" onClick={onClear} style={constants.ghostBtnStyle}>
          پاک‌کردن
        </button>
      )}
    </div>
  );
}
