export interface UnifiedSelectProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
  options: { value: string; label: string }[];
}

const selectStyle = (error?: boolean, disabled?: boolean) =>
  ({
    background: '#0B0D11',
    border: `1px solid ${error ? '#EF4444' : disabled ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.10)'}`,
    color: '#F4F4F5',
    borderRadius: '8px',
    padding: '11px 36px 11px 14px',
    fontSize: '13px',
    outline: 'none',
    transition: 'border-color 150ms, box-shadow 150ms',
    width: '100%',
    appearance: 'none' as const,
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

export default function UnifiedSelect({
  value,
  onChange,
  label,
  required,
  error,
  disabled,
  placeholder,
  options,
}: UnifiedSelectProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && (
        <label style={labelStyle(required, !!error)}>
          {label}
          {required ? <span style={{ color: '#EF4444' }}> *</span> : null}
        </label>
      )}
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        style={selectStyle(!!error, disabled)}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <span style={errorTextStyle}>{error}</span>}
    </div>
  );
}
