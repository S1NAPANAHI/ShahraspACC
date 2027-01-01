import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  size?: 'default' | 'sm';
  loading?: boolean;
}

const BASE_STYLE: React.CSSProperties = {
  fontWeight: '500',
  borderRadius: '8px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  transition: 'background-color 150ms, border-color 150ms',
  outline: 'none',
  border: 'none',
  whiteSpace: 'nowrap',
} as const;

const PRIMARY_STYLE: React.CSSProperties = {
  ...BASE_STYLE,
  height: '40px',
  padding: '0 16px',
  background: '#E0A030',
  color: '#1B1B1B',
  fontSize: '14px',
} as const;

const SECONDARY_STYLE: React.CSSProperties = {
  ...BASE_STYLE,
  height: '40px',
  padding: '0 16px',
  background: '#262626',
  border: '1px solid #3A3A3A',
  color: '#F2F2F2',
  fontSize: '14px',
} as const;

const SECONDARY_HOVER_BG = '#303030';

export default function Button({
  variant = 'secondary',
  size = 'default',
  loading = false,
  children,
  className,
  style,
  ...props
}: ButtonProps) {
  const [hovered, setHovered] = React.useState(false);
  const base = variant === 'primary' ? PRIMARY_STYLE : SECONDARY_STYLE;

  return (
    <button
      type="button"
      disabled={loading}
      className={className}
      style={{
        ...base,
        ...(style || {}),
        ...(loading ? { opacity: 0.6, cursor: 'not-allowed' } : {}),
        ...(hovered && !loading ? { background: SECONDARY_HOVER_BG } : {}),
      }}
      onMouseEnter={() => !loading && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      {...props}
    >
      {loading ? (
        <span style={{ fontSize: '13px' }}>⏳</span>
      ) : (
        children
      )}
    </button>
  );
}
