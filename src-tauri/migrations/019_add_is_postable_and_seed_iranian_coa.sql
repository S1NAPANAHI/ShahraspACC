-- Migration 019: Add is_postable column and parent_id index (S-118)
-- Forward-only; never edit 001-018.
-- Schema only: no INSERT statements. Account seeding is handled by
-- onboarding::create_default_coa (INSERT OR IGNORE) to avoid UNIQUE code
-- collisions with existing test fixtures (Option B, D-096).
-- Note: sqlx wraps each migration in a transaction, so no explicit
-- BEGIN/COMMIT here (that would nest transactions).

ALTER TABLE accounts ADD COLUMN is_postable BOOLEAN NOT NULL DEFAULT 1;

CREATE INDEX IF NOT EXISTS idx_accounts_parent ON accounts(parent_id);
