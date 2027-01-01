export type ExpenseStatus = 'draft' | 'posted' | 'reversed' | 'voided';

export interface ExpenseCategory {
  value: string;
  label: string;
}

export interface Expense {
  id: string;
  date: string; // ISO-8601 date (UTC), Jalali displayed at the UI layer
  category: string;
  description: string | null;
  amount_minor: number; // integer minor units (e.g. cents/toman), never float
  currency: string;
  tax_minor: number; // integer minor units
  reference: string | null;
  receipt_url: string | null;
  receipt_file_name: string | null;
  account_id: string | null; // expense/ledger account
  status: ExpenseStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateExpenseInput {
  date: string;
  category: string;
  description?: string | null;
  amount_minor: number;
  currency: string;
  tax_minor?: number;
  reference?: string | null;
  account_id?: string | null;
  receipt_file?: File | null;
}

export interface UpdateExpenseInput extends Partial<Omit<CreateExpenseInput, 'receipt_file'>> {
  id: string;
  status?: ExpenseStatus;
}
