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

export interface CustomDropdownProps {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
  inline?: boolean;
}

const TRIGGER_STYLE: React.CSSProperties = {
  background: '#1A1A1A',
  border: '1px solid #3A3A3A',
  color: '#F2F2F2',
  height: '36px',
  padding: '0 10px',
  borderRadius: '8px',
  fontSize: '13px',
  outline: 'none',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '1.5px',
  minWidth: '140px',
  WebkitAppearance: 'none',
  MozAppearance: 'none',
  appearance: 'none',
};

const PREFIX_LABEL_STYLE: React.CSSProperties = {
  color: '#9A9A9A',
  fontSize: '11px',
  lineHeight: '1',
};

const VALUE_STYLE: React.CSSProperties = {
  color: '#F2F2F2',
  fontSize: '13px',
  fontWeight: '500',
  lineHeight: '1',
};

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
};

const ITEM_STYLE: React.CSSProperties = {
  color: '#E5E5E5',
  fontSize: '13px',
  padding: '0 12px',
  borderRadius: '6px',
  cursor: 'pointer',
  transition: 'background 150ms',
  width: '100%',
  textAlign: 'right',
};

const SELECTED_ITEM_STYLE: React.CSSProperties = {
  ...ITEM_STYLE,
  color: '#E0A030',
  background: '#2E281A',
  fontWeight: '600',
};

export default function CustomDropdown({
  label,
  value,
  options,
  onChange,
  inline = false,
}: CustomDropdownProps) {
  const [open, setOpen] = React.useState(false);
  const selected = options.find(o => o.value === value) ?? options[0];

  return (
    <div
      className={inline ? 'flex items-center gap-2' : 'flex flex-col gap-1'}
      style={{ minWidth: 0 }}
    >
      {!inline && (
        <label style={PREFIX_LABEL_STYLE}>{label}</label>
      )}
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
        >
          {inline ? (
            <>
              <span style={PREFIX_LABEL_STYLE}>{label}</span>
              <span style={VALUE_STYLE}>{selected.label}</span>
              <ChevronDown open={open} />
            </>
          ) : (
            <>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1 }}>
                <span>{label}</span>
                <span style={{ color: '#9A9A9A', fontSize: '11px' }}>{selected.label}</span>
              </span>
              <ChevronDown open={open} />
            </>
          )}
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
    </div>
  );
}
