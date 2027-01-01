//! SQLite-backed fiscal period repository.
//!
//! All SQL is parameterized and lives here (never in commands). Implements the
//! [`FiscalPeriodRepository`](crate::application::ports::FiscalPeriodRepository) port.
//! `insert` is an upsert on `id` (`INSERT OR REPLACE`), so callers can re-insert
//! a period to flip `is_current` or refresh `closed_at`/`closed_reason`.

use sqlx::sqlite::SqlitePool;
use sqlx::FromRow;

use crate::application::ports::FiscalPeriodRepository;
use crate::domain::fiscal_period::{FiscalPeriod, PeriodStatus};
use crate::error::AppError;

/// SQLite-backed implementation of [`FiscalPeriodRepository`].
pub struct SqliteFiscalPeriodRepo {
    pool: SqlitePool,
}

impl SqliteFiscalPeriodRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct FiscalPeriodRow {
    id: String,
    start_date: String,
    end_date: String,
    status: String,
    is_current: i64,
    profile_id: String,
    closed_at: Option<String>,
    closed_reason: Option<String>,
    created_at: String,
    updated_at: String,
}

impl From<FiscalPeriodRow> for FiscalPeriod {
    fn from(row: FiscalPeriodRow) -> Self {
        FiscalPeriod {
            id: row.id,
            start_date: row.start_date,
            end_date: row.end_date,
            status: PeriodStatus::from_str(&row.status).expect("stored period status is valid"),
            is_current: row.is_current != 0,
            profile_id: row.profile_id,
            closed_at: row.closed_at,
            closed_reason: row.closed_reason,
            created_at: row.created_at,
            updated_at: row.updated_at,
        }
    }
}

#[allow(async_fn_in_trait)]
impl FiscalPeriodRepository for SqliteFiscalPeriodRepo {
    async fn insert(&self, period: &FiscalPeriod) -> Result<(), AppError> {
        sqlx::query(
            "INSERT OR REPLACE INTO fiscal_periods \
             (id, start_date, end_date, status, is_current, profile_id, \
              closed_at, closed_reason, created_at, updated_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
        )
        .bind(&period.id)
        .bind(&period.start_date)
        .bind(&period.end_date)
        .bind(period.status.as_str())
        .bind(if period.is_current { 1i64 } else { 0i64 })
        .bind(&period.profile_id)
        .bind(&period.closed_at)
        .bind(&period.closed_reason)
        .bind(&period.created_at)
        .bind(&period.updated_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn get_by_id(&self, id: &str) -> Result<Option<FiscalPeriod>, AppError> {
        let row: Option<FiscalPeriodRow> = sqlx::query_as(
            "SELECT id, start_date, end_date, status, is_current, profile_id, \
             closed_at, closed_reason, created_at, updated_at FROM fiscal_periods \
             WHERE id = ?1",
        )
        .bind(id)
        .fetch_optional(&self.pool)
        .await?;
        Ok(row.map(FiscalPeriod::from))
    }

    async fn get_current(&self, profile_id: &str) -> Result<Option<FiscalPeriod>, AppError> {
        let row: Option<FiscalPeriodRow> = sqlx::query_as(
            "SELECT id, start_date, end_date, status, is_current, profile_id, \
             closed_at, closed_reason, created_at, updated_at FROM fiscal_periods \
             WHERE profile_id = ?1 AND is_current = 1 \
             ORDER BY start_date DESC, id DESC LIMIT 1",
        )
        .bind(profile_id)
        .fetch_optional(&self.pool)
        .await?;
        Ok(row.map(FiscalPeriod::from))
    }

    async fn get_all(&self, profile_id: &str) -> Result<Vec<FiscalPeriod>, AppError> {
        let rows: Vec<FiscalPeriodRow> = sqlx::query_as(
            "SELECT id, start_date, end_date, status, is_current, profile_id, \
             closed_at, closed_reason, created_at, updated_at FROM fiscal_periods \
             WHERE profile_id = ?1 \
             ORDER BY start_date DESC, id DESC",
        )
        .bind(profile_id)
        .fetch_all(&self.pool)
        .await?;
        Ok(rows.into_iter().map(FiscalPeriod::from).collect())
    }

    async fn update_status(&self, id: &str, status: &str) -> Result<(), AppError> {
        let now = chrono::Utc::now().to_rfc3339();
        sqlx::query("UPDATE fiscal_periods SET status = ?2, updated_at = ?3 WHERE id = ?1")
            .bind(id)
            .bind(status)
            .bind(&now)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    async fn is_date_allowed(&self, profile_id: &str, date: &str) -> Result<bool, AppError> {
        let row: Option<(i64,)> = sqlx::query_as(
            "SELECT 1 FROM fiscal_periods \
             WHERE profile_id = ?1 AND status = 'open' \
               AND start_date <= ?2 AND end_date >= ?2 \
             LIMIT 1",
        )
        .bind(profile_id)
        .bind(date)
        .fetch_optional(&self.pool)
        .await?;
        Ok(row.is_some())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::fiscal_period::PeriodStatus;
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

        // Seed a user so profile_id FK (users(id)) is satisfied.
        sqlx::query("INSERT INTO users (id, phone, full_name) VALUES (?1, ?2, ?3)")
            .bind("user-1")
            .bind("+989120000000")
            .bind("Test User 1")
            .execute(&pool)
            .await
            .expect("seed user 1");

        pool
    }

    #[tokio::test]
    async fn insert_then_get_by_id_round_trips() {
        let pool = test_pool().await;
        let repo = SqliteFiscalPeriodRepo::new(pool.clone());
        let period = FiscalPeriod {
            id: "p-1".to_string(),
            start_date: "2026-03-21".to_string(),
            end_date: "2027-03-20".to_string(),
            status: PeriodStatus::Open,
            is_current: true,
            profile_id: "user-1".to_string(),
            closed_at: None,
            closed_reason: None,
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        };
        repo.insert(&period).await.expect("insert");
        let got = repo.get_by_id("p-1").await.expect("get").expect("some");
        assert_eq!(got.start_date, "2026-03-21");
        assert_eq!(got.end_date, "2027-03-20");
        assert_eq!(got.status, PeriodStatus::Open);
        assert!(got.is_current);
    }

    #[tokio::test]
    async fn insert_is_upsert_on_id() {
        let pool = test_pool().await;
        let repo = SqliteFiscalPeriodRepo::new(pool.clone());
        let base = FiscalPeriod {
            id: "p-1".to_string(),
            start_date: "2026-03-21".to_string(),
            end_date: "2027-03-20".to_string(),
            status: PeriodStatus::Open,
            is_current: true,
            profile_id: "user-1".to_string(),
            closed_at: None,
            closed_reason: None,
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        };
        repo.insert(&base).await.expect("insert 1");
        let mut updated = base.clone();
        updated.status = PeriodStatus::Closed;
        repo.insert(&updated).await.expect("insert 2 (upsert)");
        let all = repo.get_all("user-1").await.expect("all");
        assert_eq!(all.len(), 1);
        assert_eq!(all[0].status, PeriodStatus::Closed);
    }

    #[tokio::test]
    async fn get_current_returns_is_current_period() {
        let pool = test_pool().await;
        let repo = SqliteFiscalPeriodRepo::new(pool.clone());
        repo.insert(&FiscalPeriod {
            id: "p-old".to_string(),
            start_date: "2025-03-21".to_string(),
            end_date: "2026-03-20".to_string(),
            status: PeriodStatus::Closed,
            is_current: false,
            profile_id: "user-1".to_string(),
            closed_at: None,
            closed_reason: None,
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        })
        .await
        .expect("insert old");
        repo.insert(&FiscalPeriod {
            id: "p-new".to_string(),
            start_date: "2026-03-21".to_string(),
            end_date: "2027-03-20".to_string(),
            status: PeriodStatus::Open,
            is_current: true,
            profile_id: "user-1".to_string(),
            closed_at: None,
            closed_reason: None,
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        })
        .await
        .expect("insert new");
        let cur = repo
            .get_current("user-1")
            .await
            .expect("current")
            .expect("some");
        assert_eq!(cur.id, "p-new");
        assert!(cur.is_current);
    }

    #[tokio::test]
    async fn update_status_transitions() {
        let pool = test_pool().await;
        let repo = SqliteFiscalPeriodRepo::new(pool.clone());
        repo.insert(&FiscalPeriod {
            id: "p-1".to_string(),
            start_date: "2026-03-21".to_string(),
            end_date: "2027-03-20".to_string(),
            status: PeriodStatus::Open,
            is_current: true,
            profile_id: "user-1".to_string(),
            closed_at: None,
            closed_reason: None,
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        })
        .await
        .expect("insert");
        repo.update_status("p-1", "closed")
            .await
            .expect("update status");
        let got = repo.get_by_id("p-1").await.expect("get").expect("some");
        assert_eq!(got.status, PeriodStatus::Closed);
    }

    #[tokio::test]
    async fn is_date_allowed_open_true_closed_false() {
        let pool = test_pool().await;
        let repo = SqliteFiscalPeriodRepo::new(pool.clone());
        repo.insert(&FiscalPeriod {
            id: "p-1".to_string(),
            start_date: "2026-03-21".to_string(),
            end_date: "2027-03-20".to_string(),
            status: PeriodStatus::Open,
            is_current: true,
            profile_id: "user-1".to_string(),
            closed_at: None,
            closed_reason: None,
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        })
        .await
        .expect("insert open");
        assert!(repo
            .is_date_allowed("user-1", "2026-06-21")
            .await
            .expect("allowed"));
        assert!(!repo
            .is_date_allowed("user-1", "2025-06-21")
            .await
            .expect("before"));
        repo.update_status("p-1", "closed").await.expect("close");
        assert!(!repo
            .is_date_allowed("user-1", "2026-06-21")
            .await
            .expect("closed not allowed"));
    }

    #[tokio::test]
    async fn get_all_scoped_by_profile() {
        let pool = test_pool().await;
        let repo = SqliteFiscalPeriodRepo::new(pool.clone());
        repo.insert(&FiscalPeriod {
            id: "p-1".to_string(),
            start_date: "2026-03-21".to_string(),
            end_date: "2027-03-20".to_string(),
            status: PeriodStatus::Open,
            is_current: true,
            profile_id: "user-1".to_string(),
            closed_at: None,
            closed_reason: None,
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        })
        .await
        .expect("insert user1");
        repo.insert(&FiscalPeriod {
            id: "p-2".to_string(),
            start_date: "2026-03-21".to_string(),
            end_date: "2027-03-20".to_string(),
            status: PeriodStatus::Open,
            is_current: true,
            profile_id: "user-2".to_string(),
            closed_at: None,
            closed_reason: None,
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        })
        .await
        .expect("insert user2");
        let all = repo.get_all("user-1").await.expect("all user1");
        assert_eq!(all.len(), 1);
        assert_eq!(all[0].profile_id, "user-1");
    }

    #[tokio::test]
    async fn get_missing_returns_none() {
        let pool = test_pool().await;
        let repo = SqliteFiscalPeriodRepo::new(pool);
        assert!(repo.get_by_id("nope").await.expect("get").is_none());
    }
}
