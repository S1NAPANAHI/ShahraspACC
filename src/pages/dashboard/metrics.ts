import type { Account } from '@/types/account';
import type { Invoice, JournalEntry } from '@/types';
import type { Expense } from '@/types/expense';
import { JALALI_MONTHS, toJalaali } from '@/components/ui/jalali';

/**
 * Pure dashboard metrics (S-033): computed from loaded stores only,
 * posted journal entries only (drafts/reversed excluded, compensating
 * posted included — same effective-set rule as the mock trial handler),
 * per currency never summed together (D-012). Amounts stay integer
 * minor units (L-001); exponents resolved by the UI layer.
 *
 * Cash & bank rule: asset accounts in the Iranian COA cash group 11xx
 * (1110 نقدینگی، 1120 بانک، 1130 صندوق، 1150 ارز خارجی) excluding
 * 1140 چک‌های دریافتی (not yet cash) — mirrors the backend-seeded
 * chart in `create_default_coa` (src-tauri/src/commands/onboarding.rs).
 */

const NON_CASH_11XX = new Set(['1140']);

function isCashAccount(account: Account): boolean {
  return (
    account.account_type === 'asset' &&
    account.code.startsWith('11') &&
    !NON_CASH_11XX.has(account.code)
  );
}

export interface MonthlyPoint {
  key: string;
  label: string;
  income: number;
  expense: number;
  net: number;
  isCurrent: boolean;
}

export interface CashAccountBalance {
  accountId: string;
  name: string;
  code: string;
  currency: string;
  balanceMinor: number;
}

export interface DashboardMetrics {
  cashByCurrency: Record<string, number>;
  cashAccounts: CashAccountBalance[];
  payablesByCurrency: Record<string, number>;
  receivablesByCurrency: Record<string, { open: number; overdue: number }>;
  monthly: MonthlyPoint[];
  currentMonth: { income: number; expense: number; entriesCount: number };
  previousMonth: { income: number; expense: number };
  overdueCount: number;
  dueSoonCount: number;
  draftEntriesCount: number;
  expensesByCategory: Array<{ category: string; totalMinor: number }>;
}

interface MetricsInput {
  accounts: Account[];
  entries: JournalEntry[];
  invoices: Invoice[];
  expenses: Expense[];
  primaryCurrency: string;
  today: Date;
}

function toISODate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function computeDashboardMetrics({
  accounts,
  entries,
  invoices,
  expenses,
  primaryCurrency,
  today,
}: MetricsInput): DashboardMetrics {
  const accountById = new Map(accounts.map(a => [a.id, a]));
  const posted = entries.filter(e => e.status === 'posted');

  // Per-account net (debit − credit), keyed `${accountId}|${currency}`.
  const netByKey = new Map<string, number>();
  for (const entry of posted) {
    for (const line of entry.lines) {
      const key = `${line.account_id}|${line.currency}`;
      netByKey.set(key, (netByKey.get(key) ?? 0) + line.debit_minor - line.credit_minor);
    }
  }
  const netOf = (accountId: string, currency: string) =>
    netByKey.get(`${accountId}|${currency}`) ?? 0;

  const cashByCurrency: Record<string, number> = {};
  const payablesByCurrency: Record<string, number> = {};
  const cashAccounts: CashAccountBalance[] = [];
  for (const account of accounts) {
    if (isCashAccount(account)) {
      const balanceMinor = netOf(account.id, account.currency);
      cashByCurrency[account.currency] = (cashByCurrency[account.currency] ?? 0) + balanceMinor;
      cashAccounts.push({
        accountId: account.id,
        name: account.name,
        code: account.code,
        currency: account.currency,
        balanceMinor,
      });
    }
    if (account.account_type === 'liability') {
      // Credit balance owed → negate the debit-positive net.
      payablesByCurrency[account.currency] =
        (payablesByCurrency[account.currency] ?? 0) - netOf(account.id, account.currency);
    }
  }

  const todayISO = toISODate(today);
  const soonLimit = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const soonISO = toISODate(soonLimit);
  const receivablesByCurrency: Record<string, { open: number; overdue: number }> = {};
  let overdueCount = 0;
  let dueSoonCount = 0;
  for (const invoice of invoices) {
    if (invoice.status !== 'sent') continue;
    const bucket = receivablesByCurrency[invoice.currency] ?? { open: 0, overdue: 0 };
    bucket.open += invoice.amount_due_minor;
    if (invoice.due_date && invoice.due_date < todayISO) {
      bucket.overdue += invoice.amount_due_minor;
      overdueCount += 1;
    } else if (invoice.due_date && invoice.due_date <= soonISO) {
      dueSoonCount += 1;
    }
    receivablesByCurrency[invoice.currency] = bucket;
  }

  // Monthly income/expense series (primary currency, last 6 Jalali months).
  const nowJ = toJalaali(today);
  const buckets: MonthlyPoint[] = [];
  let jy = nowJ.jy;
  let jm = nowJ.jm;
  for (let i = 0; i < 6; i += 1) {
    buckets.unshift({
      key: `${jy}-${jm}`,
      label: JALALI_MONTHS[jm - 1],
      income: 0,
      expense: 0,
      net: 0,
      isCurrent: i === 0,
    });
    jm -= 1;
    if (jm === 0) {
      jm = 12;
      jy -= 1;
    }
  }
  const bucketByKey = new Map(buckets.map(b => [b.key, b]));

  for (const entry of posted) {
    const d = new Date(entry.date);
    if (Number.isNaN(d.getTime())) continue;
    const j = toJalaali(d);
    const bucket = bucketByKey.get(`${j.jy}-${j.jm}`);
    if (!bucket) continue;
    for (const line of entry.lines) {
      if (line.currency !== primaryCurrency) continue;
      const account = accountById.get(line.account_id);
      if (!account) continue;
      if (account.account_type === 'revenue') {
        bucket.income += line.credit_minor - line.debit_minor;
      } else if (account.account_type === 'expense') {
        bucket.expense += line.debit_minor - line.credit_minor;
      }
    }
  }
  for (const bucket of buckets) bucket.net = bucket.income - bucket.expense;

  const current = buckets[buckets.length - 1];
  const previous = buckets[buckets.length - 2];

  // Expenses by category — last 3 Jalali months, posted, primary currency.
  const currentKey = `${nowJ.jy}-${nowJ.jm}`;
  const categoryMonths: Set<string> = new Set();
  let cy = nowJ.jy;
  let cm = nowJ.jm;
  for (let i = 0; i < 3; i += 1) {
    categoryMonths.add(`${cy}-${cm}`);
    cm -= 1;
    if (cm === 0) {
      cm = 12;
      cy -= 1;
    }
  }
  const byCategory = new Map<string, number>();
  for (const expense of expenses) {
    if (expense.status !== 'posted' || expense.currency !== primaryCurrency) continue;
    const d = new Date(expense.date);
    if (Number.isNaN(d.getTime())) continue;
    const j = toJalaali(d);
    if (!categoryMonths.has(`${j.jy}-${j.jm}`)) continue;
    byCategory.set(
      expense.category,
      (byCategory.get(expense.category) ?? 0) + expense.amount_minor
    );
  }
  const expensesByCategory = [...byCategory.entries()]
    .map(([category, totalMinor]) => ({ category, totalMinor }))
    .sort((a, b) => b.totalMinor - a.totalMinor)
    .slice(0, 6);

  // Count posted entries in current month
  let currentMonthEntriesCount = 0;
  for (const entry of posted) {
    const d = new Date(entry.date);
    if (Number.isNaN(d.getTime())) continue;
    const j = toJalaali(d);
    if (`${j.jy}-${j.jm}` === currentKey) {
      currentMonthEntriesCount += 1;
    }
  }

  // Primary-currency cash accounts first, then by COA code (S-034 panel).
  cashAccounts.sort((a, b) => {
    const aPrimary = a.currency === primaryCurrency ? 0 : 1;
    const bPrimary = b.currency === primaryCurrency ? 0 : 1;
    return aPrimary - bPrimary || a.code.localeCompare(b.code);
  });

  return {
    cashByCurrency,
    cashAccounts,
    payablesByCurrency,
    receivablesByCurrency,
    monthly: buckets,
    currentMonth: {
      income: current?.income ?? 0,
      expense: current?.expense ?? 0,
      entriesCount: currentMonthEntriesCount,
    },
    previousMonth: { income: previous?.income ?? 0, expense: previous?.expense ?? 0 },
    overdueCount,
    dueSoonCount,
    draftEntriesCount: entries.filter(e => e.status === 'draft').length,
    expensesByCategory,
  };
}
