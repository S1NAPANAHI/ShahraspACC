import { formatMoneyPlain, toPersianDigits } from '@/lib/formatMoney';
import { CanonicalUnit, canonicalToDisplay, formatMoneyDisplay } from '@/lib/currency';

const money = (minor: number, canonical: CanonicalUnit = 'RIAL'): string =>
  formatMoneyDisplay(minor, canonical);

const printMoney = (minor: number, canonical: CanonicalUnit = 'RIAL'): string => {
  const display = canonicalToDisplay(minor, canonical);
  const formatted = formatMoneyPlain(display, 0, 'en-US').replace(/,/g, "'");
  return toPersianDigits(formatted);
};

const invoiceStatusLabel = (status: string) => {
  switch (status) {
    case 'draft':
      return 'پیش‌نویس';
    case 'sent':
      return 'ارسال‌شده';
    case 'paid':
      return 'پرداخت‌شده';
    case 'cancelled':
      return 'لغوشده';
    default:
      return status;
  }
};

const STATUS_CONFIG = {
  draft: { label: 'پیش‌نویس', bg: 'rgba(245, 158, 11, 0.12)', text: '#F59E0B' },
  sent: { label: 'ارسال‌شده', bg: 'rgba(59, 130, 246, 0.12)', text: '#3B82F6' },
  paid: { label: 'پرداخت‌شده', bg: 'rgba(16, 185, 129, 0.12)', text: '#34D399' },
  cancelled: { label: 'لغوشده', bg: 'rgba(220, 38, 38, 0.12)', text: '#EF4444' },
} as const;

const statusFor = (status: string) =>
  STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.draft;

const PAPER_BG = '#FFFFFF';
const PAPER_TEXT = '#000000';
const PAPER_BORDER = '1px solid #000000';
const PAPER_MUTED = '#555555';

const CARD_BG = '#121418';
const CARD_RADIUS = '16px';
const CARD_PADDING = '20px';

const INPUT_FILL_BG = '#1A1D23';
const INPUT_FOCUS_BORDER = '1px solid #F59E0B';

const AMBER = '#F59E0B';
const SURFACE = '#121418';
const TEXT = '#F4F4F5';
const MUTED = '#71717A';
const HOVER = 'rgba(255,255,255,0.06)';
const CANCELLED_TEXT = '#EF4444';
const INPUT_STYLE = {
  backgroundColor: INPUT_FILL_BG,
  border: '1px solid rgba(255,255,255,0.10)',
  color: TEXT,
  borderRadius: '8px',
  padding: '8px 10px',
  width: '100%',
} as const;

const amberBtnStyle = {
  backgroundColor: AMBER,
  color: '#0B0D11',
  border: '1px solid transparent',
  borderRadius: '8px',
  padding: '10px 20px',
  fontSize: '14px',
  fontWeight: '700',
  cursor: 'pointer',
  transition: 'background-color 150ms, border-color 150ms',
} as const;

const SECTION_DIVIDER = '1px solid rgba(255,255,255,0.04)';
const SECTION_DOT = '#F59E0B';
const sectionHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  marginBottom: '14px',
} as const;
const sectionDotStyle = {
  width: '8px',
  height: '8px',
  borderRadius: '50%',
  background: '#F59E0B',
  display: 'inline-block',
} as const;
const sectionTitleStyle = {
  color: '#F4F4F5',
  fontSize: '15px',
  fontWeight: '700',
  margin: 0,
  letterSpacing: '-0.01em',
} as const;
const sectionSubtitleStyle = {
  color: '#71717A',
  fontSize: '12px',
  fontWeight: '500',
  marginLeft: 'auto',
} as const;

export type SortBy =
  'number' | 'date' | 'due_date' | 'customer_name' | 'status' | 'total_minor' | 'amount_due_minor';

export default {
  money,
  printMoney,
  invoiceStatusLabel,
  STATUS_CONFIG,
  statusFor,
  PAPER_BG,
  PAPER_TEXT,
  PAPER_BORDER,
  PAPER_MUTED,
  CARD_BG,
  CARD_RADIUS,
  CARD_PADDING,
  INPUT_FILL_BG,
  INPUT_FOCUS_BORDER,
  AMBER,
  SURFACE,
  TEXT,
  MUTED,
  HOVER,
  CANCELLED_TEXT,
  INPUT_STYLE,
  inputStyle: INPUT_STYLE,
  amberBtnStyle,
  SECTION_DIVIDER,
  SECTION_DOT,
  sectionHeaderStyle,
  sectionDotStyle,
  sectionTitleStyle,
  sectionSubtitleStyle,
} as const;
