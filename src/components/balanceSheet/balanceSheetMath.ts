import type { BalanceSheetRow, ProfitLossRow } from '@/types';

export interface BalanceSheetBlock {
  currency: string;
  exponent: number;
  assets: BalanceSheetRow[];
  liabilities: BalanceSheetRow[];
  equity: BalanceSheetRow[];
  assetTotal: number;
  liabilityTotal: number;
  equityTotal: number;
  netProfit: number;
  equityWithProfit: number;
  residual: number;
  balanced: boolean;
}

export interface BalanceSheetView {
  blocks: BalanceSheetBlock[];
}

function sum(rows: BalanceSheetRow[], pick: (r: BalanceSheetRow) => number): number {
  let total = 0;
  for (const r of rows) total += pick(r);
  return total === 0 ? 0 : total;
}

function netProfitFor(plRows: ProfitLossRow[], currency: string): number {
  let income = 0;
  let expense = 0;
  for (const r of plRows) {
    if (r.currency !== currency) continue;
    if (r.account_type === 'revenue') income += r.net_minor;
    else if (r.account_type === 'expense') expense += r.net_minor;
  }
  return income - expense;
}

function exponentFor(rows: BalanceSheetRow[], plRows: ProfitLossRow[], currency: string): number {
  const bs = rows.find((r) => r.currency === currency);
  if (bs) return bs.minor_unit_exponent;
  const pl = plRows.find((r) => r.currency === currency);
  return pl?.minor_unit_exponent ?? 2;
}

/**
 * Builds a per-currency view of the balance sheet. Rows are grouped by currency
 * and no two currencies are ever summed together. Net profit (income - expense)
 * is taken from the P&L (cumulative to the as-of date) and added to equity so the
 * accounting equation balances per currency:
 *   assets - liabilities - (equityAccounts + netProfit) === 0
 */
export function buildBalanceSheetView(
  bsRows: BalanceSheetRow[],
  plRows: ProfitLossRow[],
): BalanceSheetView {
  const currencies = new Set<string>();
  for (const r of bsRows) currencies.add(r.currency);
  for (const r of plRows) currencies.add(r.currency);

  const blocks: BalanceSheetBlock[] = [];
  for (const currency of [...currencies].sort((a, b) => a.localeCompare(b, 'en'))) {
    const assets = bsRows.filter((r) => r.currency === currency && r.account_type === 'asset');
    const liabilities = bsRows.filter((r) => r.currency === currency && r.account_type === 'liability');
    const equity = bsRows.filter((r) => r.currency === currency && r.account_type === 'equity');

    const assetRaw = sum(assets, (r) => r.balance_minor);
    const liabilityRaw = sum(liabilities, (r) => r.balance_minor);
    const equityRaw = sum(equity, (r) => r.balance_minor);
    const assetTotal = assetRaw === 0 ? 0 : assetRaw;
    const liabilityTotal = liabilityRaw === 0 ? 0 : -liabilityRaw;
    const equityTotal = equityRaw === 0 ? 0 : -equityRaw;
    const netProfit = netProfitFor(plRows, currency);
    const equityWithProfit = equityTotal + netProfit;
    const residual = assetTotal - liabilityTotal - equityWithProfit;

    blocks.push({
      currency,
      exponent: exponentFor(bsRows, plRows, currency),
      assets,
      liabilities,
      equity,
      assetTotal,
      liabilityTotal,
      equityTotal,
      netProfit,
      equityWithProfit,
      residual,
      balanced: residual === 0,
    });
  }
  return { blocks };
}
