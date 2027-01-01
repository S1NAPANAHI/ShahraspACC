import { toPersianDigits } from '@/lib/formatMoney';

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
const RED_TEXT = '#F87171';

export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_MIME_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/plain',
];

export type DocumentsSortBy = 'title' | 'file_name' | 'size_bytes' | 'created_at';

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${toPersianDigits(bytes)} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${toPersianDigits(Number(value.toFixed(1)))} ${units[unit]}`;
}

function mimeLabel(mime: string): string {
  switch (mime) {
    case 'application/pdf':
      return 'PDF';
    case 'image/png':
      return 'PNG';
    case 'image/jpeg':
      return 'JPEG';
    case 'image/webp':
      return 'WebP';
    case 'text/plain':
      return 'TXT';
    default:
      return mime.split('/')[0]?.toUpperCase() ?? mime;
  }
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

const dangerBtnStyle = {
  ...ghostBtnStyle,
  color: '#F87171',
  borderColor: 'rgba(248,113,113,0.35)',
} as const;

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
  RED_TEXT,
  MAX_DOCUMENT_BYTES,
  ACCEPTED_MIME_TYPES,
  formatSize,
  mimeLabel,
  amberBtnStyle,
  ghostBtnStyle,
  inputStyle,
  dangerBtnStyle,
} as const;
