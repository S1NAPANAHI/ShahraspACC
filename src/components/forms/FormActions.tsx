import type { ReactNode } from 'react';

export interface FormActionsProps {
  onCancel?: () => void;
  onSubmit?: () => void;
  busy?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  children?: ReactNode;
  className?: string;
}

export default function FormActions({
  onCancel,
  onSubmit,
  busy = false,
  submitLabel = 'ذخیره',
  cancelLabel = 'انصراف',
  children,
  className,
}: FormActionsProps) {
  return (
    <div
      className={['flex items-center justify-end gap-3 pt-4', className ?? '']
        .filter(Boolean)
        .join(' ')}
      style={{ borderTop: '1px solid var(--color-border)' }}
    >
      {children}
      {onCancel ? (
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="px-4 py-2 text-sm disabled:opacity-50"
          style={{
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface)',
            color: 'var(--color-ink)',
          }}
        >
          {cancelLabel}
        </button>
      ) : null}
      {onSubmit ? (
        <button
          type="submit"
          onClick={onSubmit}
          disabled={busy}
          aria-busy={busy}
          className="px-4 py-2 text-sm disabled:opacity-50"
          style={{
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-background-inverse)',
            color: 'var(--color-text-inverse)',
          }}
        >
          {busy ? 'در حال ذخیره…' : submitLabel}
        </button>
      ) : null}
    </div>
  );
}
