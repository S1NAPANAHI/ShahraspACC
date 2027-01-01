import { useState, useRef, useEffect, useCallback } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useJalaliDatePicker } from './useJalaliDatePicker';
import { toGregorian, toJalaali } from './jalali';
import { JalaliCalendarHeader } from './JalaliCalendarHeader';
import { JalaliCalendarGrid } from './JalaliCalendarGrid';
import { JalaliCalendarFooter } from './JalaliCalendarFooter';

interface JalaliDatePickerProps {
  /** Selected date as ISO string or Date object */
  value?: string | Date | null;
  /** Callback when date changes */
  onChange?: (date: Date | null) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Error state */
  error?: boolean;
  /** Label for accessibility */
  label?: string;
  /** Helper text */
  helperText?: string;
  /** Custom className */
  className?: string;
  /** Input name for form submission */
  name?: string;
  /** Required field */
  required?: boolean;
  /** Minimum selectable date */
  minDate?: Date;
  /** Maximum selectable date */
  maxDate?: Date;
  /** When true, renders the input without its own border/background so it can be
   *  nested inside a single-container wrapper (e.g. DateInput). */
  flat?: boolean;
}

export function JalaliDatePicker({
  value,
  onChange,
  placeholder = 'انتخاب تاریخ',
  disabled = false,
  error = false,
  label,
  helperText,
  className,
  name,
  required = false,
  minDate,
  maxDate,
  flat = false,
}: JalaliDatePickerProps) {
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    viewDate,
    setViewDate,
    inputValue,
    setInputValue,
    handleInputChange,
    handleInputBlur,
    navigateYear,
    selectDay,
    calendarCells,
    viewYear,
    viewMonth,
    today,
    weekDays,
  } = useJalaliDatePicker({
    value,
    onChange,
    disabled,
    minDate,
    maxDate,
  });

  // Sync open state with the hook
  useEffect(() => {
    if (value !== undefined) {
      // Keep open state in sync if needed
    }
  }, [value]);

  const handleOpenChange = useCallback((isOpen: boolean) => {
    setOpen(isOpen);
  }, []);

  const handleToday = useCallback(() => {
    onChange?.(today);
    const { jy: year, jm: month, jd: day } = toJalaali(today);
    setInputValue(`${year}/${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}`);
    setViewDate(today);
    setOpen(false);
  }, [onChange, today, setInputValue, setViewDate]);

  const handleClear = useCallback(() => {
    onChange?.(null);
    setInputValue('');
    setOpen(false);
  }, [onChange, setInputValue]);

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label
          className="block text-sm font-medium mb-1.5"
          style={{ color: 'var(--color-text-primary)' }}
        >
          {label}
        </label>
      )}

      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger>
          <Input
            ref={inputRef}
            type="text"
            name={name}
            required={required}
            disabled={disabled}
            placeholder={placeholder}
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onClick={() => !disabled && setOpen(true)}
            dir="ltr"
            style={{
              textAlign: 'left',
              borderColor: flat ? 'transparent' : error ? 'var(--color-danger-500)' : '#3A3A3A',
              background: flat ? 'transparent' : disabled ? '#262626' : '#1A1A1A',
              borderRadius: '8px',
              height: '36px',
              border: flat ? 'none' : '1px solid #3A3A3A',
              paddingInline: flat ? '0' : '2.5px',
              paddingBlock: flat ? '0' : '1px',
            }}
            className={cn(
              flat ? '' : 'pr-10', // Space for calendar icon (only when not flat)
              flat ? '' : 'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
              error && !flat && 'focus-visible:border-danger-500 focus-visible:ring-danger-500/20'
            )}
            aria-label={label}
            aria-invalid={error}
            aria-describedby={helperText ? `${name}-helper` : undefined}
          />
        </PopoverTrigger>

        <PopoverContent
          side="bottom"
          sideOffset={4}
          align="start"
          className={cn(
            'bg-[#262626] border border-[#3F3F3F] rounded-xl shadow-2xl p-3 w-[280px] z-50',
            'w-auto p-3 min-w-[280px]'
          )}
        >
          <JalaliCalendarHeader
            viewYear={viewYear}
            viewMonth={viewMonth}
            onMonthChange={month => setViewDate(toGregorian(viewYear, month, 1))}
            onYearChange={year => setViewDate(toGregorian(year, viewMonth, 1))}
            onPrevYear={() => navigateYear(-1)}
            onNextYear={() => navigateYear(1)}
            disabled={disabled}
          />
          <JalaliCalendarGrid
            calendarCells={calendarCells}
            viewMonth={viewMonth}
            viewYear={viewYear}
            weekDays={weekDays}
            onSelectDay={selectDay}
            disabled={disabled}
          />
          <JalaliCalendarFooter
            today={today}
            viewDate={viewDate}
            onToday={handleToday}
            onClear={handleClear}
            disabled={disabled}
          />
        </PopoverContent>
      </Popover>

      {helperText && (
        <p
          id={`${name}-helper`}
          className="mt-1.5 text-sm"
          style={{ color: 'var(--color-text-muted)' }}
        >
          {helperText}
        </p>
      )}
    </div>
  );
}

// Re-export types
export type { JalaliDatePickerProps };
