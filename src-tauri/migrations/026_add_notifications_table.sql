-- Migration 026: Add notifications table
-- Supports notification center: per-profile notifications with read/dismiss state,
-- semantic severity types, and optional action links.

CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('overdue', 'due-soon', 'draft', 'backup', 'info', 'success', 'warning', 'error')),
    title TEXT NOT NULL,
    message TEXT,
    timestamp TEXT NOT NULL,
    read INTEGER NOT NULL DEFAULT 0,
    action_type TEXT,
    action_label TEXT,
    dismissible INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (profile_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_notifications_profile_read ON notifications(profile_id, read);
CREATE INDEX IF NOT EXISTS idx_notifications_profile_timestamp ON notifications(profile_id, timestamp DESC);
