import { useMemo } from 'react';
import { toJalaali } from '@/components/ui/jalali';
import { toFaDigits } from '@/onboarding/utils/digits';
import { cn } from '@/lib/utils';
import { calendarFns } from '@/components/ui/calendarUtils';
import type { ColoredEvent } from '@/components/ui/calendarUtils';

interface CalendarWeekViewProps {
  selectedDay: Date | null;
  dayEvents: ColoredEvent[];
  onSelectDay: (date: Date) => void;
  onEdit?: (event: ColoredEvent) => void;
}

const VISIBLE_CHIPS = 4;

const CATEGORY_ORDER: Record<'income' | 'expense' | 'neutral', number> = {
  income: 0,
  expense: 1,
  neutral: 2,
};

function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sortEvents(events: ColoredEvent[]): ColoredEvent[] {
  return [...events].sort(
    (a, b) =>
      CATEGORY_ORDER[calendarFns.classifyEventType(a)] -
      CATEGORY_ORDER[calendarFns.classifyEventType(b)]
  );
}

export default function CalendarWeekView({
  selectedDay,
  dayEvents,
  onSelectDay,
  onEdit,
}: CalendarWeekViewProps) {
  const base = selectedDay ?? new Date();
  const dow = (base.getDay() + 1) % 7;
  const start = new Date(base);
  start.setDate(base.getDate() - dow);
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [start]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, ColoredEvent[]>();
    dayEvents.forEach(e => {
      const arr = map.get(e.date) ?? [];
      arr.push(e);
      map.set(e.date, arr);
    });
    return map;
  }, [dayEvents]);

  const todayISO = new Date().toISOString().slice(0, 10);

  return (
    <div dir="rtl" className="grid grid-cols-7 gap-2">
      {weekDays.map((day, colIndex) => {
        const iso = toISO(day);
        const all = sortEvents(eventsByDay.get(iso) ?? []);
        const visible = all.slice(0, VISIBLE_CHIPS);
        const more = all.length - VISIBLE_CHIPS;
        const { jy, jd } = toJalaali(day);
        const isSelected = selectedDay ? toISO(selectedDay) === iso : false;
        const isToday = todayISO === iso;
        const WEEKDAY_SHORT: string[] = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'];
        const weekdayShort = WEEKDAY_SHORT[day.getDay()];

        return (
          <div
            key={colIndex}
            className={cn(
              'flex flex-col min-w-0 gap-1',
              isSelected ? 'border-[#E0A030]' : 'border-transparent'
            )}
          >
            <button
              type="button"
              onClick={() => onSelectDay(day)}
              className={cn(
                'w-full flex flex-col items-center gap-1 px-1 py-2 rounded-lg border border-transparent text-sm font-medium transition-colors',
                isSelected
                  ? 'bg-[#2E281A] text-[#E0A030] border-[#E0A030]'
                  : isToday
                    ? 'bg-[#1A1A1A] text-[#E0A030] border-[#E0A030]/50'
                    : 'text-[#9A9A9A] hover:bg-[#1E1E1E] hover:border-[#2E2E2E]/60'
              )}
              aria-label={`${jd} ${weekdayShort} ${jy}`}
              aria-selected={isSelected || undefined}
            >
              <span className={cn('font-semibold', isSelected || isToday ? '' : 'text-[#ECECF1]')}>
                {toFaDigits(jd)}
              </span>
              <span className="text-[10px] text-[#6E737D]">{weekdayShort}</span>
            </button>

            <div className="flex-1 min-h-0 flex flex-wrap gap-1 px-1 pb-1 overflow-hidden">
              {visible.map(e => {
                const color = calendarFns.resolveEventColor(e);
                return (
                  <span
                    key={e.id}
                    onClick={() => onEdit?.(e)}
                    className="flex items-center gap-1.5 rounded border px-2 py-0.5 text-[0.6rem] font-medium cursor-pointer hover:opacity-90 transition-opacity border-transparent"
                    style={{ backgroundColor: `${color}10`, borderColor: `${color}50` }}
                    title={e.title}
                  >
                    <span className="size-1.5 rounded-full" style={{ backgroundColor: color }} />
                    <span className="truncate max-w-[110px]">{e.title}</span>
                  </span>
                );
              })}
              {more > 0 && (
                <span className="rounded border px-2 py-0.5 text-[0.6rem] font-medium border-transparent bg-[#1E1E1E] text-[#6E737D]">
                  +{more} بیشتر
                </span>
              )}
              {all.length === 0 && (
                <span className="text-[10px] text-[#6E737D]">—</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
