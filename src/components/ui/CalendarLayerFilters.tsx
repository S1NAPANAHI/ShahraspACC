import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const LAYERS: { id: string; label: string }[] = [
  { id: 'entries', label: 'سندها' },
  { id: 'invoices', label: 'فاکتورها' },
  { id: 'expenses', label: 'مصروفات' },
  { id: 'cheque', label: 'چک‌ها' },
  { id: 'tax', label: 'مالیات' },
  { id: 'custom', label: 'سفارشی' },
];

const INACTIVE = 'bg-[#1A1A1A] border-[#3A3A3A] text-[#D4D4D4] hover:bg-[#262626] hover:text-[#ECECF1]';
const ACTIVE = 'bg-[#2E281A] border-[#E0A030] text-[#E0A030] shadow-sm';

interface CalendarLayerFiltersProps {
  activeLayers: string[];
  onToggle: (layer: string) => void;
}

/**
 * Toggle chips for calendar event sources. Grouped in a labeled filter bar
 * separated from the view controls. Active pill uses an amber-tinted surface
 * with amber border/text and a filled-dot indicator; inactive pills stay dark
 * with legible neutral text (fixes the unreadable "مالیات"/"سفارشی" contrast).
 */
export default function CalendarLayerFilters({
  activeLayers,
  onToggle,
}: CalendarLayerFiltersProps) {
  return (
    <div
      dir="rtl"
      className="flex items-center gap-2 flex-wrap"
      aria-label="لایه‌های رویداد"
    >
      <span className="text-[11px] font-medium text-[#9A9A9A] whitespace-nowrap shrink-0">
        منابع رویداد:
      </span>
      <div className="flex flex-wrap gap-1.5">
        {LAYERS.map(layer => {
          const active = activeLayers.includes(layer.id);
          return (
            <Button
              key={layer.id}
              size="sm"
              variant="outline"
              onClick={() => onToggle(layer.id)}
              aria-pressed={active}
              className={cn(
                'rounded-full min-w-[44px] px-2.5 py-1.5 text-xs font-medium border-x-0',
                active ? ACTIVE : INACTIVE
              )}
            >
              {active && (
                <span
                  className="size-[7px] rounded-full shrink-0"
                  style={{ backgroundColor: '#E0A030' }}
                  aria-hidden="true"
                />
              )}
              {layer.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
