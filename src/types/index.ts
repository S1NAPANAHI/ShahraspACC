export interface EntryLine {
  account_id: string;
  currency: string;
  debit_minor: number;
  credit_minor: number;
  description: string | null;
}

export interface JournalEntry {
  id: string;
  date: string;
  description: string;
  reference: string | null;
  status: string;
  lines: EntryLine[];
}

export interface TrialBalanceRow {
  account_id: string;
  code: string;
  name: string;
  currency: string;
  minor_unit_exponent: number;
  opening_minor: number;
  total_debit_minor: number;
  total_credit_minor: number;
  base_currency?: string | null;
  converted_opening_minor?: number | null;
  converted_total_debit_minor?: number | null;
  converted_total_credit_minor?: number | null;
}

export {
  type ProfitLossRow,
  type BalanceSheetRow,
  type GeneralLedgerRow,
  type AgingRow,
  type AgingBucket,
} from './report';

export { type CashFlowRow } from './cashFlow';

export {
  type InvoiceStatus,
  type InvoiceLine,
  type Invoice,
  type CreateInvoiceInput,
  type UpdateInvoiceInput,
} from './invoice';
export { type InvoiceLineInput } from './invoiceLineInput';

export { type PaymentAllocation } from './paymentAllocation';
export {
  type ContactType,
  type Contact,
  type CreateContactInput,
  type UpdateContactInput,
} from './contact';
