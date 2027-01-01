use chrono::NaiveDate;

use crate::application::ports::TrialBalanceRepository;
use crate::domain::currency::exponent_for;
use crate::domain::fx::{convert_amount_scaled, exchange_rate_lookup};
use crate::domain::report::TrialBalanceRow;
use crate::error::AppError;

/// Validate an optional as-of date string (`YYYY-MM-DD`).
///
/// `None`/blank → `Ok(None)` (all-time). A present value must be a real calendar date,
/// otherwise `AppError::InvalidInput`.
pub fn parse_as_of(as_of: &Option<String>) -> Result<Option<NaiveDate>, AppError> {
    match as_of.as_deref() {
        None | Some("") => Ok(None),
        Some(s) => NaiveDate::parse_from_str(s, "%Y-%m-%d")
            .map(Some)
            .map_err(|_| {
                AppError::InvalidInput(format!("invalid as_of date '{s}', expected YYYY-MM-DD"))
            }),
    }
}

/// Validate an optional start/end range. Blank bounds are open-ended (`None`).
/// If both are present and `start > end`, returns `AppError::InvalidInput`.
pub fn parse_range(
    start: &Option<String>,
    end: &Option<String>,
) -> Result<(Option<NaiveDate>, Option<NaiveDate>), AppError> {
    let start = parse_as_of(start)?;
    let end = parse_as_of(end)?;
    if let (Some(s), Some(e)) = (start, end) {
        if s > e {
            return Err(AppError::InvalidInput(
                "start date must be on or before end date".to_string(),
            ));
        }
    }
    Ok((start, end))
}

/// Use case: build the trial balance (per-account net over posted lines).
///
/// `start`/`end` are ISO `YYYY-MM-DD` strings; `None` means an open bound.
/// `base_currency` is an optional ISO currency code (e.g. "IRR"). When set and different
/// from an account's currency, amounts are converted to base currency using exchange rates
/// as-of the report end date.
pub async fn trial_balance<R: TrialBalanceRepository>(
    repo: &R,
    start: Option<&str>,
    end: Option<&str>,
    base_currency: Option<&str>,
) -> Result<Vec<TrialBalanceRow>, AppError> {
    let mut rows = repo.trial_balance(start, end).await?;

    if let Some(base) = base_currency {
        let rates = repo.exchange_rates().await?;
        let as_of = end.unwrap_or("9999-12-31");
        // Base exponent comes from the currency registry, never hardcoded (R-04).
        let base_exponent = exponent_for(base);

        for row in &mut rows {
            if row.base_currency.is_none() {
                row.base_currency = Some(base.to_string());
            }
            if row.currency != base {
                if let Some(rate) = exchange_rate_lookup(&rates, &row.currency, base, as_of) {
                    let converted_opening = convert_amount_scaled(
                        row.opening_minor,
                        row.minor_unit_exponent,
                        base_exponent,
                        rate.rate_micro,
                    )?;
                    let converted_debit = convert_amount_scaled(
                        row.total_debit_minor,
                        row.minor_unit_exponent,
                        base_exponent,
                        rate.rate_micro,
                    )?;
                    let converted_credit = convert_amount_scaled(
                        row.total_credit_minor,
                        row.minor_unit_exponent,
                        base_exponent,
                        rate.rate_micro,
                    )?;
                    row.converted_opening_minor = Some(converted_opening);
                    row.converted_total_debit_minor = Some(converted_debit);
                    row.converted_total_credit_minor = Some(converted_credit);
                }
            } else {
                // Same currency as base: converted = original
                row.converted_opening_minor = Some(row.opening_minor);
                row.converted_total_debit_minor = Some(row.total_debit_minor);
                row.converted_total_credit_minor = Some(row.total_credit_minor);
            }
        }
    }

    Ok(rows)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parse_none_is_all_time() {
        assert_eq!(parse_as_of(&None).unwrap(), None);
        assert_eq!(parse_as_of(&Some(String::new())).unwrap(), None);
    }

    #[test]
    fn parse_valid_date() {
        let d = parse_as_of(&Some("2026-12-04".to_string())).unwrap();
        assert_eq!(d, Some(NaiveDate::from_ymd_opt(2026, 12, 4).unwrap()));
    }

    #[test]
    fn parse_impossible_date_errs() {
        assert!(parse_as_of(&Some("2026-13-01".to_string())).is_err());
        assert!(parse_as_of(&Some("2026-02-30".to_string())).is_err());
    }

    #[test]
    fn parse_bad_format_errs() {
        assert!(parse_as_of(&Some("04-12-2026".to_string())).is_err());
        assert!(parse_as_of(&Some("2026/12/04".to_string())).is_err());
    }

    #[test]
    fn range_both_none_is_ok() {
        assert_eq!(parse_range(&None, &None).unwrap(), (None, None));
    }

    #[test]
    fn range_valid_bounds() {
        let (s, e) = parse_range(
            &Some("2026-12-01".to_string()),
            &Some("2026-12-31".to_string()),
        )
        .unwrap();
        assert_eq!(s, Some(NaiveDate::from_ymd_opt(2026, 12, 1).unwrap()));
        assert_eq!(e, Some(NaiveDate::from_ymd_opt(2026, 12, 31).unwrap()));
    }

    #[test]
    fn range_one_sided_ok() {
        assert!(parse_range(&Some("2026-12-01".to_string()), &None).is_ok());
        assert!(parse_range(&None, &Some("2026-12-31".to_string())).is_ok());
    }

    #[test]
    fn range_inverted_errs() {
        let err = parse_range(
            &Some("2026-12-31".to_string()),
            &Some("2026-12-01".to_string()),
        );
        assert!(err.is_err());
    }

    #[test]
    fn range_equal_bounds_ok() {
        assert!(parse_range(
            &Some("2026-12-04".to_string()),
            &Some("2026-12-04".to_string()),
        )
        .is_ok());
    }
}

use crate::application::ports::ReportRepository;
use crate::domain::report::{
    AgingRow, BalanceSheetRow, CashFlowRow, GeneralLedgerRow, ProfitLossRow,
};

pub async fn profit_loss<R: ReportRepository>(
    repo: &R,
    start: Option<&str>,
    end: Option<&str>,
) -> Result<Vec<ProfitLossRow>, AppError> {
    repo.profit_loss(start, end).await
}
pub async fn balance_sheet<R: ReportRepository>(
    repo: &R,
    as_of: Option<&str>,
) -> Result<Vec<BalanceSheetRow>, AppError> {
    repo.balance_sheet(as_of).await
}
pub async fn general_ledger<R: ReportRepository>(
    repo: &R,
    account_id: Option<&str>,
    start: Option<&str>,
    end: Option<&str>,
) -> Result<Vec<GeneralLedgerRow>, AppError> {
    repo.general_ledger(account_id, start, end).await
}
pub async fn ar_ap_aging<R: ReportRepository>(
    repo: &R,
    as_of: Option<&str>,
) -> Result<Vec<AgingRow>, AppError> {
    parse_as_of(&as_of.map(|s| s.to_string()))?;
    repo.ar_ap_aging(as_of).await
}

pub async fn cash_flow<R: ReportRepository>(
    repo: &R,
    start: Option<&str>,
    end: Option<&str>,
) -> Result<Vec<CashFlowRow>, AppError> {
    repo.cash_flow(start, end).await
}
