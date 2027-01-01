import { useMemo } from 'react';
import { CalendarIcon, PlusIcon, ArrowUp, ArrowDown } from 'lucide-react';
import { formatJalali } from '@/components/ui/jalali';
import { Button } from '@/components/ui/button';
import MoneyText from '@/components/ui/MoneyText';
import { calendarAggregates } from '@/stores/calendarStore';
import type { CalendarEvent as CalendarEventType } from '@/stores/calendarStore';
import type { DayEvent } from '@/components/ui/CalendarMonthGrid';

const { classifyEventType } = calendarAggregates;

const TYPE_LABELS: Record<string, string> = {
  entry: 'سند',
  invoice: 'فاکتور',
  expense: 'هزینه',
  cheque: 'چک',
  tax: 'مالیات',
  custom: 'سفارشی',
};

const GROUP_LABELS: Record<
  'income' | 'expense' | 'neutral',
  { label: string; icon: React.ElementType }
> = {
  income: { label: 'دریافتی', icon: ArrowUp },
  expense: { label: 'مصروفات', icon: ArrowDown },
  neutral: { label: 'سایر', icon: ArrowUp },
};

interface CalendarDayPanelProps {
  selectedDay: Date | null;
  dayEvents: DayEvent[];
  onAdd: () => void;
  onEdit: (event: CalendarEventType) => void;
  onRemove: (id: string) => void;
}

/**
 * Enhanced day detail panel: a transaction list for the selected Jalali day
 * grouped by income / expense / neutral, with per-event edit and remove.
 */
export default function CalendarDayPanel({
  selectedDay,
  dayEvents,
  onAdd,
  onEdit,
  onRemove,
}: CalendarDayPanelProps) {
  if (!selectedDay) {
    return (
      <section
        dir="rtl"
        className="rounded-lg p-8 bg-surface-alt flex flex-col items-center justify-center text-center"
      >
        <CalendarIcon className="size-12 text-text-muted mb-3" />
        <p className="text-sm text-text-secondary">یک روز را از تقویم انتخاب کنید</p>
      </section>
    );
  }

  const groups = useMemo(() => {
    const g: Record<'income' | 'expense' | 'neutral', DayEvent[]> = {
      income: [],
      expense: [],
      neutral: [],
    };
    dayEvents.forEach(e => g[classifyEventType(e)].push(e));
    return g;
  }, [dayEvents]);

  return (
    <section dir="rtl" className="rounded-lg p-4 bg-surface-alt">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-text-primary">
          رویدادهای {formatJalali(selectedDay, true)}
        </h2>
        <Button variant="ghost" size="sm" onClick={onAdd}>
          <PlusIcon className="size-4" />
        </Button>
      </div>

      {dayEvents.length === 0 ? (
        <p className="text-sm text-text-secondary text-center py-4">
          رویدادی برای این روز ثبت نشده است
        </p>
      ) : (
        <div className="space-y-3">
          {(['income', 'expense', 'neutral'] as const).map(group => {
            const events = groups[group];
            if (events.length === 0) return null;
            const { label, icon: Icon } = GROUP_LABELS[group];
            return (
              <section key={group} className="rounded-md border border-border bg-surface p-2">
                <div className="flex items-center gap-1.5 mb-2">
                  <Icon className="size-4" />
                  <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                    {label}
                  </span>
                </div>
                <ul className="space-y-1">
                  {events.map(e => {
                    const isStoreEvent = 'recurring' in e;
                    const amount = 'amount' in e ? e.amount : undefined;
                    const cat = classifyEventType(e);
                    return (
                      <li
                        key={e.id}
                        className="flex items-center justify-between gap-2 p-1.5 rounded-md border border-transparent hover:bg-surface-hover hover:border-border"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="size-2 rounded-full"
                            style={{
                              backgroundColor:
                                cat === 'income'
                                  ? '#22c55e'
                                  : cat === 'expense'
                                    ? '#ef4444'
                                    : '#3b82f6',
                            }}
                          />
                          <div className="flex flex-col min-w-0">
                            <span className="text-sm font-medium text-text-primary truncate">
                              {e.title}
                            </span>
                            <span className="text-xs text-text-secondary">
                              {TYPE_LABELS[e.type]}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-end gap-2">
                          {amount !== undefined ? (
                            <MoneyText
                              minor={Math.abs(amount)}
                              exponent={0}
                              unit="IRR"
                              className="text-sm font-mono"
                              tone={cat === 'income' ? 'positive' : 'negative'}
                            />
                          ) : null}
                          <div className="flex items-center gap-1">
                            {isStoreEvent ? (
                              <>
                                <Button variant="outline" size="sm" onClick={() => onEdit(e)}>
                                  ویرایش
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => onRemove(e.id)}
                                  className="text-destructive"
                                >
                                  حذف
                                </Button>
                              </>
                            ) : null}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}
