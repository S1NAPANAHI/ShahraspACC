import { JALALI_MONTHS, formatJalali, toJalaali } from '@/components/ui/jalali';
import { toFaDigits } from '@/onboarding/utils/digits';
import { CalendarIcon } from 'lucide-react';
import MoneyText from '@/components/ui/MoneyText';
import { Button } from '@/components/ui/button';
import { calendarFns } from '@/components/ui/calendarUtils';
import type { ColoredEvent } from '@/components/ui/calendarUtils';

interface CalendarDayViewProps {
  selectedDay: Date;
  dayEvents: ColoredEvent[];
  onEdit?: (event: ColoredEvent) => void;
  onRemove?: (id: string) => void;
  onAdd?: () => void;
}

const TYPE_LABELS: Record<string, string> = {
  entry: 'سند',
  invoice: 'فاکتور',
  expense: 'هزینه',
  cheque: 'چک',
  tax: 'مالیات',
  custom: 'سفارشی',
};

const GROUP_LABELS: Record<'income' | 'expense' | 'neutral', string> = {
  income: 'دریافتی ↑',
  expense: 'پرداختی ↓',
  neutral: 'سایر',
};

const GROUPS: ('income' | 'expense' | 'neutral')[] = ['income', 'expense', 'neutral'];

function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isStoreEvent(e: ColoredEvent): boolean {
  return e.recurring !== undefined && e.recurring !== null && e.recurring !== 'none';
}

export default function CalendarDayView({
  selectedDay,
  dayEvents,
  onEdit,
  onRemove,
  onAdd,
}: CalendarDayViewProps) {
  const { jy, jm, jd } = toJalaali(selectedDay);
  const iso = toISO(selectedDay);
  const { income, expense, net } = calendarFns.computeDaySpending(dayEvents, iso);

  const groups: Record<'income' | 'expense' | 'neutral', ColoredEvent[]> = {
    income: [],
    expense: [],
    neutral: [],
  };
  dayEvents.forEach(e => {
    groups[calendarFns.classifyEventType(e)].push(e);
  });

  const hasEvents = dayEvents.length > 0;

  return (
    <section dir="rtl" className="rounded-lg border border-border bg-surface p-4">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            رویدادهای {formatJalali(selectedDay, true)}
          </h2>
          <p className="text-xs text-text-muted">
            {toFaDigits(jd)} {JALALI_MONTHS[jm - 1]} {jy}
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm font-medium text-text-secondary">
          <span className="flex items-center gap-1">
            <span className="text-[0.6rem]">↑</span>
            <MoneyText minor={income} exponent={0} tone="credit" className="font-medium" />
          </span>
          <span className="flex items-center gap-1">
            <span className="text-[0.6rem]">↓</span>
            <MoneyText minor={expense} exponent={0} tone="debit" className="font-medium" />
          </span>
          <span className="flex items-center gap-1">
            <MoneyText
              minor={net}
              exponent={0}
              tone={net >= 0 ? 'positive' : 'negative'}
              className="font-medium"
            />
          </span>
        </div>
      </div>

      {!hasEvents ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <CalendarIcon className="size-10 mb-3" style={{ color: '#47505A', opacity: 0.6 }} aria-hidden="true" />
          <p className="text-sm text-[#9A9A9A] mb-1">
            رویدادی برای این روز ثبت نشده است
          </p>
          {onAdd && (
            <Button
              onClick={onAdd}
              className="bg-[#E0A030] text-[#201409] hover:bg-[#d9942d] shadow-sm px-4"
            >
              افزودن رویداد
            </Button>
          )}
        </div>
      ) : (
        <>
          {GROUPS.map(group => {
            const events = groups[group];
            if (events.length === 0) return null;
            return (
              <section key={group} className="mb-4 last:mb-0">
                <h3 className="text-xs font-semibold text-text-muted tracking-wider mb-2">
                  {GROUP_LABELS[group]}
                </h3>
                <div className="divide-y divide-border/50">
                  {events.map(e => {
                    const color = calendarFns.resolveEventColor(e);
                    const amount = e.amount ?? 0;
                    const cat = calendarFns.classifyEventType(e);
                    const minor = cat === 'expense' ? -Math.abs(amount) : amount;
                    return (
                      <div
                        key={e.id}
                        className="flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-surface-hover transition-colors"
                      >
                        <span
                          className="size-2 rounded-full shrink-0"
                          style={{ backgroundColor: color }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-text-primary truncate">{e.title}</div>
                          <div className="text-[0.65rem] text-text-secondary truncate">
                            {TYPE_LABELS[e.type] ?? 'سفارشی'}
                          </div>
                        </div>
                        <div className="text-right min-w-[5rem]">
                          <MoneyText
                            minor={minor}
                            exponent={0}
                            tone={
                              cat === 'income' ? 'credit' : cat === 'expense' ? 'debit' : 'default'
                            }
                            className="font-medium text-text-primary"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          {isStoreEvent(e) && (
                            <>
                              <Button
                                variant="outline"
                                size="icon-sm"
                                onClick={() => onEdit?.(e)}
                                aria-label="ویرایش رویداد"
                              />
                              {onRemove && (
                                <Button
                                  variant="outline"
                                  size="icon-sm"
                                  onClick={() => onRemove(e.id)}
                                  className="text-destructive"
                                  aria-label="حذف رویداد"
                                />
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </>
      )}
    </section>
  );
}
