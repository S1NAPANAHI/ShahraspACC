-- Migration 010: Add security questions column to users
-- Supports password reset via security questions (S-028)

ALTER TABLE users ADD COLUMN security_questions_json TEXT DEFAULT '{}';