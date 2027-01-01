import type { Account } from '@/types/account';
import type { Contact } from '@/types/contact';
import type { Invoice } from '@/types/invoice';

/** Normalize Persian/Arabic digits to Latin for number/phone matching. */
export function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

export interface SearchResult {
  key: string;
  group: string;
  title: string;
  sub: string;
  icon: 'invoice' | 'account' | 'contact';
  run: () => void;
}

interface BuildParams {
  query: string;
  invoices: Invoice[];
  accounts: Account[];
  contacts: Contact[];
  onInvoice: (invoice: Invoice) => void;
  onAccount: () => void;
  onContact: (contact: Contact) => void;
}

/** In-memory grouped matching over already-loaded stores (≤5 per group). */
export function buildSearchResults(p: BuildParams): SearchResult[] {
  const q = normalizeDigits(p.query.trim());
  if (!q) return [];
  const qLower = q.toLowerCase();
  const out: SearchResult[] = [];

  for (const invoice of p.invoices.slice(0, 200)) {
    const num = normalizeDigits(String(invoice.number ?? ''));
    const customer = invoice.buyerName ?? '';
    if (num.includes(q) || customer.toLowerCase().includes(qLower)) {
      out.push({
        key: `inv-${invoice.id}`,
        group: 'فاکتورها',
        title: `فاکتور ${invoice.number}`,
        sub: customer,
        icon: 'invoice',
        run: () => p.onInvoice(invoice),
      });
    }
    if (out.length >= 5) break;
  }

  let accountHits = 0;
  for (const account of p.accounts) {
    if (account.name.toLowerCase().includes(qLower) || normalizeDigits(account.code).includes(q)) {
      out.push({
        key: `acc-${account.id}`,
        group: 'حساب‌ها',
        title: account.name,
        sub: `${account.code} · ${account.currency}`,
        icon: 'account',
        run: p.onAccount,
      });
      accountHits += 1;
      if (accountHits >= 5) break;
    }
  }

  let contactHits = 0;
  for (const contact of p.contacts) {
    if (
      contact.name.toLowerCase().includes(qLower) ||
      normalizeDigits(contact.phone ?? '').includes(q)
    ) {
      out.push({
        key: `con-${contact.id}`,
        group: 'طرف حساب‌ها',
        title: contact.name,
        sub: contact.phone ?? '',
        icon: 'contact',
        run: () => p.onContact(contact),
      });
      contactHits += 1;
      if (contactHits >= 5) break;
    }
  }

  return out;
}
