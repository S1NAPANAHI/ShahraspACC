//! Payment method domain model and validation.
//!
//! Pure domain logic — no I/O, no DB, no Tauri. Payment methods are per-profile
//! settings (cash, POS, bank transfer, cheque, gateway) usable in transaction
//! and invoice forms. Only one default per method type per profile.

use crate::error::AppError;
use serde::{Deserialize, Serialize};

/// Payment method type.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
pub enum PaymentMethodType {
    #[default]
    Cash,
    Pos,
    Bank,
    Cheque,
    Gateway,
}

impl PaymentMethodType {
    pub fn as_str(&self) -> &'static str {
        match self {
            PaymentMethodType::Cash => "cash",
            PaymentMethodType::Pos => "pos",
            PaymentMethodType::Bank => "bank",
            PaymentMethodType::Cheque => "cheque",
            PaymentMethodType::Gateway => "gateway",
        }
    }

    pub fn from_str(s: &str) -> Result<PaymentMethodType, AppError> {
        match s {
            "cash" => Ok(PaymentMethodType::Cash),
            "pos" => Ok(PaymentMethodType::Pos),
            "bank" => Ok(PaymentMethodType::Bank),
            "cheque" => Ok(PaymentMethodType::Cheque),
            "gateway" => Ok(PaymentMethodType::Gateway),
            _ => Err(AppError::InvalidInput(format!(
                "invalid payment method type: {s} (expected cash/pos/bank/cheque/gateway)"
            ))),
        }
    }

    /// All method types, in display order.
    pub fn all() -> [PaymentMethodType; 5] {
        [
            PaymentMethodType::Cash,
            PaymentMethodType::Pos,
            PaymentMethodType::Bank,
            PaymentMethodType::Cheque,
            PaymentMethodType::Gateway,
        ]
    }
}

/// A payment method, scoped to a profile.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PaymentMethod {
    pub id: String,
    pub name: String,
    pub method_type: PaymentMethodType,
    pub is_active: bool,
    pub is_default: bool,
    pub profile_id: String,
    pub created_at: String,
    pub updated_at: String,
}

/// Input for creating a payment method.
#[derive(Debug, Clone, Deserialize)]
pub struct CreatePaymentMethodInput {
    pub name: String,
    pub method_type: String,
    pub is_active: Option<bool>,
    pub is_default: Option<bool>,
    pub profile_id: String,
}

/// Input for updating a payment method.
#[derive(Debug, Clone, Deserialize)]
pub struct UpdatePaymentMethodInput {
    pub name: Option<String>,
    pub method_type: Option<String>,
    pub is_active: Option<bool>,
    pub is_default: Option<bool>,
}

impl CreatePaymentMethodInput {
    pub fn validate(&self) -> Result<(), AppError> {
        if self.name.trim().is_empty() {
            return Err(AppError::InvalidInput(
                "payment method name is required".to_string(),
            ));
        }
        if self.profile_id.trim().is_empty() {
            return Err(AppError::InvalidInput("profile id is required".to_string()));
        }
        PaymentMethodType::from_str(&self.method_type)?;
        Ok(())
    }
}

impl PaymentMethod {
    pub fn type_str(&self) -> &'static str {
        self.method_type.as_str()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn input() -> CreatePaymentMethodInput {
        CreatePaymentMethodInput {
            name: "Cash register".to_string(),
            method_type: "cash".to_string(),
            is_active: Some(true),
            is_default: Some(true),
            profile_id: "user-1".to_string(),
        }
    }

    #[test]
    fn validate_accepts_valid_input() {
        assert!(input().validate().is_ok());
    }

    #[test]
    fn validate_rejects_empty_name() {
        let mut i = input();
        i.name = "   ".to_string();
        assert!(i.validate().is_err());
    }

    #[test]
    fn validate_rejects_empty_profile_id() {
        let mut i = input();
        i.profile_id = "".to_string();
        assert!(i.validate().is_err());
    }

    #[test]
    fn validate_rejects_bad_type() {
        let mut i = input();
        i.method_type = "credit_card".to_string();
        assert!(i.validate().is_err());
    }

    #[test]
    fn method_type_as_str_round_trip() {
        assert_eq!(PaymentMethodType::Cash.as_str(), "cash");
        assert_eq!(PaymentMethodType::Pos.as_str(), "pos");
        assert_eq!(PaymentMethodType::Bank.as_str(), "bank");
        assert_eq!(PaymentMethodType::Cheque.as_str(), "cheque");
        assert_eq!(PaymentMethodType::Gateway.as_str(), "gateway");
        assert_eq!(
            PaymentMethodType::from_str("cash").unwrap(),
            PaymentMethodType::Cash
        );
        assert!(PaymentMethodType::from_str("unknown").is_err());
    }

    #[test]
    fn all_types_returns_five() {
        assert_eq!(PaymentMethodType::all().len(), 5);
    }
}
