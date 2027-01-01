import { useMemo } from 'react';
import { toFaDigits } from '@/onboarding/utils/digits';
import { cn } from '@/lib/utils';
import { JalaliCalendarHeader } from '@/components/ui/JalaliCalendarHeader';
import { calendarAggregates } from '@/stores/calendarStore';
import type { CalendarCell } from '@/components/ui/useJalaliDatePicker';
import type { CalendarEvent as CalendarEventType } from '@/stores/calendarStore';

const { computeDayIntensity } = calendarAggregates;

export interface AccountingEvent {
  id: string;
  title: string;
  description?: string | null;
  date: string; // Gregorian ISO (YYYY-MM-DD)
  type: 'entry' | 'invoice' | 'expense';
  amount?: number;
  currency?: string;
}

export type DayEvent = CalendarEventType | AccountingEvent;

interface CalendarMonthGridProps {
  calendarCells: CalendarCell[];
  viewYear: number;
  viewMonth: number;
  weekDays: string[];
  dayEvents: DayEvent[];
  selectedDayISO: string | null;
  onSelectDay: (day: number) => void;
  onEdit: (event: CalendarEventType) => void;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
  onPrevYear: () => void;
  onNextYear: () => void;
  maxEventsInMonth: number;
}

const CATEGORY_COLOR: Record<'income' | 'expense' | 'neutral', string> = {
  income: '#22c55e',
  expense: '#ef4444',
  neutral: '#3b82f6',
};

const LEVEL_OPACITY = [0, 0.08, 0.16, 0.28, 0.45];

function withOpacity(hex: string, opacity: number): string {
  const alpha = Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${alpha}`;
}

function eventCategory(e: DayEvent): 'income' | 'expense' | 'neutral' {
  const type = e.type;
  const amount = 'amount' in e ? e.amount : undefined;
  switch (type) {
    case 'entry':
    case 'invoice':
      return 'income';
    case 'expense':
    case 'tax':
      return 'expense';
    case 'cheque':
    case 'custom':
      return (amount ?? 0) > 0 ? 'income' : (amount ?? 0) < 0 ? 'expense' : 'neutral';
    default:
      return 'neutral';
  }
}

function dominantCategory(events: DayEvent[]): 'income' | 'expense' | 'neutral' {
  let income = 0;
  let expense = 0;
  for (const e of events) {
    const c = eventCategory(e);
    if (c === 'income') income += 1;
    else if (c === 'expense') expense += 1;
  }
  if (income > expense) return 'income';
  if (expense > income) return 'expense';
  return 'neutral';
}

export default function CalendarMonthGrid({
  calendarCells,
  viewYear,
  viewMonth,
  weekDays,
  dayEvents,
  selectedDayISO,
  onSelectDay,
  onEdit,
  onMonthChange,
  onYearChange,
  onPrevYear,
  onNextYear,
  maxEventsInMonth,
}: CalendarMonthGridProps) {
  const eventsByDay = useMemo(() => {
    const map = new Map<string, DayEvent[]>();
    dayEvents.forEach(e => {
      const arr = map.get(e.date) ?? [];
      arr.push(e);
      map.set(e.date, arr);
    });
    return map;
  }, [dayEvents]);

  const selectedDayEvents = useMemo(() => {
    if (!selectedDayISO) return [];
    return dayEvents.filter(e => e.date === selectedDayISO);
  }, [dayEvents, selectedDayISO]);

  return (
    <div dir="rtl" className="space-y-4">
      <JalaliCalendarHeader
        viewYear={viewYear}
        viewMonth={viewMonth}
        onMonthChange={onMonthChange}
        onYearChange={onYearChange}
        onPrevYear={onPrevYear}
        onNextYear={onNextYear}
      />

      <section className="rounded-lg p-4 bg-surface-alt">
        <div className="grid grid-cols-7 gap-0.5 mb-1" role="row" aria-label="روزهای هفته">
          {weekDays.map(day => (
            <div
              key={day}
              className="text-center text-xs font-medium py-1"
              style={{ color: 'var(--color-text-muted)' }}
              role="columnheader"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-0.5" role="grid" aria-label="تقویم">
          {calendarCells.map((cell, index) => {
            const cellISO = cell.date
              ? `${cell.date.getFullYear()}-${String(cell.date.getMonth() + 1).padStart(2, '0')}-${String(cell.date.getDate()).padStart(2, '0')}`
              : '';
            const cellEvents = eventsByDay.get(cellISO) ?? [];
            const intensity = computeDayIntensity(dayEvents, cellISO, maxEventsInMonth);
            const base = CATEGORY_COLOR[dominantCategory(cellEvents)];
            const isSelected = Boolean(selectedDayISO && cellISO === selectedDayISO);
            const bg =
              intensity.level > 0
                ? withOpacity(base, LEVEL_OPACITY[intensity.level] ?? 0)
                : isSelected
                  ? 'var(--color-primary-500)'
                  : 'transparent';

            return (
              <button
                key={index}
                type="button"
                disabled={cell.isDisabled}
                onClick={() => !cell.isDisabled && onSelectDay(cell.day)}
                className={cn(
                  'relative flex flex-col items-center justify-center h-12 w-full rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400',
                  cell.isCurrentMonth ? 'text-text-primary' : 'text-text-muted',
                  cell.isToday && 'font-semibold',
                  cell.isDisabled && 'opacity-50 cursor-not-allowed pointer-events-none'
                )}
                style={{
                  color: isSelected
                    ? 'white'
                    : cell.isCurrentMonth
                      ? 'var(--color-text-primary)'
                      : 'var(--color-text-muted)',
                  backgroundColor: bg,
                }}
                role="gridcell"
                aria-selected={isSelected}
                aria-disabled={cell.isDisabled}
                aria-label={`${cell.day} ${['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'][viewMonth - 1]} ${viewYear}`}
              >
                {toFaDigits(cell.day)}
                {cellEvents.length > 0 && (
                  <div className="flex flex-col items-center gap-0.5 mt-1">
                    <div className="flex gap-0.5">
                      {cellEvents.slice(0, 3).map((e, i) => (
                        <span
                          key={i}
                          className="size-1.5 rounded-full"
                          title={e.title}
                          style={{ backgroundColor: CATEGORY_COLOR[eventCategory(e)] }}
                        />
                      ))}
                    </div>
                    {cellEvents.length > 3 && (
                      <span className="text-[0.6rem] leading-none text-text-muted">
                        +{cellEvents.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {selectedDayISO && selectedDayEvents.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {selectedDayEvents.map(e => {
              const cat = eventCategory(e);
              const isStoreEvent = 'recurring' in e;
              return (
                <span
                  key={e.id}
                  onClick={() => isStoreEvent && onEdit(e)}
                  className={cn(
                    'flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border cursor-pointer hover:opacity-80',
                    cat === 'income'
                      ? 'bg-green-500/10 text-green-400 border-green-500/30'
                      : cat === 'expense'
                        ? 'bg-red-500/10 text-red-400 border-red-500/30'
                        : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                  )}
                >
                  <span
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: CATEGORY_COLOR[cat] }}
                  />
                  <span className="truncate max-w-[140px]">{e.title}</span>
                </span>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
