import { useState, type ReactNode } from 'react';

export interface ErrorStateProps {
  title?: string;
  message: string;
  details?: string;
  onRetry?: () => void;
  retryLabel?: string;
  icon?: ReactNode;
  className?: string;
}

export default function ErrorState({
  title = 'خطا رخ داد',
  message,
  details,
  onRetry,
  retryLabel = 'تلاش مجدد',
  icon,
  className,
}: ErrorStateProps) {
  const [showDetails, setShowDetails] = useState(false);
  return (
    <div
      role="alert"
      className={[
        'flex flex-col items-center justify-center gap-2 p-8 text-center',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        color: 'var(--color-error)',
        background: 'var(--color-error-bg)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      {icon ? <div aria-hidden="true">{icon}</div> : null}
      <p className="text-base font-medium">{title}</p>
      <p className="text-sm" style={{ color: 'var(--color-ink-soft)' }}>
        {message}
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
          {retryLabel}
        </button>
      ) : null}
      {details ? (
        <div className="mt-2 text-xs w-full">
          <button
            type="button"
            className="underline"
            style={{ color: 'var(--color-muted)' }}
            onClick={() => setShowDetails(v => !v)}
            aria-expanded={showDetails}
          >
            جزئیات بیشتر
          </button>
          {showDetails ? (
            <pre
              dir="ltr"
              className="mt-2 p-2 overflow-auto text-start"
              style={{
                background: 'var(--color-surface)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-ink-soft)',
              }}
            >
              {details}
            </pre>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
