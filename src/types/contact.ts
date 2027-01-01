export type ContactType = 'customer' | 'supplier' | 'both';

export interface Contact {
  id: string;
  name: string;
  national_id: string;
  economic_code: string;
  shenase_melli_legal: string;
  contact_person: string;
  email: string;
  phone: string;
  fax: string;
  address: string;
  city: string;
  province: string;
  postal_code: string;
  type: ContactType;
  currency: string;
  bank_account: string;
  iban: string;
  customer_code: string;
  supplier_code: string;
  credit_limit_minor: number;
  payment_terms: string;
  is_active: boolean;
  receivable_balance_minor: number;
  payable_balance_minor: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface CreateContactInput {
  name: string;
  national_id: string;
  economic_code: string;
  shenase_melli_legal: string;
  contact_person: string;
  email: string;
  phone: string;
  fax: string;
  address: string;
  city: string;
  province: string;
  postal_code: string;
  type: ContactType;
  currency: string;
  bank_account: string;
  iban: string;
  customer_code: string;
  supplier_code: string;
  credit_limit_minor: number;
  payment_terms: string;
  is_active: boolean;
  notes: string;
}

export interface UpdateContactInput extends Partial<CreateContactInput> {
  id: string;
  receivable_balance_minor?: number;
  payable_balance_minor?: number;
}
