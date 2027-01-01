import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { CreateInvoiceInput, Invoice, InvoiceLine, UpdateInvoiceInput } from '@/types';
import {
  allocatePayment as allocatePaymentApi,
  createInvoice as createInvoiceApi,
  deleteInvoice as deleteInvoiceApi,
  getInvoice as getInvoiceApi,
  listInvoices as listInvoicesApi,
  updateInvoice as updateInvoiceApi,
} from '@/lib/ipc/invoice';

interface InvoiceState {
  invoices: Invoice[];
  currentInvoice: Invoice | null;
  loading: boolean;
  error: string;
  loadAll: () => Promise<void>;
  loadOne: (id: string) => Promise<void>;
  create: (input: CreateInvoiceInput) => Promise<Invoice>;
  update: (input: UpdateInvoiceInput) => Promise<Invoice>;
  delete: (id: string) => Promise<void>;
  allocatePayment: (invoiceId: string, amountMinor: number) => Promise<Invoice>;
  setCurrent: (invoice: Invoice | null) => void;
  addLine: (line: Omit<InvoiceLine, 'id' | 'line_total_minor'>) => void;
  updateLine: (lineId: string, patch: Partial<InvoiceLine>) => void;
  removeLine: (lineId: string) => void;
  recalculate: (invoice: Invoice) => Invoice;
}

interface LineAmounts {
  gross: number;
  discount: number;
  taxable: number;
  tax: number;
  line_total_minor: number;
}

function priceLine(line: InvoiceLine): LineAmounts {
  const gross = line.quantity * line.unit_price_minor;
  const discount = Math.round(gross * (line.discount_rate / 100));
  const taxable = gross - discount;
  const tax = Math.round(taxable * (line.tax_rate / 100));
  return { gross, discount, taxable, tax, line_total_minor: taxable + tax };
}

/**
 * Local preview recalculation. The backend remains authoritative on save
 * (D-073); this mirrors its formula so the editor stays in sync before submit.
 */
function recalculateInvoice(invoice: Invoice): Invoice {
  const priced = invoice.lines.map(line => ({ line, amounts: priceLine(line) }));
  const gross = priced.reduce((sum, { amounts }) => sum + amounts.gross, 0);
  const discount = priced.reduce((sum, { amounts }) => sum + amounts.discount, 0);
  const tax = priced.reduce((sum, { amounts }) => sum + amounts.tax, 0);
  const net_invoice_minor = gross - discount + tax + invoice.freightChargesMinor;
  const total_payable_minor =
    invoice.previousBalanceMinor + net_invoice_minor - invoice.paidAdvanceMinor;
  const amount_due_minor =
    invoice.previousBalanceMinor + net_invoice_minor - invoice.amount_paid_minor;

  return {
    ...invoice,
    lines: priced.map(({ line, amounts }) => ({
      ...line,
      line_total_minor: amounts.line_total_minor,
    })),
    subtotal_minor: gross,
    discount_total_minor: discount,
    tax_total_minor: tax,
    net_invoice_minor,
    total_payable_minor,
    amount_due_minor,
  };
}

export const useInvoiceStore = create<InvoiceState>((set, get) => ({
  invoices: [],
  currentInvoice: null,
  loading: false,
  error: '',

  loadAll: async () => {
    set({ loading: true, error: '' });
    try {
      const invoices = await listInvoicesApi();
      set({ invoices, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  loadOne: async (id: string) => {
    set({ loading: true, error: '' });
    try {
      const invoice = await getInvoiceApi(id);
      set({ currentInvoice: invoice, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  create: async (input: CreateInvoiceInput) => {
    set({ loading: true, error: '' });
    try {
      const invoice = await createInvoiceApi(input);
      set(state => ({
        invoices: [...state.invoices, invoice],
        currentInvoice: invoice,
        loading: false,
      }));
      return invoice;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  update: async (input: UpdateInvoiceInput) => {
    set({ loading: true, error: '' });
    try {
      const invoice = await updateInvoiceApi(input);
      set(state => ({
        invoices: state.invoices.map(i => (i.id === invoice.id ? invoice : i)),
        currentInvoice: invoice,
        loading: false,
      }));
      return invoice;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  delete: async (id: string) => {
    set({ loading: true, error: '' });
    try {
      await deleteInvoiceApi(id);
      set(state => ({
        invoices: state.invoices.filter(i => i.id !== id),
        currentInvoice: state.currentInvoice?.id === id ? null : state.currentInvoice,
        loading: false,
      }));
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  allocatePayment: async (invoiceId: string, amountMinor: number) => {
    set({ loading: true, error: '' });
    try {
      const invoice = await allocatePaymentApi({
        invoice_id: invoiceId,
        amount_minor: amountMinor,
      });
      set(state => ({
        invoices: state.invoices.map(i => (i.id === invoice.id ? invoice : i)),
        currentInvoice: invoice,
        loading: false,
      }));
      return invoice;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  setCurrent: invoice => set({ currentInvoice: invoice }),

  addLine: line => {
    const current = get().currentInvoice;
    if (!current) return;
    const newLine: InvoiceLine = {
      ...line,
      id: uuidv4(),
      line_total_minor: 0,
    };
    set({ currentInvoice: recalculateInvoice({ ...current, lines: [...current.lines, newLine] }) });
  },

  updateLine: (lineId, patch) => {
    const current = get().currentInvoice;
    if (!current) return;
    const lines = current.lines.map(l => (l.id === lineId ? { ...l, ...patch } : l));
    set({ currentInvoice: recalculateInvoice({ ...current, lines }) });
  },

  removeLine: lineId => {
    const current = get().currentInvoice;
    if (!current) return;
    const lines = current.lines.filter(l => l.id !== lineId);
    set({ currentInvoice: recalculateInvoice({ ...current, lines }) });
  },

  recalculate: invoice => recalculateInvoice(invoice),
}));
