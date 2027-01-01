use sqlx::sqlite::SqlitePool;
use sqlx::FromRow;

use crate::application::ports::FxRepository;
use crate::domain::fx::{rate_to_micro, ExchangeRate};
use crate::error::AppError;

/// SQLite-backed exchange-rate repository (FX management).
///
/// All SQL is parameterized and lives here (never in commands). The upsert is keyed on the
/// `UNIQUE(base_currency, target_currency, rate_date, source, rate_type)` constraint so a
/// repeated `set_exchange_rate` updates the existing row instead of inserting a duplicate.
pub struct SqliteFxRepo {
    pool: SqlitePool,
}

impl SqliteFxRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct ExchangeRateDb {
    base_currency: String,
    target_currency: String,
    rate_date: String,
    rate: i64,
    rate_micro: i64,
    source: String,
    rate_type: String,
}

impl From<ExchangeRateDb> for ExchangeRate {
    fn from(r: ExchangeRateDb) -> Self {
        ExchangeRate {
            base_currency: r.base_currency,
            target_currency: r.target_currency,
            rate_date: r.rate_date,
            rate: r.rate as f64 / 1_000_000.0,
            rate_micro: r.rate_micro,
            source: r.source,
            rate_type: r.rate_type,
        }
    }
}

const UPSERT_SQL: &str = "\
INSERT INTO exchange_rates \
    (id, base_currency, target_currency, rate_date, rate, rate_micro, source, rate_type, created_at) \
VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, datetime('now')) \
ON CONFLICT(base_currency, target_currency, rate_date, source, rate_type) \
DO UPDATE SET rate = excluded.rate, rate_micro = excluded.rate_micro";

// IRR is the functional currency, so it lists first; remaining pairs sort by
// base/target/date ascending.
const LIST_SQL: &str = "\
SELECT base_currency, target_currency, rate_date, rate_micro AS rate, rate_micro, source, rate_type \
FROM exchange_rates \
ORDER BY CASE base_currency WHEN 'IRR' THEN 0 ELSE 1 END, base_currency, target_currency, rate_date";

#[allow(async_fn_in_trait)]
impl FxRepository for SqliteFxRepo {
    async fn upsert_rate(&self, rate: &ExchangeRate) -> Result<(), AppError> {
        // Prefer an explicit rate_micro; otherwise derive it from the decimal rate.
        let rate_micro = if rate.rate_micro != 0 {
            rate.rate_micro
        } else {
            rate_to_micro(rate.rate)
        };

        sqlx::query(UPSERT_SQL)
            .bind(uuid::Uuid::new_v4().to_string())
            .bind(&rate.base_currency)
            .bind(&rate.target_currency)
            .bind(&rate.rate_date)
            .bind(rate.rate)
            .bind(rate_micro)
            .bind(&rate.source)
            .bind(&rate.rate_type)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    async fn list_rates(&self) -> Result<Vec<ExchangeRate>, AppError> {
        let rows: Vec<ExchangeRateDb> = sqlx::query_as(LIST_SQL).fetch_all(&self.pool).await?;
        Ok(rows.into_iter().map(ExchangeRate::from).collect())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

    async fn memory_pool() -> SqlitePool {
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

    fn rate(base: &str, target: &str, date: &str, micro: i64) -> ExchangeRate {
        ExchangeRate {
            base_currency: base.to_string(),
            target_currency: target.to_string(),
            rate_date: date.to_string(),
            rate: micro as f64 / 1_000_000.0,
            rate_micro: micro,
            source: "manual".to_string(),
            rate_type: "manual".to_string(),
        }
    }

    #[sqlx::test]
    async fn upsert_inserts_then_updates_without_duplicates() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        let repo = SqliteFxRepo::new(pool.clone());

        repo.upsert_rate(&rate("IRR", "GBP", "2026-01-01", 42_000_000_000))
            .await
            .unwrap();
        repo.upsert_rate(&rate("IRR", "GBP", "2026-01-01", 43_000_000_000))
            .await
            .unwrap();

        let rows = repo.list_rates().await.unwrap();
        assert_eq!(rows.len(), 1, "upsert must not create duplicates");
        assert_eq!(rows[0].rate_micro, 43_000_000_000);
        Ok(())
    }

    #[sqlx::test]
    async fn list_rates_orders_by_base_target_date() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        let repo = SqliteFxRepo::new(pool.clone());

        repo.upsert_rate(&rate("IRR", "EUR", "2026-02-01", 920_000))
            .await
            .unwrap();
        repo.upsert_rate(&rate("GBP", "IRR", "2026-01-01", 42_000_000_000))
            .await
            .unwrap();

        let rows = repo.list_rates().await.unwrap();
        assert_eq!(rows.len(), 2);
        assert_eq!(rows[0].base_currency, "IRR");
        assert_eq!(rows[1].base_currency, "GBP");
        Ok(())
    }

    #[sqlx::test]
    async fn upsert_derives_rate_micro_from_decimal_when_zero() -> sqlx::Result<()> {
        let pool = memory_pool().await;
        let repo = SqliteFxRepo::new(pool.clone());

        let mut r = rate("GBP", "EUR", "2026-02-01", 0);
        r.rate = 0.92347;
        repo.upsert_rate(&r).await.unwrap();

        let rows = repo.list_rates().await.unwrap();
        assert_eq!(rows[0].rate_micro, 923_470);
        Ok(())
    }
}
