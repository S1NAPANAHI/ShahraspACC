import { useState, useEffect, useCallback, useMemo } from 'react';
import { toGregorian, toJalaali } from './jalali';
import { getJalaliDaysInMonth, getJalaliFirstDayOfWeek } from './jalaliHelpers';

interface JalaliDatePickerProps {
  value?: string | Date | null;
  onChange?: (date: Date | null) => void;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
}

export interface CalendarCell {
  date: Date;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  isDisabled: boolean;
}

interface UseJalaliDatePickerReturn {
  open: boolean;
  setOpen: (open: boolean) => void;
  viewDate: Date;
  setViewDate: (date: Date) => void;
  inputValue: string;
  setInputValue: (value: string) => void;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleInputBlur: () => void;
  navigateYear: (delta: number) => void;
  selectDay: (day: number) => void;
  calendarCells: CalendarCell[];
  viewYear: number;
  viewMonth: number;
  today: Date;
  selectedYear: number;
  selectedMonth: number;
  selectedDay: number;
  weekDays: string[];
}

export function useJalaliDatePicker({
  value,
  onChange,
  disabled: _disabled = false,
  minDate,
  maxDate,
}: JalaliDatePickerProps): UseJalaliDatePickerReturn {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState<Date>(() => (value ? new Date(value) : new Date()));
  const [inputValue, setInputValue] = useState<string>('');

  // Sync input value with value prop
  useEffect(() => {
    if (value) {
      const date = new Date(value);
      const { jy: year, jm: month, jd: day } = toJalaali(date);
      setInputValue(`${year}/${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}`);
    } else {
      setInputValue('');
    }
  }, [value]);

  // Sync viewDate with value
  useEffect(() => {
    if (value) {
      setViewDate(new Date(value));
    }
  }, [value]);

  // Parse input string to Jalali date
  const parseInput = useCallback((input: string): { jy: number; jm: number; jd: number } | null => {
    const normalized = input
      .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[.\-]/g, '/');
    const match = normalized.match(/^(\d{3,4})\/(\d{1,2})\/(\d{1,2})$/);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    return { jy: year, jm: month, jd: day };
  }, []);

  // Handle input change
  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setInputValue(val);
      const parsed = parseInput(val);
      if (parsed) {
        try {
          const date = toGregorian(parsed.jy, parsed.jm, parsed.jd);
          if (!isNaN(date.getTime())) {
            if (minDate && date < minDate) return;
            if (maxDate && date > maxDate) return;
            onChange?.(date);
            setViewDate(date);
          }
        } catch {
          // Invalid date
        }
      } else if (val === '') {
        onChange?.(null);
      }
    },
    [onChange, minDate, maxDate, parseInput]
  );

  // Handle input blur - validate and format
  const handleInputBlur = useCallback(() => {
    const parsed = parseInput(inputValue);
    if (parsed) {
      try {
        const date = toGregorian(parsed.jy, parsed.jm, parsed.jd);
        if (!isNaN(date.getTime())) {
          if (minDate && date < minDate) return;
          if (maxDate && date > maxDate) return;
          const { jy: year, jm: month, jd: day } = toJalaali(date);
          setInputValue(
            `${year}/${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}`
          );
        }
      } catch {
        setInputValue('');
        onChange?.(null);
      }
    }
  }, [inputValue, onChange, minDate, maxDate, parseInput]);

  // Navigate years
  const navigateYear = useCallback((delta: number) => {
    setViewDate(prev => {
      const { jy: year, jm: month } = toJalaali(prev);
      return toGregorian(year + delta, month, 1);
    });
  }, []);

  // Select a day
  const selectDay = useCallback(
    (day: number) => {
      const { jy: year, jm: month } = toJalaali(viewDate);
      const date = toGregorian(year, month, day);
      if (minDate && date < minDate) return;
      if (maxDate && date > maxDate) return;
      onChange?.(date);
      setInputValue(`${year}/${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}`);
      setOpen(false);
    },
    [viewDate, onChange, minDate, maxDate]
  );

  // Today
  const today = new Date();
  const { jy: viewYear, jm: viewMonth } = toJalaali(viewDate);
  const daysInMonth = getJalaliDaysInMonth(viewYear, viewMonth);
  const firstDayOfWeek = getJalaliFirstDayOfWeek(viewYear, viewMonth);
  const { jy: todayYear, jm: todayMonth, jd: todayDay } = toJalaali(today);
  const {
    jy: selectedYear,
    jm: selectedMonth,
    jd: selectedDay,
  } = value ? toJalaali(new Date(value)) : { jy: 0, jm: 0, jd: 0 };

  // Build calendar grid
  const calendarCells: CalendarCell[] = useMemo(() => {
    const cells: CalendarCell[] = [];
    // Previous month days
    const prevMonth = viewMonth === 1 ? 12 : viewMonth - 1;
    const prevYear = viewMonth === 1 ? viewYear - 1 : viewYear;
    const prevMonthDays = getJalaliDaysInMonth(prevYear, prevMonth);

    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const day = prevMonthDays - i;
      const date = toGregorian(prevYear, prevMonth, day);
      cells.push({
        date,
        day,
        isCurrentMonth: false,
        isToday: false,
        isSelected: false,
        isDisabled: !!((minDate && date < minDate) || (maxDate && date > maxDate)),
      });
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = toGregorian(viewYear, viewMonth, day);
      cells.push({
        date,
        day,
        isCurrentMonth: true,
        isToday: viewYear === todayYear && viewMonth === todayMonth && day === todayDay,
        isSelected: viewYear === selectedYear && viewMonth === selectedMonth && day === selectedDay,
        isDisabled: !!((minDate && date < minDate) || (maxDate && date > maxDate)),
      });
    }

    // Next month days to fill grid (6 rows × 7 days = 42 cells)
    const remaining = 42 - cells.length;
    const nextMonth = viewMonth === 12 ? 1 : viewMonth + 1;
    const nextYear = viewMonth === 12 ? viewYear + 1 : viewYear;
    for (let day = 1; day <= remaining; day++) {
      const date = toGregorian(nextYear, nextMonth, day);
      cells.push({
        date,
        day,
        isCurrentMonth: false,
        isToday: false,
        isSelected: false,
        isDisabled: !!((minDate && date < minDate) || (maxDate && date > maxDate)),
      });
    }

    return cells;
  }, [
    viewYear,
    viewMonth,
    minDate,
    maxDate,
    todayYear,
    todayMonth,
    todayDay,
    selectedYear,
    selectedMonth,
    selectedDay,
  ]);

  // Week day headers (Saturday to Friday)
  const weekDays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

  return {
    open,
    setOpen,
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
    selectedYear,
    selectedMonth,
    selectedDay,
    weekDays,
  };
}

// Re-export jalali utilities that the hook uses internally
export { toGregorian } from './jalali';
export { getJalaliDaysInMonth, getJalaliFirstDayOfWeek, gregorianToJalali } from './jalaliHelpers';
