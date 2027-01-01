import type { ReactNode } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  helper?: ReactNode;
  disabled?: boolean;
  required?: boolean;
}

export default function SelectField({
  id,
  label,
  value,
  options,
  onChange,
  placeholder,
  error,
  helper,
  disabled,
  required,
}: SelectFieldProps) {
  const describedBy = error ? `${id}-error` : helper ? `${id}-helper` : undefined;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm" style={{ color: 'var(--color-ink)' }}>
        {label}
        {required ? <span style={{ color: 'var(--color-error)' }}> *</span> : null}
      </label>
      <select
        id={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="px-3 py-2 text-sm"
        style={{
          borderRadius: 'var(--radius-md)',
          border: `1px solid ${error ? 'var(--color-error)' : 'var(--color-border)'}`,
          background: 'var(--color-surface)',
          color: 'var(--color-ink)',
        }}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error ? (
        <span id={`${id}-error`} className="text-xs" style={{ color: 'var(--color-error)' }}>
          {error}
        </span>
      ) : helper ? (
        <span id={`${id}-helper`} className="text-xs" style={{ color: 'var(--color-muted)' }}>
          {helper}
        </span>
      ) : null}
    </div>
  );
}
