export interface NewEntryFooterProps {
  canPost: boolean;
  busy: boolean;
  handleCancel: () => void;
  handleSubmit: () => void;
  submitError: string | null;
}

const saveBtnStyle = (busy: boolean) =>
  ({
    background: busy ? '#B45309' : '#F59E0B',
    color: '#0B0C0E',
    borderRadius: '10px',
    padding: '11px 28px',
    fontSize: '14px',
    fontWeight: '700',
    border: 'none',
    cursor: busy ? 'not-allowed' : 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'background 150ms, opacity 150ms',
    opacity: busy ? 0.6 : 1,
  }) as const;

const cancelBtnStyle = (busy: boolean) =>
  ({
    background: 'transparent',
    color: '#A1A1AA',
    borderRadius: '10px',
    padding: '11px 28px',
    fontSize: '14px',
    fontWeight: '600',
    border: '1px solid rgba(255,255,255,0.10)',
    cursor: busy ? 'not-allowed' : 'pointer',
    transition: 'all 150ms',
    opacity: busy ? 0.5 : 1,
  }) as const;

export default function NewEntryFooter({
  canPost,
  busy,
  handleCancel,
  handleSubmit,
  submitError,
}: NewEntryFooterProps) {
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
        <button type="button" onClick={handleCancel} disabled={busy} style={cancelBtnStyle(busy)}>
          انصراف
        </button>
        <button type="button" onClick={handleSubmit} disabled={!canPost} style={saveBtnStyle(busy)}>
          {busy ? 'در حال ثبت…' : 'ثبت سند'}
        </button>
      </div>
      {submitError && (
        <div
          style={{
            marginTop: '10px',
            padding: '8px 12px',
            borderRadius: '8px',
            background: 'rgba(224,36,36,0.12)',
            border: '1px solid rgba(224,36,36,0.25)',
            color: '#EF4444',
            fontSize: '13px',
            fontWeight: '500',
          }}
        >
          {submitError}
        </div>
      )}
    </div>
  );
}
