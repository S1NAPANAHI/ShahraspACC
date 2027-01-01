-- Migration 009: Add profile columns to users and workspaces
-- Supports profile picker (S-025/S-026) with per-profile business info.

ALTER TABLE users ADD COLUMN username TEXT;
ALTER TABLE users ADD COLUMN password_hash TEXT DEFAULT '';
ALTER TABLE users ADD COLUMN business_name TEXT;
ALTER TABLE users ADD COLUMN workspace_id TEXT;
ALTER TABLE users ADD COLUMN is_dev_mode INTEGER DEFAULT 0;
ALTER TABLE users ADD COLUMN updated_at TEXT;

ALTER TABLE workspaces ADD COLUMN business_name TEXT;
ALTER TABLE workspaces ADD COLUMN currency TEXT DEFAULT 'RIAL';
ALTER TABLE workspaces ADD COLUMN fiscal_year_start TEXT DEFAULT '03-21';
ALTER TABLE workspaces ADD COLUMN coa_template TEXT DEFAULT 'standard';
ALTER TABLE workspaces ADD COLUMN modules_json TEXT DEFAULT '[]';
ALTER TABLE workspaces ADD COLUMN updated_at TEXT;
