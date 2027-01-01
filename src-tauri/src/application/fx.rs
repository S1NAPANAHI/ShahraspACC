//! FX use cases: manage exchange rates and convert amounts to a target currency.
//!
//! Thin orchestration over the [`FxRepository`] port. All arithmetic is delegated to the
//! pure domain functions (`convert_amount_scaled`, `exchange_rate_lookup`) so the money
//! rules stay in the domain layer (CONVENTIONS §17).

use crate::application::ports::FxRepository;
use crate::domain::currency::exponent_for;
use crate::domain::fx::{convert_amount_scaled, exchange_rate_lookup, ExchangeRate, RATE_SCALE};
use crate::error::AppError;

/// Use case: insert or update an exchange rate (idempotent on the unique tuple).
pub async fn upsert_rate<R: FxRepository>(
    repo: &R,
    rate: ExchangeRate,
) -> Result<ExchangeRate, AppError> {
    repo.upsert_rate(&rate).await?;
    Ok(rate)
}

/// Use case: list all stored exchange rates.
#[allow(dead_code)]
pub async fn list_rates<R: FxRepository>(repo: &R) -> Result<Vec<ExchangeRate>, AppError> {
    repo.list_rates().await
}

/// Use case: look up the latest rate on or before `as_of_date` for a currency pair.
pub async fn get_rate<R: FxRepository>(
    repo: &R,
    base_currency: &str,
    target_currency: &str,
    as_of_date: &str,
) -> Result<Option<ExchangeRate>, AppError> {
    let rates = repo.list_rates().await?;
    Ok(exchange_rate_lookup(&rates, base_currency, target_currency, as_of_date).cloned())
}

/// Use case: convert `amount_minor` from `from_currency` to `to_currency` using the latest
/// rate on or before `as_of_date`. Exponents come from the currency registry (no hardcode).
///
/// Errors with [`AppError::InvalidInput`] when no rate exists for the pair/date.
#[allow(dead_code)]
pub async fn convert<R: FxRepository>(
    repo: &R,
    amount_minor: i64,
    from_currency: &str,
    to_currency: &str,
    as_of_date: &str,
) -> Result<i64, AppError> {
    let rates = repo.list_rates().await?;
    let rate =
        exchange_rate_lookup(&rates, from_currency, to_currency, as_of_date).ok_or_else(|| {
            AppError::InvalidInput(format!(
                "no exchange rate for {from_currency}->{to_currency} on or before {as_of_date}"
            ))
        })?;

    let from_exponent = exponent_for(from_currency);
    let to_exponent = exponent_for(to_currency);
    convert_amount_scaled(amount_minor, from_exponent, to_exponent, rate.rate_micro)
}

/// Resolve the exchange rate (as `rate_micro`) for converting from `base_currency`
/// to `target_currency` on or before `as_of_date`.
///
/// Tries direct lookup (base -> target). If not found, tries inverse lookup (target -> base)
/// and computes the inverse rate. This handles cases where only one direction is stored.
///
/// Returns `rate_micro` (scaled by 1_000_000) for the base -> target direction.
/// Errors with [`AppError::InvalidInput`] when no rate exists in either direction.
pub async fn resolve_rate_micro<R: FxRepository + ?Sized>(
    repo: &R,
    base_currency: &str,
    target_currency: &str,
    as_of_date: &str,
) -> Result<i64, AppError> {
    let rates = repo.list_rates().await?;

    // Try direct: base -> target
    if let Some(rate) = exchange_rate_lookup(&rates, base_currency, target_currency, as_of_date) {
        return Ok(rate.rate_micro);
    }

    // Try inverse: target -> base, then invert
    if let Some(rate) = exchange_rate_lookup(&rates, target_currency, base_currency, as_of_date) {
        if rate.rate_micro > 0 {
            // Invert: rate_micro_base_to_target = 1_000_000^2 / rate_micro_target_to_base
            // Using i128 to avoid overflow
            let inverted = (RATE_SCALE as i128 * RATE_SCALE as i128) / rate.rate_micro as i128;
            return Ok(inverted as i64);
        }
    }

    Err(AppError::InvalidInput(format!(
        "no exchange rate for {base_currency}->{target_currency} (or inverse) on or before {as_of_date}"
    )))
}

/// Resolve the rate for a journal line at post time.
/// Uses IRR as the fixed base currency (per D-021) and the line's account currency as source.
/// We need the rate from account_currency -> IRR to convert to functional currency.
/// Returns (functional_currency, functional_rate_micro).
pub async fn resolve_line_rate<R: FxRepository + ?Sized>(
    repo: &R,
    account_currency: &str,
    entry_date: &str,
) -> Result<(String, i64), AppError> {
    const BASE_CURRENCY: &str = "IRR";
    // Look up rate from account_currency -> IRR (for conversion to functional currency)
    let rate_micro = resolve_rate_micro(repo, account_currency, BASE_CURRENCY, entry_date).await?;
    Ok((BASE_CURRENCY.to_string(), rate_micro))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::Mutex;

    /// Minimal in-memory fake for use-case tests (no DB).
    #[derive(Default)]
    struct FakeFx {
        rates: Mutex<Vec<ExchangeRate>>,
    }

    impl FakeFx {
        fn with(rates: Vec<ExchangeRate>) -> Self {
            Self {
                rates: Mutex::new(rates),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl FxRepository for FakeFx {
        async fn upsert_rate(&self, rate: &ExchangeRate) -> Result<(), AppError> {
            let mut guard = self.rates.lock().unwrap();
            match guard.iter_mut().find(|x| {
                x.base_currency == rate.base_currency
                    && x.target_currency == rate.target_currency
                    && x.rate_date == rate.rate_date
                    && x.source == rate.source
                    && x.rate_type == rate.rate_type
            }) {
                Some(existing) => *existing = rate.clone(),
                None => guard.push(rate.clone()),
            }
            Ok(())
        }
        async fn list_rates(&self) -> Result<Vec<ExchangeRate>, AppError> {
            Ok(self.rates.lock().unwrap().clone())
        }
    }

    fn rate(base: &str, target: &str, date: &str, micro: i64) -> ExchangeRate {
        ExchangeRate {
            base_currency: base.to_string(),
            target_currency: target.to_string(),
            rate_date: date.to_string(),
            rate: micro as f64 / 1_000_000.0,
            rate_micro: micro,
            source: "manual".to_string(),
            rate_type: "manual".to_string(),
        }
    }

    #[tokio::test]
    async fn get_rate_returns_latest_on_or_before() {
        let repo = FakeFx::with(vec![
            rate("IRR", "GBP", "2026-01-01", 42_000_000_000),
            rate("IRR", "GBP", "2026-06-01", 50_000_000_000),
        ]);
        let found = get_rate(&repo, "IRR", "GBP", "2026-09-01").await.unwrap();
        assert_eq!(found.unwrap().rate_micro, 50_000_000_000);
    }

    #[tokio::test]
    async fn get_rate_unknown_pair_is_none() {
        let repo = FakeFx::with(vec![rate("IRR", "GBP", "2026-01-01", 42_000_000_000)]);
        assert!(get_rate(&repo, "GBP", "IRR", "2026-01-01")
            .await
            .unwrap()
            .is_none());
    }

    #[tokio::test]
    async fn convert_uses_registry_exponents() {
        // 1,000,000 IRR minor (exp 2) -> GBP (exp 2) at 1/42000 -> 24
        let repo = FakeFx::with(vec![rate("IRR", "GBP", "2026-01-01", 24)]);
        let out = convert(&repo, 1_000_000, "IRR", "GBP", "2026-01-01")
            .await
            .unwrap();
        assert_eq!(out, 24);
    }

    #[tokio::test]
    async fn convert_errors_without_rate() {
        let repo = FakeFx::with(vec![]);
        assert!(convert(&repo, 100, "GBP", "EUR", "2026-01-01")
            .await
            .is_err());
    }

    #[tokio::test]
    async fn upsert_then_list_roundtrips() {
        let repo = FakeFx::default();
        upsert_rate(&repo, rate("GBP", "EUR", "2026-02-01", 920_000))
            .await
            .unwrap();
        let all = list_rates(&repo).await.unwrap();
        assert_eq!(all.len(), 1);
        assert_eq!(all[0].rate_micro, 920_000);
    }

    #[tokio::test]
    async fn convert_uses_zero_exponent_for_jpy_base() {
        // JPY (exp 0) -> GBP (exp 2) at rate 0.0067 (rate_micro 6700)
        // 1000 JPY minor * 10^(2-0) * 6700 / 1e6 = 1000*100*6700/1e6 = 670
        let repo = FakeFx::with(vec![rate("JPY", "GBP", "2026-01-01", 6_700)]);
        let out = convert(&repo, 1_000, "JPY", "GBP", "2026-01-01")
            .await
            .unwrap();
        assert_eq!(out, 670);
    }

    #[test]
    fn registry_exponents_are_not_hardcoded_to_two() {
        // Guard against regressing to a hardcoded exponent 2 (R-04).
        assert_eq!(exponent_for("JPY"), 0);
        assert_eq!(exponent_for("BHD"), 3);
        assert_eq!(exponent_for("GBP"), 2);
    }

    #[tokio::test]
    async fn resolve_rate_micro_direct_lookup() {
        let repo = FakeFx::with(vec![rate("GBP", "IRR", "2026-01-01", 10_000)]);
        let rate = resolve_rate_micro(&repo, "GBP", "IRR", "2026-01-01")
            .await
            .unwrap();
        assert_eq!(rate, 10_000);
    }

    #[tokio::test]
    async fn resolve_rate_micro_inverse_lookup() {
        // Only IRR->GBP rate stored, but we need GBP->IRR
        // IRR->GBP = 100,000 (1 IRR = 0.1 GBP) => GBP->IRR = 10,000,000 (1 GBP = 10 IRR)
        let repo = FakeFx::with(vec![rate("IRR", "GBP", "2026-01-01", 100_000)]);
        let rate = resolve_rate_micro(&repo, "GBP", "IRR", "2026-01-01")
            .await
            .unwrap();
        // Inverse: 1e6^2 / 100_000 = 10,000,000
        assert_eq!(rate, 10_000_000);
    }

    #[tokio::test]
    async fn resolve_rate_micro_errors_without_rate() {
        let repo = FakeFx::with(vec![]);
        assert!(resolve_rate_micro(&repo, "GBP", "IRR", "2026-01-01")
            .await
            .is_err());
    }

    #[tokio::test]
    async fn resolve_line_rate_uses_account_currency_as_source() {
        // resolve_line_rate looks up account_currency -> IRR
        let repo = FakeFx::with(vec![rate("GBP", "IRR", "2026-01-01", 10_000)]);
        let (currency, rate) = resolve_line_rate(&repo, "GBP", "2026-01-01").await.unwrap();
        assert_eq!(currency, "IRR");
        assert_eq!(rate, 10_000);
    }
}
