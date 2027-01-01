export interface ProductNameSectionProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export default function ProductNameSection({ value, onChange, error }: ProductNameSectionProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="product-name" className="text-sm" style={{ color: 'var(--color-ink)' }}>
        نام محصول/خدمت
        <span style={{ color: 'var(--color-error)' }}> *</span>
      </label>
      <input
        id="product-name"
        name="name"
        value={value}
        onChange={e => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'product-name-error' : undefined}
        className="px-3 py-2 text-sm"
        style={{
          borderRadius: 'var(--radius-md)',
          border: `1px solid ${error ? 'var(--color-error)' : 'var(--color-border)'}`,
          background: 'var(--color-surface)',
          color: 'var(--color-ink)',
        }}
      />
      {error && (
        <span id="product-name-error" className="text-xs" style={{ color: 'var(--color-error)' }}>
          {error}
        </span>
      )}
    </div>
  );
}
