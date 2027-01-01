import { Minus, Plus } from 'lucide-react';
import { toPersianDigits } from '@/lib/formatMoney';

interface DigitsStepperProps {
  value: number;
  onChange: (value: number) => void;
}

const BUTTON_STYLE: React.CSSProperties = {
  flex: '0 0 36px',
  width: 36,
  height: 42,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: '#1E1E1E',
  color: '#F4F5F7',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
  transition: 'background 150ms ease',
};

const VALUE_STYLE: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  height: 42,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: '#1E1E1E',
  color: '#F4F5F7',
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 600,
  fontVariantNumeric: 'tabular-nums',
  userSelect: 'none',
};

export default function DigitsStepper({ value, onChange }: DigitsStepperProps) {
  const decrement = () => onChange(Math.max(1, value - 1));
  const increment = () => onChange(Math.min(99, value + 1));
  const atMin = value <= 1;
  const atMax = value >= 99;

  return (
    <div className="flex items-center gap-1" style={{ maxWidth: 160 }}>
      <button
        type="button"
        onClick={decrement}
        disabled={atMin}
        aria-label="کمتر"
        style={{
          ...BUTTON_STYLE,
          opacity: atMin ? 0.5 : 1,
          cursor: atMin ? 'not-allowed' : 'pointer',
        }}
      >
        <Minus className="size-3.5" aria-hidden="true" />
      </button>
      <div style={VALUE_STYLE}>{toPersianDigits(value)}</div>
      <button
        type="button"
        onClick={increment}
        disabled={atMax}
        aria-label="بیشتر"
        style={{
          ...BUTTON_STYLE,
          opacity: atMax ? 0.5 : 1,
          cursor: atMax ? 'not-allowed' : 'pointer',
        }}
      >
        <Plus className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}