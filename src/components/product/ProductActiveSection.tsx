export interface ProductActiveSectionProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export default function ProductActiveSection({ checked, onChange }: ProductActiveSectionProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="product-is-active" className="text-sm" style={{ color: 'var(--color-ink)' }}>
        فعال
      </label>
      <input
        id="product-is-active"
        name="is_active"
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        className="mt-1"
      />
    </div>
  );
}
