-- Migration 018: Add repair_log audit table (S-115)
-- Forward-only; never edit 001-017.
--
-- Append-only audit trail of every opt-in repair action taken on an invoice.
-- Rows outlive their subjects: no FK on invoice_id (references are
-- informational, enforced in application code).

CREATE TABLE IF NOT EXISTS repair_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id TEXT NOT NULL,
    invoice_number TEXT NOT NULL,
    action TEXT NOT NULL,
    reason TEXT,
    entry_id TEXT,
    backup_path TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    CHECK (action IN ('created', 'marked', 'no_op', 'skipped'))
);

CREATE INDEX IF NOT EXISTS idx_repair_log_invoice_created ON repair_log(invoice_id, created_at DESC);
