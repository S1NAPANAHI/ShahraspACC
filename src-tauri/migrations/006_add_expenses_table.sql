-- Migration 006: Add expenses table
-- Forward-only; never edit 001-005.
--
-- NOTE: migration version 005 is already taken by
-- `005_backfill_functional_amounts.sql` (applied via `sqlx::migrate!` in
-- `infrastructure/db.rs`). Two migrations cannot share version 005, so the
-- expenses table lands here as version 006. See S-016 RECON.md Gap Analysis.
--
-- Money is stored as integer minor units (L-001); `currency` is an ISO 4217
-- code defaulting to IRR (the base/reporting currency per D-021). `date` is
-- stored as a canonical ISO-8601 string (UTC); Jalali rendering is a UI-layer
-- concern. Receipt data is stored as a base64 data URL in `receipt_url`
-- (self-contained, portable, matches the Tauri `invoke` JSON contract).

CREATE TABLE IF NOT EXISTS expenses (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,                          -- ISO-8601 date (UTC), canonical
    category TEXT NOT NULL,
    description TEXT,
    amount_minor INTEGER NOT NULL,               -- integer minor units, never float (L-001)
    tax_minor INTEGER NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'IRR',
    reference TEXT,
    receipt_url TEXT,                            -- base64 data URL or null
    receipt_file_name TEXT,
    account_id TEXT REFERENCES accounts(id),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'posted', 'reversed', 'voided')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
CREATE INDEX IF NOT EXISTS idx_expenses_status ON expenses(status);
CREATE INDEX IF NOT EXISTS idx_expenses_account ON expenses(account_id);
CREATE INDEX IF NOT EXISTS idx_expenses_currency ON expenses(currency);

-- Enable WAL mode for better concurrency and corruption resistance
PRAGMA journal_mode = WAL;
