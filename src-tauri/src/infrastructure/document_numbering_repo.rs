//! SQLite-backed document numbering repository.
//!
//! All SQL is parameterized and lives here (never in commands). Implements the
//! [`DocumentNumberingRepository`](crate::application::ports::DocumentNumberingRepository)
//! port. Atomic allocation uses `INSERT ... ON CONFLICT DO UPDATE ... RETURNING`
//! to increment and return the counter in a single statement.

use sqlx::sqlite::SqlitePool;
use sqlx::FromRow;

use crate::application::ports::DocumentNumberingRepository;
use crate::domain::document_numbering::DocumentNumberingSequence;
use crate::error::AppError;

/// SQLite-backed implementation of [`DocumentNumberingRepository`].
pub struct SqliteDocumentNumberingRepo {
    pool: SqlitePool,
}

impl SqliteDocumentNumberingRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct DocumentNumberSequenceRow {
    id: String,
    document_type: String,
    period_key: String,
    pattern: String,
    last_value: i64,
    prefix: String,
    digits: i64,
    reset_policy: String,
    is_active: i64,
    manual_override_allowed: i64,
    created_at: String,
    updated_at: String,
}

impl From<DocumentNumberSequenceRow> for DocumentNumberingSequence {
    fn from(row: DocumentNumberSequenceRow) -> Self {
        DocumentNumberingSequence {
            id: row.id,
            document_type: row.document_type,
            period_key: row.period_key,
            pattern: row.pattern,
            last_value: row.last_value,
            prefix: row.prefix,
            digits: row.digits as usize,
            reset_policy: row.reset_policy,
            is_active: row.is_active != 0,
            manual_override_allowed: row.manual_override_allowed != 0,
            created_at: row.created_at,
            updated_at: row.updated_at,
        }
    }
}

#[allow(async_fn_in_trait)]
impl DocumentNumberingRepository for SqliteDocumentNumberingRepo {
    async fn upsert_sequence(&self, sequence: &DocumentNumberingSequence) -> Result<(), AppError> {
        let now = chrono::Utc::now().to_rfc3339();
        sqlx::query(
            "INSERT INTO document_number_sequences \
             (id, document_type, period_key, pattern, last_value, prefix, digits, \
              reset_policy, is_active, manual_override_allowed, created_at, updated_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12) \
             ON CONFLICT(document_type, period_key) DO UPDATE SET \
                pattern = excluded.pattern, \
                last_value = excluded.last_value, \
                prefix = excluded.prefix, \
                digits = excluded.digits, \
                reset_policy = excluded.reset_policy, \
                is_active = excluded.is_active, \
                manual_override_allowed = excluded.manual_override_allowed, \
                updated_at = excluded.updated_at",
        )
        .bind(&sequence.id)
        .bind(&sequence.document_type)
        .bind(&sequence.period_key)
        .bind(&sequence.pattern)
        .bind(sequence.last_value)
        .bind(&sequence.prefix)
        .bind(sequence.digits as i64)
        .bind(&sequence.reset_policy)
        .bind(if sequence.is_active { 1i64 } else { 0i64 })
        .bind(if sequence.manual_override_allowed {
            1i64
        } else {
            0i64
        })
        .bind(&sequence.created_at)
        .bind(&now)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn get_sequence(
        &self,
        document_type: &str,
        period_key: &str,
    ) -> Result<Option<DocumentNumberingSequence>, AppError> {
        let row: Option<DocumentNumberSequenceRow> = sqlx::query_as(
            "SELECT id, document_type, period_key, pattern, last_value, prefix, digits, \
             reset_policy, is_active, manual_override_allowed, created_at, updated_at \
             FROM document_number_sequences \
             WHERE document_type = ?1 AND period_key = ?2",
        )
        .bind(document_type)
        .bind(period_key)
        .fetch_optional(&self.pool)
        .await?;
        Ok(row.map(DocumentNumberingSequence::from))
    }

    async fn get_all_sequences(&self) -> Result<Vec<DocumentNumberingSequence>, AppError> {
        let rows: Vec<DocumentNumberSequenceRow> = sqlx::query_as(
            "SELECT id, document_type, period_key, pattern, last_value, prefix, digits, \
             reset_policy, is_active, manual_override_allowed, created_at, updated_at \
             FROM document_number_sequences \
             ORDER BY document_type, period_key",
        )
        .fetch_all(&self.pool)
        .await?;
        Ok(rows
            .into_iter()
            .map(DocumentNumberingSequence::from)
            .collect())
    }

    async fn allocate_number(
        &self,
        document_type: &str,
        period_key: &str,
        sequence: &DocumentNumberingSequence,
    ) -> Result<i64, AppError> {
        let now = chrono::Utc::now().to_rfc3339();
        let new_value: i64 = sqlx::query_scalar(
            "INSERT INTO document_number_sequences \
             (id, document_type, period_key, pattern, last_value, prefix, digits, \
              reset_policy, is_active, manual_override_allowed, created_at, updated_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12) \
             ON CONFLICT(document_type, period_key) DO UPDATE SET \
                last_value = document_number_sequences.last_value + 1, \
                updated_at = excluded.updated_at \
             RETURNING last_value",
        )
        .bind(&sequence.id)
        .bind(document_type)
        .bind(period_key)
        .bind(&sequence.pattern)
        .bind(1i64) // ?5 = first allocation starts at 1
        .bind(&sequence.prefix)
        .bind(sequence.digits as i64)
        .bind(&sequence.reset_policy)
        .bind(if sequence.is_active { 1i64 } else { 0i64 })
        .bind(if sequence.manual_override_allowed {
            1i64
        } else {
            0i64
        })
        .bind(&sequence.created_at)
        .bind(&now)
        .fetch_one(&self.pool)
        .await?;
        Ok(new_value)
    }

    async fn validate_uniqueness(
        &self,
        document_type: &str,
        number: &str,
    ) -> Result<bool, AppError> {
        let rows: Vec<DocumentNumberSequenceRow> = sqlx::query_as(
            "SELECT id, document_type, period_key, pattern, last_value, prefix, digits, \
             reset_policy, is_active, manual_override_allowed, created_at, updated_at \
             FROM document_number_sequences \
             WHERE document_type = ?1",
        )
        .bind(document_type)
        .fetch_all(&self.pool)
        .await?;
        let sequences: Vec<DocumentNumberingSequence> = rows
            .into_iter()
            .map(DocumentNumberingSequence::from)
            .collect();
        // A number is not unique if it belongs to a configured sequence and its
        // sequence value has already been allocated (<= last_value).
        let already_used = sequences.iter().any(|seq| {
            let rest = number.strip_prefix(&seq.prefix).unwrap_or(number);
            rest.split(|c: char| !c.is_ascii_digit()).any(|run| {
                run.len() == seq.digits && run.parse::<i64>().is_ok_and(|v| v <= seq.last_value)
            })
        });
        Ok(!already_used)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::document_numbering::DocumentNumberingSequence;
    use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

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

    fn seq() -> DocumentNumberingSequence {
        DocumentNumberingSequence {
            id: "s-1".to_string(),
            document_type: "invoice".to_string(),
            period_key: "2026-12".to_string(),
            pattern: "{YYYY}-{seq:06}".to_string(),
            last_value: 7,
            prefix: "INV-".to_string(),
            digits: 6,
            reset_policy: "monthly".to_string(),
            is_active: true,
            manual_override_allowed: true,
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        }
    }

    #[tokio::test]
    async fn upsert_then_get_sequence_round_trips() {
        let pool = test_pool().await;
        let repo = SqliteDocumentNumberingRepo::new(pool.clone());
        repo.upsert_sequence(&seq()).await.expect("upsert");
        let got = repo
            .get_sequence("invoice", "2026-12")
            .await
            .expect("get")
            .expect("some");
        assert_eq!(got.last_value, 7);
        assert_eq!(got.prefix, "INV-");
        assert_eq!(got.digits, 6);
    }

    #[tokio::test]
    async fn upsert_is_upsert_on_type_period() {
        let pool = test_pool().await;
        let repo = SqliteDocumentNumberingRepo::new(pool.clone());
        repo.upsert_sequence(&seq()).await.expect("upsert 1");
        let mut updated = seq();
        updated.last_value = 42;
        repo.upsert_sequence(&updated).await.expect("upsert 2");
        let all = repo.get_all_sequences().await.expect("all");
        assert_eq!(all.len(), 1);
        assert_eq!(all[0].last_value, 42);
    }

    #[tokio::test]
    async fn allocate_number_atomic_increments() {
        let pool = test_pool().await;
        let repo = SqliteDocumentNumberingRepo::new(pool.clone());
        repo.upsert_sequence(&seq()).await.expect("upsert");
        let v1 = repo
            .allocate_number("invoice", "2026-12", &seq())
            .await
            .expect("alloc 1");
        assert_eq!(v1, 8);
        let v2 = repo
            .allocate_number("invoice", "2026-12", &seq())
            .await
            .expect("alloc 2");
        assert_eq!(v2, 9);
    }

    #[tokio::test]
    async fn allocate_number_inserts_first_value_one() {
        let pool = test_pool().await;
        let repo = SqliteDocumentNumberingRepo::new(pool.clone());
        // no pre-existing row: INSERT path returns 1
        let v = repo
            .allocate_number("invoice", "2026-12", &seq())
            .await
            .expect("alloc insert");
        assert_eq!(v, 1);
        let got = repo
            .get_sequence("invoice", "2026-12")
            .await
            .expect("get")
            .expect("some");
        assert_eq!(got.last_value, 1);
    }

    #[tokio::test]
    async fn get_missing_sequence_returns_none() {
        let pool = test_pool().await;
        let repo = SqliteDocumentNumberingRepo::new(pool);
        assert!(repo
            .get_sequence("invoice", "2026-12")
            .await
            .expect("get")
            .is_none());
    }

    #[tokio::test]
    async fn validate_uniqueness() {
        let pool = test_pool().await;
        let repo = SqliteDocumentNumberingRepo::new(pool.clone());
        repo.upsert_sequence(&seq()).await.expect("upsert");
        // 000008 > last_value 7 => unique; 000007 <= 7 => not unique
        assert!(repo
            .validate_uniqueness("invoice", "INV-2026-000008")
            .await
            .expect("unique"));
        assert!(!repo
            .validate_uniqueness("invoice", "INV-2026-000007")
            .await
            .expect("not unique"));
    }
}
