use serde::{Deserialize, Serialize};

use crate::error::AppError;

/// Scale factor for the scaled-integer exchange rate: `rate_micro = rate * RATE_SCALE`.
/// Storing rates as integers (never `f64`) avoids binary floating-point drift (L-001).
pub const RATE_SCALE: i64 = 1_000_000;

/// A stored exchange rate: 1 base_currency = rate target_currency on rate_date.
///
/// `rate` is the human-readable decimal (for display/serde). `rate_micro` is the exact
/// scaled integer (`rate * 1_000_000`) used for all arithmetic. The `rate` NUMERIC column
/// is kept for backward compatibility; `rate_micro` is the source of truth for conversion.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ExchangeRate {
    pub base_currency: String,
    pub target_currency: String,
    pub rate_date: String,
    pub rate: f64,
    pub rate_micro: i64,
    pub source: String,
    pub rate_type: String,
}

/// Result of converting an amount from one currency to another.
#[allow(dead_code)]
#[derive(Debug, Clone, PartialEq)]
pub struct RateConversion {
    pub amount_minor: i64,
    pub from_currency: String,
    pub from_exponent: u32,
    pub to_currency: String,
    pub to_exponent: u32,
    pub rate: f64,
    pub rate_date: String,
    pub converted_minor: i64,
}

/// Convert a decimal `rate` into its scaled-integer form (`rate * 1_000_000`, rounded).
pub fn rate_to_micro(rate: f64) -> i64 {
    (rate * RATE_SCALE as f64).round() as i64
}

/// Look up the latest exchange rate on or before `as_of_date` for a currency pair.
/// Store one direction per source; compute inverse when needed (1 / rate).
pub fn exchange_rate_lookup<'a>(
    rates: &'a [ExchangeRate],
    base_currency: &str,
    target_currency: &str,
    as_of_date: &str,
) -> Option<&'a ExchangeRate> {
    rates
        .iter()
        .filter(|r| {
            r.base_currency == base_currency
                && r.target_currency == target_currency
                && r.rate_date.as_str() <= as_of_date
        })
        .max_by_key(|r| r.rate_date.as_str())
}

/// Convert an amount from one currency to another using a decimal `rate` (f64 path).
/// Converts once, rounds once to the target currency's minor unit exponent.
///
/// Prefer [`convert_amount_scaled`] for new code; this f64 path is retained for callers
/// that only have a decimal rate and is not used for persisted arithmetic.
#[allow(dead_code)]
pub fn convert_amount(
    amount_minor: i64,
    from_exponent: u32,
    to_exponent: u32,
    rate: f64,
) -> Result<i64, AppError> {
    if amount_minor < 0 {
        return Err(AppError::InvalidInput(
            "amount must be non-negative".to_string(),
        ));
    }
    if rate <= 0.0 {
        return Err(AppError::InvalidInput(
            "exchange rate must be positive".to_string(),
        ));
    }

    // amount_in_target_minor = amount_minor * 10^(to_exponent - from_exponent) * rate
    // Use f64 for the rate multiplier, round once to integer minor units.
    let exponent_diff: i32 = (to_exponent as i64 - from_exponent as i64) as i32;
    let scale: f64 = 10.0_f64.powi(exponent_diff);
    let converted = (amount_minor as f64) * scale * rate;

    Ok(converted.round() as i64)
}

/// Convert an amount using a scaled-integer rate (`rate_micro = rate * 1_000_000`).
///
/// Pure integer arithmetic with round-half-even (banker's rounding), rounding exactly once
/// to the target currency's minor-unit exponent. `i128` intermediates prevent overflow.
///
/// `converted = round_half_even( amount_minor * 10^(to_exp - from_exp) * rate_micro / 1e6 )`
pub fn convert_amount_scaled(
    amount_minor: i64,
    from_exponent: u32,
    to_exponent: u32,
    rate_micro: i64,
) -> Result<i64, AppError> {
    if amount_minor < 0 {
        return Err(AppError::InvalidInput(
            "amount must be non-negative".to_string(),
        ));
    }
    if rate_micro <= 0 {
        return Err(AppError::InvalidInput(
            "exchange rate must be positive".to_string(),
        ));
    }

    let diff = to_exponent as i32 - from_exponent as i32;
    let pow = 10_i128.pow(diff.unsigned_abs());
    let (numerator, denominator) = if diff >= 0 {
        (
            amount_minor as i128 * pow * rate_micro as i128,
            RATE_SCALE as i128,
        )
    } else {
        (
            amount_minor as i128 * rate_micro as i128,
            RATE_SCALE as i128 * pow,
        )
    };

    // Round half to even on a non-negative rational numerator/denominator.
    let quotient = numerator / denominator;
    let remainder = numerator % denominator;
    let twice = 2 * remainder;
    let rounded = if twice < denominator {
        quotient
    } else if twice > denominator {
        quotient + 1
    } else if quotient % 2 == 0 {
        quotient
    } else {
        quotient + 1
    };

    i64::try_from(rounded)
        .map_err(|_| AppError::InvalidInput("converted amount overflow".to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn rate(base: &str, target: &str, date: &str, rate: f64) -> ExchangeRate {
        ExchangeRate {
            base_currency: base.to_string(),
            target_currency: target.to_string(),
            rate_date: date.to_string(),
            rate,
            rate_micro: rate_to_micro(rate),
            source: "manual".to_string(),
            rate_type: "manual".to_string(),
        }
    }

    #[test]
    fn lookup_returns_rate_on_or_before_date() {
        let rates = vec![
            rate("IRR", "GBP", "2026-01-01", 42000.0),
            rate("IRR", "GBP", "2026-06-01", 50000.0),
            rate("IRR", "GBP", "2026-12-01", 55000.0),
        ];

        // Exact date match
        assert_eq!(
            exchange_rate_lookup(&rates, "IRR", "GBP", "2026-06-01")
                .unwrap()
                .rate,
            50000.0
        );

        // Before first rate -> None
        assert!(exchange_rate_lookup(&rates, "IRR", "GBP", "2025-12-31").is_none());

        // Between dates -> latest on or before
        assert_eq!(
            exchange_rate_lookup(&rates, "IRR", "GBP", "2026-09-01")
                .unwrap()
                .rate,
            50000.0
        );

        // After last rate -> last rate
        assert_eq!(
            exchange_rate_lookup(&rates, "IRR", "GBP", "2027-01-01")
                .unwrap()
                .rate,
            55000.0
        );

        // Wrong pair -> None
        assert!(exchange_rate_lookup(&rates, "GBP", "IRR", "2026-06-01").is_none());
    }

    #[test]
    fn lookup_returns_none_for_unknown_pair() {
        let rates = vec![rate("IRR", "GBP", "2026-01-01", 42000.0)];
        assert!(exchange_rate_lookup(&rates, "IRR", "EUR", "2026-01-01").is_none());
    }

    #[test]
    fn convert_amount_rounds_once() {
        // 1,000,000 IRR minor units -> GBP at rate 1/42000, both exponent 2.
        let result = convert_amount(1_000_000, 2, 2, 1.0 / 42000.0).unwrap();
        assert_eq!(result, 24); // 0.24 GBP rounded to nearest minor unit
    }

    #[test]
    fn convert_amount_different_exponents() {
        // exponent 0 -> 2
        assert_eq!(convert_amount(100, 0, 2, 1.0).unwrap(), 10_000);
        // exponent 2 -> 0
        assert_eq!(convert_amount(100, 2, 0, 1.0).unwrap(), 1);
    }

    #[test]
    fn convert_amount_rejects_negative() {
        assert!(convert_amount(-100, 2, 2, 1.0).is_err());
    }

    #[test]
    fn convert_amount_rejects_zero_rate() {
        assert!(convert_amount(100, 2, 2, 0.0).is_err());
        assert!(convert_amount(100, 2, 2, -1.0).is_err());
    }

    #[test]
    fn rate_to_micro_scales_by_million() {
        assert_eq!(rate_to_micro(1.0), 1_000_000);
        assert_eq!(rate_to_micro(0.5), 500_000);
        assert_eq!(rate_to_micro(42000.0), 42_000_000_000);
    }

    #[test]
    fn scaled_convert_matches_f64_path_for_same_rate() {
        // rate 1/42000, 1,000,000 IRR minor -> 24 GBP minor (both exponent 2)
        let micro = rate_to_micro(1.0 / 42000.0);
        assert_eq!(convert_amount_scaled(1_000_000, 2, 2, micro).unwrap(), 24);
    }

    #[test]
    fn scaled_convert_handles_exponent_difference() {
        // exponent 0 -> 2, rate 1.0
        assert_eq!(convert_amount_scaled(100, 0, 2, 1_000_000).unwrap(), 10_000);
        // exponent 2 -> 0, rate 1.0
        assert_eq!(convert_amount_scaled(100, 2, 0, 1_000_000).unwrap(), 1);
    }

    #[test]
    fn scaled_convert_rounds_half_to_even() {
        // 1 * 0.5 = 0.5 -> 0 (even)
        assert_eq!(convert_amount_scaled(1, 0, 0, 500_000).unwrap(), 0);
        // 3 * 0.5 = 1.5 -> 2 (even)
        assert_eq!(convert_amount_scaled(3, 0, 0, 500_000).unwrap(), 2);
        // 5 * 0.5 = 2.5 -> 2 (even)
        assert_eq!(convert_amount_scaled(5, 0, 0, 500_000).unwrap(), 2);
    }

    #[test]
    fn scaled_convert_rejects_negative_and_zero_rate() {
        assert!(convert_amount_scaled(-1, 2, 2, 1_000_000).is_err());
        assert!(convert_amount_scaled(100, 2, 2, 0).is_err());
        assert!(convert_amount_scaled(100, 2, 2, -5).is_err());
    }
}
