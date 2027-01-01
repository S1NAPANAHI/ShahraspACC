export interface ProductEditorActionsProps {
  mode: 'add' | 'edit';
  busy: boolean;
  onSave: () => void;
  onCancel: () => void;
  hasChanges: boolean;
}

const amberBtnStyle = (busy: boolean) =>
  ({
    background: busy ? '#B45309' : '#F59E0B',
    color: '#0B0C0E',
    borderRadius: '10px',
    padding: '12px 24px',
    fontSize: '15px',
    fontWeight: '700',
    border: 'none',
    cursor: busy ? 'not-allowed' : 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'background 150ms, transform 150ms',
    opacity: busy ? 0.6 : 1,
  }) as const;

const ghostBtnStyle = (busy: boolean) =>
  ({
    background: 'transparent',
    color: '#A1A1AA',
    borderRadius: '10px',
    padding: '12px 24px',
    fontSize: '15px',
    fontWeight: '600',
    border: '1px solid rgba(255,255,255,0.10)',
    cursor: busy ? 'not-allowed' : 'pointer',
    transition: 'all 150ms',
    opacity: busy ? 0.5 : 1,
  }) as const;

export default function ProductEditorActions({
  mode,
  busy,
  onSave,
  onCancel,
  hasChanges,
}: ProductEditorActionsProps) {
  const saveLabel = mode === 'edit' ? 'ذخیره تغییرات' : 'ثبت محصول/خدمت';
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '10px',
        padding: '18px 24px',
        borderTop: '1px solid rgba(255,255,255,0.07)',
        background: '#121418',
      }}
    >
      <button type="button" onClick={onCancel} disabled={busy} style={ghostBtnStyle(busy)}>
        انصراف
      </button>
      <button
        type="button"
        onClick={onSave}
        disabled={busy || (mode === 'edit' && !hasChanges)}
        style={amberBtnStyle(busy)}
      >
        {saveLabel}
      </button>
    </div>
  );
}
