import { useMemo } from 'react';
import CalendarMonthCard from '@/components/ui/CalendarMonthCard';
import type { CalendarEvent } from '@/stores/calendarStore';
import type { CalendarCell } from '@/components/ui/useJalaliDatePicker';
import type { ColoredEvent } from '@/components/ui/calendarUtils';

export type CalendarDensity = 'comfortable' | 'compact';

interface CalendarMonthViewProps {
  calendarCells: CalendarCell[];
  weekDays: string[];
  dayEvents: ColoredEvent[];
  selectedDayISO: string | null;
  density: CalendarDensity;
  onSelectDay: (day: number) => void;
  onEdit?: (event: CalendarEvent) => void;
}

export default function CalendarMonthView({
  calendarCells,
  weekDays,
  dayEvents,
  selectedDayISO,
  density,
  onSelectDay,
  onEdit,
}: CalendarMonthViewProps) {
  const eventsByDay = useMemo(() => {
    const map = new Map<string, ColoredEvent[]>();
    dayEvents.forEach(e => {
      const arr = map.get(e.date) ?? [];
      arr.push(e);
      map.set(e.date, arr);
    });
    return map;
  }, [dayEvents]);

  return (
    <div dir="rtl" className="space-y-3">
      <div
        className="grid grid-cols-7 gap-0.5 mb-2 border-b border-[#363636]"
        role="row"
        aria-label="روزهای هفته"
      >
        {weekDays.map(day => (
          <div
            key={day}
            className="text-center text-[11px] font-medium py-2"
            style={{ color: '#9A9A9A' }}
            role="columnheader"
          >
            {day}
          </div>
        ))}
      </div>

      <div
        className="grid grid-cols-7 gap-1.5 border border-[#2E2E2E]/60 rounded-xl"
        role="grid"
        aria-label="تقویم"
      >
        {calendarCells.map((cell, index) => {
          const cellEvents =
            eventsByDay.get(
              `${cell.date.getFullYear()}-${String(cell.date.getMonth() + 1).padStart(2, '0')}-${String(cell.date.getDate()).padStart(2, '0')}`
            ) ?? [];
          return (
            <CalendarMonthCard
              key={index}
              cell={cell}
              dayEvents={cellEvents}
              selectedDayISO={selectedDayISO}
              density={density}
              onSelectDay={onSelectDay}
              onEdit={onEdit}
            />
          );
        })}
      </div>
    </div>
  );
}
