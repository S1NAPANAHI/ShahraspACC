import { invoke } from './invoke';
import type {
  BalanceSheetRow,
  GeneralLedgerRow,
  JournalEntry,
  ProfitLossRow,
  TrialBalanceRow,
} from '@/types';

export function listJournalEntries(): Promise<JournalEntry[]> {
  return invoke<JournalEntry[]>('list_journal_entries');
}

export function getTrialBalance(
  start: string | null,
  end: string | null,
  baseCurrency: string | null
): Promise<TrialBalanceRow[]> {
  return invoke<TrialBalanceRow[]>('get_trial_balance', {
    start,
    end,
    base_currency: baseCurrency,
  });
}

export function getProfitLoss(start: string | null, end: string | null): Promise<ProfitLossRow[]> {
  return invoke<ProfitLossRow[]>('get_profit_loss', { start, end });
}

export function getBalanceSheet(as_of: string | null): Promise<BalanceSheetRow[]> {
  return invoke<BalanceSheetRow[]>('get_balance_sheet', { as_of });
}

export function getGeneralLedger(
  account_id: string | null,
  start: string | null,
  end: string | null
): Promise<GeneralLedgerRow[]> {
  return invoke<GeneralLedgerRow[]>('get_general_ledger', { account_id, start, end });
}
