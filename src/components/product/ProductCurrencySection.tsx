export interface ProductCurrencySectionProps {
  value: string;
  onChange: (value: string) => void;
}

export default function ProductCurrencySection({ value, onChange }: ProductCurrencySectionProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="product-currency" className="text-sm" style={{ color: 'var(--color-ink)' }}>
        ارز
      </label>
      <input
        id="product-currency"
        name="currency"
        value={value}
        onChange={e => onChange(e.target.value)}
        dir="ltr"
        className="px-3 py-2 text-sm"
        style={{
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          color: 'var(--color-ink)',
        }}
      />
    </div>
  );
}
