import { formatJalali } from './jalali';

export interface DateTextProps {
  value: Date | string;
  longMonth?: boolean;
  fallback?: string;
  className?: string;
}

function toDate(value: Date | string): Date | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export default function DateText({
  value,
  longMonth = false,
  fallback = '—',
  className,
}: DateTextProps) {
  const date = toDate(value);
  if (!date) {
    return (
      <span className={className} aria-disabled="true">
        {fallback}
      </span>
    );
  }
  return (
    <time dateTime={date.toISOString()} className={className}>
      {formatJalali(date, longMonth)}
    </time>
  );
}
