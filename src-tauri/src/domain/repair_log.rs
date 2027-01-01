//! Repair-log audit entry domain type.
//!
//! Append-only record of every opt-in repair action taken on an invoice.
//! Pure domain — no I/O, no DB.

use serde::Serialize;

/// A single durable audit record of a repair action.
///
/// `id` is assigned by the database on insert; callers constructing an entry
/// for insertion may set `id` to `0` (it is ignored by the repository).
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct RepairLogEntry {
    pub id: i64,
    pub invoice_id: String,
    pub invoice_number: String,
    pub action: String,
    pub reason: Option<String>,
    pub entry_id: Option<String>,
    pub backup_path: String,
    pub created_at: String,
}
