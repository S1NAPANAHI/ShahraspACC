import type { Account, CreateAccountInput, UpdateAccountInput } from '@/types/account';
import type { JournalEntry, TrialBalanceRow } from '@/types';
import type { Expense, CreateExpenseInput, UpdateExpenseInput } from '@/types/expense';
import type { Product, CreateProductInput, UpdateProductInput } from '@/types/product';
import type { OnboardingProfile } from '@/lib/ipc/onboarding';
import { FIXTURES } from './fixtures';
import { handleMockSettingsCommand } from './settingsHandlers';
import { handleMockInvoiceCommand } from './invoiceHandlers';
import { handleMockDocumentCommand } from './documentHandlers';
import { handleMockDocumentNumberingCommand } from './documentNumberingHandlers';
import { handleMockChequeCommand } from './chequeHandlers';
import { handleMockContactCommand } from './contactHandlers';
import { handleMockJournalCommand } from './journalHandlers';
import { handleMockOnboardingCommand } from './onboardingHandlers';
import { handleMockFiscalPeriodCommand } from './fiscalPeriodHandlers';
import { handleMockReportCommand } from './reportHandlers';
/**
 * In-memory mock handlers for every real IPC command (see `invoke.ts`).
 * Dev-only: dynamically imported behind `VITE_MOCK_DATA` and excluded from
 * production bundles.
 * Mock-only simplifications (documented deviations): trial balance is
 * net-correct but unverified; inputs read `args.input ?? args` defensively.
 * Unknown commands throw (fail-closed, G3).
 */
const EMPTY = import.meta.env.VITE_MOCK_DATA === 'empty';
const NOW = () => new Date().toISOString();
let seq = 1000;
const nextId = (prefix: string) => `${prefix}-${++seq}`;
const clone = <T>(v: T): T => structuredClone(v);
const db = {
  accounts: clone(EMPTY ? [] : FIXTURES.accounts) as Account[],
  entries: clone(EMPTY ? [] : FIXTURES.entries) as JournalEntry[],
  expenses: clone(EMPTY ? [] : FIXTURES.expenses) as Expense[],
  products: clone(EMPTY ? [] : FIXTURES.products) as Product[],
};
function byId<T extends { id: string }>(list: T[], id: string): T {
  const row = list.find(r => r.id === id);
  if (!row) throw new Error(`Mock: not found ${id}`);
  return row;
}
function trialBalance(
  start: string | null,
  end: string | null,
  baseCurrency: string | null
): TrialBalanceRow[] {
  const effective = db.entries.filter(e => e.status === 'posted');
  const rows = new Map<string, TrialBalanceRow>();
  const rowFor = (acc: Account): TrialBalanceRow => {
    const key = `${acc.id}|${acc.currency}`;
    let r = rows.get(key);
    if (!r) {
      r = {
        account_id: acc.id,
        code: acc.code,
        name: acc.name,
        currency: acc.currency,
        minor_unit_exponent: acc.minor_unit_exponent,
        opening_minor: 0,
        total_debit_minor: 0,
        total_credit_minor: 0,
        base_currency: baseCurrency,
        converted_opening_minor: null,
        converted_total_debit_minor: null,
        converted_total_credit_minor: null,
      };
      rows.set(key, r);
    }
    return r;
  };
  for (const e of effective) {
    const before = start != null && e.date < start;
    const after = end != null && e.date > end;
    if (after) continue;
    for (const l of e.lines) {
      const acc = db.accounts.find(a => a.id === l.account_id);
      if (!acc) continue;
      const r = rowFor(acc);
      if (before) r.opening_minor += l.debit_minor - l.credit_minor;
      else {
        r.total_debit_minor += l.debit_minor;
        r.total_credit_minor += l.credit_minor;
      }
    }
  }
  return [...rows.values()];
}
function inputOf<T>(args: Record<string, unknown> | undefined): T {
  const a = (args ?? {}) as Record<string, unknown>;
  return (a.input as T) ?? (a as unknown as T);
}
const INVOICE_COMMANDS = new Set([
  'list_invoices',
  'get_invoice',
  'create_invoice',
  'update_invoice',
  'delete_invoice',
  'allocate_payment',
]);
const DOCUMENT_COMMANDS = new Set([
  'list_documents',
  'get_document',
  'create_document',
  'update_document',
  'delete_document',
]);
const ACCOUNT_COMMANDS = new Set([
  'list_accounts',
  'get_account',
  'create_account',
  'update_account',
  'delete_account',
]);
const CHEQUE_COMMANDS = new Set([
  'list_cheques',
  'get_cheque',
  'create_cheque',
  'update_cheque',
  'delete_cheque',
]);
const CONTACT_COMMANDS = new Set([
  'list_contacts',
  'get_contact',
  'create_contact',
  'update_contact',
  'delete_contact',
]);
const ONBOARDING_COMMANDS = new Set(['onboarding_complete_setup', 'onboarding_create_user']);
const FISCAL_PERIOD_COMMANDS = new Set([
  'get_fiscal_periods',
  'get_current_fiscal_period',
  'open_fiscal_period',
  'close_fiscal_period',
  'reopen_fiscal_period',
  'is_date_in_open_period',
]);

const REPORT_COMMANDS = new Set([
  'get_profit_loss',
  'get_balance_sheet',
  'get_general_ledger',
  'get_ar_ap_aging',
  'get_cash_flow',
]);
const JOURNAL_COMMANDS = new Set([
  'list_journal_entries',
  'post_journal_entry',
  'post_journal_draft',
  'post_journal_drafts',
  'reverse_journal_entry',
]);
export async function handleMockCommand(
  cmd: string,
  args?: Record<string, unknown>
): Promise<unknown> {
  if (INVOICE_COMMANDS.has(cmd)) return handleMockInvoiceCommand(cmd, args);
  if (DOCUMENT_COMMANDS.has(cmd)) return handleMockDocumentCommand(cmd, args);
  if (ACCOUNT_COMMANDS.has(cmd)) {
    switch (cmd) {
      case 'list_accounts':
        return clone(db.accounts);
      case 'get_account':
        return clone(db.accounts.find(a => a.id === args?.id) ?? null);
      case 'create_account': {
        const i = inputOf<CreateAccountInput>(args);
        const row: Account = {
          id: nextId('mock-account'),
          code: i.code,
          name: i.name,
          account_type: i.account_type,
          currency: i.currency,
          minor_unit_exponent: i.minor_unit_exponent,
          parent_id: i.parent_id ?? null,
          created_at: NOW(),
          updated_at: NOW(),
        };
        db.accounts.push(row);
        return clone(row);
      }
      case 'update_account': {
        const i = inputOf<UpdateAccountInput>(args);
        const row = db.accounts.find(a => a.id === i.id);
        if (!row) throw new Error(`Mock: account not found ${i.id}`);
        Object.assign(row, {
          code: i.code ?? row.code,
          name: i.name ?? row.name,
          account_type: i.account_type ?? row.account_type,
          currency: i.currency ?? row.currency,
          minor_unit_exponent: i.minor_unit_exponent ?? row.minor_unit_exponent,
          parent_id: i.parent_id !== undefined ? i.parent_id : row.parent_id,
          updated_at: NOW(),
        });
        return clone(row);
      }
      case 'delete_account':
        db.accounts = db.accounts.filter(a => a.id !== args?.id);
        return undefined;
    }
  }
  if (CHEQUE_COMMANDS.has(cmd)) return handleMockChequeCommand(cmd, args);
  if (CONTACT_COMMANDS.has(cmd)) return handleMockContactCommand(cmd, args);
  if (ONBOARDING_COMMANDS.has(cmd)) return handleMockOnboardingCommand(cmd, args);
  if (FISCAL_PERIOD_COMMANDS.has(cmd)) return handleMockFiscalPeriodCommand(cmd, args);
  if (JOURNAL_COMMANDS.has(cmd))
    return handleMockJournalCommand(cmd, args, db.entries, db.accounts);
  if (REPORT_COMMANDS.has(cmd)) return handleMockReportCommand(cmd, args);
  if (cmd === 'upsert_document_numbering_sequence' || cmd === 'get_document_numbering_sequences')
    return handleMockDocumentNumberingCommand(cmd, args);
  switch (cmd) {
    case 'get_trial_balance':
      return trialBalance(
        (args?.start as string | null) ?? null,
        (args?.end as string | null) ?? null,
        (args?.base_currency as string | null) ?? null
      );
    case 'list_expenses':
      return clone(db.expenses);
    case 'get_expense':
      return clone(db.expenses.find(e => e.id === args?.id) ?? null);
    case 'create_expense': {
      const input = inputOf<CreateExpenseInput>(args);
      const row: Expense = {
        id: nextId('mock-expense'),
        date: input.date,
        category: input.category,
        description: input.description ?? null,
        amount_minor: input.amount_minor,
        currency: input.currency,
        tax_minor: input.tax_minor ?? 0,
        reference: input.reference ?? null,
        receipt_url: null,
        receipt_file_name: null,
        account_id: input.account_id ?? null,
        status: 'posted',
        created_at: NOW(),
        updated_at: NOW(),
      };
      db.expenses.push(row);
      return clone(row);
    }
    case 'update_expense': {
      const input = inputOf<UpdateExpenseInput>(args);
      const row = byId(db.expenses, input.id);
      Object.assign(row, input, { updated_at: NOW() });
      return clone(row);
    }
    case 'delete_expense':
      db.expenses = db.expenses.filter(e => e.id !== args?.id);
      return undefined;
    case 'attach_receipt':
      return {
        url: `mock://receipts/${String(args?.fileName ?? 'receipt')}`,
        file_name: String(args?.fileName ?? 'receipt'),
      };
    case 'list_products':
      return clone(db.products);
    case 'get_product':
      return clone(db.products.find(p => p.id === args?.id) ?? null);
    case 'create_product': {
      const input = inputOf<CreateProductInput>(args);
      const row: Product = {
        id: nextId('mock-product'),
        name: input.name,
        sku: input.sku ?? null,
        category: input.category,
        sale_price_minor: input.sale_price_minor,
        purchase_price_minor: input.purchase_price_minor,
        currency: input.currency,
        income_account_id: input.income_account_id ?? null,
        expense_account_id: input.expense_account_id ?? null,
        description: input.description ?? null,
        is_active: input.is_active ?? true,
        created_at: NOW(),
        updated_at: NOW(),
      };
      db.products.push(row);
      return clone(row);
    }
    case 'update_product': {
      const input = inputOf<UpdateProductInput>(args);
      const row = byId(db.products, input.id);
      Object.assign(row, input, { updated_at: NOW() });
      return clone(row);
    }
    case 'delete_product':
      db.products = db.products.filter(p => p.id !== args?.id);
      return undefined;
    case 'onboarding_list_profiles':
      return [clone(FIXTURES.profile)];
    case 'onboarding_get_profile': {
      const id = (args?.profile_id ?? args?.profileId) as string | undefined;
      if (!id || id === FIXTURES.profile.id) return clone(FIXTURES.profile);
      return null;
    }
    case 'onboarding_verify_login':
    case 'onboarding_dev_login':
      return { profile: clone(FIXTURES.profile), token: 'mock-token' };
    case 'onboarding_verify_security_answers':
      return { reset_token: 'mock-reset-token', user_id: FIXTURES.profile.id };
    case 'onboarding_reset_password':
      return { success: true };
    case 'get_setting':
    case 'set_setting':
    case 'upsert_setting':
    case 'get_section_settings':
      return handleMockSettingsCommand(cmd, args);
    case 'set_profile_modules': {
      // Mirror the real command contract: the struct must be under `input`.
      const input = (args as Record<string, unknown> | undefined)?.input as
        | { profile_id?: unknown; modules?: unknown }
        | undefined;
      if (!input || typeof input.profile_id !== 'string' || !Array.isArray(input.modules)) {
        throw new Error('Mock: set_profile_modules requires input { profile_id, modules }');
      }
      return undefined;
    }
    default:
      throw new Error(
        `Mock: unhandled IPC command "${cmd}" — add a handler in src/lib/mock/handlers.ts`
      );
  }
}
export type { OnboardingProfile };
