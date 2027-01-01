export interface ProductCurrencyInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
}

const inputWrapperStyle = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  width: '100%',
} as const;

const inputStyle = (error?: boolean, disabled?: boolean) =>
  ({
    background: '#0B0D11',
    border: `1px solid ${error ? '#EF4444' : disabled ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.10)'}`,
    color: '#F4F4F5',
    borderRadius: '8px',
    padding: '11px 52px 11px 14px',
    fontSize: '14px',
    fontVariantNumeric: 'tabular-nums',
    fontFamily: "'Vazirmatn Variable', Vazirmatn, 'JetBrains Mono', Consolas, monospace",
    outline: 'none',
    transition: 'border-color 150ms, box-shadow 150ms',
    width: '100%',
    textAlign: 'left' as const,
    direction: 'ltr',
  }) as const;

const suffixStyle = {
  position: 'absolute',
  right: '12px',
  color: '#71717A',
  fontSize: '13px',
  fontWeight: '600',
  fontVariantNumeric: 'tabular-nums',
} as const;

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

export default function ProductCurrencyInput({
  value,
  onChange,
  label,
  required,
  error,
  disabled,
  placeholder,
}: ProductCurrencyInputProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label style={labelStyle(required, !!error)}>
          {label}
          {required ? <span style={{ color: '#EF4444' }}> *</span> : null}
        </label>
      )}
      <div style={inputWrapperStyle}>
        <input
          type="text"
          value={value}
          onChange={e => {
            const raw = e.target.value.replace(/[^۰-۹0-9]/g, '');
            onChange(raw);
          }}
          placeholder={placeholder}
          disabled={disabled}
          dir="ltr"
          style={inputStyle(!!error, disabled)}
        />
        <span style={suffixStyle}>تومان</span>
      </div>
      {error && <span style={errorTextStyle}>{error}</span>}
    </div>
  );
}
