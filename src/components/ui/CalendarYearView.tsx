import { toGregorian, toJalaali, JALALI_MONTHS } from '@/components/ui/jalali';
import { toFaDigits } from '@/onboarding/utils/digits';
import { cn } from '@/lib/utils';
import { getJalaliDaysInMonth, getJalaliFirstDayOfWeek } from '@/components/ui/jalaliHelpers';
import { CATEGORY_COLOR, calendarFns } from '@/components/ui/calendarUtils';
import type { ColoredEvent } from '@/components/ui/calendarUtils';

function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function eventCategoryColor(events: ColoredEvent[]): string {
  let hasExpense = false;
  let hasIncome = false;
  for (const e of events) {
    const c = calendarFns.classifyEventType(e);
    if (c === 'expense') hasExpense = true;
    if (c === 'income') hasIncome = true;
  }
  if (hasExpense && hasIncome) return '#c084fc';
  if (hasExpense) return CATEGORY_COLOR.expense;
  if (hasIncome) return CATEGORY_COLOR.income;
  return CATEGORY_COLOR.entry;
}

function MiniMonth({
  month,
  viewYear,
  dayEvents,
  maxDaySpending,
  onSelectDay,
  onMonthSelect,
}: {
  month: number;
  viewYear: number;
  dayEvents: ColoredEvent[];
  maxDaySpending: number;
  onSelectDay: (date: Date) => void;
  onMonthSelect: (month: number) => void;
}) {
  const daysInMonth = getJalaliDaysInMonth(viewYear, month);
  const firstDay = getJalaliFirstDayOfWeek(viewYear, month);
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);

  const eventsByDay = new Map<string, ColoredEvent[]>();
  dayEvents.forEach(e => {
    const arr = eventsByDay.get(e.date) ?? [];
    arr.push(e);
    eventsByDay.set(e.date, arr);
  });

  const today = new Date();
  const { jy: ty, jm: tm, jd: td } = toJalaali(today);
  const isTodayMonth = ty === viewYear && tm === month;

  return (
    <section className="rounded-lg border border-border bg-surface p-1 flex flex-col h-full">
      <div
        className="text-[0.7rem] font-semibold text-text-primary px-1 py-1 text-center cursor-pointer select-none hover:bg-surface-hover rounded"
        onClick={() => onMonthSelect(month)}
        role="button"
        tabIndex={0}
        aria-label={`ماه ${JALALI_MONTHS[month - 1]} ${viewYear}`}
      >
        {JALALI_MONTHS[month - 1]}
      </div>
      <div className="grid grid-cols-7 gap-0.5 p-0.5">
        {cells.map((cell, index) => {
          if (cell === null) return <div key={index} />;
          const date = toGregorian(viewYear, month, cell);
          const iso = toISO(date);
          const events = eventsByDay.get(iso) ?? [];
          const intensity = calendarFns.computeDaySpendingIntensity(dayEvents, iso, maxDaySpending);
          const hasEvents = events.length > 0;
          const isToday = isTodayMonth && td === cell;
          return (
            <button
              key={index}
              type="button"
              onClick={() => onSelectDay(date)}
              className={cn(
                'flex flex-col items-center justify-center h-6 w-6 rounded-lg text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#E0A030]',
                'text-[#9A9A9A]',
                isToday ? 'bg-[#E0A030] text-[#1B1B1B]' : 'hover:bg-[#1E1E1E]'
              )}
              style={{ color: 'var(--color-text-primary)', opacity: 1 }}
              title={hasEvents ? `${events.length} رویداد` : undefined}
              aria-current={isToday ? 'date' : undefined}
            >
              {toFaDigits(cell)}
              {hasEvents && (
                <span
                  className="size-[7px] rounded-full mt-0.5 mx-auto"
                  style={{
                    backgroundColor: eventCategoryColor(events),
                    opacity: 0.55 + 0.1125 * intensity.level,
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function CalendarYearView({
  viewYear,
  dayEvents,
  maxDaySpending,
  onSelectDay,
  onMonthSelect,
}: {
  viewYear: number;
  dayEvents: ColoredEvent[];
  maxDaySpending: number;
  onSelectDay: (date: Date) => void;
  onMonthSelect: (month: number) => void;
}) {
  return (
    <div dir="rtl" className="grid grid-cols-3 gap-2">
      {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
        <MiniMonth
          key={month}
          month={month}
          viewYear={viewYear}
          dayEvents={dayEvents}
          maxDaySpending={maxDaySpending}
          onSelectDay={onSelectDay}
          onMonthSelect={onMonthSelect}
        />
      ))}
    </div>
  );
}
