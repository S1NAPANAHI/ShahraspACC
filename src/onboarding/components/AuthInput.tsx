import type { ChangeEvent, ReactNode } from 'react';

interface AuthInputProps {
  type?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  eyeToggle?: ReactNode;
}

export function AuthInput({
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  disabled,
  eyeToggle,
}: AuthInputProps) {
  return (
    <div className="w-full" style={{ textAlign: 'right' }}>
      <div className="relative">
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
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
          onFocus={e => {
            e.currentTarget.style.boxShadow = 'var(--auth-focus-ring)';
          }}
          onBlur={e => {
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
        {eyeToggle && <span className="absolute left-3 top-1/2 -translate-y-1/2">{eyeToggle}</span>}
      </div>
      {error && (
        <p className="mt-1 text-sm" style={{ color: '#E02424', textAlign: 'right' }}>
          {error}
        </p>
      )}
    </div>
  );
}

export default AuthInput;
