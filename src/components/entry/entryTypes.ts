export interface AccountOption {
  id: string;
  code: string;
  name: string;
}

export interface LineRow {
  account_id: string;
  amount: string;
  side: 'debit' | 'credit';
}

export interface CurrencyBalance {
  debit: number;
  credit: number;
  exponent: number;
}
