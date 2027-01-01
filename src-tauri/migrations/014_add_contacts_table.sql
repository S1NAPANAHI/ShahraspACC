-- Migration 014: Add contacts table (S-096)
-- Forward-only; never edit 001-013.
--
-- Contacts are customer/supplier/both counterparties referenced by invoices
-- (buyer_id). Money fields are integer minor units (L-001); never floating
-- point. `type` is 'customer' | 'supplier' | 'both'. `receivable_balance_minor`
-- / `payable_balance_minor` snapshot the contact's AR/AP balance (D-072 source).
-- No runtime FK enforcement on invoice.buyer_id -> contacts(id) in v1 (D-026
-- precedent); the FK target exists once this migration applies.

CREATE TABLE IF NOT EXISTS contacts (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    national_id TEXT NOT NULL DEFAULT '',
    economic_code TEXT NOT NULL DEFAULT '',
    shenase_melli_legal TEXT NOT NULL DEFAULT '',
    contact_person TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    fax TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    province TEXT NOT NULL DEFAULT '',
    postal_code TEXT NOT NULL DEFAULT '',
    contact_type TEXT NOT NULL DEFAULT 'customer'
        CHECK (contact_type IN ('customer', 'supplier', 'both')),
    currency TEXT NOT NULL DEFAULT 'IRR',
    bank_account TEXT NOT NULL DEFAULT '',
    iban TEXT NOT NULL DEFAULT '',
    customer_code TEXT NOT NULL DEFAULT '',
    supplier_code TEXT NOT NULL DEFAULT '',
    credit_limit_minor INTEGER NOT NULL DEFAULT 0,
    payment_terms TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    receivable_balance_minor INTEGER NOT NULL DEFAULT 0,
    payable_balance_minor INTEGER NOT NULL DEFAULT 0,
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_contacts_contact_type ON contacts(contact_type);
CREATE INDEX IF NOT EXISTS idx_contacts_name ON contacts(name);
CREATE INDEX IF NOT EXISTS idx_contacts_currency ON contacts(currency);

-- Enable WAL mode for better concurrency and corruption resistance
PRAGMA journal_mode = WAL;
