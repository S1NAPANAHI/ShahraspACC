//! Product domain model and validation.
//!
//! Pure domain logic — no I/O, no DB, no Tauri. Money fields are integer minor
//! units (`sale_price_minor`, `purchase_price_minor`) per L-001 — never floating
//! point. `currency` is an ISO 4217 code (default IRR). `category` is 'goods' or
//! 'service'. `sku`, `income_account_id`, `expense_account_id`, `description` are
//! optional (nullable). `created_at`/`updated_at` are canonical ISO-8601 strings
//! (UTC); Jalali rendering is a UI-layer concern.

use serde::{Deserialize, Serialize};

use crate::error::AppError;

/// Product type, mirroring the frontend `ProductType`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ProductType {
    Goods,
    Service,
}

impl ProductType {
    pub fn as_str(&self) -> &str {
        match self {
            ProductType::Goods => "goods",
            ProductType::Service => "service",
        }
    }
}

impl std::str::FromStr for ProductType {
    type Err = ();

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        match value {
            "goods" => Ok(ProductType::Goods),
            "service" => Ok(ProductType::Service),
            _ => Err(()),
        }
    }
}

/// Default currency for products — the base/reporting currency (IRR, D-021).
pub const DEFAULT_CURRENCY: &str = "IRR";

/// A product (goods or service).
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Product {
    pub id: String,
    pub name: String,
    pub sku: Option<String>,
    pub category: ProductType,
    pub sale_price_minor: i64,
    pub purchase_price_minor: i64,
    pub currency: String,
    pub income_account_id: Option<String>,
    pub expense_account_id: Option<String>,
    pub description: Option<String>,
    pub is_active: bool,
    pub created_at: String,
    pub updated_at: String,
}

/// Input to create a new product.
#[derive(Debug, Clone, Deserialize)]
pub struct CreateProductInput {
    pub name: String,
    pub sku: Option<String>,
    pub category: ProductType,
    pub sale_price_minor: i64,
    pub purchase_price_minor: i64,
    pub currency: Option<String>,
    pub income_account_id: Option<String>,
    pub expense_account_id: Option<String>,
    pub description: Option<String>,
    pub is_active: Option<bool>,
}

impl CreateProductInput {
    pub fn validate(&self) -> Result<(), AppError> {
        if self.name.trim().is_empty() {
            return Err(AppError::InvalidInput("name is required".to_string()));
        }
        Ok(())
    }

    pub fn currency(&self) -> String {
        self.currency
            .clone()
            .unwrap_or_else(|| DEFAULT_CURRENCY.to_string())
    }

    pub fn is_active(&self) -> bool {
        self.is_active.unwrap_or(true)
    }
}

/// Input to update an existing product.
#[derive(Debug, Clone, Deserialize)]
pub struct UpdateProductInput {
    pub id: String,
    pub name: Option<String>,
    pub sku: Option<String>,
    pub category: Option<ProductType>,
    pub sale_price_minor: Option<i64>,
    pub purchase_price_minor: Option<i64>,
    pub currency: Option<String>,
    pub income_account_id: Option<String>,
    pub expense_account_id: Option<String>,
    pub description: Option<String>,
    pub is_active: Option<bool>,
}

impl UpdateProductInput {
    pub fn validate(&self) -> Result<(), AppError> {
        if let Some(ref name) = self.name {
            if name.trim().is_empty() {
                return Err(AppError::InvalidInput("name is required".to_string()));
            }
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn valid_input() -> CreateProductInput {
        CreateProductInput {
            name: "مداد فر".to_string(),
            sku: Some("SKU-001".to_string()),
            category: ProductType::Goods,
            sale_price_minor: 100_000,
            purchase_price_minor: 80_000,
            currency: Some("IRR".to_string()),
            income_account_id: None,
            expense_account_id: None,
            description: Some("مداد آبی".to_string()),
            is_active: None,
        }
    }

    #[test]
    fn validate_accepts_valid_input() {
        assert!(valid_input().validate().is_ok());
    }

    #[test]
    fn validate_rejects_empty_name() {
        let mut input = valid_input();
        input.name = "   ".to_string();
        assert!(input.validate().is_err());
    }

    #[test]
    fn product_type_from_str_parses_all_variants() {
        assert_eq!("goods".parse::<ProductType>().unwrap(), ProductType::Goods);
        assert_eq!(
            "service".parse::<ProductType>().unwrap(),
            ProductType::Service
        );
        assert!("unknown".parse::<ProductType>().is_err());
    }

    #[test]
    fn product_type_as_str_matches_serialized_form() {
        assert_eq!(ProductType::Goods.as_str(), "goods");
        assert_eq!(ProductType::Service.as_str(), "service");
    }

    #[test]
    fn currency_defaults_to_irr() {
        let mut input = valid_input();
        input.currency = None;
        assert_eq!(input.currency(), "IRR");
    }

    #[test]
    fn is_active_defaults_to_true() {
        let input = valid_input();
        assert!(input.is_active());
    }
}
