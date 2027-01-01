interface JalaliCalendarFooterProps {
  today: Date;
  viewDate: Date;
  onToday: () => void;
  onClear: () => void;
  disabled?: boolean;
}

const TODAY_BUTTON_STYLE = {
  color: '#E0A030',
  fontSize: '12px',
  fontWeight: '500',
  cursor: 'pointer',
  textDecoration: 'none',
  border: 'none',
  background: 'transparent',
  padding: 0,
  outline: 'none',
} as const;

const CLEAR_BUTTON_STYLE = {
  color: '#9A9A9A',
  fontSize: '12px',
  fontWeight: '500',
  cursor: 'pointer',
  textDecoration: 'none',
  border: 'none',
  background: 'transparent',
  padding: 0,
  outline: 'none',
} as const;

export function JalaliCalendarFooter({
  today: _today,
  viewDate: _viewDate,
  onToday,
  onClear,
  disabled = false,
}: JalaliCalendarFooterProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: '8px',
        paddingTop: '8px',
        borderTop: '1px solid #363636',
      }}
    >
      <button
        type="button"
        onClick={onToday}
        disabled={disabled}
        style={{
          ...TODAY_BUTTON_STYLE,
          ...(disabled ? { color: '#555555', cursor: 'not-allowed' } : {}),
        }}
      >
        امروز
      </button>
      <button
        type="button"
        onClick={onClear}
        disabled={disabled}
        style={{
          ...CLEAR_BUTTON_STYLE,
          ...(disabled ? { color: '#555555', cursor: 'not-allowed' } : {}),
        }}
      >
        بستن
      </button>
    </div>
  );
}
