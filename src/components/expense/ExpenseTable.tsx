import { useCallback } from 'react';
import MoneyText from '@/components/ui/MoneyText';
import type { Expense } from '@/types/expense';

export interface ExpenseTableProps {
  expenses: Expense[];
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  onEdit: (expense: Expense) => void;
  onView: (expense: Expense) => void;
  onDelete: (id: string) => void;
  exponent?: (currency: string) => number;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

function statusStyle(status: Expense['status']) {
  switch (status) {
    case 'posted':
      return { background: 'var(--color-success-bg)', color: 'var(--color-success)' };
    case 'draft':
      return { background: 'var(--color-surface-hover)', color: 'var(--color-warning)' };
    case 'reversed':
      return { background: 'var(--color-error-bg)', color: 'var(--color-error)' };
    case 'voided':
      return { background: 'var(--color-surface-hover)', color: 'var(--color-muted)' };
    default:
      return { background: 'var(--color-surface-hover)', color: 'var(--color-ink-soft)' };
  }
}

const inkStyle = { color: 'var(--color-ink)' } as const;
const inkSoftStyle = { color: 'var(--color-ink-soft)' } as const;
const borderStyle = { borderColor: 'var(--color-border)' } as const;
const surfaceStyle = { background: 'var(--color-surface)' } as const;

export default function ExpenseTable({
  expenses,
  loading = false,
  error,
  onRetry,
  onEdit,
  onView,
  onDelete,
  exponent: getExponent = () => 2,
  emptyTitle = 'هزینه‌ای ثبت نشده است',
  emptyDescription = 'برای شروع، دکمه «Add Expense» را بزنید.',
  className,
}: ExpenseTableProps) {
  const handleEdit = useCallback(
    (e: React.MouseEvent, expense: Expense) => {
      e.stopPropagation();
      onEdit(expense);
    },
    [onEdit]
  );
  const handleView = useCallback(
    (e: React.MouseEvent, expense: Expense) => {
      e.stopPropagation();
      onView(expense);
    },
    [onView]
  );
  const handleDelete = useCallback(
    (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      onDelete(id);
    },
    [onDelete]
  );

  if (loading) {
    return (
      <div
        className={[
          'flex flex-col items-center justify-center gap-2 p-8 text-center',
          className ?? '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className="text-sm" style={inkSoftStyle}>
          در حال بارگذاری هزینه‌ها…
        </span>
      </div>
    );
  }
  if (error) {
    return (
      <div
        className={[
          'flex flex-col items-center justify-center gap-2 p-8 text-center',
          className ?? '',
        ]
          .filter(Boolean)
          .join(' ')}
        role="alert"
        style={{
          color: 'var(--color-error)',
          background: 'var(--color-error-bg)',
          borderRadius: 'var(--radius-lg)',
        }}
      >
        <p className="text-base font-medium">خطا در بارگذاری هزینه‌ها</p>
        <p className="text-sm" style={inkSoftStyle}>
          {error}
        </p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 px-4 py-2 text-sm"
            style={{
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-surface)',
              color: 'var(--color-ink)',
            }}
          >
            تلاش مجدد
          </button>
        ) : null}
      </div>
    );
  }
  if (expenses.length === 0) {
    return (
      <div
        className={[
          'flex flex-col items-center justify-center gap-2 p-8 text-center',
          className ?? '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <p className="text-base font-medium" style={inkStyle}>
          {emptyTitle}
        </p>
        <p className="text-sm max-w-sm" style={inkSoftStyle}>
          {emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div className={['overflow-auto', className ?? ''].filter(Boolean).join(' ')}>
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr style={{ background: 'var(--color-surface-hover)' }}>
            <th
              scope="col"
              className="p-2 font-medium text-start"
              style={{ ...borderStyle, ...inkStyle }}
            >
              تاریخ
            </th>
            <th
              scope="col"
              className="p-2 font-medium text-start"
              style={{ ...borderStyle, ...inkStyle }}
            >
              دسته‌بندی
            </th>
            <th scope="col" className="p-2 font-medium text-start" style={inkStyle}>
              توضیحات
            </th>
            <th scope="col" className="p-2 font-medium text-end" style={inkStyle}>
              مبلغ
            </th>
            <th scope="col" className="p-2 font-medium text-center" style={inkStyle}>
              وضعیت
            </th>
            <th scope="col" className="p-2 font-medium text-center" style={inkStyle}>
              رسید
            </th>
            <th scope="col" className="p-2 font-medium text-center" style={inkStyle}>
              عملیات
            </th>
          </tr>
        </thead>
        <tbody>
          {expenses.map(expense => {
            const exp = getExponent(expense.currency);
            const badge = statusStyle(expense.status);
            return (
              <tr key={expense.id} style={{ borderColor: 'var(--color-border)', ...surfaceStyle }}>
                <td className="px-4 py-3 text-sm" style={{ ...borderStyle, ...inkSoftStyle }}>
                  {expense.date}
                </td>
                <td className="px-4 py-3 text-sm" style={{ ...borderStyle, ...inkSoftStyle }}>
                  {expense.category}
                </td>
                <td className="px-4 py-3 text-sm" style={{ ...borderStyle, ...inkSoftStyle }}>
                  {expense.description ?? '—'}
                </td>
                <td
                  className="px-4 py-3 text-sm font-mono text-end"
                  dir="ltr"
                  style={{ ...borderStyle }}
                >
                  <MoneyText
                    minor={expense.amount_minor}
                    exponent={exp}
                    tone={expense.amount_minor < 0 ? 'debit' : 'default'}
                  />
                </td>
                <td className="px-4 py-3 text-center" style={{ ...borderStyle }}>
                  <span
                    className="px-2 py-1 rounded text-xs font-semibold"
                    style={{ ...badge, borderRadius: 'var(--radius-sm)', display: 'inline-block' }}
                  >
                    {expense.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-center" style={{ ...borderStyle }}>
                  {expense.receipt_url ? (
                    <a
                      href={expense.receipt_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs underline"
                      style={{ color: 'var(--color-info)' }}
                    >
                      viewing
                    </a>
                  ) : (
                    <span className="text-xs" style={inkSoftStyle}>
                      —
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-center" style={{ ...borderStyle }}>
                  <button
                    type="button"
                    onClick={e => handleView(e, expense)}
                    className="text-xs font-medium"
                    style={{
                      color: 'var(--color-info)',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                    }}
                    aria-label={`مشاهده ${expense.id}`}
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={e => handleEdit(e, expense)}
                    className="ml-2 text-xs font-medium"
                    style={{
                      color: 'var(--color-ink)',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                    }}
                    aria-label={`ویرایش ${expense.id}`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={e => handleDelete(e, expense.id)}
                    className="ml-2 text-xs font-medium"
                    style={{
                      color: 'var(--color-error)',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                    }}
                    aria-label={`حذف ${expense.id}`}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
