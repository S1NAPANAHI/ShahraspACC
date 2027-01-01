//! Rial/Toman conversion use cases — thin wrappers over the pure domain module.
//!
//! No orchestration beyond delegating to the domain functions, so the domain
//! stays dependency-free and I/O-free.

use crate::domain::rial_toman;
use crate::error::AppError;

/// Return the fixed Rial→Toman ratio (10).
pub fn rial_toman_ratio() -> i64 {
    rial_toman::rial_toman_ratio()
}

/// Return `true` if `rials` is a whole number of Tomans (divisible by 10).
pub fn is_whole_toman(rials: i64) -> bool {
    rial_toman::is_whole_toman(rials)
}

/// Convert Rials to Tomans (`rials / 10`).
pub fn rials_to_tomans(rials: i64) -> Result<i64, AppError> {
    rial_toman::rials_to_tomans(rials)
}

/// Convert Tomans to Rials (`tomans * 10`).
pub fn tomans_to_rials(tomans: i64) -> Result<i64, AppError> {
    rial_toman::tomans_to_rials(tomans)
}

/// Format a Rial amount with its unit label (Persian default).
pub fn format_rial(amount_rials: i64) -> String {
    rial_toman::format_rial(amount_rials)
}

/// Format a Toman amount with its unit label (Persian default).
pub fn format_toman(amount_tomans: i64) -> String {
    rial_toman::format_toman(amount_tomans)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rials_to_tomans_removes_one_zero() {
        assert_eq!(rials_to_tomans(10_000).unwrap(), 1_000);
    }

    #[test]
    fn rials_to_tomans_large_amount() {
        assert_eq!(rials_to_tomans(1_800_000).unwrap(), 180_000);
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
    fn rials_to_tomans_rejects_non_whole_toman() {
        assert!(rials_to_tomans(1_001).is_err());
    }

    #[test]
    fn is_whole_toman_detects_divisible_by_ten() {
        assert!(is_whole_toman(10_000));
        assert!(!is_whole_toman(1_001));
    }

    #[test]
    fn zero_round_trips() {
        assert_eq!(rials_to_tomans(0).unwrap(), 0);
        assert_eq!(tomans_to_rials(0).unwrap(), 0);
    }

    #[test]
    fn negative_sign_preserved() {
        assert_eq!(tomans_to_rials(-100).unwrap(), -1000);
    }

    #[test]
    fn tomans_to_rials_overflow_errors() {
        assert!(tomans_to_rials(i64::MAX).is_err());
    }
}
