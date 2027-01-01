-- Migration 003: currency registry + scaled-integer FX rate precision
-- Forward-only; never edit 001/002.
-- Money is integer minor units (L-001). FX rates are stored as scaled integers
-- (rate_micro = rate * 1_000_000) so conversion never uses binary floating point.

CREATE TABLE IF NOT EXISTS currencies (
    code                TEXT PRIMARY KEY,
    minor_unit_exponent INTEGER NOT NULL CHECK (minor_unit_exponent >= 0 AND minor_unit_exponent <= 4),
    name                TEXT
);

-- Seed the registry with common ISO 4217 codes. INSERT OR IGNORE keeps this idempotent
-- and forward-compatible if a later migration adds more currencies.
INSERT OR IGNORE INTO currencies (code, minor_unit_exponent, name) VALUES
    ('EUR', 2, 'Euro'),
    ('GBP', 2, 'Pound Sterling'),
    ('IRR', 2, 'Iranian Rial'),
    ('JPY', 0, 'Japanese Yen'),
    ('KRW', 0, 'South Korean Won'),
    ('VND', 0, 'Vietnamese Dong'),
    ('CLP', 0, 'Chilean Peso'),
    ('ISK', 0, 'Icelandic Krona'),
    ('BHD', 3, 'Bahraini Dinar'),
    ('KWD', 3, 'Kuwaiti Dinar'),
    ('OMR', 3, 'Omani Rial'),
    ('CLF', 4, 'Chilean Unidad de Fomento'),
    ('UYW', 4, 'Unidad Previsional');

-- Add a scaled-integer rate column (rate * 1e6). The legacy `rate` NUMERIC column from
-- migration 002 is retained for backward compatibility but is no longer used for arithmetic.
ALTER TABLE exchange_rates ADD COLUMN rate_micro INTEGER;

-- Backfill rate_micro from the legacy float column where a value already exists.
UPDATE exchange_rates
   SET rate_micro = CAST(ROUND(rate * 1000000) AS INTEGER)
 WHERE rate_micro IS NULL AND rate IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_currencies_exponent ON currencies(minor_unit_exponent);

-- Enable WAL mode for better concurrency and corruption resistance
PRAGMA journal_mode = WAL;