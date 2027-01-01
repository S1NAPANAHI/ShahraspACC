-- Migration 022: Add document_number_sequences table (S-122)
-- Forward-only; never edit 001-021.
-- Document numbering sequences keyed by (document_type, period_key).
-- Atomic allocation uses INSERT ... ON CONFLICT DO UPDATE ... RETURNING
-- (requires SQLite 3.35+ for RETURNING).
-- Note: sqlx wraps each migration in a transaction, so no explicit
-- BEGIN/COMMIT here (that would nest transactions).
CREATE TABLE IF NOT EXISTS document_number_sequences (
    id TEXT PRIMARY KEY,
    document_type TEXT NOT NULL,
    period_key TEXT NOT NULL,
    pattern TEXT NOT NULL,
    last_value INTEGER NOT NULL DEFAULT 0,
    prefix TEXT NOT NULL DEFAULT '',
    digits INTEGER NOT NULL DEFAULT 5,
    reset_policy TEXT NOT NULL DEFAULT 'never',
    is_active BOOLEAN NOT NULL DEFAULT 1,
    manual_override_allowed BOOLEAN NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    CHECK (reset_policy IN ('never', 'yearly', 'monthly')),
    CHECK (digits > 0)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_document_number_sequences_type_period ON document_number_sequences(document_type, period_key);
CREATE INDEX IF NOT EXISTS idx_document_number_sequences_type ON document_number_sequences(document_type);
