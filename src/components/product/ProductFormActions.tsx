export interface ProductFormActionsProps {
  busy: boolean;
  isEdit: boolean;
  onCancel: () => void;
}

export default function ProductFormActions({ busy, isEdit, onCancel }: ProductFormActionsProps) {
  return (
    <div className="flex gap-3 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
      <button
        type="button"
        onClick={onCancel}
        disabled={busy}
        className="px-4 py-2 rounded text-sm"
        style={{
          border: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          color: 'var(--color-ink)',
          cursor: busy ? 'not-allowed' : 'pointer',
          opacity: busy ? 0.5 : 1,
        }}
      >
        انصراف
      </button>
      <button
        type="submit"
        disabled={busy}
        className="px-4 py-2 rounded text-sm"
        style={{
          background: 'var(--color-ink)',
          color: 'var(--color-text-inverse)',
          cursor: busy ? 'not-allowed' : 'pointer',
          opacity: busy ? 0.5 : 1,
        }}
      >
        {busy ? 'ذخیره در حال انجام…' : isEdit ? 'ذخیره تغییرات' : 'ثبت محصول/خدمت'}
      </button>
    </div>
  );
}
