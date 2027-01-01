export type ChequeStatus = 'issued' | 'deposited' | 'cleared' | 'bounced' | 'returned' | 'voided';

export interface Cheque {
  id: string;
  cheque_number: string;
  direction: 'receivable' | 'payable';
  party: string;
  bank: string;
  account_number: string;
  amount_minor: number;
  currency: string;
  issue_date: string;
  due_date: string;
  status: ChequeStatus;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateChequeInput {
  cheque_number: string;
  direction: 'receivable' | 'payable';
  party: string;
  bank: string;
  account_number: string;
  amount_minor: number;
  currency: string;
  issue_date: string;
  due_date: string;
  description?: string | null;
}

export interface UpdateChequeInput {
  id: string;
  cheque_number?: string;
  direction?: 'receivable' | 'payable';
  party?: string;
  bank?: string;
  account_number?: string;
  amount_minor?: number;
  currency?: string;
  issue_date?: string;
  due_date?: string;
  status?: ChequeStatus;
  description?: string | null;
}
