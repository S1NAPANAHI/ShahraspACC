-- Migration 015: Add FK invoices.buyer_id -> contacts(id)
-- Forward-only; never edit 001-014.
--
-- SQLite does not support ALTER TABLE ADD FOREIGN KEY, so the `invoices` table
-- is recreated inside a transaction (sqlx wraps each migration file in one),
-- copying all data and rebuilding indexes. `PRAGMA foreign_keys` is a no-op
-- inside a transaction and FK enforcement is off by default on this connection
-- (D-026: declarative FK only, no runtime enforcement — consistent with
-- expense account_id). `buyer_id` stays nullable, so existing rows with NULL
-- or dangling buyer_id values are tolerated.
--
-- Order per SQLite docs (sqlx supplies the outer BEGIN/COMMIT):
--   PRAGMA foreign_keys=OFF;   -- documents intent; no-op inside txn
--   CREATE TABLE invoices_new (...);
--   INSERT INTO invoices_new SELECT ... FROM invoices;
--   DROP TABLE invoices;
--   ALTER TABLE invoices_new RENAME TO invoices;
--   CREATE INDEX ...;
--   PRAGMA foreign_key_check;  -- verify integrity before commit
--   PRAGMA foreign_keys=ON;    -- documents intent; no-op inside txn
--
-- The contacts parent key `contacts.id` is `TEXT PRIMARY KEY` (migration 014),
-- satisfying the parent-key requirement.

PRAGMA foreign_keys = OFF;

CREATE TABLE IF NOT EXISTS invoices_new (
    id TEXT PRIMARY KEY,
    number TEXT NOT NULL UNIQUE,
    date TEXT NOT NULL,
    due_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'sent', 'paid', 'cancelled')),
    currency TEXT NOT NULL DEFAULT 'IRR',
    pos_code TEXT NOT NULL DEFAULT '',
    dispatch_time TEXT NOT NULL DEFAULT '',
    secondary_ref TEXT NOT NULL DEFAULT '',
    seller TEXT NOT NULL DEFAULT '',
    issuer_code TEXT NOT NULL DEFAULT '',
    buyer_id TEXT REFERENCES contacts(id),
    buyer_name TEXT NOT NULL DEFAULT '',
    buyer_phone TEXT NOT NULL DEFAULT '',
    buyer_mobile TEXT NOT NULL DEFAULT '',
    buyer_address TEXT NOT NULL DEFAULT '',
    buyer_description TEXT NOT NULL DEFAULT '',
    previous_balance_minor INTEGER NOT NULL DEFAULT 0,
    freight_charges_minor INTEGER NOT NULL DEFAULT 0,
    paid_advance_minor INTEGER NOT NULL DEFAULT 0,
    deliverer TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    subtotal_minor INTEGER NOT NULL DEFAULT 0,
    discount_total_minor INTEGER NOT NULL DEFAULT 0,
    tax_total_minor INTEGER NOT NULL DEFAULT 0,
    net_invoice_minor INTEGER NOT NULL DEFAULT 0,
    total_payable_minor INTEGER NOT NULL DEFAULT 0,
    amount_paid_minor INTEGER NOT NULL DEFAULT 0,
    amount_due_minor INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

INSERT INTO invoices_new (
    id, number, date, due_date, status, currency, pos_code, dispatch_time,
    secondary_ref, seller, issuer_code, buyer_id, buyer_name, buyer_phone,
    buyer_mobile, buyer_address, buyer_description, previous_balance_minor,
    freight_charges_minor, paid_advance_minor, deliverer, notes,
    subtotal_minor, discount_total_minor, tax_total_minor, net_invoice_minor,
    total_payable_minor, amount_paid_minor, amount_due_minor, created_at,
    updated_at
)
SELECT
    id, number, date, due_date, status, currency, pos_code, dispatch_time,
    secondary_ref, seller, issuer_code, buyer_id, buyer_name, buyer_phone,
    buyer_mobile, buyer_address, buyer_description, previous_balance_minor,
    freight_charges_minor, paid_advance_minor, deliverer, notes,
    subtotal_minor, discount_total_minor, tax_total_minor, net_invoice_minor,
    total_payable_minor, amount_paid_minor, amount_due_minor, created_at,
    updated_at
FROM invoices;

DROP TABLE invoices;

ALTER TABLE invoices_new RENAME TO invoices;

CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(date);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_buyer ON invoices(buyer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_number ON invoices(number);

PRAGMA foreign_key_check;

-- FK enforcement stays OFF at runtime (D-026: declarative FK only).
