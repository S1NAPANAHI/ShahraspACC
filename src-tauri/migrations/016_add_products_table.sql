-- Migration 016: Add products table (S-098)
-- Forward-only; never edit 001-015.
--
-- Products/Services catalog. Money fields are integer minor units (L-001).
-- `category` is 'goods' | 'service' (mirrors frontend ProductType).
-- `sku` is optional (nullable). `income_account_id` / `expense_account_id`
-- are optional TEXT references to accounts (declarative, no runtime FK per D-026).
-- No runtime FK enforcement; foreign_keys pragma stays off by default.

CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    sku TEXT,
    category TEXT NOT NULL DEFAULT 'goods'
        CHECK (category IN ('goods', 'service')),
    sale_price_minor INTEGER NOT NULL DEFAULT 0,
    purchase_price_minor INTEGER NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'IRR',
    income_account_id TEXT,
    expense_account_id TEXT,
    description TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_products_currency ON products(currency);

-- Enable WAL mode for better concurrency and corruption resistance
PRAGMA journal_mode = WAL;
