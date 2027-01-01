import commonConstants from '@/components/shell/commonConstants';
import { formatMoneyPlain, toPersianDigits } from '@/lib/formatMoney';

const { SURFACE, BORDER, TEXT, MUTED, HOVER, EMERALD_TEXT, RED_TEXT } = commonConstants;

const CURRENCY_LABEL: Record<string, string> = {
  IRR: 'ریال',
  RIAL: 'ریال',
  TOMAN: 'تومان',
  EUR: 'یورو',
  GBP: 'پوند',
};

export function currencyLabel(currency: string): string {
  return CURRENCY_LABEL[currency] ?? currency;
}

/** Format minor units as Persian digits with thousands separators; null for zero. */
export function formatMinor(minor: number, exponent: number): string | null {
  if (minor === 0) return null;
  const abs = Math.abs(minor);
  const digits = toPersianDigits(formatMoneyPlain(abs, exponent, 'en-US'));
  return minor < 0 ? `(${digits})` : digits;
}

/** Display magnitude (negatives shown as positive amounts) for liability/equity rows. */
export function formatMagnitude(minor: number, exponent: number): string | null {
  if (minor === 0) return null;
  const abs = Math.abs(minor);
  return toPersianDigits(formatMoneyPlain(abs, exponent, 'en-US'));
}

export const cardSurface = {
  background: SURFACE,
  border: BORDER,
  borderRadius: '12px',
} as const;

export const headerBar = {
  background: 'rgba(255,255,255,0.03)',
  borderBottom: BORDER,
} as const;

export const theadRow = {
  background: 'rgba(255,255,255,0.02)',
  borderBottom: BORDER,
} as const;

export const subtotalRow = {
  background: 'rgba(255,255,255,0.05)',
  fontWeight: '600',
} as const;

export const toolbarStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  padding: '16px',
  borderRadius: '12px',
  background: SURFACE,
  border: BORDER,
} as const;

export const printButtonStyle = {
  background: '#26262b',
  color: '#ffffff',
  border: '1px solid #3f3f46',
  borderRadius: '8px',
  padding: '0 16px',
  height: '40px',
  fontSize: '14px',
  fontWeight: '600',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
  transition: 'background 150ms',
} as const;

export const inputStyle = {
  background: SURFACE,
  border: BORDER,
  color: TEXT,
  borderRadius: '8px',
  padding: '8px 12px',
  fontSize: '14px',
  outline: 'none',
  transition: 'border-color 150ms',
} as const;

export const dateInputStyle = {
  ...inputStyle,
  height: '40px',
  textAlign: 'left',
  fontVariantNumeric: 'tabular-nums',
  fontFamily: "'JetBrains Mono', Consolas, monospace",
  width: '100%',
  minWidth: '180px',
} as const;

export const labelStyle = {
  color: MUTED,
  fontSize: '12px',
  fontWeight: '500',
  textAlign: 'right',
  display: 'block',
  marginBottom: '6px',
} as const;

export const helperStyle = {
  color: MUTED,
  fontSize: '12px',
  marginTop: '4px',
} as const;

export const badgeStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  fontSize: '11px',
  fontWeight: '600',
  padding: '2px 8px',
  borderRadius: '6px',
  background: HOVER,
  color: TEXT,
  fontFamily: "'JetBrains Mono', Consolas, monospace",
  whiteSpace: 'nowrap',
} as const;

export const amountStyle = {
  fontVariantNumeric: 'tabular-nums',
  fontFamily: "'JetBrains Mono', Consolas, monospace",
  fontSize: '13px',
  whiteSpace: 'nowrap',
  textAlign: 'right',
} as const;

export const mutedAmountStyle = {
  ...amountStyle,
  color: MUTED,
} as const;

export const strongAmountStyle = {
  ...amountStyle,
  fontWeight: '600',
  color: TEXT,
} as const;

export const emeraldText = EMERALD_TEXT;
export const redText = RED_TEXT;

export default {
  SURFACE,
  BORDER,
  TEXT,
  MUTED,
  HOVER,
  EMERALD_TEXT,
  RED_TEXT,
  currencyLabel,
  formatMinor,
  formatMagnitude,
  cardSurface,
  headerBar,
  theadRow,
  subtotalRow,
  toolbarStyle,
  printButtonStyle,
  inputStyle,
  dateInputStyle,
  labelStyle,
  helperStyle,
  badgeStyle,
  amountStyle,
  mutedAmountStyle,
  strongAmountStyle,
};
