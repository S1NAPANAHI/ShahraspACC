import { useMemo, useState, type ReactNode } from 'react';
import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';
import ErrorState from './ErrorState';

export interface Column<T> {
  key: string;
  header: string;
  sortable?: boolean;
  align?: 'start' | 'end' | 'center';
  render?: (row: T) => ReactNode;
  className?: string;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyOf: (row: T) => string;
  caption?: string;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  selectable?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

function alignClass(align: Column<unknown>['align']): string {
  return align === 'end' ? 'text-end' : align === 'center' ? 'text-center' : 'text-start';
}

export default function DataTable<T>({
  columns,
  data,
  keyOf,
  caption,
  loading = false,
  error,
  onRetry,
  selectable = false,
  emptyTitle = 'موردی یافت نشد',
  emptyDescription,
  className,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const sorted = useMemo(() => {
    if (!sort) return data;
    const col = columns.find(c => c.key === sort.key);
    if (!col) return data;
    const factor = sort.dir === 'asc' ? 1 : -1;
    return [...data].sort((a, b) => {
      const av = (a as Record<string, unknown>)[col.key];
      const bv = (b as Record<string, unknown>)[col.key];
      if (av === bv) return 0;
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * factor;
      return (String(av) > String(bv) ? 1 : -1) * factor;
    });
  }, [data, columns, sort]);

  const toggleSort = (key: string) => {
    setSort(prev =>
      prev && prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' }
    );
  };

  const toggleRow = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allSelected = sorted.length > 0 && sorted.every(r => selected.has(keyOf(r)));

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(sorted.map(keyOf)));
  };

  if (loading) {
    return (
      <div className={className} aria-busy="true">
        <LoadingSkeleton variant="rows" rows={4} />
      </div>
    );
  }
  if (error) {
    return <ErrorState message={error} onRetry={onRetry} className={className} />;
  }
  if (sorted.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} className={className} />;
  }

  const cellStyle = { borderColor: 'var(--color-border)' };
  return (
    <div className={['overflow-auto', className ?? ''].filter(Boolean).join(' ')}>
      <table className="w-full text-sm border-collapse">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr style={{ background: 'var(--color-surface-hover)' }}>
            {selectable ? (
              <th scope="col" className="p-2" style={cellStyle}>
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  aria-label="انتخاب همه"
                />
              </th>
            ) : null}
            {columns.map(col => (
              <th
                key={col.key}
                scope="col"
                className={['p-2 font-medium', alignClass(col.align)].join(' ')}
                style={{ ...cellStyle, color: 'var(--color-ink)' }}
                aria-sort={
                  sort && sort.key === col.key
                    ? sort.dir === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : undefined
                }
              >
                {col.sortable ? (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1"
                    onClick={() => toggleSort(col.key)}
                  >
                    {col.header}
                    <span aria-hidden="true">
                      {sort && sort.key === col.key ? (sort.dir === 'asc' ? '▲' : '▼') : '↕'}
                    </span>
                  </button>
                ) : (
                  col.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map(row => {
            const id = keyOf(row);
            const isSel = selected.has(id);
            return (
              <tr
                key={id}
                className={`${isSel ? '' : 'bg-[var(--color-surface)]'} transition-colors hover:bg-[var(--color-surface-hover)]`}
                style={isSel ? { background: 'var(--color-surface-hover)' } : undefined}
              >
                {selectable ? (
                  <td className="p-2" style={cellStyle}>
                    <input
                      type="checkbox"
                      checked={isSel}
                      onChange={() => toggleRow(id)}
                      aria-label={`انتخاب ${id}`}
                    />
                  </td>
                ) : null}
                {columns.map(col => (
                  <td
                    key={col.key}
                    className={['p-2', alignClass(col.align), col.className ?? ''].join(' ')}
                    style={{ ...cellStyle, color: 'var(--color-ink)' }}
                  >
                    {col.render
                      ? col.render(row)
                      : String((row as Record<string, unknown>)[col.key] ?? '')}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
