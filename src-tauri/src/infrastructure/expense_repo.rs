//! SQLite-backed expense repository.
//!
//! All SQL is parameterized and lives here (never in commands). Implements the
//! [`ExpenseRepository`](crate::application::ports::ExpenseRepository) port.

use sqlx::sqlite::SqlitePool;
use sqlx::FromRow;
use std::str::FromStr;

use crate::application::ports::ExpenseRepository;
use crate::domain::expense::{Expense, ExpenseStatus};
use crate::error::AppError;

/// SQLite-backed implementation of [`ExpenseRepository`].
pub struct SqliteExpenseRepo {
    pool: SqlitePool,
}

impl SqliteExpenseRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct ExpenseRow {
    id: String,
    date: String,
    category: String,
    description: Option<String>,
    amount_minor: i64,
    tax_minor: i64,
    currency: String,
    reference: Option<String>,
    receipt_url: Option<String>,
    receipt_file_name: Option<String>,
    account_id: Option<String>,
    status: String,
    created_at: String,
    updated_at: String,
}

impl TryFrom<ExpenseRow> for Expense {
    type Error = AppError;

    fn try_from(row: ExpenseRow) -> Result<Self, Self::Error> {
        let status = ExpenseStatus::from_str(&row.status).map_err(|_| {
            AppError::InvalidInput(format!("unknown expense status: {}", row.status))
        })?;

        Ok(Expense {
            id: row.id,
            date: row.date,
            category: row.category,
            description: row.description,
            amount_minor: row.amount_minor,
            tax_minor: row.tax_minor,
            currency: row.currency,
            reference: row.reference,
            receipt_url: row.receipt_url,
            receipt_file_name: row.receipt_file_name,
            account_id: row.account_id,
            status,
            created_at: row.created_at,
            updated_at: row.updated_at,
        })
    }
}

const EXPENSE_COLUMNS: &str = "id, date, category, description, amount_minor, tax_minor, \
    currency, reference, receipt_url, receipt_file_name, account_id, status, \
    created_at, updated_at";

#[allow(async_fn_in_trait)]
impl ExpenseRepository for SqliteExpenseRepo {
    async fn list_all(&self) -> Result<Vec<Expense>, AppError> {
        let rows: Vec<ExpenseRow> = sqlx::query_as(&format!(
            "SELECT {EXPENSE_COLUMNS} FROM expenses ORDER BY date DESC, id DESC"
        ))
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter().map(Expense::try_from).collect()
    }

    async fn get(&self, id: &str) -> Result<Option<Expense>, AppError> {
        let row: Option<ExpenseRow> = sqlx::query_as(&format!(
            "SELECT {EXPENSE_COLUMNS} FROM expenses WHERE id = ?1"
        ))
        .bind(id)
        .fetch_optional(&self.pool)
        .await?;
        row.map(Expense::try_from).transpose()
    }

    async fn insert(&self, expense: &Expense) -> Result<(), AppError> {
        sqlx::query(
            "INSERT INTO expenses (id, date, category, description, amount_minor, tax_minor, \
             currency, reference, receipt_url, receipt_file_name, account_id, status, \
             created_at, updated_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)",
        )
        .bind(&expense.id)
        .bind(&expense.date)
        .bind(&expense.category)
        .bind(&expense.description)
        .bind(expense.amount_minor)
        .bind(expense.tax_minor)
        .bind(&expense.currency)
        .bind(&expense.reference)
        .bind(&expense.receipt_url)
        .bind(&expense.receipt_file_name)
        .bind(&expense.account_id)
        .bind(expense.status.as_str())
        .bind(&expense.created_at)
        .bind(&expense.updated_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn update(&self, expense: &Expense) -> Result<(), AppError> {
        sqlx::query(
            "UPDATE expenses SET \
             date = ?2, category = ?3, description = ?4, amount_minor = ?5, tax_minor = ?6, \
             currency = ?7, reference = ?8, receipt_url = ?9, receipt_file_name = ?10, \
             account_id = ?11, status = ?12, updated_at = ?14 \
             WHERE id = ?1",
        )
        .bind(&expense.id)
        .bind(&expense.date)
        .bind(&expense.category)
        .bind(&expense.description)
        .bind(expense.amount_minor)
        .bind(expense.tax_minor)
        .bind(&expense.currency)
        .bind(&expense.reference)
        .bind(&expense.receipt_url)
        .bind(&expense.receipt_file_name)
        .bind(&expense.account_id)
        .bind(expense.status.as_str())
        .bind(&expense.created_at)
        .bind(&expense.updated_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn delete(&self, id: &str) -> Result<(), AppError> {
        sqlx::query("DELETE FROM expenses WHERE id = ?1")
            .bind(id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    async fn attach_receipt(
        &self,
        expense_id: &str,
        file_name: &str,
        data_url: &str,
        updated_at: &str,
    ) -> Result<(), AppError> {
        sqlx::query(
            "UPDATE expenses SET \
             receipt_url = ?2, receipt_file_name = ?3, updated_at = ?4 \
             WHERE id = ?1",
        )
        .bind(expense_id)
        .bind(data_url)
        .bind(file_name)
        .bind(updated_at)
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

        // Seed an account so expense FK (account_id -> accounts.id) is satisfied.
        sqlx::query("INSERT INTO accounts (id, code, name, type, currency, minor_unit_exponent) VALUES (?1, ?2, ?3, ?4, ?5, ?6)")
            .bind("acc-exp")
            .bind("EXP-001")
            .bind("Expense Account")
            .bind("expense")
            .bind("IRR")
            .bind(0i64)
            .execute(&pool)
            .await
            .expect("seed account");

        pool
    }

    fn expense(id: &str) -> Expense {
        Expense {
            id: id.to_string(),
            date: "2026-12-05".to_string(),
            category: "Office".to_string(),
            description: Some("pens".to_string()),
            amount_minor: 1000,
            tax_minor: 100,
            currency: "IRR".to_string(),
            reference: None,
            receipt_url: None,
            receipt_file_name: None,
            account_id: Some("acc-exp".to_string()),
            status: ExpenseStatus::Draft,
            created_at: "2026-12-05T00:00:00Z".to_string(),
            updated_at: "2026-12-05T00:00:00Z".to_string(),
        }
    }

    #[tokio::test]
    async fn insert_then_get_round_trips() {
        let pool = test_pool().await;
        let repo = SqliteExpenseRepo::new(pool.clone());
        let exp = expense("e1");
        repo.insert(&exp).await.expect("insert");
        let got = repo.get("e1").await.expect("get").expect("some");
        assert_eq!(got.id, "e1");
        assert_eq!(got.amount_minor, 1000);
        assert_eq!(got.currency, "IRR");
        assert_eq!(got.status, ExpenseStatus::Draft);
    }

    #[tokio::test]
    async fn get_missing_returns_none() {
        let pool = test_pool().await;
        let repo = SqliteExpenseRepo::new(pool);
        assert!(repo.get("nope").await.expect("get").is_none());
    }

    #[tokio::test]
    async fn list_all_returns_inserted_newest_first() {
        let pool = test_pool().await;
        let repo = SqliteExpenseRepo::new(pool.clone());
        repo.insert(&expense("e1")).await.expect("insert e1");
        repo.insert(&expense("e2")).await.expect("insert e2");
        let all = repo.list_all().await.expect("list");
        assert_eq!(all.len(), 2);
        assert_eq!(all[0].id, "e2");
    }

    #[tokio::test]
    async fn update_changes_fields() {
        let pool = test_pool().await;
        let repo = SqliteExpenseRepo::new(pool.clone());
        repo.insert(&expense("e1")).await.expect("insert");
        let mut updated = expense("e1");
        updated.category = "Supplies".to_string();
        updated.amount_minor = 2000;
        updated.status = ExpenseStatus::Posted;
        repo.update(&updated).await.expect("update");
        let got = repo.get("e1").await.expect("get").expect("some");
        assert_eq!(got.category, "Supplies");
        assert_eq!(got.amount_minor, 2000);
        assert_eq!(got.status, ExpenseStatus::Posted);
    }

    #[tokio::test]
    async fn delete_removes() {
        let pool = test_pool().await;
        let repo = SqliteExpenseRepo::new(pool.clone());
        repo.insert(&expense("e1")).await.expect("insert");
        repo.delete("e1").await.expect("delete");
        assert!(repo.get("e1").await.expect("get").is_none());
    }

    #[tokio::test]
    async fn attach_receipt_stores_url_and_filename() {
        let pool = test_pool().await;
        let repo = SqliteExpenseRepo::new(pool.clone());
        repo.insert(&expense("e1")).await.expect("insert");
        repo.attach_receipt("e1", "receipt.png", "data:image/png;base64,abc", "now")
            .await
            .expect("attach");
        let got = repo.get("e1").await.expect("get").expect("some");
        assert_eq!(
            got.receipt_url.as_deref(),
            Some("data:image/png;base64,abc")
        );
        assert_eq!(got.receipt_file_name.as_deref(), Some("receipt.png"));
    }

    #[tokio::test]
    async fn attach_receipt_unknown_expense_is_noop() {
        let pool = test_pool().await;
        let repo = SqliteExpenseRepo::new(pool);
        // No FK enforcement on receipts; attach to missing id should not panic.
        let result = repo
            .attach_receipt("missing", "f.png", "data:x", "now")
            .await;
        // sqlite `UPDATE ... WHERE id = ?` on absent row affects 0 rows, no error.
        assert!(result.is_ok());
    }
}
