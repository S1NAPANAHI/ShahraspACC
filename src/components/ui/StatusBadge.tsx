import type { CSSProperties, ReactNode } from 'react';

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'muted';

export interface StatusBadgeProps {
  tone?: StatusTone;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}

const TONE_VAR: Record<StatusTone, string> = {
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  danger: 'var(--color-error)',
  info: 'var(--color-info)',
  muted: 'var(--color-muted)',
};

export default function StatusBadge({
  tone = 'muted',
  children,
  icon,
  className,
}: StatusBadgeProps) {
  const style: CSSProperties = {
    color: TONE_VAR[tone],
    borderColor: 'var(--color-border)',
    borderRadius: 'var(--radius-full)',
  };
  return (
    <span
      className={['inline-flex items-center gap-1 px-2 py-0.5 text-xs border', className ?? '']
        .filter(Boolean)
        .join(' ')}
      style={style}
    >
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      <span>{children}</span>
    </span>
  );
}
