//! SQLite-backed payment method repository.
//!
//! All SQL is parameterized and lives here (never in commands). Implements the
//! [`PaymentMethodRepository`](crate::application::ports::PaymentMethodRepository) port.

use sqlx::sqlite::SqlitePool;
use sqlx::FromRow;

use crate::application::ports::PaymentMethodRepository;
use crate::domain::payment_method::PaymentMethod;
use crate::error::AppError;

/// SQLite-backed implementation of [`PaymentMethodRepository`].
pub struct SqlitePaymentMethodRepo {
    pool: SqlitePool,
}

impl SqlitePaymentMethodRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct PaymentMethodRow {
    id: String,
    name: String,
    method_type: String,
    is_active: i32,
    is_default: i32,
    profile_id: String,
    created_at: String,
    updated_at: String,
}

impl From<PaymentMethodRow> for PaymentMethod {
    fn from(row: PaymentMethodRow) -> Self {
        PaymentMethod {
            id: row.id,
            name: row.name,
            method_type: crate::domain::payment_method::PaymentMethodType::from_str(
                &row.method_type,
            )
            .expect("stored method_type is valid"),
            is_active: row.is_active != 0,
            is_default: row.is_default != 0,
            profile_id: row.profile_id,
            created_at: row.created_at,
            updated_at: row.updated_at,
        }
    }
}

#[allow(async_fn_in_trait)]
impl PaymentMethodRepository for SqlitePaymentMethodRepo {
    async fn insert(&self, method: &PaymentMethod) -> Result<(), AppError> {
        let now = chrono::Utc::now().to_rfc3339();
        sqlx::query(
            "INSERT INTO payment_methods (id, name, method_type, is_active, is_default, profile_id, created_at, updated_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        )
        .bind(&method.id)
        .bind(&method.name)
        .bind(method.method_type.as_str())
        .bind(method.is_active as i32)
        .bind(method.is_default as i32)
        .bind(&method.profile_id)
        .bind(&now)
        .bind(&now)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn get(&self, id: &str) -> Result<Option<PaymentMethod>, AppError> {
        let row: Option<PaymentMethodRow> = sqlx::query_as(
            "SELECT id, name, method_type, is_active, is_default, profile_id, created_at, updated_at FROM payment_methods WHERE id = ?1",
        )
        .bind(id)
        .fetch_optional(&self.pool)
        .await?;
        Ok(row.map(PaymentMethod::from))
    }

    async fn list_all(&self, profile_id: &str) -> Result<Vec<PaymentMethod>, AppError> {
        let rows: Vec<PaymentMethodRow> = sqlx::query_as(
            "SELECT id, name, method_type, is_active, is_default, profile_id, created_at, updated_at FROM payment_methods WHERE profile_id = ?1 ORDER BY created_at, id",
        )
        .bind(profile_id)
        .fetch_all(&self.pool)
        .await?;
        Ok(rows.into_iter().map(PaymentMethod::from).collect())
    }

    async fn update(&self, method: &PaymentMethod) -> Result<(), AppError> {
        let now = chrono::Utc::now().to_rfc3339();
        sqlx::query(
            "UPDATE payment_methods SET name = ?2, method_type = ?3, is_active = ?4, is_default = ?5, updated_at = ?6 WHERE id = ?1",
        )
        .bind(&method.id)
        .bind(&method.name)
        .bind(method.method_type.as_str())
        .bind(method.is_active as i32)
        .bind(method.is_default as i32)
        .bind(&now)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn delete(&self, id: &str) -> Result<(), AppError> {
        sqlx::query("DELETE FROM payment_methods WHERE id = ?1")
            .bind(id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    async fn unset_defaults_of_type(
        &self,
        profile_id: &str,
        method_type: &str,
        except_id: &str,
    ) -> Result<(), AppError> {
        let now = chrono::Utc::now().to_rfc3339();
        sqlx::query(
            "UPDATE payment_methods SET is_default = 0, updated_at = ?4 WHERE profile_id = ?1 AND method_type = ?2 AND id <> ?3 AND is_default = 1",
        )
        .bind(profile_id)
        .bind(method_type)
        .bind(except_id)
        .bind(&now)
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

        pool
    }

    #[tokio::test]
    async fn insert_then_get_round_trips() {
        let pool = test_pool().await;
        let repo = SqlitePaymentMethodRepo::new(pool.clone());
        let method = PaymentMethod {
            id: "m-1".to_string(),
            name: "Cash register".to_string(),
            method_type: crate::domain::payment_method::PaymentMethodType::Cash,
            is_active: true,
            is_default: true,
            profile_id: "user-1".to_string(),
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        };
        repo.insert(&method).await.expect("insert");
        let got = repo.get("m-1").await.expect("get").expect("some");
        assert_eq!(got.name, "Cash register");
        assert!(got.is_default);
    }

    #[tokio::test]
    async fn list_all_scoped_by_profile() {
        let pool = test_pool().await;
        let repo = SqlitePaymentMethodRepo::new(pool.clone());
        repo.insert(&PaymentMethod {
            id: "m-1".to_string(),
            name: "Cash".to_string(),
            method_type: crate::domain::payment_method::PaymentMethodType::Cash,
            is_active: true,
            is_default: false,
            profile_id: "user-1".to_string(),
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        })
        .await
        .expect("insert u1");
        repo.insert(&PaymentMethod {
            id: "m-2".to_string(),
            name: "Cash".to_string(),
            method_type: crate::domain::payment_method::PaymentMethodType::Cash,
            is_active: true,
            is_default: false,
            profile_id: "user-2".to_string(),
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        })
        .await
        .expect("insert u2");
        let got = repo.list_all("user-1").await.expect("list u1");
        assert_eq!(got.len(), 1);
        assert_eq!(got[0].profile_id, "user-1");
    }

    #[tokio::test]
    async fn update_replaces_fields() {
        let pool = test_pool().await;
        let repo = SqlitePaymentMethodRepo::new(pool.clone());
        repo.insert(&PaymentMethod {
            id: "m-1".to_string(),
            name: "Old".to_string(),
            method_type: crate::domain::payment_method::PaymentMethodType::Cash,
            is_active: true,
            is_default: false,
            profile_id: "user-1".to_string(),
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        })
        .await
        .expect("insert");
        let mut updated = repo.get("m-1").await.expect("get").expect("some");
        updated.name = "New".to_string();
        updated.is_active = false;
        repo.update(&updated).await.expect("update");
        let got = repo.get("m-1").await.expect("get").expect("some");
        assert_eq!(got.name, "New");
        assert!(!got.is_active);
    }

    #[tokio::test]
    async fn delete_removes() {
        let pool = test_pool().await;
        let repo = SqlitePaymentMethodRepo::new(pool.clone());
        repo.insert(&PaymentMethod {
            id: "m-1".to_string(),
            name: "Cash".to_string(),
            method_type: crate::domain::payment_method::PaymentMethodType::Cash,
            is_active: true,
            is_default: false,
            profile_id: "user-1".to_string(),
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        })
        .await
        .expect("insert");
        repo.delete("m-1").await.expect("delete");
        assert!(repo.get("m-1").await.expect("get").is_none());
    }

    #[tokio::test]
    async fn unset_defaults_of_type_enforces_one_default() {
        let pool = test_pool().await;
        let repo = SqlitePaymentMethodRepo::new(pool.clone());
        repo.insert(&PaymentMethod {
            id: "m-1".to_string(),
            name: "POS A".to_string(),
            method_type: crate::domain::payment_method::PaymentMethodType::Pos,
            is_active: true,
            is_default: true,
            profile_id: "user-1".to_string(),
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        })
        .await
        .expect("insert m1");
        repo.insert(&PaymentMethod {
            id: "m-2".to_string(),
            name: "POS B".to_string(),
            method_type: crate::domain::payment_method::PaymentMethodType::Pos,
            is_active: true,
            is_default: true,
            profile_id: "user-1".to_string(),
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        })
        .await
        .expect("insert m2");
        repo.unset_defaults_of_type("user-1", "pos", "m-2")
            .await
            .expect("unset defaults");
        let all = repo.list_all("user-1").await.expect("list");
        let defaults: Vec<_> = all
            .iter()
            .filter(|m| m.method_type.as_str() == "pos" && m.is_default)
            .collect();
        assert_eq!(defaults.len(), 1);
        assert_eq!(defaults[0].id, "m-2");
    }
}
