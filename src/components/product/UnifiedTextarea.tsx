export interface UnifiedTextareaProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
  rows?: number;
}

const textareaStyle = (error?: boolean, disabled?: boolean) =>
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
    resize: 'vertical',
    minHeight: '100px',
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

export default function UnifiedTextarea({
  value,
  onChange,
  label,
  required,
  error,
  disabled,
  placeholder,
  rows = 4,
}: UnifiedTextareaProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label style={labelStyle(required, !!error)}>
          {label}
          {required ? <span style={{ color: '#EF4444' }}> *</span> : null}
        </label>
      )}
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={rows}
        disabled={disabled}
        placeholder={placeholder}
        style={textareaStyle(!!error, disabled)}
      />
      {error && <span style={errorTextStyle}>{error}</span>}
    </div>
  );
}
