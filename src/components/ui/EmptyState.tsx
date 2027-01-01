import type { ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export default function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={[
        'flex flex-col items-center justify-center gap-2 p-8 text-center',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ color: 'var(--color-muted)' }}
    >
      {icon ? (
        <div className="mb-1" aria-hidden="true" style={{ color: 'var(--color-muted)' }}>
          {icon}
        </div>
      ) : null}
      <p className="text-base font-medium" style={{ color: 'var(--color-ink)' }}>
        {title}
      </p>
      {description ? <p className="text-sm max-w-sm">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
