//! SQLite-backed settings repository.
//!
//! All SQL is parameterized and lives here (never in commands). Implements the
//! [`SettingsRepository`](crate::application::ports::SettingsRepository) port.

use sqlx::sqlite::SqlitePool;
use sqlx::FromRow;

use crate::application::ports::SettingsRepository;
use crate::domain::settings::Setting;
use crate::error::AppError;

/// SQLite-backed implementation of [`SettingsRepository`].
pub struct SqliteSettingsRepo {
    pool: SqlitePool,
}

impl SqliteSettingsRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct SettingRow {
    key: String,
    value: String,
    profile_id: String,
    updated_at: String,
}

impl From<SettingRow> for Setting {
    fn from(row: SettingRow) -> Self {
        Setting {
            key: row.key,
            value: row.value,
            profile_id: row.profile_id,
            updated_at: row.updated_at,
        }
    }
}

#[allow(async_fn_in_trait)]
impl SettingsRepository for SqliteSettingsRepo {
    async fn upsert(&self, key: &str, value: &str, profile_id: &str) -> Result<Setting, AppError> {
        let now = chrono::Utc::now().to_rfc3339();
        // idempotent upsert: insert or replace on (key, profile_id) PK
        sqlx::query(
            "INSERT INTO settings (key, value, profile_id, updated_at) \
             VALUES (?1, ?2, ?3, ?4) \
             ON CONFLICT(key, profile_id) DO UPDATE SET \
               value = excluded.value, updated_at = excluded.updated_at",
        )
        .bind(key)
        .bind(value)
        .bind(profile_id)
        .bind(&now)
        .execute(&self.pool)
        .await?;
        Ok(Setting {
            key: key.to_string(),
            value: value.to_string(),
            profile_id: profile_id.to_string(),
            updated_at: now,
        })
    }

    async fn get(&self, key: &str, profile_id: &str) -> Result<Option<Setting>, AppError> {
        let row: Option<SettingRow> = sqlx::query_as(
            "SELECT key, value, profile_id, updated_at FROM settings \
             WHERE key = ?1 AND profile_id = ?2",
        )
        .bind(key)
        .bind(profile_id)
        .fetch_optional(&self.pool)
        .await?;
        Ok(row.map(Setting::from))
    }

    async fn list(
        &self,
        profile_id: &str,
        section: Option<&str>,
    ) -> Result<Vec<Setting>, AppError> {
        let rows: Vec<SettingRow> = match section {
            Some(prefix) => {
                let like = format!("{}%", prefix);
                sqlx::query_as(
                    "SELECT key, value, profile_id, updated_at FROM settings \
                     WHERE profile_id = ?1 AND key LIKE ?2 \
                     ORDER BY key",
                )
                .bind(profile_id)
                .bind(like)
                .fetch_all(&self.pool)
                .await?
            }
            None => {
                sqlx::query_as(
                    "SELECT key, value, profile_id, updated_at FROM settings \
                     WHERE profile_id = ?1 \
                     ORDER BY key",
                )
                .bind(profile_id)
                .fetch_all(&self.pool)
                .await?
            }
        };
        Ok(rows.into_iter().map(Setting::from).collect())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

    async fn test_pool() -> SqlitePool {
        // In-memory DB is per-connection; a single never-reaped connection keeps
        // the schema alive for the whole test.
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

        // Seed users so settings FK (profile_id -> users.id) is satisfied.
        sqlx::query("INSERT INTO users (id, phone, full_name) VALUES (?1, ?2, ?3)")
            .bind("user-1")
            .bind("+989120000000")
            .bind("Test User 1")
            .execute(&pool)
            .await
            .expect("seed user 1");
        sqlx::query("INSERT INTO users (id, phone, full_name) VALUES (?1, ?2, ?3)")
            .bind("user-2")
            .bind("+989120000001")
            .bind("Test User 2")
            .execute(&pool)
            .await
            .expect("seed user 2");

        pool
    }

    #[tokio::test]
    async fn upsert_then_get_round_trips() {
        let pool = test_pool().await;
        let repo = SqliteSettingsRepo::new(pool.clone());
        let s = repo
            .upsert("currency-display:canonical", "RIAL", "user-1")
            .await
            .expect("upsert");
        assert_eq!(s.key, "currency-display:canonical");
        assert_eq!(s.value, "RIAL");
        assert_eq!(s.profile_id, "user-1");
        let got = repo
            .get("currency-display:canonical", "user-1")
            .await
            .expect("get")
            .expect("some");
        assert_eq!(got.value, "RIAL");
    }

    #[tokio::test]
    async fn upsert_updates_existing_and_sets_updated_at() {
        let pool = test_pool().await;
        let repo = SqliteSettingsRepo::new(pool.clone());
        repo.upsert("k1", "v1", "user-1").await.expect("upsert 1");
        repo.upsert("k1", "v2", "user-1").await.expect("upsert 2");
        let all = repo.list("user-1", None).await.expect("list");
        assert_eq!(all.len(), 1);
        assert_eq!(all[0].value, "v2");
        assert!(!all[0].updated_at.is_empty());
    }

    #[tokio::test]
    async fn list_filters_by_section_prefix() {
        let pool = test_pool().await;
        let repo = SqliteSettingsRepo::new(pool.clone());
        repo.upsert("currency-display:canonical", "RIAL", "user-1")
            .await
            .expect("upsert a");
        repo.upsert("currency-display:symbol", "﷼", "user-1")
            .await
            .expect("upsert b");
        repo.upsert("fiscal:year_start", "03-21", "user-1")
            .await
            .expect("upsert c");
        repo.upsert("currency-display:canonical", "TOMAN", "user-2")
            .await
            .expect("upsert d");

        let got = repo
            .list("user-1", Some("currency-display:"))
            .await
            .expect("list section");
        assert_eq!(got.len(), 2);
        assert!(got.iter().all(|s| s.key.starts_with("currency-display:")));
    }

    #[tokio::test]
    async fn list_is_scoped_by_profile() {
        let pool = test_pool().await;
        let repo = SqliteSettingsRepo::new(pool.clone());
        repo.upsert("k1", "v1", "user-1")
            .await
            .expect("upsert user1");
        repo.upsert("k1", "v2", "user-2")
            .await
            .expect("upsert user2");
        let got = repo.list("user-1", None).await.expect("list user1");
        assert_eq!(got.len(), 1);
        assert_eq!(got[0].profile_id, "user-1");
    }

    #[tokio::test]
    async fn get_missing_returns_none() {
        let pool = test_pool().await;
        let repo = SqliteSettingsRepo::new(pool);
        assert!(repo.get("nope", "user-1").await.expect("get").is_none());
    }
}
