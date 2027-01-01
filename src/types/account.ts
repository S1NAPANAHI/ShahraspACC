export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';

export interface Account {
  id: string;
  code: string;
  name: string;
  account_type: AccountType;
  currency: string;
  minor_unit_exponent: number;
  parent_id: string | null;
  /** Schema column; the current account DTO does not serialize it yet. */
  is_postable?: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateAccountInput {
  code: string;
  name: string;
  account_type: AccountType;
  currency: string;
  minor_unit_exponent: number;
  parent_id: string | null;
}

export interface UpdateAccountInput {
  id: string;
  code?: string;
  name?: string;
  account_type?: AccountType;
  currency?: string;
  minor_unit_exponent?: number;
  parent_id?: string | null;
}

export type AccountInput = CreateAccountInput | UpdateAccountInput;
