import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { toFaDigits } from '@/onboarding/utils/digits';
import { JALALI_MONTHS } from './jalali';

interface JalaliCalendarHeaderProps {
  viewYear: number;
  viewMonth: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
  onPrevYear: () => void;
  onNextYear: () => void;
  disabled?: boolean;
}

const MONTH_SELECT_STYLE = {
  background: '#1A1A1A',
  border: '1px solid #3A3A3A',
  borderRadius: '8px',
  height: '36px',
  fontSize: '12px',
  color: '#F2F2F2',
  outline: 'none',
  cursor: 'pointer',
  padding: '0 8px',
  minWidth: '110px',
} as const;

const YEAR_SELECT_STYLE = {
  ...MONTH_SELECT_STYLE,
  minWidth: '90px',
} as const;

const CHEVRON_STYLE = {
  background: '#1A1A1A',
  border: '1px solid #3A3A3A',
  borderRadius: '8px',
  height: '36px',
  width: '36px',
  fontSize: '12px',
  color: '#9A9A9A',
  outline: 'none',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'background 150ms',
} as const;

export function JalaliCalendarHeader({
  viewYear,
  viewMonth,
  onMonthChange,
  onYearChange,
  onPrevYear,
  onNextYear,
  disabled = false,
}: JalaliCalendarHeaderProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: '8px',
        marginBottom: '8px',
        borderBottom: '1px solid #363636',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
        }}
      >
        <button
          type="button"
          onClick={onPrevYear}
          disabled={disabled}
          style={{ ...CHEVRON_STYLE, ...(disabled ? { opacity: '0.5', cursor: 'not-allowed' } : {}) }}
          aria-label="سال قبل"
        >
          <ChevronRightIcon className="size-4" />
        </button>
        <select
          value={viewMonth}
          onChange={e => onMonthChange(Number(e.target.value))}
          disabled={disabled}
          style={MONTH_SELECT_STYLE}
          aria-label="ماه"
        >
          {JALALI_MONTHS.map((monthName, index) => (
            <option key={index + 1} value={index + 1}>
              {monthName}
            </option>
          ))}
        </select>
        <select
          value={viewYear}
          onChange={e => onYearChange(Number(e.target.value))}
          disabled={disabled}
          style={YEAR_SELECT_STYLE}
          aria-label="سال"
        >
          {Array.from({ length: 100 }, (_, i) => 1350 + i).map(year => (
            <option key={year} value={year}>
              {toFaDigits(year)}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={onNextYear}
          disabled={disabled}
          style={{ ...CHEVRON_STYLE, ...(disabled ? { opacity: '0.5', cursor: 'not-allowed' } : {}) }}
          aria-label="سال بعد"
        >
          <ChevronLeftIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}
