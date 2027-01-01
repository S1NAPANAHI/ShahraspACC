//! Product use cases.
//!
//! Orchestrates the `ProductRepository` port. Business rules live here; commands
//! are thin adapters that call these functions.

use crate::application::ports::ProductRepository;
use crate::domain::product::{CreateProductInput, Product, ProductType, UpdateProductInput};
use crate::error::AppError;
use chrono::Utc;
use uuid::Uuid;

pub async fn list_products<R: ProductRepository>(repo: &R) -> Result<Vec<Product>, AppError> {
    repo.list_all().await
}

pub async fn get_product<R: ProductRepository>(
    repo: &R,
    id: &str,
) -> Result<Option<Product>, AppError> {
    repo.get(id).await
}

pub async fn create_product<R: ProductRepository>(
    repo: &R,
    input: CreateProductInput,
) -> Result<Product, AppError> {
    input.validate()?;
    let now = Utc::now().to_rfc3339();
    let currency = input.currency();
    let is_active = input.is_active();
    let product = Product {
        id: Uuid::new_v4().to_string(),
        name: input.name,
        sku: input.sku,
        category: input.category,
        sale_price_minor: input.sale_price_minor,
        purchase_price_minor: input.purchase_price_minor,
        currency,
        income_account_id: input.income_account_id,
        expense_account_id: input.expense_account_id,
        description: input.description,
        is_active,
        created_at: now.clone(),
        updated_at: now,
    };
    repo.insert(&product).await?;
    Ok(product)
}

pub async fn update_product<R: ProductRepository>(
    repo: &R,
    input: UpdateProductInput,
) -> Result<Product, AppError> {
    input.validate()?;
    let existing = repo
        .get(&input.id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown product id: {}", input.id)))?;
    let now = Utc::now().to_rfc3339();
    let product = Product {
        id: existing.id,
        name: input.name.unwrap_or(existing.name),
        sku: input.sku.or(existing.sku),
        category: input.category.unwrap_or(existing.category),
        sale_price_minor: input.sale_price_minor.unwrap_or(existing.sale_price_minor),
        purchase_price_minor: input
            .purchase_price_minor
            .unwrap_or(existing.purchase_price_minor),
        currency: input.currency.unwrap_or(existing.currency),
        income_account_id: input.income_account_id.or(existing.income_account_id),
        expense_account_id: input.expense_account_id.or(existing.expense_account_id),
        description: input.description.or(existing.description),
        is_active: input.is_active.unwrap_or(existing.is_active),
        created_at: existing.created_at,
        updated_at: now,
    };
    repo.update(&product).await?;
    Ok(product)
}

pub async fn delete_product<R: ProductRepository>(repo: &R, id: &str) -> Result<(), AppError> {
    repo.get(id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown product id: {id}")))?;
    repo.delete(id).await
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::product::ProductType;

    #[derive(Default, Clone)]
    struct FakeProductRepo {
        products: std::sync::Arc<std::sync::Mutex<Vec<Product>>>,
    }

    impl FakeProductRepo {
        fn with(products: Vec<Product>) -> Self {
            Self {
                products: std::sync::Arc::new(std::sync::Mutex::new(products)),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl ProductRepository for FakeProductRepo {
        async fn list_all(&self) -> Result<Vec<Product>, AppError> {
            Ok(self.products.lock().unwrap().clone())
        }
        async fn get(&self, id: &str) -> Result<Option<Product>, AppError> {
            Ok(self
                .products
                .lock()
                .unwrap()
                .iter()
                .find(|p| p.id == id)
                .cloned())
        }
        async fn insert(&self, product: &Product) -> Result<(), AppError> {
            self.products.lock().unwrap().push(product.clone());
            Ok(())
        }
        async fn update(&self, product: &Product) -> Result<(), AppError> {
            let mut guard = self.products.lock().unwrap();
            match guard.iter_mut().find(|p| p.id == product.id) {
                Some(existing) => *existing = product.clone(),
                None => {
                    return Err(AppError::InvalidInput(format!(
                        "unknown product id: {}",
                        product.id
                    )))
                }
            }
            Ok(())
        }
        async fn delete(&self, id: &str) -> Result<(), AppError> {
            let mut guard = self.products.lock().unwrap();
            if !guard.iter().any(|p| p.id == id) {
                return Err(AppError::InvalidInput(format!("unknown product id: {id}")));
            }
            guard.retain(|p| p.id != id);
            Ok(())
        }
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

    fn input() -> CreateProductInput {
        CreateProductInput {
            name: "test product".to_string(),
            sku: None,
            category: ProductType::Goods,
            sale_price_minor: 1000,
            purchase_price_minor: 800,
            currency: None,
            income_account_id: None,
            expense_account_id: None,
            description: None,
            is_active: None,
        }
    }

    #[tokio::test]
    async fn create_product_inserts_valid() {
        let repo = FakeProductRepo::default();
        let p = create_product(&repo, input()).await.expect("create");
        assert_eq!(p.name, "test product");
        assert_eq!(p.currency, "IRR");
        assert_eq!(list_products(&repo).await.expect("list").len(), 1);
    }

    #[tokio::test]
    async fn create_product_rejects_invalid() {
        let repo = FakeProductRepo::default();
        let mut bad = input();
        bad.name = "   ".to_string();
        assert!(create_product(&repo, bad).await.is_err());
        assert!(list_products(&repo).await.expect("list").is_empty());
    }

    #[tokio::test]
    async fn get_product_missing_returns_none() {
        let repo = FakeProductRepo::default();
        assert!(get_product(&repo, "nope").await.expect("get").is_none());
    }

    #[tokio::test]
    async fn update_product_changes_fields() {
        let repo = FakeProductRepo::with(vec![product("p1")]);
        let upd = UpdateProductInput {
            id: "p1".to_string(),
            name: Some("renamed".to_string()),
            sku: None,
            category: None,
            sale_price_minor: None,
            purchase_price_minor: None,
            currency: None,
            income_account_id: None,
            expense_account_id: None,
            description: Some("notes".to_string()),
            is_active: None,
        };
        let updated = update_product(&repo, upd).await.expect("update");
        assert_eq!(updated.name, "renamed");
        assert_eq!(updated.description, Some("notes".to_string()));
    }

    #[tokio::test]
    async fn update_product_unknown_errs() {
        let repo = FakeProductRepo::default();
        let upd = UpdateProductInput {
            id: "missing".to_string(),
            name: None,
            sku: None,
            category: None,
            sale_price_minor: None,
            purchase_price_minor: None,
            currency: None,
            income_account_id: None,
            expense_account_id: None,
            description: None,
            is_active: None,
        };
        assert!(update_product(&repo, upd).await.is_err());
    }

    #[tokio::test]
    async fn delete_product_removes() {
        let repo = FakeProductRepo::with(vec![product("p1"), product("p2")]);
        delete_product(&repo, "p1").await.expect("delete");
        assert_eq!(list_products(&repo).await.expect("list").len(), 1);
    }

    #[tokio::test]
    async fn delete_product_unknown_errs() {
        let repo = FakeProductRepo::default();
        assert!(delete_product(&repo, "missing").await.is_err());
    }
}
