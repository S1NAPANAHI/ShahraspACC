import React from 'react';

const ChevronDown = ({ open, size = 14, color = '#9A9A9A' }: { open?: boolean; size?: number; color?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{
      transform: open ? 'rotate(180deg)' : 'none',
      transition: 'transform 150ms',
      display: 'inline-block',
    }}
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export interface FilterSelectProps {
  /** Category label shown only in aria-label/title for accessibility, not visible */
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}

const TRIGGER_STYLE: React.CSSProperties = {
  background: '#1A1A1A',
  border: '1px solid #3A3A3A',
  color: '#F2F2F2',
  height: '36px',
  padding: '0 10px',
  borderRadius: '8px',
  fontSize: '13px',
  fontWeight: '500',
  outline: 'none',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  minWidth: '160px',
  WebkitAppearance: 'none',
  MozAppearance: 'none',
  appearance: 'none',
} as const;

const VALUE_STYLE: React.CSSProperties = {
  color: '#F2F2F2',
  fontSize: '13px',
  fontWeight: '500',
  whiteSpace: 'nowrap',
} as const;

const MENU_STYLE: React.CSSProperties = {
  background: '#262626',
  border: '1px solid #3F3F3F',
  borderRadius: '8px',
  padding: '4px 0',
  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5), 0 4px 6px -4px rgb(0 0 0 / 0.3)',
  zIndex: 60,
  minWidth: '160px',
  maxWidth: '220px',
  width: 'max-content',
} as const;

const ITEM_STYLE: React.CSSProperties = {
  color: '#E5E5E5',
  fontSize: '13px',
  padding: '0 12px',
  borderRadius: '6px',
  cursor: 'pointer',
  transition: 'background 150ms',
  width: '100%',
  textAlign: 'right',
} as const;

const SELECTED_ITEM_STYLE: React.CSSProperties = {
  ...ITEM_STYLE,
  color: '#E0A030',
  background: '#2E281A',
  fontWeight: '600',
} as const;

export default function FilterSelect({
  label,
  value,
  options,
  onChange,
}: FilterSelectProps) {
  const [open, setOpen] = React.useState(false);
  const selected = options.find(o => o.value === value) ?? options[0];

  return (
    <div
      className="relative inline-block"
      style={{ display: 'inline-block', minWidth: 0 }}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        style={TRIGGER_STYLE}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        title={label}
      >
        <span style={VALUE_STYLE}>{selected.label}</span>
        <ChevronDown open={open} />
      </button>
      {open && (
        <div
          style={{
            ...MENU_STYLE,
            position: 'absolute',
            right: 0,
            marginTop: '6px',
            width: 'max-content',
          }}
          role="listbox"
        >
          {options.map(o => (
            <button
              key={o.value}
              type="button"
              role="option"
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
              style={
                o.value === value ? SELECTED_ITEM_STYLE : { ...ITEM_STYLE, margin: '0 4px' }
              }
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
