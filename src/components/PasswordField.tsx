export interface PasswordFieldProps {
  id: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  hint?: string;
  required?: boolean;
}

const inputStyle = (error?: boolean, disabled?: boolean) =>
  ({
    background: '#0B0D11',
    border: `1px solid ${error ? '#EF4444' : disabled ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.10)'}`,
    color: '#F4F4F5',
    borderRadius: '8px',
    padding: '12px 14px',
    fontSize: '14px',
    lineHeight: '1.7',
    outline: 'none',
    transition: 'border-color 150ms, box-shadow 150ms',
    width: '100%',
  }) as const;

const labelStyle = (_required?: boolean, _error?: boolean) =>
  ({
    color: '#F4F4F5',
    fontSize: '13px',
    fontWeight: '600',
    marginBottom: '6px',
    display: 'block',
  }) as const;

const errorTextStyle = {
  color: '#EF4444',
  fontSize: '11px',
  marginTop: '4px',
  fontWeight: '500',
} as const;

export default function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder,
  error,
  disabled,
  hint,
  required,
}: PasswordFieldProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label htmlFor={id} style={labelStyle(required, !!error)}>
          {label}
          {required ? <span style={{ color: '#EF4444' }}> *</span> : null}
        </label>
      )}
      <input
        id={id}
        type="password"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        style={inputStyle(!!error, disabled)}
        autoComplete="new-password"
      />
      {hint && !error && <p style={{ color: '#71717A', fontSize: '11px' }}>{hint}</p>}
      {error && <p style={errorTextStyle}>{error}</p>}
    </div>
  );
}

export { PasswordField };
