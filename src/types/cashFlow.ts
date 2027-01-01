import type { AccountType } from './account';

export interface CashFlowRow {
  category: 'operating' | 'investing' | 'financing';
  account_id: string;
  code: string;
  name: string;
  account_type: AccountType;
  currency: string;
  minor_unit_exponent: number;
  inflow_minor: number;
  outflow_minor: number;
  net_minor: number;
}
