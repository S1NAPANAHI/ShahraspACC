import { useMemo } from 'react';
import { toFaDigits } from '@/onboarding/utils/digits';
import { cn } from '@/lib/utils';
import { calendarFns } from '@/components/ui/calendarUtils';
import type { CalendarEvent } from '@/stores/calendarStore';
import type { CalendarCell } from '@/components/ui/useJalaliDatePicker';
import type { ColoredEvent } from '@/components/ui/calendarUtils';

export type CalendarDensity = 'comfortable' | 'compact';

interface CalendarMonthCardProps {
  cell: CalendarCell;
  dayEvents: ColoredEvent[];
  selectedDayISO: string | null;
  density: CalendarDensity;
  onSelectDay: (day: number) => void;
  onEdit?: (event: CalendarEvent) => void;
}

function eventDateISO(cell: CalendarCell): string {
  const d = cell.date;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function CalendarMonthCard({
  cell,
  dayEvents,
  selectedDayISO,
  density,
  onSelectDay,
  onEdit,
}: CalendarMonthCardProps) {
  const iso = eventDateISO(cell);
  const cellEvents = useMemo(() => dayEvents.filter(e => e.date === iso), [dayEvents, iso]);
  const isSelected = Boolean(selectedDayISO && iso === selectedDayISO);
  const isToday = cell.isToday;
  const isCurrentMonth = cell.isCurrentMonth;

  const cellPadding = density === 'comfortable' ? 'p-2' : 'p-1.5';
  const titleSize = density === 'comfortable' ? 'text-[0.65rem]' : 'text-[0.6rem]';

  const hasEvents = cellEvents.length > 0;

  const base = cn(
    'relative flex flex-col items-start justify-start rounded-xl border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0A030]',
    cellPadding,
    'w-full min-h-[96px]',
    'cursor-pointer',
    cell.isDisabled && 'cursor-not-allowed pointer-events-none'
  );

  let surface: string;
  let borderCls: string;
  if (cell.isDisabled || !isCurrentMonth) {
    surface = 'bg-[#1E1E1E]';
    borderCls = 'border-[#262626]/60 text-[#6E737D]';
  } else {
    surface = 'bg-[#222222]';
    borderCls = 'border-[#2E2E2E]';
  }
  if (isSelected) {
    surface = 'bg-[#2E281A]';
    borderCls = 'border-[#E0A030]';
  } else if (isToday && isCurrentMonth) {
    borderCls = 'border-[#E0A030]/50';
  }

  return (
    <button
      type="button"
      disabled={cell.isDisabled}
      onClick={() => !cell.isDisabled && onSelectDay(cell.day)}
      className={cn(base, surface, borderCls)}
      aria-selected={isSelected}
      aria-disabled={cell.isDisabled}
    >
      <div className="flex items-start justify-between w-full mb-1.5">
        <span
          className={cn(
            'font-semibold text-sm',
            !isCurrentMonth ? 'text-[#6E737D]' : 'text-[#ECECF1]'
          )}
        >
          {toFaDigits(cell.day)}
        </span>
        {isToday && isCurrentMonth && (
          <span
            className="size-2 rounded-full shrink-0"
            style={{ backgroundColor: '#E0A030' }}
            aria-hidden="true"
          />
        )}
      </div>

      {hasEvents && (
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap gap-1">
            {cellEvents.slice(0, 3).map((e, i) => {
              const color = calendarFns.resolveEventColor(e);
              const isStoreEvent = 'recurring' in e && e.recurring !== undefined;
              return (
                <span
                  key={i}
                  onClick={ev => {
                    ev.stopPropagation();
                    isStoreEvent && onEdit?.(e as unknown as CalendarEvent);
                  }}
                  className={cn(
                    'flex items-center gap-1.5 rounded border px-2 py-0.5 text-[0.6rem] font-medium cursor-pointer hover:opacity-90 transition-opacity border-transparent',
                    'bg-[#FFFFFF]/05'
                  )}
                  style={{ borderColor: `${color}50` }}
                  title={e.title}
                >
                  <span
                    className={cn(titleSize, 'rounded-full shrink-0')}
                    style={{ backgroundColor: color }}
                  />
                  <span className="truncate max-w-[120px]">{e.title}</span>
                </span>
              );
            })}
          </div>
          {cellEvents.length > 3 && (
            <span className={cn(titleSize, 'leading-none text-[#6E737D]')}>
              +{cellEvents.length - 3} بیشتر
            </span>
          )}
        </div>
      )}

      {isSelected && (
        <div className="mt-1 h-0.5 w-full rounded-full" style={{ backgroundColor: '#E0A030' }} />
      )}
    </button>
  );
}
