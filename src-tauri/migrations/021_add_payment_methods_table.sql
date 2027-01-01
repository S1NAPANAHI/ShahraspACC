-- Migration 021: Add payment_methods table (S-121)
-- Forward-only; never edit 001-020.
-- Per-profile payment methods (cash, POS, bank, cheque, gateway) usable in
-- transaction and invoice forms. Only one default per method type per profile.
-- Note: sqlx wraps each migration in a transaction, so no explicit
-- BEGIN/COMMIT here (that would nest transactions).
CREATE TABLE IF NOT EXISTS payment_methods (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    method_type TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    is_default BOOLEAN NOT NULL DEFAULT 0,
    profile_id TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_payment_methods_profile_type ON payment_methods(profile_id, method_type);
CREATE INDEX IF NOT EXISTS idx_payment_methods_profile_default ON payment_methods(profile_id, is_default);
