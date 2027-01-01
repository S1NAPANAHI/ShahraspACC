import { useMemo, useState } from 'react';
import { Calendar } from 'lucide-react';
import {
  formatJalali,
  parseJalali,
  toGregorian,
  toJalaali,
  JALALI_MONTHS,
} from '@/components/ui/jalali';
import { toPersianDigits } from '@/lib/formatMoney';

export interface JalaliDatePickerProps {
  id?: string;
  label: string;
  value: Date | null;
  onChange: (value: Date | null) => void;
  error?: string;
  helper?: string;
  disabled?: boolean;
  required?: boolean;
}

const WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

function daysInMonth(jy: number, jm: number): number {
  const start = toGregorian(jy, jm, 1).getTime();
  const next =
    jm === 12 ? toGregorian(jy + 1, 1, 1).getTime() : toGregorian(jy, jm + 1, 1).getTime();
  return Math.round((next - start) / 86400000);
}

export default function JalaliDatePicker({
  id = 'jalali-date',
  label,
  value,
  onChange,
  error,
  helper,
  disabled,
  required,
}: JalaliDatePickerProps) {
  const initial = value ? toJalaali(value) : toJalaali(new Date());
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ jy: initial.jy, jm: initial.jm });
  const [text, setText] = useState(value ? formatJalali(value) : '');

  const cells = useMemo(() => {
    const total = daysInMonth(view.jy, view.jm);
    const first = toGregorian(view.jy, view.jm, 1);
    const offset = (first.getDay() + 1) % 7;
    const arr: (number | null)[] = Array.from({ length: offset }, () => null);
    for (let d = 1; d <= total; d += 1) arr.push(d);
    return arr;
  }, [view]);

  const describedBy = error ? `${id}-error` : helper ? `${id}-helper` : undefined;
  const selected = value ? toJalaali(value) : null;

  const shiftMonth = (delta: number) => {
    setView(v => {
      let jm = v.jm + delta;
      let jy = v.jy;
      if (jm < 1) {
        jm = 12;
        jy -= 1;
      } else if (jm > 12) {
        jm = 1;
        jy += 1;
      }
      return { jy, jm };
    });
  };

  const pick = (day: number) => {
    const date = toGregorian(view.jy, view.jm, day);
    setText(formatJalali(date));
    onChange(date);
    setOpen(false);
  };

  return (
    <div className="flex flex-col gap-1" onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <label htmlFor={id} className="text-sm" style={{ color: 'var(--color-ink)' }}>
        {label}
        {required ? <span style={{ color: 'var(--color-error)' }}> *</span> : null}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="text"
          value={text}
          disabled={disabled}
          required={required}
          placeholder="۱۴۰۳/۰۱/۰۱"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onFocus={() => setOpen(true)}
          onChange={e => {
            setText(e.target.value);
            const parsed = parseJalali(e.target.value);
            onChange(parsed);
          }}
          dir="ltr"
          className="flex-1 px-3 py-2 text-sm"
          style={{
            borderRadius: 'var(--radius-md)',
            border: `1px solid ${error ? 'var(--color-error)' : 'var(--color-border)'}`,
            background: 'var(--color-surface)',
            color: 'var(--color-ink)',
          }}
        />
        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          disabled={disabled}
          aria-label="باز کردن تقویم"
          aria-expanded={open}
          className="px-3 py-2 text-sm"
          style={{
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
            color: 'var(--color-ink)',
          }}
        >
          <Calendar size={16} aria-hidden="true" />
        </button>
      </div>
      {open ? (
        <div
          className="p-2"
          style={{
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--color-surface)',
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <button type="button" onClick={() => shiftMonth(-1)} aria-label="ماه قبل">
              ‹
            </button>
            <span className="text-sm" style={{ color: 'var(--color-ink)' }}>
              {toPersianDigits(JALALI_MONTHS[view.jm - 1])} {toPersianDigits(view.jy)}
            </span>
            <button type="button" onClick={() => shiftMonth(1)} aria-label="ماه بعد">
              ›
            </button>
          </div>
          <div
            className="grid grid-cols-7 gap-1 text-center text-xs"
            style={{ color: 'var(--color-muted)' }}
          >
            {WEEKDAYS.map(w => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 mt-1">
            {cells.map((day, i) =>
              day === null ? (
                <span key={`e${i}`} />
              ) : (
                <button
                  key={day}
                  type="button"
                  onClick={() => pick(day)}
                  className="py-1 text-sm"
                  style={{
                    borderRadius: 'var(--radius-sm)',
                    background:
                      selected &&
                      selected.jd === day &&
                      selected.jm === view.jm &&
                      selected.jy === view.jy
                        ? 'var(--color-background-inverse)'
                        : 'transparent',
                    color:
                      selected &&
                      selected.jd === day &&
                      selected.jm === view.jm &&
                      selected.jy === view.jy
                        ? 'var(--color-text-inverse)'
                        : 'var(--color-ink)',
                  }}
                >
                  {toPersianDigits(day)}
                </button>
              )
            )}
          </div>
        </div>
      ) : null}
      {error ? (
        <span id={`${id}-error`} className="text-xs" style={{ color: 'var(--color-error)' }}>
          {error}
        </span>
      ) : helper ? (
        <span id={`${id}-helper`} className="text-xs" style={{ color: 'var(--color-muted)' }}>
          {helper}
        </span>
      ) : null}
    </div>
  );
}
