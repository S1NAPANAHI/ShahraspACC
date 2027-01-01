-- Migration 013: Add documents table (S-085)
-- Forward-only; never edit 001-012.
--
-- Documents are user files stored as base64 data URLs in SQLite (self-contained,
-- portable, matches the single-file backup/restore criterion and the expense
-- receipt precedent). `data_url` is `data:<mime_type>;base64,<payload>`;
-- `size_bytes` is the decoded payload length and is validated against the URL.

CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    file_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    data_url TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_documents_created_at ON documents(created_at DESC);

-- Enable WAL mode for better concurrency and corruption resistance
PRAGMA journal_mode = WAL;