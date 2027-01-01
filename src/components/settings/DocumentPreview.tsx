interface DocumentPreviewProps {
  value: string;
}

const PREVIEW_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  minHeight: 42,
  padding: '10px 12px',
  background: '#1E1E1E',
  border: '1px solid rgba(245, 158, 11, 0.25)',
  borderRadius: 10,
  color: '#F4F5F7',
  fontFamily: 'var(--font-family-mono)',
  fontSize: 14,
  fontWeight: 600,
  lineHeight: 1.5,
  textAlign: 'right',
  direction: 'ltr',
  overflowX: 'auto',
  whiteSpace: 'nowrap',
};

export default function DocumentPreview({ value }: DocumentPreviewProps) {
  return (
    <div style={PREVIEW_STYLE} dir="ltr">
      {value || '—'}
    </div>
  );
}