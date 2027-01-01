-- Migration 008: Fix onboarding start node from Q01 to q_activity
-- Forward-only; never edit 001-007.
UPDATE onboarding_sessions SET current_node = 'q_activity' WHERE current_node = 'Q01';
