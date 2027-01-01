import type { AccountType } from './account';

export interface ProfitLossRow {
  account_id: string;
  code: string;
  name: string;
  account_type: AccountType;
  currency: string;
  minor_unit_exponent: number;
  total_debit_minor: number;
  total_credit_minor: number;
  net_minor: number;
}

export interface BalanceSheetRow {
  account_id: string;
  code: string;
  name: string;
  account_type: AccountType;
  currency: string;
  minor_unit_exponent: number;
  balance_minor: number;
}

export interface GeneralLedgerRow {
  entry_id: string;
  date: string;
  description: string;
  account_id: string;
  account_code: string;
  debit_minor: number;
  credit_minor: number;
  running_balance_minor: number;
}

export interface AgingBucket {
  bucket: string;
  amount_minor: number;
}

export interface AgingRow {
  account_id: string;
  account_code: string;
  account_name: string;
  currency: string;
  minor_unit_exponent: number;
  total_minor: number;
  buckets: AgingBucket[];
}
