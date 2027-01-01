import { describe, it, expect } from 'vitest';
import { formatMoney, formatMoneyPlain } from './formatMoney';

describe('formatMoney', () => {
  it('formats minor units as currency', () => {
    expect(formatMoney(12345, 'EUR', 2)).toContain('123.45');
  });
  it('handles zero exponent', () => {
    expect(formatMoney(100, 'JPY', 0)).toContain('100');
  });
  it('accepts explicit locale', () => {
    const result = formatMoney(12345, 'EUR', 2, 'en-US');
    expect(result).toContain('123.45');
  });
});

describe('formatMoneyPlain', () => {
  it('formats minor units without currency symbol', () => {
    expect(formatMoneyPlain(12345, 2)).toContain('123.45');
  });
  it('handles zero exponent', () => {
    expect(formatMoneyPlain(100, 0)).toContain('100');
  });
  it('accepts explicit locale', () => {
    const result = formatMoneyPlain(12345, 2, 'en-US');
    expect(result).toContain('123.45');
  });
});
