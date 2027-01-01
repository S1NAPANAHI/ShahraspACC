import { invoke } from './invoke';
import type { CreateInvoiceInput, Invoice, UpdateInvoiceInput } from '@/types/invoice';
import type { InvoiceLineInput } from '@/types/invoiceLineInput';

/**
 * Invoice Tauri command wrappers.
 *
 * Contract (backend: commands/invoice.rs + domain/invoice.rs):
 *   list_invoices               -> Invoice[]
 *   get_invoice { id }          -> Invoice | null
 *   create_invoice { input }    -> Invoice  (persisted as draft; totals server-computed)
 *   update_invoice { input }    -> Invoice  (lifecycle/totals enforced)
 *   delete_invoice { id }       -> void     (draft only)
 *   allocate_payment { invoice_id, amount_minor } -> Invoice
 *   invoice_repair_inventory {} -> RepairInventoryReport  (read-only diagnostic; no frontend wrapper yet)
 *
 * Iranian fields use camelCase on the wire, generic accounting fields stay
 * snake_case — see types/invoice.ts. No localStorage (D-071/D-073).
 */

export async function listInvoices(): Promise<Invoice[]> {
  return invoke<Invoice[]>('list_invoices');
}

export async function getInvoice(id: string): Promise<Invoice | null> {
  return invoke<Invoice | null>('get_invoice', { id });
}

export async function createInvoice(input: CreateInvoiceInput): Promise<Invoice> {
  return invoke<Invoice>('create_invoice', { input });
}

export async function updateInvoice(input: UpdateInvoiceInput): Promise<Invoice> {
  return invoke<Invoice>('update_invoice', { input });
}

export async function postInvoice(id: string): Promise<Invoice> {
  return invoke<Invoice>('post_invoice', { id });
}

export async function deleteInvoice(id: string): Promise<void> {
  return invoke<void>('delete_invoice', { id });
}

export interface AllocatePaymentInput {
  invoice_id: string;
  amount_minor: number;
}

export async function allocatePayment(input: AllocatePaymentInput): Promise<Invoice> {
  return invoke<Invoice>('allocate_payment', input as unknown as Record<string, unknown>);
}

/** Maps editor line state to the backend wire shape. */
export function toInvoiceLineInput(line: {
  description: string;
  cartons: number;
  quantity: number;
  unit: string;
  unitPriceMinor: number;
  taxRate: number;
  discountRate: number;
  productId?: string | null;
}): InvoiceLineInput {
  return {
    description: line.description,
    cartons: line.cartons,
    quantity: line.quantity,
    unit: line.unit,
    unit_price_minor: line.unitPriceMinor,
    tax_rate: line.taxRate,
    discount_rate: line.discountRate,
    currency: 'IRR',
    product_id: line.productId ?? null,
  };
}
