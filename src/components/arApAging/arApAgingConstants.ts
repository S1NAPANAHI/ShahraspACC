import { formatMoney } from '@/lib/formatMoney';

export const BUCKET_LABELS = ['جاری', '۱ تا ۳۰', '۳۱ تا ۶۰', '۶۱ تا ۹۰', '۹۰+'] as const;
export const BUCKET_KEYS = ['current', '1-30', '31-60', '61-90', '90+'] as const;

export function isArAccount(code: string): boolean {
  return code.startsWith('121') || code.startsWith('122');
}

export function isApAccount(code: string): boolean {
  return code.startsWith('211') || code.startsWith('212');
}

export { formatMoney };
