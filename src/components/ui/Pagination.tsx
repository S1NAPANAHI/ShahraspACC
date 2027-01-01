import { toPersianDigits } from '@/lib/formatMoney';

export interface PaginationProps {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
  className?: string;
}

export default function Pagination({ page, pageCount, onChange, className }: PaginationProps) {
  const canPrev = page > 1;
  const canNext = page < pageCount;
  const btn = (label: string, disabled: boolean, onClick: () => void, key: string) => (
    <button
      key={key}
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="px-3 py-1 text-sm disabled:opacity-40"
      style={{
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        background: 'var(--color-surface)',
        color: 'var(--color-ink)',
      }}
    >
      {label}
    </button>
  );
  return (
    <nav
      className={['flex items-center justify-between gap-2', className ?? '']
        .filter(Boolean)
        .join(' ')}
      aria-label="صفحه‌بندی"
    >
      {btn('قبلی', !canPrev, () => onChange(page - 1), 'prev')}
      <span className="text-sm" style={{ color: 'var(--color-muted)' }}>
        صفحه {toPersianDigits(page)} از {toPersianDigits(pageCount)}
      </span>
      {btn('بعدی', !canNext, () => onChange(page + 1), 'next')}
    </nav>
  );
}
