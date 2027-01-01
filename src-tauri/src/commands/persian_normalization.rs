//! Persian normalization Tauri commands.
//!
//! Thin presentation layer: parse input, call the application use case, map the
//! result.
//!
//!   normalize_persian { text } -> normalized String

use crate::application::persian_normalization;
use crate::error::AppError;
use serde::{Deserialize, Serialize};

/// Input to `normalize_persian`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NormalizePersianInput {
    pub text: String,
}

/// Normalize Persian text: Arabic→Persian letter unification, digit
/// unification across scripts, format-char stripping (ZWNJ preserved).
#[tauri::command]
pub async fn normalize_persian(input: NormalizePersianInput) -> Result<String, AppError> {
    Ok(persian_normalization::normalize(&input.text))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn normalize_persian_unifies_arabic_kaf() {
        let out = normalize_persian(NormalizePersianInput {
            text: "كتاب".to_string(),
        })
        .await
        .expect("normalize");
        assert_eq!(out, "کتاب");
    }

    #[tokio::test]
    async fn normalize_persian_unifies_arabic_yeh() {
        let out = normalize_persian(NormalizePersianInput {
            text: "يک".to_string(),
        })
        .await
        .expect("normalize");
        assert_eq!(out, "یک");
    }

    #[tokio::test]
    async fn normalize_persian_unifies_arabic_indic_digits() {
        let out = normalize_persian(NormalizePersianInput {
            text: "١٢٣".to_string(),
        })
        .await
        .expect("normalize");
        assert_eq!(out, "۱۲۳");
    }

    #[tokio::test]
    async fn normalize_persian_empty_is_noop() {
        let out = normalize_persian(NormalizePersianInput {
            text: String::new(),
        })
        .await
        .expect("normalize");
        assert_eq!(out, "");
    }
}
