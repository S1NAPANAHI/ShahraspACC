export interface ProductEditorFooterProps {
  mode: 'add' | 'edit';
  busy: boolean;
  onSave: () => void;
  onCancel: () => void;
}

const saveBtnStyle = (busy: boolean) =>
  ({
    background: busy ? '#B45309' : '#F59E0B',
    color: '#0B0C0E',
    borderRadius: '8px',
    padding: '10px 24px',
    fontSize: '14px',
    fontWeight: '700',
    border: 'none',
    cursor: busy ? 'not-allowed' : 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'background 150ms',
    opacity: busy ? 0.6 : 1,
  }) as const;

const cancelBtnStyle = (busy: boolean) =>
  ({
    background: 'transparent',
    color: '#A1A1AA',
    borderRadius: '8px',
    padding: '10px 24px',
    fontSize: '14px',
    fontWeight: '600',
    border: '1px solid rgba(255,255,255,0.10)',
    cursor: busy ? 'not-allowed' : 'pointer',
    transition: 'all 150ms',
    opacity: busy ? 0.5 : 1,
  }) as const;

export default function ProductEditorFooter({
  mode,
  busy,
  onSave,
  onCancel,
}: ProductEditorFooterProps) {
  const saveLabel = mode === 'edit' ? 'ذخیره تغییرات' : 'ثبت محصول / خدمت';
  return (
    <div
      style={{
        position: 'sticky',
        bottom: 0,
        left: 0,
        right: 0,
        borderTop: '1px solid rgba(255,255,255,0.07)',
        padding: '14px 24px',
        backdropFilter: 'blur(12px)',
        zIndex: 10,
      }}
    >
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', width: '100%' }}>
        <button type="button" onClick={onCancel} disabled={busy} style={cancelBtnStyle(busy)}>
          انصراف
        </button>
        <button type="button" onClick={onSave} disabled={busy} style={saveBtnStyle(busy)}>
          {saveLabel}
        </button>
      </div>
    </div>
  );
}
