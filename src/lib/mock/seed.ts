/**
 * Mock localStorage seed (dev only, G3 namespace isolation).
 * Contacts/invoices persist via localStorage in the real app too
 * (D-023), so mock seeding writes the same keys — but ONLY when
 * `VITE_MOCK_DATA` is set, and `empty` mode overwrites with `[]`
 * so empty-state testing is deterministic. Seeding runs before the
 * first render from `main.tsx`; stores then load these keys as usual.
 */
export async function seedMockData(): Promise<void> {
  const { FIXTURES } = await import('./fixtures');
  const empty = import.meta.env.VITE_MOCK_DATA === 'empty';

  const contacts = empty ? [] : FIXTURES.contacts;
  const invoices = empty ? [] : FIXTURES.invoices;

  localStorage.setItem('ledger_contacts', JSON.stringify(contacts));
  localStorage.setItem('ledger_invoices', JSON.stringify(invoices));
  localStorage.setItem('ledger_invoice_counter', String(invoices.length));
  localStorage.setItem('last_profile_id', FIXTURES.profile.id);
}
