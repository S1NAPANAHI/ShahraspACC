import { formatMoneyFa } from '@/lib/formatMoney';

export const CURRENCY_LABEL: Record<string, string> = {
  IRR: 'ریال',
  RIAL: 'ریال',
  TOMAN: 'تومان',
  EUR: 'یورو',
  GBP: 'پوند',
};

export function currencyLabel(currency: string): string {
  return CURRENCY_LABEL[currency] ?? currency;
}

export const money = (minor: number, exponent: number): string => formatMoneyFa(minor, exponent);
