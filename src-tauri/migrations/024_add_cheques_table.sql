-- Migration 024: Add cheques table (S-130)
-- Forward-only; never edit 001-023.
--
-- Money is stored as integer minor units (L-001); `currency` is an ISO 4217
-- code defaulting to IRR (the base/reporting currency per D-021). Dates are
-- stored as canonical ISO-8601 strings (UTC); Jalali rendering is a UI-layer
-- concern. `direction` is `receivable` (cheque received) or `payable`
-- (cheque issued); `status` tracks the issued→deposited→cleared/bounced/
-- returned/voided lifecycle.

CREATE TABLE IF NOT EXISTS cheques (
    id TEXT PRIMARY KEY,
    cheque_number TEXT NOT NULL,
    direction TEXT NOT NULL CHECK (direction IN ('receivable', 'payable')),
    party TEXT NOT NULL,
    bank TEXT NOT NULL,
    account_number TEXT NOT NULL,
    amount_minor INTEGER NOT NULL,               -- integer minor units, never float (L-001)
    currency TEXT NOT NULL DEFAULT 'IRR',
    issue_date TEXT NOT NULL,                    -- ISO-8601 date (UTC), canonical
    due_date TEXT NOT NULL,                      -- ISO-8601 date (UTC), canonical
    status TEXT NOT NULL DEFAULT 'issued' CHECK (status IN ('issued', 'deposited', 'cleared', 'bounced', 'returned', 'voided')),
    description TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_cheques_status ON cheques(status);
CREATE INDEX IF NOT EXISTS idx_cheques_issue_date ON cheques(issue_date);
CREATE INDEX IF NOT EXISTS idx_cheques_direction ON cheques(direction);

-- Enable WAL mode for better concurrency and corruption resistance
PRAGMA journal_mode = WAL;
