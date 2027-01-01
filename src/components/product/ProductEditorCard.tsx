import type { ReactNode } from 'react';

export interface ProductEditorCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}

export default function ProductEditorCard({
  title,
  subtitle,
  children,
  className,
}: ProductEditorCardProps) {
  return (
    <section
      className={['bg-[#121418] border border-white/10 rounded-2xl p-6 mb-6', className ?? '']
        .filter(Boolean)
        .join(' ')}
      style={{ borderRadius: '20px' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <span
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '4px',
            background: '#F59E0B',
            display: 'inline-block',
          }}
        />
        <h3
          style={{
            color: '#F4F4F5',
            fontSize: '17px',
            fontWeight: '700',
            margin: 0,
            letterSpacing: '-0.01em',
          }}
        >
          {title}
        </h3>
        {subtitle ? (
          <span
            style={{ color: '#71717A', fontSize: '12px', fontWeight: '500', marginLeft: 'auto' }}
          >
            {subtitle}
          </span>
        ) : null}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>{children}</div>
    </section>
  );
}
