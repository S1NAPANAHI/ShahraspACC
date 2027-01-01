import { describe, expect, it } from 'vitest';
import { FIXTURES } from '@/lib/mock/fixtures';
import { computeDashboardMetrics } from './metrics';

/** Expectations hand-computed from fixture entries/invoices (S-033 M2). */
function metricsFor(today: Date) {
  return computeDashboardMetrics({
    accounts: FIXTURES.accounts,
    entries: FIXTURES.entries,
    invoices: FIXTURES.invoices,
    expenses: FIXTURES.expenses,
    primaryCurrency: 'IRR',
    today,
  });
}

describe('computeDashboardMetrics (fixtures)', () => {
  it('cash = 11xx excl. 1140 nets, posted only, per currency', () => {
    const m = metricsFor(new Date(2026, 11, 11));
    // 1120 IRR: +2,000,000,000 −400,000,000 +850,000,000 −90,000,000 −210,000,000
    // −45,000,000 +320,000,000 +500,000,000 +640,000,000 −235,000,000 −95,000,000
    // +720,000,000 −60,000,000 (e23 compensating; e22 reversed & drafts excluded)
    expect(m.cashByCurrency.IRR).toBe(3_895_000_000);
    // 1150 EUR: 1,250,000 + 890,000
    expect(m.cashByCurrency.EUR).toBe(2_140_000);
  });

  it('payables = liability credit balances (2110 450,000,000 + 2210 500,000,000)', () => {
    const m = metricsFor(new Date(2026, 11, 11));
    expect(m.payablesByCurrency.IRR).toBe(950_000_000);
  });

  it('receivables split open vs overdue per currency', () => {
    const m = metricsFor(new Date(2026, 9, 5)); // 2026-10-05: only inv-003 overdue
    expect(m.receivablesByCurrency.IRR).toEqual({ open: 375_480_000, overdue: 165_000_000 });
    expect(m.receivablesByCurrency.EUR).toEqual({ open: 3_725_000, overdue: 0 });
    expect(m.overdueCount).toBe(1);
  });

  it('monthly series buckets by Jalali month (primary currency)', () => {
    const m = metricsFor(new Date(2026, 11, 11)); // آذر 1405
    expect(m.monthly.map(b => b.label)).toEqual(['تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر']);
    expect(m.monthly.map(b => [b.income, b.expense])).toEqual([
      [640_000_000, 0], // تیر: e13 sales
      [0, 0], // مرداد: none
      [0, 235_000_000], // شهریور: e14 salaries
      [0, 95_000_000], // مهر: e16 rent (e15 EUR excluded)
      [660_000_000, 0], // آبان: e17 720M − e23 reversal 60M
      [0, 300_000_000], // آذر: e18 COGS (draft e19 excluded)
    ]);
    expect(m.currentMonth).toEqual({ income: 0, expense: 300_000_000 });
    expect(m.previousMonth).toEqual({ income: 660_000_000, expense: 0 });
    expect(m.monthly[m.monthly.length - 1].isCurrent).toBe(true);
  });

  it('tasks counts: overdue invoices + draft entries', () => {
    const m = metricsFor(new Date(2026, 11, 11));
    expect(m.overdueCount).toBe(3); // inv-003, inv-005, inv-008 sent & past due
    expect(m.draftEntriesCount).toBe(3); // e19, e20, e21
  });

  it('expenses by category: current Jalali month, posted, primary currency', () => {
    const m = metricsFor(new Date(2026, 11, 11)); // آذر: ex-07 rent posted only
    expect(m.expensesByCategory).toEqual([{ category: 'rent', totalMinor: 99_000_000 }]);
  });

  it('Jalali boundary: 2026-03-20 is اسفند, 2026-03-21 is فروردین', () => {
    const accounts = FIXTURES.accounts;
    const salesId = accounts.find(a => a.code === '4110')!.id;
    const bankId = accounts.find(a => a.code === '1120')!.id;
    const mk = (id: string, date: string) => ({
      id,
      date,
      description: 'boundary',
      reference: null,
      status: 'posted',
      lines: [
        {
          account_id: bankId,
          currency: 'IRR',
          debit_minor: 100,
          credit_minor: 0,
          description: null,
        },
        {
          account_id: salesId,
          currency: 'IRR',
          debit_minor: 0,
          credit_minor: 100,
          description: null,
        },
      ],
    });
    const m = computeDashboardMetrics({
      accounts,
      entries: [mk('b1', '2026-03-20'), mk('b2', '2026-03-21')],
      invoices: [],
      expenses: [],
      primaryCurrency: 'IRR',
      today: new Date(2026, 2, 21),
    });
    const byLabel = new Map(m.monthly.map(b => [b.label, b.income]));
    expect(byLabel.get('اسفند')).toBe(100);
    expect(byLabel.get('فروردین')).toBe(100);
  });

  it('cashAccounts: per-account 11xx balances, primary currency first (S-034)', () => {
    const m = metricsFor(new Date(2026, 11, 11));
    expect(m.cashAccounts.map(a => [a.code, a.currency, a.balanceMinor])).toEqual([
      ['1120', 'IRR', 3_895_000_000],
      ['1130', 'IRR', 0],
      ['1150', 'EUR', 2_140_000],
    ]);
    const sumIrr = m.cashAccounts
      .filter(a => a.currency === 'IRR')
      .reduce((s, a) => s + a.balanceMinor, 0);
    expect(sumIrr).toBe(m.cashByCurrency.IRR);
  });
});
