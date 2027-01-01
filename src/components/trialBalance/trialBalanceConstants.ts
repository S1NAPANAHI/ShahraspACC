import { formatMoneyPlain, toPersianDigits } from '@/lib/formatMoney';

const BG = '#0B0C0E';
const SURFACE = '#121418';
const HOVER = '#1A1D23';
const BORDER = '1px solid rgba(255,255,255,0.07)';
const TEXT = '#E4E4E7';
const MUTED = '#A1A1AA';
const AMBER = '#F59E0B';
const EMERALD_BG = 'rgba(16,185,129,0.12)';
const EMERALD_TEXT = '#34D399';
const ZINC_BG = 'rgba(161,161,161,0.12)';
const ZINC_TEXT = '#A1A1AA';

function currencyLabel(currency: string): string {
  if (currency === 'RIAL' || currency === 'IRR') return 'ریال';
  if (currency === 'TOMAN') return 'تومان';
  return currency;
}

function toLocalISODate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function money(minor: number, exponent: number): string {
  return `${toPersianDigits(formatMoneyPlain(minor, exponent, 'en-US'))}`;
}

const amberBtnStyle = {
  background: AMBER,
  color: '#0B0C0E',
  border: 'none',
  borderRadius: '8px',
  padding: '10px 18px',
  fontSize: '14px',
  fontWeight: '700',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  transition: 'background 150ms',
} as const;

const ghostBtnStyle = {
  background: 'transparent',
  border: '1px solid rgba(255,255,255,0.10)',
  color: MUTED,
  borderRadius: '8px',
  padding: '8px 14px',
  fontSize: '13px',
  fontWeight: '600',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  transition: 'background 150ms, color 150ms',
} as const;

const inputStyle = {
  background: SURFACE,
  border: BORDER,
  color: TEXT,
  borderRadius: '8px',
  padding: '8px 12px',
  fontSize: '13px',
  outline: 'none',
  transition: 'border-color 150ms',
} as const;

const selectStyle = { ...inputStyle, cursor: 'pointer' } as const;

export type TrialBalanceSortBy =
  'code' | 'name' | 'currency' | 'opening_minor' | 'total_debit_minor' | 'total_credit_minor';

export default {
  BG,
  SURFACE,
  HOVER,
  BORDER,
  TEXT,
  MUTED,
  AMBER,
  EMERALD_BG,
  EMERALD_TEXT,
  ZINC_BG,
  ZINC_TEXT,
  currencyLabel,
  toLocalISODate,
  money,
  amberBtnStyle,
  ghostBtnStyle,
  inputStyle,
  selectStyle,
} as const;
