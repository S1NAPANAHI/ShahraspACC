import type { ReactNode } from 'react';

export interface FilterBarProps {
  children: ReactNode;
  onClear?: () => void;
  hasActiveFilters?: boolean;
  className?: string;
}

export default function FilterBar({
  children,
  onClear,
  hasActiveFilters = false,
  className,
}: FilterBarProps) {
  return (
    <div
      className={['flex flex-wrap items-end gap-3', className ?? ''].filter(Boolean).join(' ')}
      style={{
        padding: 'var(--space-3)',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      {children}
      {onClear && hasActiveFilters ? (
        <button
          type="button"
          onClick={onClear}
          className="px-3 py-2 text-sm"
          style={{
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
            color: 'var(--color-ink)',
          }}
        >
          پاک‌کردن فیلترها
        </button>
      ) : null}
    </div>
  );
}
