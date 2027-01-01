export interface ProductStatusToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const toggleContainer = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  cursor: 'pointer',
} as const;

const toggleTrack = (checked: boolean) =>
  ({
    width: '44px',
    height: '24px',
    borderRadius: '12px',
    background: checked ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.10)',
    border: checked ? '1px solid #10B981' : '1px solid rgba(255,255,255,0.10)',
    transition: 'all 200ms',
    display: 'flex',
    alignItems: 'center',
    padding: '2px',
    justifyContent: checked ? 'flex-end' : 'flex-start',
  }) as const;

const toggleThumb = {
  width: '20px',
  height: '20px',
  borderRadius: '10px',
  background: '#F4F4F5',
  boxShadow: '0 2px 4px rgba(0,0,0,0.25)',
  transition: 'transform 200ms',
} as const;

const labelStyle = {
  color: '#F4F4F5',
  fontSize: '13px',
  fontWeight: '600',
  cursor: 'pointer',
} as const;

const helperStyle = {
  color: '#71717A',
  fontSize: '12px',
  fontStyle: 'italic',
  marginTop: '4px',
} as const;

export default function ProductStatusToggle({ checked, onChange }: ProductStatusToggleProps) {
  const thumbX = checked ? 'translateX(20px)' : 'translateX(2px)';
  const statusText = checked ? 'فعال' : 'غیرفعال';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <div style={{ ...toggleContainer }}>
        <div style={{ ...toggleTrack(checked) }}>
          <div style={{ ...toggleThumb, transform: thumbX }} />
        </div>
      </div>
      <span style={labelStyle} onClick={() => onChange(!checked)}>
        {statusText}
      </span>
      <span style={helperStyle}>موارد غیرفعال در فاکتورهای جدید قابل انتخاب نیستند.</span>
    </div>
  );
}
