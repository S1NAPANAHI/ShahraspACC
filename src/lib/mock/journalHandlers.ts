import type { Account } from '@/types/account';
import type { JournalEntry } from '@/types';
import type { FiscalPeriod } from '@/types/fiscalPeriod';
import { FIXTURES } from './fixtures';

const EMPTY = import.meta.env.VITE_MOCK_DATA === 'empty';
let seq = 2000;
const nextId = (prefix: string) => `${prefix}-${++seq}`;
const clone = <T>(v: T): T => structuredClone(v);

function inputOf<T>(args: Record<string, unknown> | undefined): T {
  const a = (args ?? {}) as Record<string, unknown>;
  return (a.input as T) ?? (a as unknown as T);
}

interface EntryInput {
  date: string;
  description: string;
  reference?: string | null;
  lines: Array<{
    account_id: string;
    debit_minor: number;
    credit_minor: number;
    description?: string | null;
  }>;
}

function currencyOf(accounts: Account[], accountId: string): string {
  const acc = accounts.find(a => a.id === accountId);
  if (!acc) throw new Error(`Mock: unknown account ${accountId}`);
  return acc.currency;
}

function buildEntry(accounts: Account[], input: EntryInput, status: string): JournalEntry {
  const lines = input.lines.map(l => ({
    account_id: l.account_id,
    currency: currencyOf(accounts, l.account_id),
    debit_minor: l.debit_minor,
    credit_minor: l.credit_minor,
    description: l.description ?? null,
  }));
  const totals = new Map<string, number>();
  for (const l of lines) {
    const delta = l.debit_minor - l.credit_minor;
    totals.set(l.currency, (totals.get(l.currency) ?? 0) + delta);
  }
  for (const [cur, net] of totals) {
    if (net !== 0) throw new Error(`Mock: entry unbalanced in ${cur} (net ${net})`);
  }
  return {
    id: nextId('mock-entry'),
    date: input.date,
    description: input.description,
    reference: input.reference ?? null,
    status,
    lines,
  };
}

function openPeriod(profileId: string, date: string): FiscalPeriod | undefined {
  const periods = EMPTY ? [] : FIXTURES.fiscalPeriods;
  return periods.find(
    p =>
      p.profile_id === profileId &&
      p.status === 'open' &&
      p.start_date <= date &&
      p.end_date >= date
  );
}

function assertDateAllowed(profileId: string, date: string): void {
  if (EMPTY) return;
  if (!openPeriod(profileId, date)) {
    throw new Error(
      `Mock: date ${date} is outside the open fiscal period for profile ${profileId}`
    );
  }
}

export function handleMockJournalCommand(
  cmd: string,
  args: Record<string, unknown> | undefined,
  entries: JournalEntry[],
  accounts: Account[]
): unknown {
  switch (cmd) {
    case 'list_journal_entries':
      return clone(entries);
    case 'post_journal_entry': {
      const i = inputOf<{
        profile_id: string;
        date: string;
        description: string;
        reference?: string | null;
        lines: EntryInput['lines'];
      }>(args);
      assertDateAllowed(i.profile_id, i.date);
      const entry = buildEntry(accounts, i, 'posted');
      entries.push(entry);
      return undefined;
    }
    case 'post_journal_draft': {
      const id = String(args?.id ?? '');
      const profileId = String(args?.profile_id ?? '');
      const entry = entries.find(e => e.id === id);
      if (!entry) throw new Error(`Mock: not found ${id}`);
      if (entry.status !== 'draft') throw new Error(`Mock: entry ${id} is not a draft`);
      assertDateAllowed(profileId, entry.date);
      entry.status = 'posted';
      return undefined;
    }
    case 'post_journal_drafts': {
      const ids = (args?.ids as string[] | undefined) ?? [];
      const profileId = String(args?.profile_id ?? '');
      const results: Array<{ id: string; ok: boolean; error: string | null }> = [];
      for (const id of ids) {
        const entry = entries.find(e => e.id === id);
        if (!entry) {
          results.push({ id, ok: false, error: `not found ${id}` });
          continue;
        }
        if (entry.status !== 'draft') {
          results.push({ id, ok: false, error: `entry ${id} is not a draft` });
          continue;
        }
        try {
          assertDateAllowed(profileId, entry.date);
          entry.status = 'posted';
          results.push({ id, ok: true, error: null });
        } catch (err) {
          results.push({ id, ok: false, error: String(err) });
        }
      }
      return { results };
    }
    case 'reverse_journal_entry': {
      const orig = entries.find(e => e.id === String(args?.id ?? ''));
      if (!orig) throw new Error(`Mock: not found ${String(args?.id ?? '')}`);
      const reversal: JournalEntry = {
        id: nextId('mock-entry'),
        date: orig.date,
        description: `ابطال: ${orig.description}`,
        reference: orig.reference,
        status: 'posted',
        lines: orig.lines.map(l => ({
          ...l,
          debit_minor: l.credit_minor,
          credit_minor: l.debit_minor,
        })),
      };
      orig.status = 'reversed';
      entries.push(reversal);
      return undefined;
    }
    default:
      throw new Error(`Mock: unhandled journal command "${cmd}"`);
  }
}
