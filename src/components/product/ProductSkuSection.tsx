export interface ProductSkuSectionProps {
  value: string | null;
  onChange: (value: string | null) => void;
}

export default function ProductSkuSection({ value, onChange }: ProductSkuSectionProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="product-sku" className="text-sm" style={{ color: 'var(--color-ink)' }}>
        شماره یکتای SKU
      </label>
      <input
        id="product-sku"
        name="sku"
        value={value ?? ''}
        onChange={e => onChange(e.target.value || null)}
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
