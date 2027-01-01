-- Migration 002: Add exchange_rates table and base_currency on accounts
-- Base currency: IRR (Iranian Rial), ISO 4217 exponent 2
-- Money stored as integer minor units (L-001); exchange rates as NUMERIC (never FLOAT)
-- Manual exchange rate entry only (no live feeds per scope)

CREATE TABLE IF NOT EXISTS exchange_rates (
    id TEXT PRIMARY KEY,
    base_currency TEXT NOT NULL,
    target_currency TEXT NOT NULL,
    rate_date TEXT NOT NULL,
    rate NUMERIC NOT NULL CHECK (rate > 0),
    source TEXT NOT NULL,
    rate_type TEXT NOT NULL DEFAULT 'manual',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(base_currency, target_currency, rate_date, source, rate_type)
);

CREATE INDEX IF NOT EXISTS idx_exchange_rates_lookup ON exchange_rates(base_currency, target_currency, rate_date);
CREATE INDEX IF NOT EXISTS idx_exchange_rates_date ON exchange_rates(rate_date);

ALTER TABLE accounts ADD COLUMN base_currency TEXT NOT NULL DEFAULT 'IRR';

-- Enable WAL mode for better concurrency and corruption resistance
PRAGMA journal_mode = WAL;
