import { describe, it, expect } from 'vitest';
import { toJalaali, toGregorian, parseJalali, formatJalali } from './jalali';
import { gregorianToJalali, getJalaliDaysInMonth, getJalaliFirstDayOfWeek } from './jalaliHelpers';

describe('jalali adapter', () => {
  it('converts Nowruz 1403 to 2024-03-20', () => {
    expect(toJalaali(new Date(2024, 2, 20))).toEqual({ jy: 1403, jm: 1, jd: 1 });
  });

  it('round-trips Gregorian -> Jalali -> Gregorian', () => {
    const greg = new Date(2024, 11, 5);
    const j = toJalaali(greg);
    expect(j).toEqual({ jy: 1403, jm: 9, jd: 15 });
    const back = toGregorian(j.jy, j.jm, j.jd);
    expect(back.getFullYear()).toBe(2024);
    expect(back.getMonth()).toBe(11);
    expect(back.getDate()).toBe(5);
  });

  it('formats with Persian digits', () => {
    expect(formatJalali(new Date(2024, 2, 20))).toBe('۱۴۰۳/۰۱/۰۱');
  });

  it('parses Persian-digit Jalali input', () => {
    const d = parseJalali('۱۴۰۳/۰۱/۰۱');
    expect(d).not.toBeNull();
    expect(d?.getFullYear()).toBe(2024);
  });

  it('gregorianToJalali converts by components', () => {
    expect(gregorianToJalali(2024, 3, 20)).toEqual({ jy: 1403, jm: 1, jd: 1 });
  });

  it('getJalaliDaysInMonth handles leap Esfand', () => {
    expect(getJalaliDaysInMonth(1403, 1)).toBe(31);
    expect(getJalaliDaysInMonth(1403, 12)).toBe(30);
    expect(getJalaliDaysInMonth(1404, 12)).toBe(29);
  });

  it('getJalaliFirstDayOfWeek is a Saturday-first offset', () => {
    // 1403-01-01 = Wed 2024-03-20 -> Saturday-first offset 4
    expect(getJalaliFirstDayOfWeek(1403, 1)).toBe(4);
  });

  it('rejects invalid Jalali dates', () => {
    expect(parseJalali('۱۴۰۳/۱۲/۳۱')).toBeNull();
    expect(parseJalali('۱۴۰۳/۱۳/۰۱')).toBeNull();
    expect(parseJalali('garbage')).toBeNull();
  });
});
