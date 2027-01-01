//! Expense domain model and validation.
//!
//! Pure domain logic — no I/O, no DB, no Tauri. Money is stored as integer
//! minor units (`amount_minor`, `tax_minor`) per L-001 — never floating point.
//! `currency` is an ISO 4217 code (default IRR). `date` is stored as a
//! canonical ISO-8601 string (UTC); Jalali rendering is a UI-layer concern.

use serde::{Deserialize, Serialize};

use crate::error::AppError;

/// Default currency for expenses — the base/reporting currency (IRR, D-021).
pub const DEFAULT_CURRENCY: &str = "IRR";

/// Expense status, mirroring the frontend `ExpenseStatus`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ExpenseStatus {
    Draft,
    Posted,
    Reversed,
    Voided,
}

impl ExpenseStatus {
    /// String form persisted to the `expenses.status` column.
    pub fn as_str(&self) -> &str {
        match self {
            ExpenseStatus::Draft => "draft",
            ExpenseStatus::Posted => "posted",
            ExpenseStatus::Reversed => "reversed",
            ExpenseStatus::Voided => "voided",
        }
    }
}

impl std::str::FromStr for ExpenseStatus {
    type Err = ();

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        match value {
            "draft" => Ok(ExpenseStatus::Draft),
            "posted" => Ok(ExpenseStatus::Posted),
            "reversed" => Ok(ExpenseStatus::Reversed),
            "voided" => Ok(ExpenseStatus::Voided),
            _ => Err(()),
        }
    }
}

/// An expense.
///
/// `amount_minor` and `tax_minor` are integer minor units (e.g. toman/rial
/// minor units) — never `f64` (L-001). `date` is canonical ISO-8601 (UTC).
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Expense {
    pub id: String,
    pub date: String,
    pub category: String,
    pub description: Option<String>,
    pub amount_minor: i64,
    pub tax_minor: i64,
    pub currency: String,
    pub reference: Option<String>,
    pub receipt_url: Option<String>,
    pub receipt_file_name: Option<String>,
    pub account_id: Option<String>,
    pub status: ExpenseStatus,
    pub created_at: String,
    pub updated_at: String,
}

/// Input to create a new expense.
#[derive(Debug, Clone, Deserialize)]
pub struct CreateExpenseInput {
    pub date: String,
    pub category: String,
    pub description: Option<String>,
    pub amount_minor: i64,
    pub tax_minor: Option<i64>,
    pub currency: Option<String>,
    pub reference: Option<String>,
    pub account_id: Option<String>,
}

impl CreateExpenseInput {
    /// Validate the input before persistence. Returns `AppError::InvalidInput`
    /// on the first violated rule.
    pub fn validate(&self) -> Result<(), AppError> {
        if self.category.trim().is_empty() {
            return Err(AppError::InvalidInput("category is required".to_string()));
        }
        if self.amount_minor <= 0 {
            return Err(AppError::InvalidInput(
                "amount must be positive".to_string(),
            ));
        }
        // Date must be a valid ISO-8601 calendar date (date-only or datetime).
        let date_part = self
            .date
            .split('T')
            .next()
            .ok_or_else(|| AppError::InvalidInput(format!("invalid date: {}", self.date)))?;
        chrono::NaiveDate::parse_from_str(date_part, "%Y-%m-%d")
            .map_err(|_| AppError::InvalidInput(format!("invalid date: {}", self.date)))?;
        Ok(())
    }

    /// Effective currency, defaulting to IRR when absent.
    pub fn currency(&self) -> String {
        self.currency
            .clone()
            .unwrap_or_else(|| DEFAULT_CURRENCY.to_string())
    }
}

/// Input to update an existing expense.
#[derive(Debug, Clone, Deserialize)]
pub struct UpdateExpenseInput {
    pub id: String,
    pub date: Option<String>,
    pub category: Option<String>,
    pub description: Option<String>,
    pub amount_minor: Option<i64>,
    pub tax_minor: Option<i64>,
    pub currency: Option<String>,
    pub reference: Option<String>,
    pub account_id: Option<String>,
    pub status: Option<ExpenseStatus>,
}

impl UpdateExpenseInput {
    pub fn validate(&self) -> Result<(), AppError> {
        if let Some(ref category) = self.category {
            if category.trim().is_empty() {
                return Err(AppError::InvalidInput("category is required".to_string()));
            }
        }
        if let Some(amount) = self.amount_minor {
            if amount <= 0 {
                return Err(AppError::InvalidInput(
                    "amount must be positive".to_string(),
                ));
            }
        }
        if let Some(ref date) = self.date {
            let date_part = date
                .split('T')
                .next()
                .ok_or_else(|| AppError::InvalidInput(format!("invalid date: {}", date)))?;
            chrono::NaiveDate::parse_from_str(date_part, "%Y-%m-%d")
                .map_err(|_| AppError::InvalidInput(format!("invalid date: {}", date)))?;
        }
        Ok(())
    }
}

/// Result of attaching a receipt to an expense, returned across the Tauri boundary.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReceiptAttachResult {
    pub url: String,
    pub file_name: String,
}

#[cfg(test)]
mod tests {
    use super::*;

    fn valid_input() -> CreateExpenseInput {
        CreateExpenseInput {
            date: "2026-12-05".to_string(),
            category: "Office supplies".to_string(),
            description: Some("Pens and paper".to_string()),
            amount_minor: 150_000,
            tax_minor: Some(15_000),
            currency: Some("IRR".to_string()),
            reference: Some("INV-100".to_string()),
            account_id: Some("acc-expenses".to_string()),
        }
    }

    #[test]
    fn validate_accepts_valid_input() {
        assert!(valid_input().validate().is_ok());
    }

    #[test]
    fn validate_rejects_empty_category() {
        let mut input = valid_input();
        input.category = "   ".to_string();
        assert!(input.validate().is_err());
    }

    #[test]
    fn validate_rejects_non_positive_amount() {
        let mut input = valid_input();
        input.amount_minor = 0;
        assert!(input.validate().is_err());
        input.amount_minor = -100;
        assert!(input.validate().is_err());
    }

    #[test]
    fn validate_rejects_invalid_date() {
        let mut input = valid_input();
        input.date = "not-a-date".to_string();
        assert!(input.validate().is_err());
        input.date = "2026-13-01".to_string();
        assert!(input.validate().is_err());
    }

    #[test]
    fn validate_accepts_datetime_date() {
        let mut input = valid_input();
        input.date = "2026-12-05T10:30:00Z".to_string();
        assert!(input.validate().is_ok());
    }

    #[test]
    fn currency_defaults_to_irr() {
        let mut input = valid_input();
        input.currency = None;
        assert_eq!(input.currency(), "IRR");
    }

    #[test]
    fn status_from_str_parses_all_variants() {
        assert_eq!(
            "draft".parse::<ExpenseStatus>().unwrap(),
            ExpenseStatus::Draft
        );
        assert_eq!(
            "posted".parse::<ExpenseStatus>().unwrap(),
            ExpenseStatus::Posted
        );
        assert_eq!(
            "reversed".parse::<ExpenseStatus>().unwrap(),
            ExpenseStatus::Reversed
        );
        assert_eq!(
            "voided".parse::<ExpenseStatus>().unwrap(),
            ExpenseStatus::Voided
        );
        assert!("unknown".parse::<ExpenseStatus>().is_err());
    }

    #[test]
    fn status_as_str_matches_serialized_form() {
        assert_eq!(ExpenseStatus::Draft.as_str(), "draft");
        assert_eq!(ExpenseStatus::Posted.as_str(), "posted");
        assert_eq!(ExpenseStatus::Reversed.as_str(), "reversed");
        assert_eq!(ExpenseStatus::Voided.as_str(), "voided");
    }
}
