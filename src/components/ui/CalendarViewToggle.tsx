import { Button } from '@/components/ui/button';

export type CalendarView = 'month' | 'week' | 'day' | 'year';

const VIEW_LABELS: Record<CalendarView, string> = {
  month: 'ماه',
  week: 'هفته',
  day: 'روز',
  year: 'سال',
};

const VIEWS: CalendarView[] = ['month', 'week', 'day', 'year'];

interface CalendarViewToggleProps {
  view: CalendarView;
  onChange: (view: CalendarView) => void;
}

/**
 * Segmented toggle for switching between calendar views.
 * RTL-aware: in a right-to-left layout the primary "month" view sits on the right.
 * Each segment has a fixed min-width and consistent gap so labels never collide
 * (e.g. "هفته" and "ماه" no longer overlap).
 */
export default function CalendarViewToggle({ view, onChange }: CalendarViewToggleProps) {
  return (
    <div
      dir="rtl"
      role="group"
      aria-label="نمایش تقویم"
      className="inline-flex items-center gap-1 rounded-lg border border-[#363636] bg-[#1A1A1A] p-0.5"
    >
      {VIEWS.map(v => (
        <Button
          key={v}
          size="sm"
          variant={view === v ? 'default' : 'outline'}
          onClick={() => onChange(v)}
          aria-pressed={view === v}
          className={[
            'rounded-none border-0 min-w-[56px] px-3 py-1.5 text-xs font-medium',
            view === v
              ? 'bg-[#E0A030] text-[#201409] shadow-sm'
              : 'text-[#9A9A9A] hover:bg-[#262626] hover:text-[#ECECF1]',
          ].join(' ')}
        >
          {VIEW_LABELS[v]}
        </Button>
      ))}
    </div>
  );
}
