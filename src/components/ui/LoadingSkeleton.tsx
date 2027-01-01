export interface LoadingSkeletonProps {
  rows?: number;
  lines?: number;
  variant?: 'text' | 'card' | 'rows';
  className?: string;
}

export default function LoadingSkeleton({
  rows = 3,
  lines = 3,
  variant = 'text',
  className,
}: LoadingSkeletonProps) {
  const bar = (key: string, width: string) => (
    <div
      key={key}
      className="animate-pulse"
      style={{
        width,
        height: '0.75rem',
        borderRadius: 'var(--radius-md)',
        background: 'var(--color-surface-hover)',
      }}
    />
  );

  return (
    <div
      className={['flex flex-col gap-2', className ?? ''].filter(Boolean).join(' ')}
      aria-busy="true"
      aria-live="polite"
      aria-label="در حال بارگذاری"
    >
      {variant === 'card'
        ? bar('card', '100%')
        : variant === 'rows'
          ? Array.from({ length: rows }).map((_, r) => (
              <div key={r} className="flex flex-col gap-1">
                {bar(`r${r}a`, '60%')}
                {bar(`r${r}b`, '90%')}
              </div>
            ))
          : Array.from({ length: lines }).map((_, i) =>
              bar(`l${i}`, i === lines - 1 ? '70%' : '100%')
            )}
    </div>
  );
}
