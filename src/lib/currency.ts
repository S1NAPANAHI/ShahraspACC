import { formatMoneyPlain } from '@/lib/formatMoney';
import { toPersianDigits } from '@/lib/formatMoney';

export type CanonicalUnit = 'RIAL' | 'TOMAN';

/** Convert canonical minor units (always stored in rials) to display minor units.
 *  If canonical unit is TOMAN, storage is in rials → divide by 10 to get tomans.
 *  If canonical unit is RIAL, storage is already in rials → return as-is.
 */
export function canonicalToDisplay(minor: number, canonical: CanonicalUnit): number {
  return canonical === 'TOMAN' ? Math.round(minor / 10) : minor;
}

/** Convert display minor units to canonical minor units (always stored in rials).
 *  If canonical unit is TOMAN, display is in tomans → multiply by 10 to get rials.
 *  If canonical unit is RIAL, display is already in rials → return as-is.
 */
export function displayToCanonical(minor: number, canonical: CanonicalUnit): number {
  return canonical === 'TOMAN' ? minor * 10 : minor;
}

/** Get the display symbol for the canonical unit. */
export function unitSymbol(canonical: CanonicalUnit): string {
  return canonical === 'TOMAN' ? 'تومان' : 'ریال';
}

/** Format minor units (stored in rials) for display in the given canonical unit,
 *  with Persian digits and unit symbol. Conversion happens at the display edge only.
 */
export function formatMoneyDisplay(minor: number, canonical: CanonicalUnit = 'RIAL'): string {
  const display = canonicalToDisplay(minor, canonical);
  const raw = formatMoneyPlain(display, 0, 'en-US');
  return `${toPersianDigits(raw)} ${unitSymbol(canonical)}`;
}
