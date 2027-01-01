import type { ChangeEvent, ReactNode } from 'react';

interface AuthSelectProps {
  value: string;
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  children: ReactNode;
  disabled?: boolean;
}

export function AuthSelect({ value, onChange, children, disabled }: AuthSelectProps) {
  return (
    <select
      value={value}
      onChange={onChange}
      disabled={disabled}
      className="w-full"
      style={{
        height: 'var(--auth-input-height)',
        borderRadius: 'var(--auth-input-radius)',
        background: '#0B0D11',
        border: '1px solid rgba(255,255,255,0.10)',
        color: '#F1F5F9',
        paddingInline: '12px',
        textAlign: 'right',
        outline: 'none',
      }}
    >
      {children}
    </select>
  );
}

export default AuthSelect;
