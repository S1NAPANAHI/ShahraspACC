//! Rial/Toman conversion Tauri commands.
//!
//! Thin presentation layer: parse input, call the application use case, map the
//! result.
//!
//!   rial_to_toman { rials } -> tomans
//!   toman_to_rial { tomans } -> rials

use crate::application::rial_toman;
use crate::error::AppError;
use serde::{Deserialize, Serialize};

/// Input to `rial_to_toman`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RialToTomanInput {
    pub rials: i64,
}

/// Input to `toman_to_rial`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TomanToRialInput {
    pub tomans: i64,
}

/// Convert Rials to Tomans (`rials / 10`). Rejects non-whole Tomans.
#[tauri::command]
pub async fn rial_to_toman(input: RialToTomanInput) -> Result<i64, AppError> {
    rial_toman::rials_to_tomans(input.rials)
}

/// Convert Tomans to Rials (`tomans * 10`). Overflow-safe.
#[tauri::command]
pub async fn toman_to_rial(input: TomanToRialInput) -> Result<i64, AppError> {
    rial_toman::tomans_to_rials(input.tomans)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn rial_to_toman_removes_one_zero() {
        assert_eq!(
            rial_to_toman(RialToTomanInput { rials: 10_000 })
                .await
                .unwrap(),
            1_000
        );
    }

    #[tokio::test]
    async fn rial_to_toman_rejects_non_whole_toman() {
        assert!(rial_to_toman(RialToTomanInput { rials: 1_001 })
            .await
            .is_err());
    }

    #[tokio::test]
    async fn toman_to_rial_adds_one_zero() {
        assert_eq!(
            toman_to_rial(TomanToRialInput { tomans: 1_000 })
                .await
                .unwrap(),
            10_000
        );
    }

    #[tokio::test]
    async fn toman_to_rial_overflow_errors() {
        assert!(toman_to_rial(TomanToRialInput { tomans: i64::MAX })
            .await
            .is_err());
    }
}
