import type { PostJournalEntryInput } from '@/lib/ipc/entries';
import type { CurrencyBalance, LineRow } from './entryTypes';

export function toLocalISODate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Per-currency debit/credit totals for rows with an amount (minor units). */
export function computeBalances(
  rows: LineRow[],
  currencyByAccountId: ReadonlyMap<string, string>,
  exponentByAccountId: ReadonlyMap<string, number>
): Map<string, CurrencyBalance> {
  const byCurrency = new Map<string, CurrencyBalance>();
  for (const row of rows) {
    const minor = Number.parseInt(row.amount, 10);
    if (Number.isNaN(minor) || minor === 0) continue;
    const currency = currencyByAccountId.get(row.account_id) ?? 'IRR';
    const exponent = exponentByAccountId.get(row.account_id) ?? 2;
    const entry = byCurrency.get(currency) ?? { debit: 0, credit: 0, exponent };
    if (row.side === 'debit') entry.debit += minor;
    else entry.credit += minor;
    byCurrency.set(currency, entry);
  }
  return byCurrency;
}

export type BuildPostInputResult =
  { ok: true; input: Omit<PostJournalEntryInput, 'profile_id'> } | { ok: false; error: string };

export function buildPostInput(
  rows: LineRow[],
  date: string,
  description: string,
  reference: string,
  allBalanced: boolean
): BuildPostInputResult {
  const lines = rows
    .filter(row => row.amount.trim() !== '')
    .map(row => {
      const minor = Number.parseInt(row.amount, 10);
      return {
        account_id: row.account_id,
        debit_minor: row.side === 'debit' ? minor : 0,
        credit_minor: row.side === 'credit' ? minor : 0,
        description: null,
      };
    });

  if (lines.length < 2) {
    return { ok: false, error: 'حداقل دو ردیف با مبلغ وارد کنید.' };
  }
  if (lines.some(line => Number.isNaN(line.debit_minor) || Number.isNaN(line.credit_minor))) {
    return { ok: false, error: 'مبالغ باید عدد صحیح باشند (واحد کوچک ارز).' };
  }
  if (!allBalanced) {
    return { ok: false, error: 'جمع بدهکار و بستانکار در هر ارز باید برابر باشد.' };
  }

  return {
    ok: true,
    input: {
      date,
      description,
      reference: reference.trim() || null,
      lines,
    },
  };
}
