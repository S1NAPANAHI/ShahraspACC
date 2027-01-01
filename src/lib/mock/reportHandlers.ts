import type { Account } from '@/types/account';
import type {
  AgingRow,
  BalanceSheetRow,
  CashFlowRow,
  GeneralLedgerRow,
  JournalEntry,
  ProfitLossRow,
} from '@/types';
import { FIXTURES } from './fixtures';

const EMPTY = import.meta.env.VITE_MOCK_DATA === 'empty';

const db = {
  accounts: EMPTY ? [] : (structuredClone(FIXTURES.accounts) as Account[]),
  entries: EMPTY ? [] : (structuredClone(FIXTURES.entries) as JournalEntry[]),
};

const byId = new Map(db.accounts.map(a => [a.id, a]));

function profitLoss(start: string | null, end: string | null): ProfitLossRow[] {
  const rows = new Map<string, ProfitLossRow>();
  const getRow = (acc: Account): ProfitLossRow => {
    let r = rows.get(acc.id);
    if (!r) {
      r = {
        account_id: acc.id,
        code: acc.code,
        name: acc.name,
        account_type: acc.account_type,
        currency: acc.currency,
        minor_unit_exponent: acc.minor_unit_exponent,
        total_debit_minor: 0,
        total_credit_minor: 0,
        net_minor: 0,
      };
      rows.set(acc.id, r);
    }
    return r;
  };
  for (const e of db.entries) {
    if (e.status !== 'posted') continue;
    if (start != null && e.date < start) continue;
    if (end != null && e.date > end) continue;
    for (const l of e.lines) {
      const acc = byId.get(l.account_id);
      if (!acc) continue;
      if (acc.account_type !== 'revenue' && acc.account_type !== 'expense') continue;
      const r = getRow(acc);
      r.total_debit_minor += l.debit_minor;
      r.total_credit_minor += l.credit_minor;
    }
  }
  for (const r of rows.values()) {
    r.net_minor =
      r.account_type === 'revenue'
        ? r.total_credit_minor - r.total_debit_minor
        : r.total_debit_minor - r.total_credit_minor;
  }
  return [...rows.values()].sort((a, b) => a.code.localeCompare(b.code, 'fa'));
}

function balanceSheet(asOf: string | null): BalanceSheetRow[] {
  const end = asOf ?? '9999-12-31';
  const rows = new Map<string, BalanceSheetRow>();
  const getRow = (acc: Account): BalanceSheetRow => {
    let r = rows.get(acc.id);
    if (!r) {
      r = {
        account_id: acc.id,
        code: acc.code,
        name: acc.name,
        account_type: acc.account_type,
        currency: acc.currency,
        minor_unit_exponent: acc.minor_unit_exponent,
        balance_minor: 0,
      };
      rows.set(acc.id, r);
    }
    return r;
  };
  for (const e of db.entries) {
    if (e.status !== 'posted') continue;
    if (e.date > end) continue;
    for (const l of e.lines) {
      const acc = byId.get(l.account_id);
      if (!acc) continue;
      if (
        acc.account_type !== 'asset' &&
        acc.account_type !== 'liability' &&
        acc.account_type !== 'equity'
      )
        continue;
      const r = getRow(acc);
      r.balance_minor += l.debit_minor - l.credit_minor;
    }
  }
  return [...rows.values()].sort((a, b) => a.code.localeCompare(b.code, 'fa'));
}

function generalLedger(
  accountId: string | null,
  start: string | null,
  end: string | null
): GeneralLedgerRow[] {
  const s = start ?? '0000-01-01';
  const e2 = end ?? '9999-12-31';
  const out: GeneralLedgerRow[] = [];
  for (const ent of db.entries) {
    if (ent.status !== 'posted') continue;
    if (ent.date < s || ent.date > e2) continue;
    for (const l of ent.lines) {
      if (accountId != null && l.account_id !== accountId) continue;
      const acc = byId.get(l.account_id);
      if (!acc) continue;
      out.push({
        entry_id: ent.id,
        date: ent.date,
        description: ent.description ?? '',
        account_id: l.account_id,
        account_code: acc.code,
        debit_minor: l.debit_minor,
        credit_minor: l.credit_minor,
        running_balance_minor: 0,
      });
    }
  }
  out.sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : a.entry_id < b.entry_id ? -1 : 1
  );
  let running = 0;
  for (const r of out) {
    running += r.debit_minor - r.credit_minor;
    r.running_balance_minor = running;
  }
  return out;
}

function arApAging(as_of: string | null): AgingRow[] {
  const cutoff = as_of ? new Date(as_of) : new Date();
  const isAr = (code: string) => code.startsWith('121') || code.startsWith('122');
  const isAp = (code: string) => code.startsWith('211') || code.startsWith('212');
  const rows: AgingRow[] = [];
  for (const acc of FIXTURES.accounts) {
    if (!isAr(acc.code) && !isAp(acc.code)) continue;
    const buckets = [
      { bucket: 'current', amount_minor: 0 },
      { bucket: '1-30', amount_minor: 0 },
      { bucket: '31-60', amount_minor: 0 },
      { bucket: '61-90', amount_minor: 0 },
      { bucket: '90+', amount_minor: 0 },
    ];
    let total = 0;
    for (const e of FIXTURES.entries) {
      if (e.status !== 'posted') continue;
      const ed = new Date(e.date);
      if (ed > cutoff) continue;
      for (const l of e.lines) {
        if (l.account_id !== acc.id) continue;
        const amt = (l.debit_minor ?? 0) - (l.credit_minor ?? 0);
        total += amt;
        buckets[0].amount_minor += amt;
      }
    }
    rows.push({
      account_id: acc.id,
      account_code: acc.code,
      account_name: acc.name,
      currency: acc.currency,
      minor_unit_exponent: acc.minor_unit_exponent ?? 2,
      total_minor: total,
      buckets,
    });
  }
  return rows;
}

function cashFlow(start: string | null, end: string | null): CashFlowRow[] {
  const s = start ?? '0000-01-01';
  const e2 = end ?? '9999-12-31';
  const rows: CashFlowRow[] = [];
  for (const acc of db.accounts) {
    let totalDebit = 0;
    let totalCredit = 0;
    for (const ent of db.entries) {
      if (ent.status !== 'posted') continue;
      if (ent.date < s || ent.date > e2) continue;
      for (const l of ent.lines) {
        if (l.account_id !== acc.id) continue;
        totalDebit += l.debit_minor;
        totalCredit += l.credit_minor;
      }
    }
    const cashFlow =
      acc.account_type === 'asset' ? totalDebit - totalCredit : totalCredit - totalDebit;
    const category =
      acc.account_type === 'revenue' || acc.account_type === 'expense'
        ? 'operating'
        : acc.account_type === 'asset'
          ? 'investing'
          : 'financing';
    rows.push({
      category: category as CashFlowRow['category'],
      account_id: acc.id,
      code: acc.code,
      name: acc.name,
      account_type: acc.account_type,
      currency: acc.currency,
      minor_unit_exponent: acc.minor_unit_exponent,
      inflow_minor: Math.max(cashFlow, 0),
      outflow_minor: Math.max(-cashFlow, 0),
      net_minor: cashFlow,
    });
  }
  rows.sort((a, b) => a.code.localeCompare(b.code, 'fa'));
  return rows;
}

export async function handleMockReportCommand(
  cmd: string,
  args?: Record<string, unknown>
): Promise<unknown> {
  switch (cmd) {
    case 'get_profit_loss':
      return profitLoss(
        (args?.start as string | null) ?? null,
        (args?.end as string | null) ?? null
      );
    case 'get_balance_sheet':
      return balanceSheet((args?.as_of as string | null) ?? null);
    case 'get_general_ledger':
      return generalLedger(
        (args?.account_id as string | null) ?? null,
        (args?.start as string | null) ?? null,
        (args?.end as string | null) ?? null
      );
    case 'get_ar_ap_aging':
      return arApAging((args?.as_of as string | null) ?? null);
    case 'get_cash_flow':
      return cashFlow(
        (args?.start as string | null) ?? null,
        (args?.end as string | null) ?? null
      );
    default:
      throw new Error(`Mock: unhandled report command "${cmd}"`);
  }
}
