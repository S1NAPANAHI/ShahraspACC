import { useCallback, useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { toFaDigits } from '@/onboarding/utils/digits';

const YEAR_COUNT = 9;
const HALF = Math.floor(YEAR_COUNT / 2);
const ITEM_W = 64;
const GAP = 12;
const SPACING = ITEM_W + GAP;

interface CalendarYearDialProps {
  currentYear: number;
  onYearChange: (year: number) => void;
}

export default function CalendarYearDial({ currentYear, onYearChange }: CalendarYearDialProps) {
  const [selectedYear, setSelectedYear] = useState(currentYear);

  useEffect(() => {
    setSelectedYear(currentYear);
  }, [currentYear]);

  // Rendered window anchored on the selected year; keyed by year so each
  // year element animates to its new offset when selectedYear changes.
  const years = useMemo(
    () => Array.from({ length: YEAR_COUNT }, (_, i) => selectedYear + HALF - i),
    [selectedYear]
  );

  const handleSelect = useCallback(
    (year: number) => {
      setSelectedYear(year);
      onYearChange(year);
    },
    [onYearChange]
  );

  const scale = (distance: number) => Math.max(0.72, 1 - distance * 0.08);
  const opacity = (distance: number) => Math.max(0.5, 1 - distance * 0.14);

  return (
    <section
      dir="rtl"
      className="relative w-full h-24 overflow-hidden"
      style={{ perspective: '800px' }}
    >
      {years.map(year => {
        const distance = Math.abs(year - selectedYear);
        const isCenter = distance === 0;
        const side = year > selectedYear ? 1 : -1;
        const offset = (year - selectedYear) * SPACING;
        const s = scale(distance);
        const op = opacity(distance);
        const ry = side * distance * 14;

        return (
          <button
            key={year}
            type="button"
            onClick={() => handleSelect(year)}
            aria-label={`سال ${year}`}
            aria-selected={isCenter || undefined}
            className={cn(
              'absolute top-1/2 left-1/2 flex flex-col items-center justify-center',
              'w-16 shrink-0 rounded-xl border border-transparent p-1',
              isCenter
                ? 'bg-[#262626] border-[#3A3A3A] shadow-sm'
                : 'border-transparent'
            )}
            style={{
              transform: `translate(-50%, -50%) translateX(${offset}px) scale(${s}) rotateY(${ry}deg)`,
              opacity: op,
              transition:
                'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            <span
              className={cn(
                'tabular-nums font-semibold',
                isCenter
                  ? 'text-[#ECECF1] text-lg'
                  : 'text-[#6E737D] text-sm'
              )}
            >
              {toFaDigits(year)}
            </span>
          </button>
        );
      })}
    </section>
  );
}
