import { describe, expect, it } from 'vitest';
import type { BalanceSheetRow, ProfitLossRow } from '@/types';
import { handleMockReportCommand } from '@/lib/mock/reportHandlers';
import { buildBalanceSheetView } from './balanceSheetMath';

function bs(
  code: string,
  account_type: BalanceSheetRow['account_type'],
  currency: string,
  balance_minor: number,
  minor_unit_exponent = 0,
): BalanceSheetRow {
  return {
    account_id: `test-${code}`,
    code,
    name: code,
    account_type,
    currency,
    minor_unit_exponent,
    balance_minor,
  };
}

function pl(
  code: string,
  account_type: ProfitLossRow['account_type'],
  currency: string,
  net_minor: number,
  minor_unit_exponent = 0,
): ProfitLossRow {
  return {
    account_id: `test-${code}`,
    code,
    name: code,
    account_type,
    currency,
    minor_unit_exponent,
    total_debit_minor: 0,
    total_credit_minor: 0,
    net_minor,
  };
}

describe('buildBalanceSheetView', () => {
  it('never sums different currencies into one total', () => {
    const bsRows = [
      bs('1000', 'asset', 'IRR', 100_000),
      bs('2000', 'liability', 'IRR', -40_000),
      bs('3000', 'equity', 'IRR', -10_000),
      bs('1010', 'asset', 'EUR', 200_000, 2),
    ];
    const plRows = [
      pl('4000', 'revenue', 'IRR', 50_000),
      pl('4010', 'revenue', 'EUR', 200_000, 2),
    ];

    const { blocks } = buildBalanceSheetView(bsRows, plRows);

    expect(blocks.map(b => b.currency)).toEqual(['EUR', 'IRR']);

    const eur = blocks[0];
    const irr = blocks[1];

    expect(irr.assetTotal).toBe(100_000);
    expect(eur.assetTotal).toBe(200_000);
    expect(irr.assetTotal + eur.assetTotal).toBe(300_000);

    expect(irr.residual).toBe(0);
    expect(eur.residual).toBe(0);
    expect(irr.balanced).toBe(true);
    expect(eur.balanced).toBe(true);
    expect('grandTotal' in irr).toBe(false);
  });

  it('includes cumulative net profit in equity per currency', () => {
    const bsRows = [
      bs('1000', 'asset', 'IRR', 100_000),
      bs('2000', 'liability', 'IRR', -40_000),
      bs('3000', 'equity', 'IRR', -10_000),
    ];
    const plRows = [pl('4000', 'revenue', 'IRR', 50_000)];

    const { blocks } = buildBalanceSheetView(bsRows, plRows);
    const irr = blocks[0];

    expect(irr.netProfit).toBe(50_000);
    expect(irr.equityWithProfit).toBe(60_000);
    expect(irr.residual).toBe(0);
  });

  it('reports a non-zero residual when the equation does not hold', () => {
    const bsRows = [bs('1000', 'asset', 'IRR', 100_000), bs('2000', 'liability', 'IRR', -40_000)];
    const plRows = [pl('4000', 'revenue', 'IRR', 50_000)];

    const { blocks } = buildBalanceSheetView(bsRows, plRows);
    const irr = blocks[0];

    expect(irr.equityTotal).toBe(0);
    expect(irr.residual).toBe(10_000);
    expect(irr.balanced).toBe(false);
  });

  it('balances the fixture data per currency with no cross-currency sum', async () => {
    const bs = (await handleMockReportCommand('get_balance_sheet', {
      as_of: '2026-12-31',
    })) as BalanceSheetRow[];
    const pl = (await handleMockReportCommand('get_profit_loss', {
      start: null,
      end: '2026-12-31',
    })) as ProfitLossRow[];

    const { blocks } = buildBalanceSheetView(bs, pl);
    expect(blocks.map(b => b.currency)).toEqual(['EUR', 'IRR']);

    const irr = blocks.find(b => b.currency === 'IRR')!;
    const eur = blocks.find(b => b.currency === 'EUR')!;

    expect(irr.assetTotal).toBe(4_065_000_000);
    expect(irr.liabilityTotal).toBe(950_000_000);
    expect(irr.equityTotal).toBe(2_000_000_000);
    expect(irr.netProfit).toBe(1_115_000_000);
    expect(irr.residual).toBe(0);
    expect(irr.balanced).toBe(true);

    expect(eur.assetTotal).toBe(2_140_000);
    expect(eur.netProfit).toBe(2_140_000);
    expect(eur.residual).toBe(0);
    expect(eur.balanced).toBe(true);

    expect(blocks).toHaveLength(2);
  });
});
