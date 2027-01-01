import { useState } from 'react';
import { formatMoneyPlain, toPersianDigits, toLatinDigits } from '@/lib/formatMoney';

export interface MoneyInputProps {
  id?: string;
  label: string;
  value: number;
  exponent: number;
  onChange: (minor: number) => void;
  unit?: string;
  error?: string;
  helper?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
}

function parseToMinor(text: string, exponent: number): number {
  let s = toLatinDigits(text).trim();
  if (s === '') return 0;
  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/[,\s]/g, '');
  if (s.startsWith('-')) {
    negative = true;
    s = s.slice(1);
  }
  const [intPart = '0', fracRaw = ''] = s.split('.');
  const int = Number(intPart || '0');
  const frac = fracRaw.slice(0, exponent).padEnd(exponent, '0');
  const minor = int * Math.pow(10, exponent) + Number(frac || '0');
  return negative ? -minor : minor;
}

export default function MoneyInput({
  id = 'money-input',
  label,
  value,
  exponent,
  onChange,
  unit,
  error,
  helper,
  disabled,
  readOnly,
  required,
}: MoneyInputProps) {
  const [focused, setFocused] = useState(false);
  const [text, setText] = useState('');
  const describedBy = error ? `${id}-error` : helper ? `${id}-helper` : undefined;
  const rest = toPersianDigits(formatMoneyPlain(value, exponent, 'en-US'));
  const shown = focused ? text : rest;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm" style={{ color: 'var(--color-ink)' }}>
        {label}
        {required ? <span style={{ color: 'var(--color-error)' }}> *</span> : null}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={shown}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onFocus={() => {
            setFocused(true);
            setText(String(value / Math.pow(10, exponent)));
          }}
          onBlur={() => setFocused(false)}
          onChange={e => {
            setText(e.target.value);
            onChange(parseToMinor(e.target.value, exponent));
          }}
          dir="ltr"
          className="money flex-1 px-3 py-2 text-sm"
          style={{
            borderRadius: 'var(--radius-md)',
            border: `1px solid ${error ? 'var(--color-error)' : 'var(--color-border)'}`,
            background: 'var(--color-surface)',
            color: 'var(--color-money-text)',
          }}
        />
        {unit ? (
          <span className="text-sm" style={{ color: 'var(--color-muted)' }}>
            {unit}
          </span>
        ) : null}
      </div>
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
