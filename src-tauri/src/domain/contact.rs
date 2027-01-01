//! Contact domain model and validation.
//!
//! Pure domain logic — no I/O, no DB, no Tauri. Money fields are integer minor
//! units (`credit_limit_minor`, `receivable_balance_minor`,
//! `payable_balance_minor`) per L-001 — never floating point. `currency` is an
//! ISO 4217 code (default IRR). `date`/`created_at`/`updated_at` are canonical
//! ISO-8601 strings (UTC); Jalali rendering is a UI-layer concern.

use serde::{Deserialize, Serialize};

use crate::error::AppError;

/// Contact type, mirroring the frontend `ContactType`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ContactType {
    Customer,
    Supplier,
    Both,
}

impl ContactType {
    /// String form persisted to the `contacts.type` column.
    pub fn as_str(&self) -> &str {
        match self {
            ContactType::Customer => "customer",
            ContactType::Supplier => "supplier",
            ContactType::Both => "both",
        }
    }
}

impl std::str::FromStr for ContactType {
    type Err = ();

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        match value {
            "customer" => Ok(ContactType::Customer),
            "supplier" => Ok(ContactType::Supplier),
            "both" => Ok(ContactType::Both),
            _ => Err(()),
        }
    }
}

/// Default currency for contacts — the base/reporting currency (IRR, D-021).
pub const DEFAULT_CURRENCY: &str = "IRR";

/// A contact (customer / supplier / both).
///
/// Money fields are integer minor units — never `f64` (L-001).
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Contact {
    pub id: String,
    pub name: String,
    pub national_id: String,
    pub economic_code: String,
    pub shenase_melli_legal: String,
    pub contact_person: String,
    pub email: String,
    pub phone: String,
    pub fax: String,
    pub address: String,
    pub city: String,
    pub province: String,
    pub postal_code: String,
    #[serde(rename = "type")]
    pub contact_type: ContactType,
    pub currency: String,
    pub bank_account: String,
    pub iban: String,
    pub customer_code: String,
    pub supplier_code: String,
    pub credit_limit_minor: i64,
    pub payment_terms: String,
    pub is_active: bool,
    pub receivable_balance_minor: i64,
    pub payable_balance_minor: i64,
    pub notes: String,
    pub created_at: String,
    pub updated_at: String,
}

/// Input to create a new contact.
#[derive(Debug, Clone, Deserialize)]
pub struct CreateContactInput {
    pub name: String,
    pub national_id: Option<String>,
    pub economic_code: Option<String>,
    pub shenase_melli_legal: Option<String>,
    pub contact_person: Option<String>,
    pub email: Option<String>,
    pub phone: Option<String>,
    pub fax: Option<String>,
    pub address: Option<String>,
    pub city: Option<String>,
    pub province: Option<String>,
    pub postal_code: Option<String>,
    #[serde(rename = "type")]
    pub contact_type: Option<ContactType>,
    pub currency: Option<String>,
    pub bank_account: Option<String>,
    pub iban: Option<String>,
    pub customer_code: Option<String>,
    pub supplier_code: Option<String>,
    pub credit_limit_minor: Option<i64>,
    pub payment_terms: Option<String>,
    pub is_active: Option<bool>,
    pub notes: Option<String>,
}

impl CreateContactInput {
    /// Validate the input before persistence. Returns `AppError::InvalidInput`
    /// on the first violated rule.
    pub fn validate(&self) -> Result<(), AppError> {
        if self.name.trim().is_empty() {
            return Err(AppError::InvalidInput("name is required".to_string()));
        }
        Ok(())
    }

    /// Effective contact type, defaulting to Customer when absent.
    pub fn contact_type(&self) -> ContactType {
        self.contact_type.unwrap_or(ContactType::Customer)
    }

    /// Effective currency, defaulting to IRR when absent.
    pub fn currency(&self) -> String {
        self.currency
            .clone()
            .unwrap_or_else(|| DEFAULT_CURRENCY.to_string())
    }
}

/// Input to update an existing contact.
#[derive(Debug, Clone, Deserialize)]
pub struct UpdateContactInput {
    pub id: String,
    pub name: Option<String>,
    pub national_id: Option<String>,
    pub economic_code: Option<String>,
    pub shenase_melli_legal: Option<String>,
    pub contact_person: Option<String>,
    pub email: Option<String>,
    pub phone: Option<String>,
    pub fax: Option<String>,
    pub address: Option<String>,
    pub city: Option<String>,
    pub province: Option<String>,
    pub postal_code: Option<String>,
    #[serde(rename = "type")]
    pub contact_type: Option<ContactType>,
    pub currency: Option<String>,
    pub bank_account: Option<String>,
    pub iban: Option<String>,
    pub customer_code: Option<String>,
    pub supplier_code: Option<String>,
    pub credit_limit_minor: Option<i64>,
    pub payment_terms: Option<String>,
    pub is_active: Option<bool>,
    pub receivable_balance_minor: Option<i64>,
    pub payable_balance_minor: Option<i64>,
    pub notes: Option<String>,
}

impl UpdateContactInput {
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

    fn valid_input() -> CreateContactInput {
        CreateContactInput {
            name: "کافی‌شاپ بهار".to_string(),
            national_id: Some("1234567890".to_string()),
            economic_code: None,
            shenase_melli_legal: None,
            contact_person: None,
            email: Some("info@bahar.cafe".to_string()),
            phone: Some("021-22334455".to_string()),
            fax: None,
            address: Some("تهران، خیابان ولیعصر، پلاک ۱۲".to_string()),
            city: Some("تهران".to_string()),
            province: None,
            postal_code: None,
            contact_type: None,
            currency: Some("IRR".to_string()),
            bank_account: None,
            iban: None,
            customer_code: None,
            supplier_code: None,
            credit_limit_minor: None,
            payment_terms: None,
            is_active: None,
            notes: None,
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
    fn contact_type_defaults_to_customer() {
        let mut input = valid_input();
        input.contact_type = None;
        assert_eq!(input.contact_type(), ContactType::Customer);
    }

    #[test]
    fn contact_type_from_str_parses_all_variants() {
        assert_eq!(
            "customer".parse::<ContactType>().unwrap(),
            ContactType::Customer
        );
        assert_eq!(
            "supplier".parse::<ContactType>().unwrap(),
            ContactType::Supplier
        );
        assert_eq!("both".parse::<ContactType>().unwrap(), ContactType::Both);
        assert!("unknown".parse::<ContactType>().is_err());
    }

    #[test]
    fn contact_type_as_str_matches_serialized_form() {
        assert_eq!(ContactType::Customer.as_str(), "customer");
        assert_eq!(ContactType::Supplier.as_str(), "supplier");
        assert_eq!(ContactType::Both.as_str(), "both");
    }

    #[test]
    fn currency_defaults_to_irr() {
        let mut input = valid_input();
        input.currency = None;
        assert_eq!(input.currency(), "IRR");
    }
}
