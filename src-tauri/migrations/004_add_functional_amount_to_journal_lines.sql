-- Migration 004: Add functional amount + rate snapshot to journal_lines
-- Forward-only; never edit 001/002/003.
--
-- Money is stored as integer minor units (L-001). FX rates are scaled integers
-- (rate_micro = rate * 1_000_000, migration 003) so conversion never uses binary
-- floating point.
--
-- functional_amount_minor = round(amount_minor * functional_rate_micro / 1_000_000)
--   (round-half-even, i128 intermediates; see domain::fx::convert_amount_scaled)
-- functional_currency   : functional (reporting) currency snapshot for the line
-- functional_rate_micro : exchange rate snapshot at post time
--
-- SQLite `ALTER TABLE ... ADD COLUMN` is schema-only (rewrites sqlite_schema text,
-- not table data), so it is fast and independent of row count. A NOT NULL column
-- added to a table with existing rows requires a non-NULL constant default; existing
-- rows read the default without being rewritten (confirmed via sqlite.org/lang_altertable,
-- R7 web research recorded in RECON.md).

ALTER TABLE journal_lines ADD COLUMN functional_amount_minor INTEGER NOT NULL DEFAULT 0;
ALTER TABLE journal_lines ADD COLUMN functional_currency TEXT NOT NULL DEFAULT '';
ALTER TABLE journal_lines ADD COLUMN functional_rate_micro INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_journal_lines_functional_currency ON journal_lines(functional_currency);

-- Enable WAL mode for better concurrency and corruption resistance
PRAGMA journal_mode = WAL;
