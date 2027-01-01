-- Migration 017: Add product_id to invoice_lines (S-107)
-- Forward-only; never edit 001-016.
--
-- Links invoice lines to products so posted invoices can map revenue to
-- the product's income_account_id (Products → Invoices pipeline).

ALTER TABLE invoice_lines ADD COLUMN product_id TEXT REFERENCES products(id);

CREATE INDEX IF NOT EXISTS idx_invoice_lines_product_id ON invoice_lines(product_id);