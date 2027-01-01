import { normalizePersian } from '@/lib/ipc/persian';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

/** Normalize Arabic/Persian characters to Persian standard: ی→ي, ک→k. Delegates to the Tauri `normalize_persian` command. */
export async function normalizeText(text: string): Promise<string> {
  return normalizePersian(text);
}

/** Convert Persian/Arabic-Indic digits to Latin digits (۰-۹, ٠-٩ → 0-9). */
export function toEnDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, d => String(PERSIAN_DIGITS.indexOf(d as never)))
    .replace(/[٠-٩]/g, d => String(ARABIC_DIGITS.indexOf(d as never)));
}

/** Convert Latin digits to Persian digits (0-9 → ۰-۹). */
export function toFaDigits(value: string | number): string {
  return String(value).replace(/\d/g, d => PERSIAN_DIGITS[Number(d)]);
}

/** Normalize Persian/Arabic digits to Latin for number/phone matching. */
export function normalizeDigits(value: string): string {
  return toEnDigits(value);
}
