use serde::{Deserialize, Serialize};

/// Account type as stored in the DB (`accounts.type`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum AccountType {
    Asset,
    Liability,
    Equity,
    Revenue,
    Expense,
}

impl AccountType {
    pub fn as_str(&self) -> &'static str {
        match self {
            AccountType::Asset => "asset",
            AccountType::Liability => "liability",
            AccountType::Equity => "equity",
            AccountType::Revenue => "revenue",
            AccountType::Expense => "expense",
        }
    }
}

impl std::str::FromStr for AccountType {
    type Err = ();

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        match value {
            "asset" => Ok(AccountType::Asset),
            "liability" => Ok(AccountType::Liability),
            "equity" => Ok(AccountType::Equity),
            "revenue" => Ok(AccountType::Revenue),
            "expense" => Ok(AccountType::Expense),
            _ => Err(()),
        }
    }
}

/// A ledger account. Money is never stored here; balances are derived from journal lines.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Account {
    pub id: String,
    pub code: String,
    pub name: String,
    pub account_type: AccountType,
    pub currency: String,
    pub minor_unit_exponent: i64,
    pub parent_id: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

/// Input to create a new account.
#[derive(Debug, Clone, Deserialize)]
pub struct CreateAccountInput {
    pub code: String,
    pub name: String,
    pub account_type: AccountType,
    pub currency: String,
    pub minor_unit_exponent: i64,
    pub parent_id: Option<String>,
}

impl CreateAccountInput {
    pub fn validate(&self) -> Result<(), crate::error::AppError> {
        if self.code.trim().is_empty() {
            return Err(crate::error::AppError::InvalidInput(
                "code required".to_string(),
            ));
        }
        if self.name.trim().is_empty() {
            return Err(crate::error::AppError::InvalidInput(
                "name required".to_string(),
            ));
        }
        if self.currency.trim().is_empty() {
            return Err(crate::error::AppError::InvalidInput(
                "currency required".to_string(),
            ));
        }
        if self.minor_unit_exponent < 0 {
            return Err(crate::error::AppError::InvalidInput(
                "minor_unit_exponent must be >= 0".to_string(),
            ));
        }
        Ok(())
    }
}

/// Input to update an existing account.
#[derive(Debug, Clone, Deserialize)]
pub struct UpdateAccountInput {
    pub id: String,
    pub code: Option<String>,
    pub name: Option<String>,
    pub account_type: Option<AccountType>,
    pub currency: Option<String>,
    pub minor_unit_exponent: Option<i64>,
    pub parent_id: Option<Option<String>>,
}

impl UpdateAccountInput {
    pub fn validate(&self) -> Result<(), crate::error::AppError> {
        if self.id.trim().is_empty() {
            return Err(crate::error::AppError::InvalidInput(
                "id required".to_string(),
            ));
        }
        if let Some(v) = &self.code {
            if v.trim().is_empty() {
                return Err(crate::error::AppError::InvalidInput(
                    "code required".to_string(),
                ));
            }
        }
        if let Some(v) = &self.name {
            if v.trim().is_empty() {
                return Err(crate::error::AppError::InvalidInput(
                    "name required".to_string(),
                ));
            }
        }
        if let Some(v) = self.minor_unit_exponent {
            if v < 0 {
                return Err(crate::error::AppError::InvalidInput(
                    "minor_unit_exponent must be >= 0".to_string(),
                ));
            }
        }
        Ok(())
    }
}
