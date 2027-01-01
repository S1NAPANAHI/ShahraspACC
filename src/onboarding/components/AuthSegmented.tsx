import type { ReactNode } from 'react';

interface AuthSegmentedProps {
  children: ReactNode;
}

export function AuthSegmented({ children }: AuthSegmentedProps) {
  return (
    <div
      className="flex items-center"
      style={{
        height: 'var(--auth-input-height)',
        borderRadius: 'var(--auth-input-radius)',
        background: '#0B0D11',
        border: '1px solid rgba(255,255,255,0.10)',
        padding: '4px',
      }}
    >
      {children}
    </div>
  );
}

export function AuthSegmentedPill({ active, children }: { active?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      style={{
        height: '36px',
        borderRadius: '8px',
        background: active ? '#FFFFFF' : 'transparent',
        color: active ? '#09090B' : '#F1F5F9',
        paddingInline: '12px',
      }}
    >
      {children}
    </button>
  );
}

export default AuthSegmented;
