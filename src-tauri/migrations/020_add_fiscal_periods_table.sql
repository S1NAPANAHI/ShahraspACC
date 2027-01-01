-- Migration 020: Add fiscal_periods table (S-119)
-- Forward-only; never edit 001-019.
-- Period state machine open/closed/locked per profile; half-open date ranges.
-- Note: sqlx wraps each migration in a transaction, so no explicit
-- BEGIN/COMMIT here (that would nest transactions).
CREATE TABLE IF NOT EXISTS fiscal_periods (
    id TEXT PRIMARY KEY,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    is_current BOOLEAN NOT NULL DEFAULT 0,
    profile_id TEXT NOT NULL,
    closed_at TEXT,
    closed_reason TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    CHECK (status IN ('open', 'closed', 'locked')),
    CHECK (start_date <= end_date)
);
CREATE INDEX IF NOT EXISTS idx_fiscal_periods_profile_status ON fiscal_periods(profile_id, status);
CREATE INDEX IF NOT EXISTS idx_fiscal_periods_dates ON fiscal_periods(start_date, end_date);
