import type { ReactNode } from 'react';

export interface TableToolbarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  children?: ReactNode;
  className?: string;
}

export default function TableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'جستجو…',
  children,
  className,
}: TableToolbarProps) {
  return (
    <div
      className={['flex flex-wrap items-center justify-between gap-3', className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      {onSearchChange ? (
        <input
          type="search"
          value={searchValue ?? ''}
          onChange={e => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="px-3 py-2 text-sm w-64"
          style={{
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
            color: 'var(--color-ink)',
          }}
        />
      ) : (
        <span />
      )}
      {children ? <div className="flex items-center gap-2">{children}</div> : null}
    </div>
  );
}
