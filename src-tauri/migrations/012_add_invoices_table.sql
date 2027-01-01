-- Migration 012: Add invoices + invoice_lines tables
-- Forward-only; never edit 001-011.
--
-- Money is stored as integer minor units (L-001); `quantity`, `tax_rate` and
-- `discount_rate` are non-monetary REAL values (rates/quantities, never money).
-- `date`/`due_date` are canonical ISO-8601 date strings (UTC); Jalali rendering
-- is a UI-layer concern. `invoice_counters` holds the durable sequence used for
-- `INV-000001`-style numbering (D-071); it is incremented in the same
-- transaction as the invoice insert.
--
-- Iranian invoice fields are stored snake_case in Rust and serialized camelCase
-- at the IPC boundary (pos_code -> posCode, etc.); see domain/invoice.rs.

CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    number TEXT NOT NULL UNIQUE,
    date TEXT NOT NULL,                          -- ISO-8601 date (UTC)
    due_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'sent', 'paid', 'cancelled')),
    currency TEXT NOT NULL DEFAULT 'IRR',
    pos_code TEXT NOT NULL DEFAULT '',
    dispatch_time TEXT NOT NULL DEFAULT '',
    secondary_ref TEXT NOT NULL DEFAULT '',
    seller TEXT NOT NULL DEFAULT '',
    issuer_code TEXT NOT NULL DEFAULT '',
    buyer_id TEXT,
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

CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(date);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_buyer ON invoices(buyer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_number ON invoices(number);

CREATE TABLE IF NOT EXISTS invoice_lines (
    id TEXT PRIMARY KEY,
    invoice_id TEXT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    cartons INTEGER NOT NULL DEFAULT 0,
    quantity REAL NOT NULL DEFAULT 1,
    unit TEXT NOT NULL DEFAULT '',
    unit_price_minor INTEGER NOT NULL DEFAULT 0,
    tax_rate REAL NOT NULL DEFAULT 0,
    discount_rate REAL NOT NULL DEFAULT 0,
    line_total_minor INTEGER NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'IRR'
);

CREATE INDEX IF NOT EXISTS idx_invoice_lines_invoice ON invoice_lines(invoice_id);

-- Durable invoice sequence (D-071). Single row, incremented transactionally.
CREATE TABLE IF NOT EXISTS invoice_counters (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    last_value INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO invoice_counters (id, last_value) VALUES (1, 0);

-- Enable WAL mode for better concurrency and corruption resistance
PRAGMA journal_mode = WAL;