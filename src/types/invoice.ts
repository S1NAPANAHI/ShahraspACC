import type { InvoiceLineInput } from './invoiceLineInput';

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'cancelled';

/** A persisted invoice line. Backend-computed: `line_total_minor` is authoritative. */
export interface InvoiceLine {
  id: string;
  description: string;
  cartons: number;
  quantity: number;
  unit: string;
  unit_price_minor: number;
  tax_rate: number;
  discount_rate: number;
  line_total_minor: number;
  currency: string;
  product_id?: string | null;
}

/** A persisted invoice. Iranian fields are camelCase; generic accounting fields stay snake_case. */
export interface Invoice {
  id: string;
  number: string;
  date: string;
  due_date: string;
  status: InvoiceStatus;
  currency: string;
  posCode: string;
  dispatchTime: string;
  secondaryRef: string;
  seller: string;
  issuerCode: string;
  buyer_id: string | null;
  buyerName: string;
  buyerPhone: string;
  buyerMobile: string;
  buyerAddress: string;
  buyerDescription: string;
  previousBalanceMinor: number;
  freightChargesMinor: number;
  paidAdvanceMinor: number;
  deliverer: string;
  notes: string;
  lines: InvoiceLine[];
  subtotal_minor: number;
  discount_total_minor: number;
  tax_total_minor: number;
  net_invoice_minor: number;
  total_payable_minor: number;
  amount_paid_minor: number;
  amount_due_minor: number;
  created_at: string;
  updated_at: string;
}

/** Input to create a draft invoice. Totals, id and number are server-assigned. */
export interface CreateInvoiceInput {
  date: string;
  due_date: string;
  currency?: string | null;
  posCode?: string | null;
  dispatchTime?: string | null;
  secondaryRef?: string | null;
  seller?: string | null;
  issuerCode?: string | null;
  buyer_id?: string | null;
  buyerName: string;
  buyerPhone?: string | null;
  buyerMobile?: string | null;
  buyerAddress?: string | null;
  buyerDescription?: string | null;
  previousBalanceMinor?: number | null;
  freightChargesMinor?: number | null;
  paidAdvanceMinor?: number | null;
  deliverer?: string | null;
  notes?: string | null;
  lines: InvoiceLineInput[];
}

/** Input to update an invoice. Only supplied fields change; `lines` replaces the set. */
export interface UpdateInvoiceInput extends Partial<Omit<CreateInvoiceInput, 'lines'>> {
  id: string;
  status?: InvoiceStatus;
  amount_paid_minor?: number | null;
  lines?: InvoiceLineInput[];
}
