//! SQLite-backed repair-log audit repository.
//!
//! All SQL is parameterized and lives here (never in commands). Implements the
//! [`RepairLogRepository`](crate::application::ports::RepairLogRepository) port.
//! Append-only: rows are inserted, never updated or deleted.

use sqlx::sqlite::SqlitePool;
use sqlx::FromRow;

use crate::application::ports::RepairLogRepository;
use crate::domain::repair_log::RepairLogEntry;
use crate::error::AppError;

/// SQLite-backed implementation of [`RepairLogRepository`].
pub struct SqliteRepairLogRepo {
    pool: SqlitePool,
}

impl SqliteRepairLogRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct RepairLogRow {
    id: i64,
    invoice_id: String,
    invoice_number: String,
    action: String,
    reason: Option<String>,
    entry_id: Option<String>,
    backup_path: String,
    created_at: String,
}

impl From<RepairLogRow> for RepairLogEntry {
    fn from(row: RepairLogRow) -> Self {
        RepairLogEntry {
            id: row.id,
            invoice_id: row.invoice_id,
            invoice_number: row.invoice_number,
            action: row.action,
            reason: row.reason,
            entry_id: row.entry_id,
            backup_path: row.backup_path,
            created_at: row.created_at,
        }
    }
}

#[allow(async_fn_in_trait)]
impl RepairLogRepository for SqliteRepairLogRepo {
    async fn insert(&self, entry: &RepairLogEntry) -> Result<(), AppError> {
        sqlx::query(
            "INSERT INTO repair_log (invoice_id, invoice_number, action, reason, entry_id, backup_path, created_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        )
        .bind(&entry.invoice_id)
        .bind(&entry.invoice_number)
        .bind(&entry.action)
        .bind(&entry.reason)
        .bind(&entry.entry_id)
        .bind(&entry.backup_path)
        .bind(&entry.created_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn list_all(&self) -> Result<Vec<RepairLogEntry>, AppError> {
        let rows = sqlx::query_as::<_, RepairLogRow>(
            "SELECT id, invoice_id, invoice_number, action, reason, entry_id, backup_path, created_at \
             FROM repair_log ORDER BY created_at DESC, id DESC",
        )
        .fetch_all(&self.pool)
        .await?;
        Ok(rows.into_iter().map(RepairLogEntry::from).collect())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::repair_log::RepairLogEntry;
    use sqlx::sqlite::{SqliteConnectOptions, SqlitePool, SqlitePoolOptions};

    async fn test_pool() -> SqlitePool {
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .idle_timeout(None)
            .max_lifetime(None)
            .connect_with(
                SqliteConnectOptions::new()
                    .filename(":memory:")
                    .foreign_keys(true),
            )
            .await
            .expect("in-memory pool");
        sqlx::migrate!("./migrations")
            .run(&pool)
            .await
            .expect("migrations");
        pool
    }

    fn sample_entry(invoice_id: &str) -> RepairLogEntry {
        RepairLogEntry {
            id: 0,
            invoice_id: invoice_id.to_string(),
            invoice_number: "INV-000001".to_string(),
            action: "created".to_string(),
            reason: Some("no journal entry references this invoice".to_string()),
            entry_id: Some("entry-1".to_string()),
            backup_path: "/tmp/ledger-repair-backup-test.db".to_string(),
            created_at: "2026-12-24T20:00:00Z".to_string(),
        }
    }

    #[tokio::test]
    async fn insert_then_list_all_round_trips() {
        let pool = test_pool().await;
        let repo = SqliteRepairLogRepo::new(pool.clone());

        let e1 = sample_entry("inv-1");
        let e2 = RepairLogEntry {
            id: 0,
            invoice_id: "inv-2".to_string(),
            invoice_number: "INV-000002".to_string(),
            action: "skipped".to_string(),
            reason: Some("draft mismatch".to_string()),
            entry_id: None,
            backup_path: "/tmp/ledger-repair-backup-test.db".to_string(),
            created_at: "2026-12-24T20:01:00Z".to_string(),
        };

        repo.insert(&e1).await.expect("insert e1");
        repo.insert(&e2).await.expect("insert e2");

        let rows = repo.list_all().await.expect("list all");
        assert_eq!(rows.len(), 2);
        // newest first by created_at then id
        assert_eq!(rows[0].invoice_id, "inv-2");
        assert_eq!(rows[0].action, "skipped");
        assert_eq!(rows[1].invoice_id, "inv-1");
        assert_eq!(rows[1].action, "created");
    }

    #[tokio::test]
    async fn insert_assigns_durable_id() {
        let pool = test_pool().await;
        let repo = SqliteRepairLogRepo::new(pool.clone());

        let e = sample_entry("inv-1");
        repo.insert(&e).await.expect("insert");

        let rows = repo.list_all().await.expect("list all");
        assert_eq!(rows.len(), 1);
        assert_eq!(rows[0].id, 1);
        assert_eq!(rows[0].invoice_id, "inv-1");
        assert_eq!(
            rows[0].reason,
            Some("no journal entry references this invoice".to_string())
        );
        assert_eq!(rows[0].entry_id, Some("entry-1".to_string()));
    }

    #[tokio::test]
    async fn list_all_empty_when_no_rows() {
        let pool = test_pool().await;
        let repo = SqliteRepairLogRepo::new(pool.clone());

        let rows = repo.list_all().await.expect("list all");
        assert!(rows.is_empty());
    }
}
