export interface ProductDescriptionSectionProps {
  description: string | null;
  onDescriptionChange: (value: string | null) => void;
  error?: string;
  busy?: boolean;
}

const inputStyle = (error?: boolean) =>
  ({
    background: '#181B21',
    border: `1px solid ${error ? '#EF4444' : 'rgba(255,255,255,0.10)'}`,
    color: '#F4F4F5',
    borderRadius: '10px',
    padding: '12px 14px',
    fontSize: '14px',
    lineHeight: '1.7',
    outline: 'none',
    transition: 'border-color 150ms, box-shadow 150ms',
    width: '100%',
    resize: 'vertical',
    minHeight: '100px',
  }) as const;

const labelStyle = {
  color: '#F4F4F5',
  fontSize: '13px',
  fontWeight: '600',
  marginBottom: '6px',
  display: 'block',
} as const;

const errorTextStyle = {
  color: '#EF4444',
  fontSize: '11px',
  marginTop: '4px',
  fontWeight: '500',
} as const;

export default function ProductDescriptionSection({
  description,
  onDescriptionChange,
  error,
  busy,
}: ProductDescriptionSectionProps) {
  return (
    <section
      style={{
        background: '#121418',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '16px',
        padding: '22px 24px',
        marginBottom: '16px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '18px',
          paddingBottom: '12px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <span
          style={{
            width: '10px',
            height: '10px',
            borderRadius: '5px',
            background: '#F59E0B',
            display: 'inline-block',
          }}
        />
        <h3 style={{ color: '#F4F4F5', fontSize: '17px', fontWeight: '700', margin: 0 }}>
          توضیحات
        </h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label style={labelStyle}>توضیحات</label>
        <textarea
          value={description ?? ''}
          onChange={e => onDescriptionChange(e.target.value || null)}
          placeholder="توضیحات تکمیلی درباره محصول، شرایط گارانتی یا جزئیات خدمات…"
          rows={4}
          disabled={busy}
          style={inputStyle(!!error)}
        />
        {error && <span style={errorTextStyle}>{error}</span>}
      </div>
    </section>
  );
}
