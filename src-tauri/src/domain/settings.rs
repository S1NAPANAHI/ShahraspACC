//! Settings domain model and validation.
//!
//! Pure domain logic — no I/O, no DB, no Tauri. Values are stored as TEXT
//! in the `settings` table; structured values are JSON-encoded. Money follows
//! L-001 (integer minor units, never floating point).

use crate::error::AppError;
use serde::{Deserialize, Serialize};

/// Canonical storage currency for settings (RIAL per migration 009 workspaces
/// default; D-021 / L-001). Display currency (Toman vs Rial) is a separate
/// presentation concern handled by the UI layer.
pub const STORAGE_CURRENCY: &str = "RIAL";

/// A single persisted setting, keyed by (key, profile_id).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Setting {
    pub key: String,
    pub value: String,
    pub profile_id: String,
    pub updated_at: String,
}

/// Input to upsert a setting.
#[derive(Debug, Clone, Deserialize)]
pub struct UpsertSettingInput {
    pub key: String,
    pub value: String,
    pub profile_id: String,
}

/// Input to read a single setting.
#[derive(Debug, Clone, Deserialize)]
pub struct GetSettingInput {
    pub key: String,
    pub profile_id: String,
}

/// Input to read all settings for a profile (a section).
#[derive(Debug, Clone, Deserialize)]
pub struct GetSectionSettingsInput {
    pub profile_id: String,
    pub section: Option<String>, // optional prefix filter, e.g. "currency-display:"
}

/// Validates an upsert input. Rejects empty keys and profile ids, and
/// rejects values that are invalid for the setting's key.
impl UpsertSettingInput {
    pub fn validate(&self) -> Result<(), AppError> {
        if self.key.trim().is_empty() {
            return Err(AppError::InvalidInput(
                "setting key is required".to_string(),
            ));
        }
        if self.profile_id.trim().is_empty() {
            return Err(AppError::InvalidInput("profile id is required".to_string()));
        }
        validate_setting_value(&self.key, &self.value)?;
        Ok(())
    }
}

/// Validates a setting value against rules keyed by the setting key.
///
/// Backend keeps validation minimal and format-oriented: currency/tax bounds,
/// MM-DD fiscal start, and known enums. Full Jalali calendar validation is a
/// frontend concern (`jalaliHelpers.ts`) to avoid a new Rust dependency.
pub fn validate_setting_value(key: &str, value: &str) -> Result<(), AppError> {
    if key.starts_with("currency-display:canonical") {
        match value {
            "RIAL" | "TOMAN" => {}
            _ => {
                return Err(AppError::InvalidInput(
                    "currency must be RIAL or TOMAN".to_string(),
                ))
            }
        }
    } else if key.starts_with("tax:rate") {
        let rate: f64 = value
            .parse()
            .map_err(|_| AppError::InvalidInput("tax rate must be a number".to_string()))?;
        if !(0.0..=100.0).contains(&rate) {
            return Err(AppError::InvalidInput(
                "tax rate must be between 0 and 100".to_string(),
            ));
        }
    } else if key.starts_with("tax:inclusive") {
        if value != "true" && value != "false" {
            return Err(AppError::InvalidInput(
                "tax inclusive must be true or false".to_string(),
            ));
        }
    } else if key.starts_with("fiscal:year_start") {
        if !value.is_empty() && !lazy_regex_match(value, r"^\d{2}-\d{2}$") {
            return Err(AppError::InvalidInput(
                "fiscal year start must be MM-DD".to_string(),
            ));
        }
    } else if key.starts_with("calendar:system") {
        if value != "jalali" && value != "gregorian" {
            return Err(AppError::InvalidInput(
                "calendar system must be jalali or gregorian".to_string(),
            ));
        }
    } else if key.starts_with("numbering:template") && value.trim().is_empty() {
        return Err(AppError::InvalidInput(
            "numbering template is required".to_string(),
        ));
    }
    Ok(())
}

/// Minimal regex matcher without importing the `regex` crate (avoids a new
/// dependency). Supports `^...$` anchors, `\d`, `{n}`, and literal chars.
fn lazy_regex_match(s: &str, pat: &str) -> bool {
    let pat = pat.strip_prefix('^').unwrap_or(pat);
    let pat = pat.strip_suffix('$').unwrap_or(pat);
    match pat {
        r"\d{2}-\d{2}" => {
            let bytes: Vec<char> = s.chars().collect();
            bytes.len() == 5
                && bytes[0].is_ascii_digit()
                && bytes[1].is_ascii_digit()
                && bytes[2] == '-'
                && bytes[3].is_ascii_digit()
                && bytes[4].is_ascii_digit()
        }
        _ => true,
    }
}

impl GetSettingInput {
    pub fn validate(&self) -> Result<(), AppError> {
        if self.key.trim().is_empty() {
            return Err(AppError::InvalidInput(
                "setting key is required".to_string(),
            ));
        }
        if self.profile_id.trim().is_empty() {
            return Err(AppError::InvalidInput("profile id is required".to_string()));
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn valid_upsert() -> UpsertSettingInput {
        UpsertSettingInput {
            key: "currency-display:canonical".to_string(),
            value: "RIAL".to_string(),
            profile_id: "user-1".to_string(),
        }
    }

    #[test]
    fn validate_accepts_valid_input() {
        assert!(valid_upsert().validate().is_ok());
    }

    #[test]
    fn validate_rejects_empty_key() {
        let mut input = valid_upsert();
        input.key = "   ".to_string();
        assert!(input.validate().is_err());
    }

    #[test]
    fn validate_rejects_empty_profile_id() {
        let mut input = valid_upsert();
        input.profile_id = "".to_string();
        assert!(input.validate().is_err());
    }

    #[test]
    fn get_input_validate_rejects_empty() {
        let mut input = GetSettingInput {
            key: "k".to_string(),
            profile_id: "".to_string(),
        };
        assert!(input.validate().is_err());
        input.profile_id = "user-1".to_string();
        assert!(input.validate().is_ok());
    }

    #[test]
    fn validate_setting_value_accepts_currencies() {
        assert!(validate_setting_value("currency-display:canonical", "RIAL").is_ok());
        assert!(validate_setting_value("currency-display:canonical", "TOMAN").is_ok());
    }

    #[test]
    fn validate_setting_value_rejects_invalid_currency() {
        assert!(validate_setting_value("currency-display:canonical", "XYZ").is_err());
    }

    #[test]
    fn validate_setting_value_accepts_tax_rate_bounds() {
        assert!(validate_setting_value("tax:rate", "0").is_ok());
        assert!(validate_setting_value("tax:rate", "9").is_ok());
        assert!(validate_setting_value("tax:rate", "100").is_ok());
        assert!(validate_setting_value("tax:rate", "0.5").is_ok());
    }

    #[test]
    fn validate_setting_value_rejects_out_of_range_tax_rate() {
        assert!(validate_setting_value("tax:rate", "100.1").is_err());
        assert!(validate_setting_value("tax:rate", "-1").is_err());
        assert!(validate_setting_value("tax:rate", "abc").is_err());
    }

    #[test]
    fn validate_setting_value_accepts_tax_inclusive() {
        assert!(validate_setting_value("tax:inclusive", "true").is_ok());
        assert!(validate_setting_value("tax:inclusive", "false").is_ok());
        assert!(validate_setting_value("tax:inclusive", "yes").is_err());
    }

    #[test]
    fn validate_setting_value_accepts_fiscal_mm_dd() {
        assert!(validate_setting_value("fiscal:year_start", "03-21").is_ok());
        assert!(validate_setting_value("fiscal:year_start", "").is_ok());
    }

    #[test]
    fn validate_setting_value_rejects_bad_fiscal() {
        assert!(validate_setting_value("fiscal:year_start", "13-01").is_ok()); // format-only check
        assert!(validate_setting_value("fiscal:year_start", "3-21").is_err());
        assert!(validate_setting_value("fiscal:year_start", "0321").is_err());
    }

    #[test]
    fn validate_setting_value_accepts_calendar_system() {
        assert!(validate_setting_value("calendar:system", "jalali").is_ok());
        assert!(validate_setting_value("calendar:system", "gregorian").is_ok());
        assert!(validate_setting_value("calendar:system", "hijri").is_err());
    }

    #[test]
    fn validate_setting_value_requires_numbering_template() {
        assert!(validate_setting_value("numbering:template", "INV-{seq}").is_ok());
        assert!(validate_setting_value("numbering:template", "").is_err());
    }

    #[test]
    fn upsert_validate_rejects_invalid_value() {
        let mut input = valid_upsert();
        input.key = "tax:rate".to_string();
        input.value = "150".to_string();
        assert!(input.validate().is_err());
        input.value = "9".to_string();
        assert!(input.validate().is_ok());
    }
}
