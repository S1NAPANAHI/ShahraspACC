import { formatMoneyPlain, toPersianDigits } from '@/lib/formatMoney';

const BG = '#0B0C0E';
const SURFACE = '#121418';
const HOVER = '#1A1D23';
const BORDER = '1px solid rgba(255,255,255,0.07)';
const TEXT = '#E4E4E7';
const MUTED = '#A1A1AA';
const AMBER = '#F59E0B';
const EMERALD_BG = 'rgba(16, 185, 129, 0.12)';
const EMERALD_TEXT = '#34D399';
const ZINC_BG = 'rgba(161, 161, 161, 0.12)';
const ZINC_TEXT = '#A1A1AA';
const RED_BG = 'rgba(239, 68, 68, 0.12)';
const RED_TEXT = '#EF4444';
const BLUE_BG = 'rgba(59, 130, 246, 0.12)';
const BLUE_TEXT = '#3B82F6';

const money = (minor: number, exponent: number) =>
  `${toPersianDigits(formatMoneyPlain(minor, exponent, 'en-US'))} تومان`;

function ghostBtn(color: string) {
  return {
    background: 'transparent',
    border: 'none',
    color: color,
    width: '32px',
    height: '32px',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 150ms, color 150ms',
  } as const;
}

function ghostBtnDelete() {
  return {
    background: 'transparent',
    border: 'none',
    color: ZINC_TEXT,
    width: '32px',
    height: '32px',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 150ms, color 150ms',
  } as const;
}

const amberBtnStyle = {
  background: AMBER,
  color: '#0B0C0E',
  borderRadius: '8px',
  padding: '10px 16px',
  fontSize: '14px',
  fontWeight: '600',
  border: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  cursor: 'pointer',
  transition: 'background 150ms',
} as const;

const inputStyle = {
  background: SURFACE,
  border: BORDER,
  color: TEXT,
  borderRadius: '8px',
  padding: '10px 12px',
  fontSize: '14px',
  minWidth: '280px',
  outline: 'none',
  transition: 'border-color 150ms',
} as const;

const selectStyle = {
  background: SURFACE,
  border: BORDER,
  color: TEXT,
  borderRadius: '8px',
  padding: '10px 12px',
  fontSize: '14px',
  minWidth: '170px',
  outline: 'none',
  cursor: 'pointer',
  transition: 'border-color 150ms',
} as const;

const pageTextStyle = {
  color: TEXT,
  minHeight: '100vh',
  fontFamily: "'Vazirmatn Variable', Vazirmatn, system-ui, sans-serif",
} as const;

const kpiStatCardStyle = {
  background: SURFACE,
  border: BORDER,
  borderRadius: '8px',
  padding: '10px 12px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '10px',
} as const;

const kpiStatLabelStyle = {
  color: MUTED,
  fontSize: '12px',
  fontWeight: '500',
  textAlign: 'right',
} as const;

const kpiStatValueStyle = {
  color: TEXT,
  fontSize: '16px',
  fontWeight: '700',
  fontVariantNumeric: 'tabular-nums',
  textAlign: 'right',
  whiteSpace: 'nowrap',
} as const;

const compactInputStyle = {
  background: SURFACE,
  border: BORDER,
  color: TEXT,
  borderRadius: '8px',
  padding: '8px 12px',
  fontSize: '13px',
  minWidth: '200px',
  outline: 'none',
  transition: 'border-color 150ms',
} as const;

const compactSelectStyle = {
  background: SURFACE,
  border: BORDER,
  color: TEXT,
  borderRadius: '8px',
  padding: '8px 12px',
  fontSize: '13px',
  minWidth: '120px',
  outline: 'none',
  cursor: 'pointer',
  transition: 'border-color 150ms',
} as const;

const CARD_BG = '#222222';
const TOOLBAR_BG = '#282828';
const TOOLBAR_BORDER = '#363636';
const KPI_CARD_BG = '#2B2B2B';
const KPI_BORDER = '#3C3C3C';
const INPUT_BG = '#1A1A1A';
const INPUT_BORDER = '#3A3A3A';
const PAGE_BG = '#1B1B1B';
const PAGE_TEXT = '#F2F2F2';
const MUTED_TEXT = '#9A9A9A';
const AMBER_ACCENT = '#E0A030';
const TABLE_BG = '#222222';
const DROPDOWN_MENU = '#262626';
const DROPDOWN_BORDER = '#3F3F3F';
const DROPDOWN_SELECTED = '#2E281A';
const SEMANTIC_GREEN = '#34D399';
const SEMANTIC_RED = '#F87171';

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
  RED_BG,
  RED_TEXT,
  BLUE_BG,
  BLUE_TEXT,
  money,
  ghostBtn,
  ghostBtnDelete,
  amberBtnStyle,
  inputStyle,
  selectStyle,
  pageTextStyle,
  kpiStatCardStyle,
  kpiStatLabelStyle,
  kpiStatValueStyle,
  compactInputStyle,
  compactSelectStyle,
  CARD_BG,
  TOOLBAR_BG,
  TOOLBAR_BORDER,
  KPI_CARD_BG,
  KPI_BORDER,
  INPUT_BG,
  INPUT_BORDER,
  PAGE_BG,
  PAGE_TEXT,
  MUTED_TEXT,
  AMBER_ACCENT,
  TABLE_BG,
  DROPDOWN_MENU,
  DROPDOWN_BORDER,
  DROPDOWN_SELECTED,
  SEMANTIC_GREEN,
  SEMANTIC_RED,
} as const;
