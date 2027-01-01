import { toJalaali, toGregorian } from './jalali';

/**
 * Extra Jalali helpers built on the public jalali.ts API. Kept in their
 * own module so jalali.ts stays within the 5-export architecture gate.
 */

export function gregorianToJalali(gy: number, gm: number, gd: number) {
  return toJalaali(new Date(gy, gm - 1, gd));
}

export function getJalaliDaysInMonth(jy: number, jm: number): number {
  const start = toGregorian(jy, jm, 1).getTime();
  const next =
    jm === 12 ? toGregorian(jy + 1, 1, 1).getTime() : toGregorian(jy, jm + 1, 1).getTime();
  return Math.round((next - start) / 86400000);
}

/** Offset of the 1st of the month in a Saturday-first week (0 = Saturday). */
export function getJalaliFirstDayOfWeek(jy: number, jm: number): number {
  const jsDay = toGregorian(jy, jm, 1).getDay(); // 0 = Sunday
  return (jsDay + 1) % 7;
}
