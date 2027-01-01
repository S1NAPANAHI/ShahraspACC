export interface PaymentAllocation {
  invoice_id: string;
  journal_entry_id: string;
  amount_minor: number;
  date: string;
  note: string;
}
