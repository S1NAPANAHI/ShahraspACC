use std::str::FromStr;

use sqlx::sqlite::SqlitePool;
use sqlx::FromRow;

use crate::application::ports::AccountRepository;
use crate::domain::account::{Account, AccountType};
use crate::error::AppError;

/// SQLite-backed implementation of [`AccountRepository`].
pub struct SqliteAccountRepo {
    pool: SqlitePool,
}

impl SqliteAccountRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct AccountRow {
    id: String,
    code: String,
    name: String,
    account_type: String,
    currency: String,
    minor_unit_exponent: i64,
    parent_id: Option<String>,
    created_at: String,
    updated_at: String,
}

impl TryFrom<AccountRow> for Account {
    type Error = AppError;

    fn try_from(row: AccountRow) -> Result<Self, Self::Error> {
        let account_type = AccountType::from_str(&row.account_type).map_err(|_| {
            AppError::InvalidInput(format!("unknown account type: {}", row.account_type))
        })?;

        Ok(Account {
            id: row.id,
            code: row.code,
            name: row.name,
            account_type,
            currency: row.currency,
            minor_unit_exponent: row.minor_unit_exponent,
            parent_id: row.parent_id,
            created_at: row.created_at,
            updated_at: row.updated_at,
        })
    }
}

#[allow(async_fn_in_trait)]
impl AccountRepository for SqliteAccountRepo {
    async fn list_all(&self) -> Result<Vec<Account>, AppError> {
        let rows: Vec<AccountRow> = sqlx::query_as(
            "SELECT id, code, name, type AS account_type, currency, minor_unit_exponent, \
             parent_id, created_at, updated_at FROM accounts ORDER BY code",
        )
        .fetch_all(&self.pool)
        .await?;

        rows.into_iter().map(Account::try_from).collect()
    }

    async fn get_by_ids(&self, ids: &[String]) -> Result<Vec<Account>, AppError> {
        if ids.is_empty() {
            return Ok(Vec::new());
        }

        let mut builder = sqlx::QueryBuilder::new(
            "SELECT id, code, name, type AS account_type, currency, minor_unit_exponent, \
             parent_id, created_at, updated_at FROM accounts WHERE id IN (",
        );
        let mut separated = builder.separated(", ");
        for id in ids {
            separated.push_bind(id.as_str());
        }
        separated.push_unseparated(") ORDER BY code");

        let rows: Vec<AccountRow> = builder.build_query_as().fetch_all(&self.pool).await?;

        rows.into_iter().map(Account::try_from).collect()
    }

    async fn get(&self, id: &str) -> Result<Option<Account>, AppError> {
        let row: Option<AccountRow> = sqlx::query_as(
            "SELECT id, code, name, type AS account_type, currency, minor_unit_exponent,              parent_id, created_at, updated_at FROM accounts WHERE id = ?1",
        )
        .bind(id)
        .fetch_optional(&self.pool)
        .await?;
        row.map(Account::try_from).transpose()
    }

    async fn insert(&self, account: &Account) -> Result<(), AppError> {
        sqlx::query(
            "INSERT INTO accounts (id, code, name, type, currency, minor_unit_exponent,              parent_id, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
        )
        .bind(&account.id)
        .bind(&account.code)
        .bind(&account.name)
        .bind(account.account_type.as_str())
        .bind(&account.currency)
        .bind(account.minor_unit_exponent)
        .bind(&account.parent_id)
        .bind(&account.created_at)
        .bind(&account.updated_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn update(&self, account: &Account) -> Result<(), AppError> {
        sqlx::query(
            "UPDATE accounts SET code = ?2, name = ?3, type = ?4, currency = ?5,              minor_unit_exponent = ?6, parent_id = ?7, updated_at = ?8 WHERE id = ?1",
        )
        .bind(&account.id)
        .bind(&account.code)
        .bind(&account.name)
        .bind(account.account_type.as_str())
        .bind(&account.currency)
        .bind(account.minor_unit_exponent)
        .bind(&account.parent_id)
        .bind(&account.updated_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn delete(&self, id: &str) -> Result<(), AppError> {
        sqlx::query("DELETE FROM accounts WHERE id = ?1")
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
        // In-memory DB is per-connection; a single connection that is never reaped
        // keeps the schema alive for the whole test (see sqlx issues #2510 / #1647).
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

    #[tokio::test]
    async fn list_all_returns_seeded_accounts() {
        let pool = test_pool().await;

        sqlx::query(
            "INSERT INTO accounts (id, code, name, type, currency, minor_unit_exponent) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        )
        .bind("acc-1")
        .bind("1000")
        .bind("Cash")
        .bind("asset")
        .bind("GBP")
        .bind(2)
        .execute(&pool)
        .await
        .expect("insert");

        let repo = SqliteAccountRepo::new(pool);
        let accounts = repo.list_all().await.expect("list");

        assert_eq!(accounts.len(), 1);
        assert_eq!(accounts[0].code, "1000");
        assert_eq!(accounts[0].account_type, AccountType::Asset);
        assert_eq!(accounts[0].minor_unit_exponent, 2);
    }
}
