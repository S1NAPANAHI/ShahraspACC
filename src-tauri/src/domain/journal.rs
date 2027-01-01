use crate::domain::fx::RATE_SCALE;
use serde::Serialize;

/// A single balanced line. Currency is derived from the account (single source of truth).
///
/// A line also carries a functional-amount snapshot: the line amount converted to the
/// functional (reporting) currency at post time, plus the rate used
/// (`functional_rate_micro` = rate * 1e6) so the conversion can be audited without
/// recomputation. `functional_amount_minor == round(amount_minor * functional_rate_micro / 1e6)`
/// (round-half-even, see [`compute_functional_amount`]).
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct JournalLine {
    pub account_id: String,
    pub currency: String,
    pub debit_minor: i64,
    pub credit_minor: i64,
    pub description: Option<String>,
    /// Amount converted to the functional currency, in the functional currency's minor units.
    pub functional_amount_minor: i64,
    /// Functional (reporting) currency code for this line.
    pub functional_currency: String,
    /// Exchange rate used for the conversion, scaled by 1e6 (`rate * 1_000_000`).
    pub functional_rate_micro: i64,
}

/// A posted journal entry with its lines.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct JournalEntry {
    pub id: String,
    pub date: String,
    pub description: String,
    pub reference: Option<String>,
    pub status: String,
    pub lines: Vec<JournalLine>,
}

/// Validate per-currency balance and one-sided lines. Pure; no I/O.
///
/// Rules: at least one line; each line has exactly one of debit/credit > 0; for every
/// currency present, the sum of debits equals the sum of credits (integer minor units).
pub fn check_balance(lines: &[JournalLine]) -> Result<(), String> {
    if lines.is_empty() {
        return Err("entry must have at least one line".to_string());
    }

    use std::collections::BTreeMap;
    let mut totals: BTreeMap<&str, (i64, i64)> = BTreeMap::new();

    for line in lines {
        if line.debit_minor < 0 || line.credit_minor < 0 {
            return Err("amounts must be non-negative".to_string());
        }
        let debit_positive = line.debit_minor > 0;
        let credit_positive = line.credit_minor > 0;
        if debit_positive == credit_positive {
            return Err(format!(
                "line for account {} must have exactly one of debit/credit",
                line.account_id
            ));
        }
        let entry = totals.entry(line.currency.as_str()).or_insert((0, 0));
        entry.0 += line.debit_minor;
        entry.1 += line.credit_minor;
    }

    for (currency, (debit, credit)) in &totals {
        if debit != credit {
            return Err(format!(
                "currency {} is unbalanced: debits {} != credits {}",
                currency, debit, credit
            ));
        }
    }

    Ok(())
}

/// Compute the functional amount for a line: `round(amount_minor * rate_micro / 1e6)`.
///
/// Pure integer arithmetic with round-half-even (banker's rounding), rounding exactly once.
/// `i128` intermediates prevent overflow on large amounts or rates. `amount_minor` must be
/// non-negative (enforced by [`check_balance`] at the call site) and `rate_micro` must be
/// positive (defaults to [`RATE_SCALE`] = rate 1.0 when no conversion is applied).
pub fn compute_functional_amount(amount_minor: i64, rate_micro: i64) -> i64 {
    if amount_minor < 0 || rate_micro <= 0 {
        return 0;
    }
    let numerator: i128 = amount_minor as i128 * rate_micro as i128;
    let denominator: i128 = RATE_SCALE as i128;

    let mut quotient = numerator / denominator;
    let remainder = numerator % denominator;
    let twice = 2 * remainder;

    // Round half to even on a non-negative rational numerator/denominator.
    if twice > denominator || (twice == denominator && quotient % 2 != 0) {
        quotient += 1;
    }

    quotient as i64
}

/// Validate that a line's `functional_amount_minor` matches
/// `amount_minor * functional_rate_micro / 1e6` (round-half-even).
///
/// `amount_minor` is the line's posted amount (the positive of `debit_minor`/`credit_minor`;
/// exactly one is positive per [`check_balance`]). Returns an error when the snapshot is
/// inconsistent, guarding against a drifted stored value.
pub fn validate_functional_amount(line: &JournalLine) -> Result<(), String> {
    let amount_minor = line.debit_minor + line.credit_minor;
    let expected = compute_functional_amount(amount_minor, line.functional_rate_micro);
    if line.functional_amount_minor != expected {
        return Err(format!(
            "line functional amount mismatch for account {}: functional_amount_minor {} != expected {} (rate_micro {})",
            line.account_id,
            line.functional_amount_minor,
            expected,
            line.functional_rate_micro
        ));
    }
    Ok(())
}

/// Compute the FX gain/loss for a line when reversing an entry.
///
/// The gain/loss is the difference between the functional amount at post time
/// (using the stored `functional_rate_micro`) and the functional amount at
/// reversal time (using the `current_rate_micro`). Both amounts are in the
/// functional currency's minor units.
///
/// Returns a positive value for gain, negative for loss (from the perspective
/// of the functional currency). The gain/loss is in the functional currency's minor units.
pub fn compute_fx_gain_loss(
    amount_minor: i64,
    original_rate_micro: i64,
    current_rate_micro: i64,
) -> i64 {
    if amount_minor == 0 || original_rate_micro <= 0 || current_rate_micro <= 0 {
        return 0;
    }
    let original_functional = compute_functional_amount(amount_minor, original_rate_micro);
    let current_functional = compute_functional_amount(amount_minor, current_rate_micro);
    current_functional - original_functional
}

#[cfg(test)]
mod tests {
    use super::*;

    fn line(account: &str, currency: &str, debit: i64, credit: i64) -> JournalLine {
        JournalLine {
            account_id: account.to_string(),
            currency: currency.to_string(),
            debit_minor: debit,
            credit_minor: credit,
            description: None,
            // rate 1.0 → functional amount equals the line amount, same currency
            functional_amount_minor: debit + credit,
            functional_currency: currency.to_string(),
            functional_rate_micro: RATE_SCALE,
        }
    }

    #[test]
    fn single_currency_balanced_ok() {
        let lines = vec![line("a", "GBP", 1000, 0), line("b", "GBP", 0, 1000)];
        assert!(check_balance(&lines).is_ok());
    }

    #[test]
    fn single_currency_unbalanced_err() {
        let lines = vec![line("a", "GBP", 1000, 0), line("b", "GBP", 0, 900)];
        assert!(check_balance(&lines).is_err());
    }

    #[test]
    fn multi_currency_each_must_balance() {
        let ok = vec![
            line("a", "GBP", 500, 0),
            line("b", "GBP", 0, 500),
            line("c", "EUR", 300, 0),
            line("d", "EUR", 0, 300),
        ];
        assert!(check_balance(&ok).is_ok());

        let bad = vec![
            line("a", "GBP", 500, 0),
            line("b", "GBP", 0, 500),
            line("c", "EUR", 300, 0),
            line("d", "EUR", 0, 200),
        ];
        assert!(check_balance(&bad).is_err());
    }

    #[test]
    fn two_sided_line_err() {
        let lines = vec![line("a", "GBP", 100, 100)];
        assert!(check_balance(&lines).is_err());
    }

    #[test]
    fn empty_err() {
        assert!(check_balance(&[]).is_err());
    }

    #[test]
    fn compute_functional_amount_rate_one_equals_amount() {
        assert_eq!(compute_functional_amount(1000, RATE_SCALE), 1000);
        assert_eq!(compute_functional_amount(0, RATE_SCALE), 0);
    }

    #[test]
    fn compute_functional_amount_converts_by_rate() {
        // rate 0.5 (500_000 micro): 1000 -> 500
        assert_eq!(compute_functional_amount(1000, 500_000), 500);
        // rate 2.0 (2_000_000 micro): 1000 -> 2000
        assert_eq!(compute_functional_amount(1000, 2_000_000), 2000);
    }

    #[test]
    fn compute_functional_amount_rounds_half_to_even() {
        // 1 * 0.5 = 0.5 -> 0 (even)
        assert_eq!(compute_functional_amount(1, 500_000), 0);
        // 3 * 0.5 = 1.5 -> 2 (even)
        assert_eq!(compute_functional_amount(3, 500_000), 2);
        // 5 * 0.5 = 2.5 -> 2 (even)
        assert_eq!(compute_functional_amount(5, 500_000), 2);
    }

    #[test]
    fn compute_functional_amount_zero_or_negative_rate_returns_zero() {
        assert_eq!(compute_functional_amount(1000, 0), 0);
        assert_eq!(compute_functional_amount(1000, -1), 0);
    }

    #[test]
    fn validate_functional_amount_consistent_ok() {
        let line = line("a", "GBP", 1000, 0);
        assert!(validate_functional_amount(&line).is_ok());
    }

    #[test]
    fn validate_functional_amount_inconsistent_err() {
        let mut line = line("a", "GBP", 1000, 0);
        line.functional_amount_minor = 999; // should be 1000 at rate 1.0
        assert!(validate_functional_amount(&line).is_err());
    }

    #[test]
    fn validate_functional_amount_converted_ok() {
        // 1000 minor at rate 0.5 -> 500 functional
        let line = JournalLine {
            account_id: "a".to_string(),
            currency: "GBP".to_string(),
            debit_minor: 1000,
            credit_minor: 0,
            description: None,
            functional_amount_minor: 500,
            functional_currency: "EUR".to_string(),
            functional_rate_micro: 500_000,
        };
        assert!(validate_functional_amount(&line).is_ok());
    }

    #[test]
    fn validate_functional_amount_converted_err() {
        // 1000 minor at rate 0.5 -> expected 500, stored 501
        let line = JournalLine {
            account_id: "a".to_string(),
            currency: "GBP".to_string(),
            debit_minor: 1000,
            credit_minor: 0,
            description: None,
            functional_amount_minor: 501,
            functional_currency: "EUR".to_string(),
            functional_rate_micro: 500_000,
        };
        assert!(validate_functional_amount(&line).is_err());
    }
}
