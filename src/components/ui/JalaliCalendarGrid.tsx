import { toFaDigits } from '@/onboarding/utils/digits';
import type { CalendarCell } from './useJalaliDatePicker';

interface JalaliCalendarGridProps {
  calendarCells: CalendarCell[];
  viewMonth: number;
  viewYear: number;
  weekDays: string[];
  onSelectDay: (day: number) => void;
  disabled?: boolean;
}

const WEEKDAY_STYLE = {
  color: '#9A9A9A',
  fontSize: '11px',
  fontWeight: '500',
  height: '28px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
} as const;

const DAY_CELL_STYLE = {
  height: '32px',
  width: '32px',
  margin: '0 auto',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#E5E5E5',
  cursor: 'pointer',
  transition: 'background 150ms',
} as const;

const SELECTED_DAY_STYLE = {
  ...DAY_CELL_STYLE,
  background: '#E0A030',
  color: '#1B1B1B',
  fontWeight: '700',
} as const;

const TODAY_DAY_STYLE = {
  ...DAY_CELL_STYLE,
  border: '1px solid #E0A030',
  color: '#E0A030',
} as const;

export function JalaliCalendarGrid({
  calendarCells,
  viewMonth,
  viewYear,
  weekDays,
  onSelectDay,
  disabled = false,
}: JalaliCalendarGridProps) {
  return (
    <div className="p-3" dir="rtl" style={{ gap: '4px' }}>
      {/* Week Day Headers */}
      <div className="grid grid-cols-7 gap-1 text-center" role="row" aria-label="روزهای هفته">
        {weekDays.map(day => (
          <div
            key={day}
            style={WEEKDAY_STYLE}
            role="columnheader"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1" role="grid" aria-label="تقويم">
        {calendarCells.map((cell, index) => {
          const isSelected = cell.isSelected;
          const isToday = cell.isToday && !cell.isSelected;
          const isOutOfMonth = !cell.isCurrentMonth;

          return (
            <button
              key={index}
              type="button"
              onClick={() => !cell.isDisabled && onSelectDay(cell.day)}
              disabled={cell.isDisabled || disabled}
              style={{
                ...(isSelected ? SELECTED_DAY_STYLE : {}),
                ...(isToday ? TODAY_DAY_STYLE : {}),
                ...(isOutOfMonth ? { color: '#555555' } : {}),
                ...(cell.isDisabled ? { opacity: '0.5', cursor: 'not-allowed', pointerEvents: 'none' } : {}),
              }}
              role="gridcell"
              aria-selected={cell.isSelected}
              aria-disabled={cell.isDisabled}
              aria-label={`${cell.day} ${['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'][viewMonth - 1]} ${viewYear}`}
            >
              {toFaDigits(cell.day)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
