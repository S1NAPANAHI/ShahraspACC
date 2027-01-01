const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;

export function formatMoney(
  minor: number,
  currency: string,
  exponent: number,
  locale?: string
): string {
  const value = minor / Math.pow(10, exponent);
  const formatLocale = locale ?? (typeof navigator !== 'undefined' ? navigator.language : 'en-US');
  return new Intl.NumberFormat(formatLocale, {
    style: 'currency',
    currency,
    minimumFractionDigits: exponent,
    maximumFractionDigits: exponent,
  }).format(value);
}

export function formatMoneyPlain(minor: number, exponent: number, locale?: string): string {
  const value = minor / Math.pow(10, exponent);
  const formatLocale = locale ?? (typeof navigator !== 'undefined' ? navigator.language : 'en-US');
  return new Intl.NumberFormat(formatLocale, {
    minimumFractionDigits: exponent,
    maximumFractionDigits: exponent,
  }).format(value);
}

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, d => PERSIAN_DIGITS[Number(d)]);
}

export function toLatinDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, d => String(PERSIAN_DIGITS.indexOf(d as never)))
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660));
}

export function formatMoneyFa(minor: number, exponent: number): string {
  return toPersianDigits(formatMoneyPlain(minor, exponent, 'en-US'));
}
