import { cn } from '@/lib/utils';

interface StatusPillProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'readonly';
}

export default function StatusPill({ children, className, variant = 'default' }: StatusPillProps) {
  return (
    <span
      className={cn(
        'inline-block shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        className
      )}
      style={{
        borderColor: variant === 'readonly' ? 'var(--color-text-muted)' : 'var(--color-border)',
        background: variant === 'readonly' ? 'var(--color-surface-2)' : 'var(--color-surface)',
        color: variant === 'readonly' ? 'var(--color-text-muted)' : 'var(--color-text-secondary)',
        opacity: variant === 'readonly' ? '0.7' : undefined,
      }}
    >
      {children}
    </span>
  );
}
