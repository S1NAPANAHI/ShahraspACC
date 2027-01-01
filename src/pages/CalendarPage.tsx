import { useEffect, useMemo, useState } from 'react';
import { PlusIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useJalaliDatePicker } from '@/components/ui/useJalaliDatePicker';
import CalendarMonthView from '@/components/ui/CalendarMonthView';
import CalendarWeekView from '@/components/ui/CalendarWeekView';
import CalendarDayView from '@/components/ui/CalendarDayView';
import CalendarYearView from '@/components/ui/CalendarYearView';
import CalendarYearDial from '@/components/ui/CalendarYearDial';
import CalendarLayerFilters from '@/components/ui/CalendarLayerFilters';
import CalendarViewToggle from '@/components/ui/CalendarViewToggle';
import { CalendarEventDialog } from '@/components/ui/CalendarEventDialog';
import {
  useCalendarStore,
  CalendarEvent as CalendarEventType,
  CreateCalendarEventInput,
} from '@/stores/calendarStore';
import { useEntriesStore } from '@/stores/entriesStore';
import { useInvoiceStore } from '@/stores/invoiceStore';
import { useExpenseStore } from '@/stores/expenseStore';
import { toGregorian } from '@/components/ui/jalali';
import type { ColoredEvent } from '@/components/ui/calendarUtils';
import { calendarFns } from '@/components/ui/calendarUtils';

const ALL_LAYERS: string[] = ['entries', 'invoices', 'expenses', 'cheque', 'tax', 'custom'];
const LAYER_OF: Record<string, string> = {
  entry: 'entries',
  invoice: 'invoices',
  expense: 'expenses',
  cheque: 'cheque',
  tax: 'tax',
  custom: 'custom',
};
function layerOf(e: ColoredEvent): string {
  return LAYER_OF[e.type] ?? 'custom';
}

function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function CalendarPage() {
  const [open, setOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEventType | null>(null);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [view, setView] = useState<'month' | 'week' | 'day' | 'year'>('month');
  const [activeLayers, setActiveLayers] = useState<string[]>(ALL_LAYERS);

  const entries = useEntriesStore(s => s.entries);
  const invoices = useInvoiceStore(s => s.invoices);
  const expenses = useExpenseStore(s => s.expenses);
  const calendarEvents = useCalendarStore(s => s.events);
  const loadCalendarEvents = useCalendarStore(s => s.loadAll);
  const createCalendarEvent = useCalendarStore(s => s.create);
  const updateCalendarEvent = useCalendarStore(s => s.update);
  const removeCalendarEvent = useCalendarStore(s => s.remove);
  const { setViewDate, calendarCells, viewYear, viewMonth, today, weekDays } = useJalaliDatePicker(
    {}
  );

  useEffect(() => {
    void loadCalendarEvents();
  }, [loadCalendarEvents]);

  const toggleLayer = (layer: string) => {
    setActiveLayers(prev =>
      prev.includes(layer) ? prev.filter(l => l !== layer) : [...prev, layer]
    );
  };

  const toColoredEvent = (e: CalendarEventType): ColoredEvent => ({
    id: e.id,
    title: e.title,
    date: e.date,
    type: e.type,
    amount: undefined,
    color: e.color,
    recurring: e.recurring,
    startTime: e.startTime,
    endTime: e.endTime,
    linkedId: e.linkedId,
    description: e.description ?? null,
  });

  const allEvents = useMemo((): ColoredEvent[] => {
    const out: ColoredEvent[] = [];
    calendarEvents.forEach(e => out.push(toColoredEvent(e)));
    entries.forEach(e =>
      out.push({ id: `entry-${e.id}`, title: e.description ?? '', date: e.date, type: 'entry' })
    );
    invoices.forEach(inv => {
      out.push({
        id: `invoice-${inv.id}`,
        title: `فاکتور ${inv.number}`,
        date: inv.date,
        type: 'invoice',
        amount: inv.net_invoice_minor ?? 0,
      });
      if (inv.due_date && inv.due_date !== inv.date) {
        out.push({
          id: `invoice-due-${inv.id}`,
          title: `سررسید فاکتور ${inv.number}`,
          date: inv.due_date,
          type: 'invoice',
          amount: inv.amount_due_minor ?? 0,
        });
      }
    });
    expenses.forEach(exp =>
      out.push({
        id: `expense-${exp.id}`,
        title: exp.description ?? exp.category,
        date: exp.date,
        type: 'expense',
        amount: exp.amount_minor ?? 0,
      })
    );
    return out;
  }, [calendarEvents, entries, invoices, expenses]);

  const activeEvents = useMemo(
    () => allEvents.filter(e => activeLayers.includes(layerOf(e))),
    [allEvents, activeLayers]
  );
  const eventsByDay = useMemo(() => {
    const map = new Map<string, ColoredEvent[]>();
    activeEvents.forEach(e => {
      const arr = map.get(e.date) ?? [];
      arr.push(e);
      map.set(e.date, arr);
    });
    return map;
  }, [activeEvents]);

  const maxDaySpending = useMemo(
    () => calendarFns.computeMaxDaySpending(activeEvents, viewYear, viewMonth),
    [activeEvents, viewYear, viewMonth]
  );

  const selectedDayISO = useMemo(() => {
    if (!selectedDay) return null;
    return toISO(selectedDay);
  }, [selectedDay]);

  const dayEvents = useMemo(() => {
    if (!selectedDayISO) return [];
    return eventsByDay.get(selectedDayISO) ?? [];
  }, [selectedDayISO, eventsByDay]);

  const handleSave = (input: CreateCalendarEventInput) => {
    if (editingEvent) {
      void updateCalendarEvent(editingEvent.id, input);
    } else {
      void createCalendarEvent(input);
    }
    setOpen(false);
    setEditingEvent(null);
  };
  const handleDelete = (id: string) => {
    void removeCalendarEvent(id);
    setOpen(false);
    setEditingEvent(null);
  };
  const handleDaySelect = (date: Date) => {
    setSelectedDay(date);
  };
  const handleMonthDaySelect = (day: number) => {
    setSelectedDay(toGregorian(viewYear, viewMonth, day));
    setView('day');
  };
  const handleMonthSelect = (month: number) => {
    setViewDate(toGregorian(viewYear, month, 1));
    setView('month');
  };
  const handleAdd = () => {
    setEditingEvent(null);
    setOpen(true);
  };
  const handleEdit = (event: ColoredEvent) => {
    if ('recurring' in event && event.recurring !== undefined) {
      setEditingEvent(event as unknown as CalendarEventType);
      setOpen(true);
    }
  };
  const handleRemove = (id: string) => {
    void removeCalendarEvent(id);
    setOpen(false);
    setEditingEvent(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-center">
        <CalendarYearDial
          currentYear={viewYear}
          onYearChange={year => setViewDate(toGregorian(year, viewMonth, 1))}
        />
      </div>

      <div className="border-b border-[#333333] pb-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedDay(today);
                setViewDate(today);
              }}
            >
              امروز
            </Button>
            <Button
              onClick={handleAdd}
              className="bg-[#E0A030] text-[#201409] hover:bg-[#d9942d] shadow-sm"
            >
              <PlusIcon className="size-4 mr-1" />
              افزودن رویداد
            </Button>
          </div>
          <div
            className="hidden md:flex items-center gap-3 border-l border-[#363636] pl-3"
          >
            <CalendarLayerFilters activeLayers={activeLayers} onToggle={toggleLayer} />
            <CalendarViewToggle view={view} onChange={setView} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {view === 'month' ? (
          <div className="lg:col-span-12 space-y-4">
            <CalendarMonthView
              calendarCells={calendarCells}
              weekDays={weekDays}
              dayEvents={activeEvents}
              selectedDayISO={selectedDayISO}
              density="comfortable"
              onSelectDay={handleMonthDaySelect}
              onEdit={handleEdit}
            />
          </div>
        ) : (
          <div className="lg:col-span-12 space-y-4">
            {view === 'week' ? (
              <CalendarWeekView
                selectedDay={selectedDay}
                dayEvents={activeEvents}
                onSelectDay={handleDaySelect}
                onEdit={handleEdit}
              />
            ) : view === 'day' ? (
              <CalendarDayView
                selectedDay={selectedDay ?? today}
                dayEvents={dayEvents}
                onEdit={handleEdit}
                onRemove={handleRemove}
                onAdd={handleAdd}
              />
            ) : (
              <CalendarYearView
                viewYear={viewYear}
                dayEvents={activeEvents}
                maxDaySpending={maxDaySpending}
                onSelectDay={handleDaySelect}
                onMonthSelect={handleMonthSelect}
              />
            )}
          </div>
        )}
      </div>

      <CalendarEventDialog
        open={open}
        onClose={() => setOpen(false)}
        event={editingEvent ?? undefined}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </div>
  );
}
