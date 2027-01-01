import type { ReactNode } from 'react';

export interface FormSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export default function FormSection({ title, description, children, className }: FormSectionProps) {
  return (
    <section
      className={['flex flex-col gap-3 p-4 border', className ?? ''].filter(Boolean).join(' ')}
      style={{
        background: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <header className="flex flex-col gap-1">
        <h3 className="text-base font-medium" style={{ color: 'var(--color-ink)' }}>
          {title}
        </h3>
        {description ? (
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
            {description}
          </p>
        ) : null}
      </header>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}
