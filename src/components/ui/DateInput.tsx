import { Calendar } from 'lucide-react';
import { useState } from 'react';
import { JalaliDatePicker } from './JalaliDatePicker';

export interface DateInputProps {
  label: string;
  value: Date | null;
  placeholder?: string;
  onChange: (date: Date | null) => void;
  disabled?: boolean;
}

export function DateInput({
  label,
  value,
  placeholder = 'انتخاب تاریخ',
  onChange,
  disabled = false,
}: DateInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <div
      style={{
        background: '#1A1A1A',
        border: focused ? '1px solid #E0A030' : '1px solid #3A3A3A',
        borderRadius: '8px',
        height: '36px',
        padding: '0 12px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        width: '170px',
        transition: 'border-color 150ms, box-shadow 150ms',
        boxShadow: focused ? '0 0 0 2px #E0A030' : 'none',
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <span style={{ color: '#9A9A9A', fontSize: '11px', whiteSpace: 'nowrap' }}>
        {label}
      </span>
      <JalaliDatePicker
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-auto"
        flat
        disabled={disabled}
      />
      <Calendar style={{ color: '#9A9A9A', width: 14, height: 14 }} />
    </div>
  );
}
