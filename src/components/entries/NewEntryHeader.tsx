export interface NewEntryHeaderProps {
  onCancel: () => void;
}

const cancelBtnStyle = {
  background: 'transparent',
  color: '#A1A1AA',
  borderRadius: '10px',
  padding: '10px 18px',
  fontSize: '14px',
  fontWeight: '600',
  border: '1px solid rgba(255,255,255,0.10)',
  cursor: 'pointer',
} as const;

export default function NewEntryHeader({ onCancel }: NewEntryHeaderProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <h1
          style={{
            color: '#F4F4F5',
            fontSize: '20px',
            fontWeight: '700',
            margin: 0,
            letterSpacing: '-0.02em',
          }}
        >
          ثبت سند جدید
        </h1>
        <p style={{ color: '#A1A1AA', fontSize: '13px', margin: 0 }}>
          ورودی‌های بدهکار و بستانکار را برای ثبت سند جدید وارد کنید
        </p>
      </div>
      <button type="button" onClick={onCancel} style={cancelBtnStyle}>
        بازگشت
      </button>
    </div>
  );
}
