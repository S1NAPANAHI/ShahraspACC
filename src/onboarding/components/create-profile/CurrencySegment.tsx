export function CurrencySegment({
  value,
  onChange,
}: {
  value: 'RIAL' | 'TOMAN';
  onChange: (v: 'RIAL' | 'TOMAN') => void;
}) {
  const active =
    'rounded-lg text-sm font-medium text-white border border-white/[0.12] bg-white/[0.12] shadow-sm';
  const inactive = 'rounded-lg text-sm text-white/50 hover:text-white transition-colors';
  return (
    <div className="grid grid-cols-2 p-1 h-11 rounded-xl bg-white/[0.04] border border-white/[0.10] gap-1">
      <button
        type="button"
        onClick={() => onChange('RIAL')}
        className={value === 'RIAL' ? active : inactive}
      >
        ریال
      </button>
      <button
        type="button"
        onClick={() => onChange('TOMAN')}
        className={value === 'TOMAN' ? active : inactive}
      >
        تومان
      </button>
    </div>
  );
}
