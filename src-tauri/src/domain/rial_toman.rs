//! Rial/Toman canonical conversion — pure, dependency-free domain logic.
//!
//! Canonical storage is whole Rials (1 minor unit = 1 Rial for IRR, ISO 4217
//! exponent 2). 1 Toman = 10 Rials. Conversion happens at the display boundary in
//! one place to avoid the "multiplied by ten twice" bug. No schema change: IRR
//! keeps exponent 2 per ISO 4217 (migration 003).

use crate::error::AppError;

/// Fixed conversion ratio: 1 Toman = 10 Rials.
pub const RIAL_TO_TOMAN_RATIO: i64 = 10;

/// Return the fixed Rial→Toman ratio (10).
pub fn rial_toman_ratio() -> i64 {
    RIAL_TO_TOMAN_RATIO
}

/// Return `true` if `rials` is a whole number of Tomans (divisible by 10).
pub fn is_whole_toman(rials: i64) -> bool {
    rials % RIAL_TO_TOMAN_RATIO == 0
}

/// Convert Rials to Tomans (`rials / 10`).
///
/// Rejects amounts that are not a whole number of Tomans (`rials % 10 != 0`) so
/// callers never silently lose the sub-Toman remainder. Preserves the sign of
/// negative amounts. Returns `AppError::InvalidInput` on overflow or
/// non-whole-Toman input.
pub fn rials_to_tomans(rials: i64) -> Result<i64, AppError> {
    if !is_whole_toman(rials) {
        return Err(AppError::InvalidInput(format!(
            "{} rials is not a whole number of tomans (1 toman = 10 rials)",
            rials
        )));
    }
    rials
        .checked_div(RIAL_TO_TOMAN_RATIO)
        .ok_or_else(|| AppError::InvalidInput("rial to toman conversion overflow".to_string()))
}

/// Convert Tomans to Rials (`tomans * 10`).
///
/// Preserves the sign of negative amounts. Returns `AppError::InvalidInput` on
/// overflow (e.g. `tomans_to_rials(i64::MAX)`).
pub fn tomans_to_rials(tomans: i64) -> Result<i64, AppError> {
    tomans
        .checked_mul(RIAL_TO_TOMAN_RATIO)
        .ok_or_else(|| AppError::InvalidInput("toman to rial conversion overflow".to_string()))
}

/// Format a Rial amount with its unit label (Persian default).
pub fn format_rial(amount_rials: i64) -> String {
    format!("{} ریال", amount_rials)
}

/// Format a Toman amount with its unit label (Persian default).
pub fn format_toman(amount_tomans: i64) -> String {
    format!("{} تومان", amount_tomans)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rial_toman_ratio_is_ten() {
        assert_eq!(rial_toman_ratio(), 10);
    }

    #[test]
    fn is_whole_toman_detects_divisible_by_ten() {
        assert!(is_whole_toman(10_000));
        assert!(!is_whole_toman(1_001));
        assert!(is_whole_toman(0));
        assert!(is_whole_toman(-10));
    }

    #[test]
    fn rials_to_tomans_removes_one_zero() {
        assert_eq!(rials_to_tomans(10_000).unwrap(), 1_000);
    }

    #[test]
    fn rials_to_tomans_large_amount() {
        assert_eq!(rials_to_tomans(1_800_000).unwrap(), 180_000);
    }

    #[test]
    fn rials_to_tomans_rejects_non_whole_toman() {
        assert!(rials_to_tomans(1_001).is_err());
    }

    #[test]
    fn rials_to_tomans_zero() {
        assert_eq!(rials_to_tomans(0).unwrap(), 0);
    }

    #[test]
    fn rials_to_tomans_negative_preserves_sign() {
        assert_eq!(rials_to_tomans(-100).unwrap(), -10);
    }

    #[test]
    fn tomans_to_rials_adds_one_zero() {
        assert_eq!(tomans_to_rials(1_000).unwrap(), 10_000);
    }

    #[test]
    fn tomans_to_rials_large_amount() {
        assert_eq!(tomans_to_rials(50_000).unwrap(), 500_000);
    }

    #[test]
    fn tomans_to_rials_zero() {
        assert_eq!(tomans_to_rials(0).unwrap(), 0);
    }

    #[test]
    fn tomans_to_rials_negative_preserves_sign() {
        assert_eq!(tomans_to_rials(-100).unwrap(), -1000);
    }

    #[test]
    fn tomans_to_rials_overflow_errors() {
        assert!(tomans_to_rials(i64::MAX).is_err());
    }

    #[test]
    fn format_rial_prints_persian_unit() {
        assert_eq!(format_rial(10_000), "10000 ریال");
    }

    #[test]
    fn format_toman_prints_persian_unit() {
        assert_eq!(format_toman(1_000), "1000 تومان");
    }
}
