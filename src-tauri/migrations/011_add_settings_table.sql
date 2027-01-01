-- Migration 011: Add settings key-value table (S-058)
-- Forward-only; never edit or renumber 001-010.
-- Settings are scoped per profile (profile_id FK -> users.id) and keyed by
-- a textual key. value is stored as TEXT (JSON-encoded for structured values).
-- updated_at is an ISO-8601 UTC timestamp recording the last change.

CREATE TABLE IF NOT EXISTS settings (
    key          TEXT NOT NULL,
    value        TEXT NOT NULL,
    profile_id   TEXT NOT NULL REFERENCES users(id),
    updated_at   TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (key, profile_id)
);

CREATE INDEX IF NOT EXISTS idx_settings_profile_id ON settings(profile_id);
