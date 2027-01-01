//! SQLite-backed cheque repository.
//!
//! All SQL is parameterized and lives here (never in commands). Implements the
//! [`ChequeRepository`](crate::application::ports::ChequeRepository) port.

use sqlx::sqlite::SqlitePool;
use sqlx::FromRow;
use std::str::FromStr;

use crate::application::ports::ChequeRepository;
use crate::domain::cheque::{Cheque, ChequeStatus};
use crate::error::AppError;

/// SQLite-backed implementation of [`ChequeRepository`].
pub struct SqliteChequeRepo {
    pool: SqlitePool,
}

impl SqliteChequeRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct ChequeRow {
    id: String,
    cheque_number: String,
    direction: String,
    party: String,
    bank: String,
    account_number: String,
    amount_minor: i64,
    currency: String,
    issue_date: String,
    due_date: String,
    status: String,
    description: Option<String>,
    created_at: String,
    updated_at: String,
}

impl TryFrom<ChequeRow> for Cheque {
    type Error = AppError;

    fn try_from(row: ChequeRow) -> Result<Self, Self::Error> {
        let status = ChequeStatus::from_str(&row.status).map_err(|_| {
            AppError::InvalidInput(format!("unknown cheque status: {}", row.status))
        })?;

        Ok(Cheque {
            id: row.id,
            cheque_number: row.cheque_number,
            direction: row.direction,
            party: row.party,
            bank: row.bank,
            account_number: row.account_number,
            amount_minor: row.amount_minor,
            currency: row.currency,
            issue_date: row.issue_date,
            due_date: row.due_date,
            status,
            description: row.description,
            created_at: row.created_at,
            updated_at: row.updated_at,
        })
    }
}

const CHEQUE_COLUMNS: &str = "id, cheque_number, direction, party, bank, account_number, \
    amount_minor, currency, issue_date, due_date, status, description, \
    created_at, updated_at";

#[allow(async_fn_in_trait)]
impl ChequeRepository for SqliteChequeRepo {
    async fn list_all(&self) -> Result<Vec<Cheque>, AppError> {
        let rows: Vec<ChequeRow> = sqlx::query_as(&format!(
            "SELECT {CHEQUE_COLUMNS} FROM cheques ORDER BY issue_date DESC, id DESC"
        ))
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter().map(Cheque::try_from).collect()
    }

    async fn get(&self, id: &str) -> Result<Option<Cheque>, AppError> {
        let row: Option<ChequeRow> = sqlx::query_as(&format!(
            "SELECT {CHEQUE_COLUMNS} FROM cheques WHERE id = ?1"
        ))
        .bind(id)
        .fetch_optional(&self.pool)
        .await?;
        row.map(Cheque::try_from).transpose()
    }

    async fn insert(&self, cheque: &Cheque) -> Result<(), AppError> {
        sqlx::query(
            "INSERT INTO cheques (id, cheque_number, direction, party, bank, account_number, \
             amount_minor, currency, issue_date, due_date, status, description, \
             created_at, updated_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)",
        )
        .bind(&cheque.id)
        .bind(&cheque.cheque_number)
        .bind(&cheque.direction)
        .bind(&cheque.party)
        .bind(&cheque.bank)
        .bind(&cheque.account_number)
        .bind(cheque.amount_minor)
        .bind(&cheque.currency)
        .bind(&cheque.issue_date)
        .bind(&cheque.due_date)
        .bind(cheque.status.as_str())
        .bind(&cheque.description)
        .bind(&cheque.created_at)
        .bind(&cheque.updated_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn update(&self, cheque: &Cheque) -> Result<(), AppError> {
        sqlx::query(
            "UPDATE cheques SET \
             cheque_number = ?2, direction = ?3, party = ?4, bank = ?5, account_number = ?6, \
             amount_minor = ?7, currency = ?8, issue_date = ?9, due_date = ?10, status = ?11, \
             description = ?12, updated_at = ?14 \
             WHERE id = ?1",
        )
        .bind(&cheque.id)
        .bind(&cheque.cheque_number)
        .bind(&cheque.direction)
        .bind(&cheque.party)
        .bind(&cheque.bank)
        .bind(&cheque.account_number)
        .bind(cheque.amount_minor)
        .bind(&cheque.currency)
        .bind(&cheque.issue_date)
        .bind(&cheque.due_date)
        .bind(cheque.status.as_str())
        .bind(&cheque.description)
        .bind(&cheque.created_at)
        .bind(&cheque.updated_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn delete(&self, id: &str) -> Result<(), AppError> {
        sqlx::query("DELETE FROM cheques WHERE id = ?1")
            .bind(id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

    async fn test_pool() -> SqlitePool {
        // In-memory DB is per-connection; a single never-reaped connection keeps
        // the schema alive for the whole test (see sqlx issues #2510 / #1647).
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

    fn cheque(id: &str) -> Cheque {
        Cheque {
            id: id.to_string(),
            cheque_number: "123456".to_string(),
            direction: "receivable".to_string(),
            party: "Acme".to_string(),
            bank: "Bank".to_string(),
            account_number: "IR123".to_string(),
            amount_minor: 1000,
            currency: "IRR".to_string(),
            issue_date: "2026-12-05".to_string(),
            due_date: "2026-12-20".to_string(),
            status: ChequeStatus::Issued,
            description: Some("pens".to_string()),
            created_at: "2026-12-05T00:00:00Z".to_string(),
            updated_at: "2026-12-05T00:00:00Z".to_string(),
        }
    }

    #[tokio::test]
    async fn insert_then_get_round_trips() {
        let pool = test_pool().await;
        let repo = SqliteChequeRepo::new(pool.clone());
        let cheq = cheque("c1");
        repo.insert(&cheq).await.expect("insert");
        let got = repo.get("c1").await.expect("get").expect("some");
        assert_eq!(got.id, "c1");
        assert_eq!(got.amount_minor, 1000);
        assert_eq!(got.currency, "IRR");
        assert_eq!(got.status, ChequeStatus::Issued);
    }

    #[tokio::test]
    async fn get_missing_returns_none() {
        let pool = test_pool().await;
        let repo = SqliteChequeRepo::new(pool);
        assert!(repo.get("nope").await.expect("get").is_none());
    }

    #[tokio::test]
    async fn list_all_returns_inserted_newest_first() {
        let pool = test_pool().await;
        let repo = SqliteChequeRepo::new(pool.clone());
        repo.insert(&cheque("c1")).await.expect("insert c1");
        repo.insert(&cheque("c2")).await.expect("insert c2");
        let all = repo.list_all().await.expect("list");
        assert_eq!(all.len(), 2);
        assert_eq!(all[0].id, "c2");
    }

    #[tokio::test]
    async fn update_changes_fields() {
        let pool = test_pool().await;
        let repo = SqliteChequeRepo::new(pool.clone());
        repo.insert(&cheque("c1")).await.expect("insert");
        let mut updated = cheque("c1");
        updated.party = "Supplies".to_string();
        updated.amount_minor = 2000;
        updated.status = ChequeStatus::Deposited;
        repo.update(&updated).await.expect("update");
        let got = repo.get("c1").await.expect("get").expect("some");
        assert_eq!(got.party, "Supplies");
        assert_eq!(got.amount_minor, 2000);
        assert_eq!(got.status, ChequeStatus::Deposited);
    }

    #[tokio::test]
    async fn delete_removes() {
        let pool = test_pool().await;
        let repo = SqliteChequeRepo::new(pool.clone());
        repo.insert(&cheque("c1")).await.expect("insert");
        repo.delete("c1").await.expect("delete");
        assert!(repo.get("c1").await.expect("get").is_none());
    }
}
