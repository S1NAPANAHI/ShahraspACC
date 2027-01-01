//! SQLite-backed product repository.
//!
//! All SQL is parameterized and lives here (never in commands). Implements the
//! [`ProductRepository`](crate::application::ports::ProductRepository) port.

use std::str::FromStr;

use sqlx::sqlite::SqlitePool;
use sqlx::FromRow;

use crate::application::ports::ProductRepository;
use crate::domain::product::{Product, ProductType};
use crate::error::AppError;

pub struct SqliteProductRepo {
    pool: SqlitePool,
}

impl SqliteProductRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct ProductRow {
    id: String,
    name: String,
    sku: Option<String>,
    category: String,
    sale_price_minor: i64,
    purchase_price_minor: i64,
    currency: String,
    income_account_id: Option<String>,
    expense_account_id: Option<String>,
    description: Option<String>,
    is_active: i32,
    created_at: String,
    updated_at: String,
}

impl TryFrom<ProductRow> for Product {
    type Error = AppError;
    fn try_from(row: ProductRow) -> Result<Self, Self::Error> {
        let category = ProductType::from_str(&row.category).map_err(|_| {
            AppError::InvalidInput(format!("unknown product category: {}", row.category))
        })?;
        Ok(Product {
            id: row.id,
            name: row.name,
            sku: row.sku,
            category,
            sale_price_minor: row.sale_price_minor,
            purchase_price_minor: row.purchase_price_minor,
            currency: row.currency,
            income_account_id: row.income_account_id,
            expense_account_id: row.expense_account_id,
            description: row.description,
            is_active: row.is_active != 0,
            created_at: row.created_at,
            updated_at: row.updated_at,
        })
    }
}

const PRODUCT_COLUMNS: &str = "id, name, sku, category, sale_price_minor, purchase_price_minor, \
    currency, income_account_id, expense_account_id, description, is_active, created_at, updated_at";

#[allow(async_fn_in_trait)]
impl ProductRepository for SqliteProductRepo {
    async fn list_all(&self) -> Result<Vec<Product>, AppError> {
        let rows: Vec<ProductRow> = sqlx::query_as(&format!(
            "SELECT {PRODUCT_COLUMNS} FROM products ORDER BY created_at DESC, id DESC"
        ))
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter().map(Product::try_from).collect()
    }

    async fn get(&self, id: &str) -> Result<Option<Product>, AppError> {
        let row: Option<ProductRow> = sqlx::query_as(&format!(
            "SELECT {PRODUCT_COLUMNS} FROM products WHERE id = ?1"
        ))
        .bind(id)
        .fetch_optional(&self.pool)
        .await?;
        row.map(Product::try_from).transpose()
    }

    async fn insert(&self, product: &Product) -> Result<(), AppError> {
        sqlx::query(
            "INSERT INTO products (id, name, sku, category, sale_price_minor, \
             purchase_price_minor, currency, income_account_id, expense_account_id, \
             description, is_active, created_at, updated_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)",
        )
        .bind(&product.id)
        .bind(&product.name)
        .bind(&product.sku)
        .bind(product.category.as_str())
        .bind(product.sale_price_minor)
        .bind(product.purchase_price_minor)
        .bind(&product.currency)
        .bind(&product.income_account_id)
        .bind(&product.expense_account_id)
        .bind(&product.description)
        .bind(product.is_active as i32)
        .bind(&product.created_at)
        .bind(&product.updated_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn update(&self, product: &Product) -> Result<(), AppError> {
        sqlx::query(
            "UPDATE products SET name = ?2, sku = ?3, category = ?4, \
             sale_price_minor = ?5, purchase_price_minor = ?6, currency = ?7, \
             income_account_id = ?8, expense_account_id = ?9, description = ?10, \
             is_active = ?11, updated_at = ?13 WHERE id = ?1",
        )
        .bind(&product.id)
        .bind(&product.name)
        .bind(&product.sku)
        .bind(product.category.as_str())
        .bind(product.sale_price_minor)
        .bind(product.purchase_price_minor)
        .bind(&product.currency)
        .bind(&product.income_account_id)
        .bind(&product.expense_account_id)
        .bind(&product.description)
        .bind(product.is_active as i32)
        .bind(&product.created_at)
        .bind(&product.updated_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn delete(&self, id: &str) -> Result<(), AppError> {
        sqlx::query("DELETE FROM products WHERE id = ?1")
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

    fn product(id: &str) -> Product {
        Product {
            id: id.to_string(),
            name: "test product".to_string(),
            sku: Some("SKU-1".to_string()),
            category: ProductType::Goods,
            sale_price_minor: 1000,
            purchase_price_minor: 800,
            currency: "IRR".to_string(),
            income_account_id: None,
            expense_account_id: None,
            description: None,
            is_active: true,
            created_at: "2026-12-05T00:00:00Z".to_string(),
            updated_at: "2026-12-05T00:00:00Z".to_string(),
        }
    }

    #[tokio::test]
    async fn insert_then_get_round_trips() {
        let pool = test_pool().await;
        let repo = SqliteProductRepo::new(pool.clone());
        let p = product("p1");
        repo.insert(&p).await.expect("insert");
        let got = repo.get("p1").await.expect("get").expect("some");
        assert_eq!(got.id, "p1");
        assert_eq!(got.name, "test product");
        assert_eq!(got.currency, "IRR");
    }

    #[tokio::test]
    async fn get_missing_returns_none() {
        let pool = test_pool().await;
        let repo = SqliteProductRepo::new(pool);
        assert!(repo.get("nope").await.expect("get").is_none());
    }

    #[tokio::test]
    async fn list_all_returns_inserted_newest_first() {
        let pool = test_pool().await;
        let repo = SqliteProductRepo::new(pool.clone());
        repo.insert(&product("p1")).await.expect("insert p1");
        repo.insert(&product("p2")).await.expect("insert p2");
        let all = repo.list_all().await.expect("list");
        assert_eq!(all.len(), 2);
        assert_eq!(all[0].id, "p2");
    }

    #[tokio::test]
    async fn update_product_changes_fields() {
        let pool = test_pool().await;
        let repo = SqliteProductRepo::new(pool.clone());
        repo.insert(&product("p1")).await.expect("insert");
        let mut updated = product("p1");
        updated.name = "renamed".to_string();
        updated.description = Some("notes".to_string());
        repo.update(&updated).await.expect("update");
        let got = repo.get("p1").await.expect("get").expect("some");
        assert_eq!(got.name, "renamed");
        assert_eq!(got.description, Some("notes".to_string()));
    }

    #[tokio::test]
    async fn delete_product_removes() {
        let pool = test_pool().await;
        let repo = SqliteProductRepo::new(pool.clone());
        repo.insert(&product("p1")).await.expect("insert");
        repo.delete("p1").await.expect("delete");
        assert!(repo.get("p1").await.expect("get").is_none());
    }
}
