-- Migration 023: Add document number column (S-123)
-- Forward-only; never edit 001-022.
ALTER TABLE documents ADD COLUMN number TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_documents_number ON documents(number);
