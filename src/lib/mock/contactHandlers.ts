import type { Contact, CreateContactInput, UpdateContactInput } from '@/types/contact';
import { FIXTURES } from './fixtures';

const EMPTY = import.meta.env.VITE_MOCK_DATA === 'empty';
const NOW = () => new Date().toISOString();
let seq = 4000;
const nextId = (prefix: string) => `${prefix}-${++seq}`;

const db: { contacts: Contact[] } = {
  contacts: EMPTY ? [] : structuredClone(FIXTURES.contacts),
};

function inputOf<T>(args: Record<string, unknown> | undefined): T {
  const a = (args ?? {}) as Record<string, unknown>;
  return (a.input as T) ?? (a as unknown as T);
}

function byId(id: string): Contact {
  const row = db.contacts.find(c => c.id === id);
  if (!row) throw new Error(`Mock: contact not found ${id}`);
  return row;
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

export async function handleMockContactCommand(
  cmd: string,
  args?: Record<string, unknown>
): Promise<unknown> {
  switch (cmd) {
    case 'list_contacts':
      return clone(db.contacts);
    case 'get_contact':
      return clone(db.contacts.find(c => c.id === args?.id) ?? null);
    case 'create_contact': {
      const input = inputOf<CreateContactInput>(args);
      const row: Contact = {
        id: nextId('mock-contact'),
        name: input.name,
        national_id: input.national_id,
        economic_code: input.economic_code,
        shenase_melli_legal: input.shenase_melli_legal,
        contact_person: input.contact_person,
        email: input.email,
        phone: input.phone,
        fax: input.fax,
        address: input.address,
        city: input.city,
        province: input.province,
        postal_code: input.postal_code,
        type: input.type,
        currency: input.currency,
        bank_account: input.bank_account,
        iban: input.iban,
        customer_code: input.customer_code,
        supplier_code: input.supplier_code,
        credit_limit_minor: input.credit_limit_minor,
        payment_terms: input.payment_terms,
        is_active: input.is_active,
        receivable_balance_minor: 0,
        payable_balance_minor: 0,
        notes: input.notes,
        created_at: NOW(),
        updated_at: NOW(),
      };
      db.contacts.push(row);
      return clone(row);
    }
    case 'update_contact': {
      const input = inputOf<UpdateContactInput>(args);
      const row = byId(input.id);
      Object.assign(row, input, { updated_at: NOW() });
      return clone(row);
    }
    case 'delete_contact':
      db.contacts = db.contacts.filter(c => c.id !== args?.id);
      return undefined;
    default:
      throw new Error(`Mock: unhandled contact command "${cmd}"`);
  }
}
