//! Cheque domain model and validation.
//!
//! Pure domain logic — no I/O, no DB, no Tauri. Money is stored as integer
//! minor units (`amount_minor`) per L-001 — never floating point. `currency`
//! is an ISO 4217 code (default IRR). Dates are stored as canonical ISO-8601
//! strings (UTC); Jalali rendering is a UI-layer concern.

use serde::{Deserialize, Serialize};
use std::str::FromStr;

use crate::error::AppError;

/// Default currency for cheques — the base/reporting currency (IRR, D-021).
pub const DEFAULT_CURRENCY: &str = "IRR";

/// Cheque status lifecycle.
///
/// `issued → deposited → cleared / bounced / returned / voided`. Direction is
/// `receivable` (cheque received from a customer) or `payable` (cheque issued
/// to a supplier).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ChequeStatus {
    Issued,
    Deposited,
    Cleared,
    Bounced,
    Returned,
    Voided,
}

impl ChequeStatus {
    /// String form persisted to the `cheques.status` column.
    pub fn as_str(&self) -> &str {
        match self {
            ChequeStatus::Issued => "issued",
            ChequeStatus::Deposited => "deposited",
            ChequeStatus::Cleared => "cleared",
            ChequeStatus::Bounced => "bounced",
            ChequeStatus::Returned => "returned",
            ChequeStatus::Voided => "voided",
        }
    }
}

impl FromStr for ChequeStatus {
    type Err = ();

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        match value {
            "issued" => Ok(ChequeStatus::Issued),
            "deposited" => Ok(ChequeStatus::Deposited),
            "cleared" => Ok(ChequeStatus::Cleared),
            "bounced" => Ok(ChequeStatus::Bounced),
            "returned" => Ok(ChequeStatus::Returned),
            "voided" => Ok(ChequeStatus::Voided),
            _ => Err(()),
        }
    }
}

/// A cheque.
///
/// `amount_minor` is integer minor units (e.g. rial minor units) — never `f64`
/// (L-001). `issue_date` and `due_date` are canonical ISO-8601 calendar dates
/// (UTC). `direction` is `receivable` or `payable`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Cheque {
    pub id: String,
    pub cheque_number: String,
    pub direction: String,
    pub party: String,
    pub bank: String,
    pub account_number: String,
    pub amount_minor: i64,
    pub currency: String,
    pub issue_date: String,
    pub due_date: String,
    pub status: ChequeStatus,
    pub description: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

/// Input to create a new cheque.
#[derive(Debug, Clone, Deserialize)]
pub struct CreateChequeInput {
    pub cheque_number: String,
    pub direction: String,
    pub party: String,
    pub bank: String,
    pub account_number: String,
    pub amount_minor: i64,
    pub currency: String,
    pub issue_date: String,
    pub due_date: String,
    pub description: Option<String>,
}

impl CreateChequeInput {
    /// Validate the input before persistence. Returns `AppError::InvalidInput`
    /// on the first violated rule.
    pub fn validate(&self) -> Result<(), AppError> {
        if self.cheque_number.trim().is_empty() {
            return Err(AppError::InvalidInput(
                "cheque number is required".to_string(),
            ));
        }
        if self.direction != "receivable" && self.direction != "payable" {
            return Err(AppError::InvalidInput(
                "direction must be 'receivable' or 'payable'".to_string(),
            ));
        }
        if self.amount_minor <= 0 {
            return Err(AppError::InvalidInput(
                "amount must be positive".to_string(),
            ));
        }
        if self.currency.trim().is_empty() {
            return Err(AppError::InvalidInput("currency is required".to_string()));
        }
        let issue_date = parse_date(&self.issue_date)?;
        let due_date = parse_date(&self.due_date)?;
        if due_date < issue_date {
            return Err(AppError::InvalidInput(
                "due date must not be before issue date".to_string(),
            ));
        }
        Ok(())
    }

    /// Effective currency, defaulting to IRR when empty.
    pub fn currency(&self) -> String {
        if self.currency.trim().is_empty() {
            return DEFAULT_CURRENCY.to_string();
        }
        self.currency.clone()
    }
}

/// Parse an ISO-8601 calendar date (date-only or datetime).
fn parse_date(value: &str) -> Result<chrono::NaiveDate, AppError> {
    let date_part = value
        .split('T')
        .next()
        .ok_or_else(|| AppError::InvalidInput(format!("invalid date: {value}")))?;
    chrono::NaiveDate::parse_from_str(date_part, "%Y-%m-%d")
        .map_err(|_| AppError::InvalidInput(format!("invalid date: {value}")))
}

/// Input to update an existing cheque.
#[derive(Debug, Clone, Deserialize)]
pub struct UpdateChequeInput {
    pub id: String,
    pub cheque_number: Option<String>,
    pub direction: Option<String>,
    pub party: Option<String>,
    pub bank: Option<String>,
    pub account_number: Option<String>,
    pub amount_minor: Option<i64>,
    pub currency: Option<String>,
    pub issue_date: Option<String>,
    pub due_date: Option<String>,
    pub status: Option<ChequeStatus>,
    pub description: Option<String>,
}

impl UpdateChequeInput {
    pub fn validate(&self) -> Result<(), AppError> {
        if let Some(ref cheque_number) = self.cheque_number {
            if cheque_number.trim().is_empty() {
                return Err(AppError::InvalidInput(
                    "cheque number is required".to_string(),
                ));
            }
        }
        if let Some(ref direction) = self.direction {
            if direction != "receivable" && direction != "payable" {
                return Err(AppError::InvalidInput(
                    "direction must be 'receivable' or 'payable'".to_string(),
                ));
            }
        }
        if let Some(amount) = self.amount_minor {
            if amount <= 0 {
                return Err(AppError::InvalidInput(
                    "amount must be positive".to_string(),
                ));
            }
        }
        if let Some(ref currency) = self.currency {
            if currency.trim().is_empty() {
                return Err(AppError::InvalidInput("currency is required".to_string()));
            }
        }
        if let Some(ref issue_date) = self.issue_date {
            parse_date(issue_date)?;
        }
        if let Some(ref due_date) = self.due_date {
            parse_date(due_date)?;
        }
        if let (Some(ref issue_date), Some(ref due_date)) = (&self.issue_date, &self.due_date) {
            let issue = parse_date(issue_date)?;
            let due = parse_date(due_date)?;
            if due < issue {
                return Err(AppError::InvalidInput(
                    "due date must not be before issue date".to_string(),
                ));
            }
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn valid_input() -> CreateChequeInput {
        CreateChequeInput {
            cheque_number: "123456".to_string(),
            direction: "receivable".to_string(),
            party: "Acme Co".to_string(),
            bank: "Bank Melli".to_string(),
            account_number: "IR1234567890".to_string(),
            amount_minor: 150_000_000,
            currency: "IRR".to_string(),
            issue_date: "2026-12-05".to_string(),
            due_date: "2026-12-20".to_string(),
            description: Some("Post-dated cheque".to_string()),
        }
    }

    #[test]
    fn validate_accepts_valid_input() {
        assert!(valid_input().validate().is_ok());
    }

    #[test]
    fn validate_rejects_empty_cheque_number() {
        let mut input = valid_input();
        input.cheque_number = "   ".to_string();
        assert!(input.validate().is_err());
    }

    #[test]
    fn validate_rejects_invalid_direction() {
        let mut input = valid_input();
        input.direction = "cash".to_string();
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
    fn validate_rejects_empty_currency() {
        let mut input = valid_input();
        input.currency = "".to_string();
        assert!(input.validate().is_err());
    }

    #[test]
    fn validate_rejects_invalid_dates() {
        let mut input = valid_input();
        input.issue_date = "not-a-date".to_string();
        assert!(input.validate().is_err());
        input.issue_date = "2026-13-01".to_string();
        assert!(input.validate().is_err());
        input.issue_date = "2026-12-05".to_string();
        input.due_date = "bad".to_string();
        assert!(input.validate().is_err());
    }

    #[test]
    fn validate_rejects_due_date_before_issue_date() {
        let mut input = valid_input();
        input.issue_date = "2026-12-20".to_string();
        input.due_date = "2026-12-05".to_string();
        assert!(input.validate().is_err());
    }

    #[test]
    fn validate_accepts_due_date_equal_to_issue_date() {
        let mut input = valid_input();
        input.due_date = input.issue_date.clone();
        assert!(input.validate().is_ok());
    }

    #[test]
    fn status_from_str_parses_all_variants() {
        assert_eq!(
            "issued".parse::<ChequeStatus>().unwrap(),
            ChequeStatus::Issued
        );
        assert_eq!(
            "deposited".parse::<ChequeStatus>().unwrap(),
            ChequeStatus::Deposited
        );
        assert_eq!(
            "cleared".parse::<ChequeStatus>().unwrap(),
            ChequeStatus::Cleared
        );
        assert_eq!(
            "bounced".parse::<ChequeStatus>().unwrap(),
            ChequeStatus::Bounced
        );
        assert_eq!(
            "returned".parse::<ChequeStatus>().unwrap(),
            ChequeStatus::Returned
        );
        assert_eq!(
            "voided".parse::<ChequeStatus>().unwrap(),
            ChequeStatus::Voided
        );
        assert!("unknown".parse::<ChequeStatus>().is_err());
    }

    #[test]
    fn status_as_str_matches_serialized_form() {
        assert_eq!(ChequeStatus::Issued.as_str(), "issued");
        assert_eq!(ChequeStatus::Deposited.as_str(), "deposited");
        assert_eq!(ChequeStatus::Cleared.as_str(), "cleared");
        assert_eq!(ChequeStatus::Bounced.as_str(), "bounced");
        assert_eq!(ChequeStatus::Returned.as_str(), "returned");
        assert_eq!(ChequeStatus::Voided.as_str(), "voided");
    }
}
