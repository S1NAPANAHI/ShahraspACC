import type {
  CreateInvoiceInput,
  Invoice,
  InvoiceLine,
  InvoiceStatus,
  UpdateInvoiceInput,
} from '@/types/invoice';
import type { InvoiceLineInput } from '@/types/invoiceLineInput';
import { FIXTURES } from './fixtures';

const EMPTY = import.meta.env.VITE_MOCK_DATA === 'empty';
const NOW = () => new Date().toISOString();
let seq = 2000;
const nextId = (prefix: string) => `${prefix}-${++seq}`;

const db: { invoices: Invoice[] } = {
  invoices: EMPTY ? [] : structuredClone(FIXTURES.invoices),
};

const TRANSITIONS: Partial<Record<InvoiceStatus, InvoiceStatus[]>> = {
  draft: ['sent', 'cancelled'],
  sent: ['paid', 'cancelled'],
  paid: ['cancelled'],
};

function inputOf<T>(args: Record<string, unknown> | undefined): T {
  const a = (args ?? {}) as Record<string, unknown>;
  return (a.input as T) ?? (a as unknown as T);
}

function byId(id: string): Invoice {
  const row = db.invoices.find(i => i.id === id);
  if (!row) throw new Error(`Mock: invoice not found ${id}`);
  return row;
}

function nextNumber(): string {
  const max = db.invoices.reduce((max, i) => {
    const n = Number.parseInt(i.number.replace(/\D/g, ''), 10);
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 0);
  return `INV-${String(max + 1).padStart(6, '0')}`;
}

function buildLine(input: InvoiceLineInput, _index: number, id: string): InvoiceLine {
  const gross = (input.quantity ?? 1) * input.unit_price_minor;
  const discount = Math.round(gross * ((input.discount_rate ?? 0) / 100));
  const taxable = gross - discount;
  const tax = Math.round(taxable * ((input.tax_rate ?? 0) / 100));
  return {
    id,
    description: input.description,
    cartons: input.cartons ?? 0,
    quantity: input.quantity ?? 1,
    unit: input.unit ?? '',
    unit_price_minor: input.unit_price_minor,
    tax_rate: input.tax_rate ?? 0,
    discount_rate: input.discount_rate ?? 0,
    line_total_minor: taxable + tax,
    currency: input.currency || 'IRR',
    product_id: input.product_id ?? null,
  };
}

function totals(
  invoice: Invoice
): Pick<
  Invoice,
  | 'subtotal_minor'
  | 'discount_total_minor'
  | 'tax_total_minor'
  | 'net_invoice_minor'
  | 'total_payable_minor'
  | 'amount_due_minor'
> {
  let subtotal = 0;
  let discount = 0;
  let tax = 0;
  for (const line of invoice.lines) {
    const gross = line.quantity * line.unit_price_minor;
    const rowDiscount = Math.round(gross * (line.discount_rate / 100));
    subtotal += gross;
    discount += rowDiscount;
    tax += Math.round((gross - rowDiscount) * (line.tax_rate / 100));
  }
  const net = subtotal - discount + tax + invoice.freightChargesMinor;
  return {
    subtotal_minor: subtotal,
    discount_total_minor: discount,
    tax_total_minor: tax,
    net_invoice_minor: net,
    total_payable_minor: invoice.previousBalanceMinor + net - invoice.paidAdvanceMinor,
    amount_due_minor: invoice.previousBalanceMinor + net - invoice.amount_paid_minor,
  };
}

function recalculate(invoice: Invoice): Invoice {
  return { ...invoice, ...totals(invoice) };
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

export async function handleMockInvoiceCommand(
  cmd: string,
  args?: Record<string, unknown>
): Promise<unknown> {
  switch (cmd) {
    case 'list_invoices':
      return clone(
        [...db.invoices].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
      );

    case 'get_invoice': {
      const id = String(args?.id ?? (args?.input as { id?: string } | undefined)?.id ?? '');
      return clone(db.invoices.find(i => i.id === id) ?? null);
    }

    case 'create_invoice': {
      const input = inputOf<CreateInvoiceInput>(args);
      if (!input.buyerName.trim()) throw new Error('Mock: buyer name is required');
      if (!input.lines?.length) throw new Error('Mock: at least one line is required');
      const base: Invoice = {
        id: nextId('mock-invoice'),
        number: nextNumber(),
        date: input.date,
        due_date: input.due_date,
        status: 'draft',
        currency: input.currency || 'IRR',
        posCode: input.posCode ?? '',
        dispatchTime: input.dispatchTime ?? '',
        secondaryRef: input.secondaryRef ?? '',
        seller: input.seller ?? '',
        issuerCode: input.issuerCode ?? '',
        buyer_id: input.buyer_id ?? null,
        buyerName: input.buyerName,
        buyerPhone: input.buyerPhone ?? '',
        buyerMobile: input.buyerMobile ?? '',
        buyerAddress: input.buyerAddress ?? '',
        buyerDescription: input.buyerDescription ?? '',
        previousBalanceMinor: input.previousBalanceMinor ?? 0,
        freightChargesMinor: input.freightChargesMinor ?? 0,
        paidAdvanceMinor: input.paidAdvanceMinor ?? 0,
        deliverer: input.deliverer ?? '',
        notes: input.notes ?? '',
        lines: input.lines.map((l, i) => buildLine(l, i, nextId('mock-line'))),
        amount_paid_minor: input.paidAdvanceMinor ?? 0,
        subtotal_minor: 0,
        discount_total_minor: 0,
        tax_total_minor: 0,
        net_invoice_minor: 0,
        total_payable_minor: 0,
        amount_due_minor: 0,
        created_at: NOW(),
        updated_at: NOW(),
      };
      const created = recalculate(base);
      db.invoices.push(created);
      return clone(created);
    }

    case 'update_invoice': {
      const input = inputOf<UpdateInvoiceInput>(args);
      const current = byId(input.id);
      const status = input.status ?? current.status;
      const allowed = TRANSITIONS[current.status] ?? [];
      if (status !== current.status && !allowed.includes(status)) {
        throw new Error(`Mock: cannot transition ${current.status} -> ${status}`);
      }
      const lines = input.lines
        ? input.lines.map((l, i) => buildLine(l, i, nextId('mock-line')))
        : current.lines;
      const updated = recalculate({
        ...current,
        date: input.date ?? current.date,
        due_date: input.due_date ?? current.due_date,
        currency: input.currency ?? current.currency,
        posCode: input.posCode ?? current.posCode,
        dispatchTime: input.dispatchTime ?? current.dispatchTime,
        secondaryRef: input.secondaryRef ?? current.secondaryRef,
        seller: input.seller ?? current.seller,
        issuerCode: input.issuerCode ?? current.issuerCode,
        buyer_id: input.buyer_id ?? current.buyer_id,
        buyerName: input.buyerName ?? current.buyerName,
        buyerPhone: input.buyerPhone ?? current.buyerPhone,
        buyerMobile: input.buyerMobile ?? current.buyerMobile,
        buyerAddress: input.buyerAddress ?? current.buyerAddress,
        buyerDescription: input.buyerDescription ?? current.buyerDescription,
        previousBalanceMinor: input.previousBalanceMinor ?? current.previousBalanceMinor,
        freightChargesMinor: input.freightChargesMinor ?? current.freightChargesMinor,
        paidAdvanceMinor: input.paidAdvanceMinor ?? current.paidAdvanceMinor,
        amount_paid_minor: input.amount_paid_minor ?? current.amount_paid_minor,
        deliverer: input.deliverer ?? current.deliverer,
        notes: input.notes ?? current.notes,
        lines,
        status,
        updated_at: NOW(),
      });
      db.invoices = db.invoices.map(i => (i.id === updated.id ? updated : i));
      return clone(updated);
    }

    case 'delete_invoice': {
      const id = String(args?.id ?? (args?.input as { id?: string } | undefined)?.id ?? '');
      const target = byId(id);
      if (target.status !== 'draft') {
        throw new Error('Mock: only draft invoices can be deleted');
      }
      db.invoices = db.invoices.filter(i => i.id !== id);
      return undefined;
    }

    case 'allocate_payment': {
      const input =
        (args?.input as { invoice_id?: string; amount_minor?: number } | undefined) ?? args;
      const invoice = byId(String(input?.invoice_id ?? ''));
      const amount = Number(input?.amount_minor ?? 0);
      if (invoice.status !== 'sent' && invoice.status !== 'paid') {
        throw new Error('Mock: payment can only be allocated to sent/paid invoices');
      }
      if (amount <= 0) throw new Error('Mock: allocation amount must be positive');
      if (amount > invoice.amount_due_minor) throw new Error('Mock: allocation exceeds amount due');
      const updated = recalculate({
        ...invoice,
        amount_paid_minor: invoice.amount_paid_minor + amount,
        updated_at: NOW(),
      });
      db.invoices = db.invoices.map(i => (i.id === updated.id ? updated : i));
      return clone(updated);
    }

    default:
      throw new Error(`Mock: unhandled invoice command "${cmd}"`);
  }
}
