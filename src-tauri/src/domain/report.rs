use serde::Serialize;

/// Per-account trial balance row (posted lines only).
///
/// `opening_minor` is the net (debit-positive) of posted lines strictly before the as-of
/// date (0 when no as-of date is given). `total_debit_minor`/`total_credit_minor` are the
/// movement on the as-of date (posted lines with `date = as_of`, or all posted lines when
/// no as-of date is given).
///
/// When `base_currency` is set and differs from `currency`, `converted_*` fields hold the
/// amounts converted to base currency using exchange rates as-of the report date.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct TrialBalanceRow {
    pub account_id: String,
    pub code: String,
    pub name: String,
    pub currency: String,
    /// Minor unit exponent for this account's currency (ISO 4217, e.g. 2 for EUR/IRR).
    pub minor_unit_exponent: u32,
    pub opening_minor: i64,
    pub total_debit_minor: i64,
    pub total_credit_minor: i64,
    /// Target base currency for conversion (None = no conversion).
    pub base_currency: Option<String>,
    /// Opening balance converted to base currency (None if no conversion).
    pub converted_opening_minor: Option<i64>,
    /// Total debits converted to base currency (None if no conversion).
    pub converted_total_debit_minor: Option<i64>,
    /// Total credits converted to base currency (None if no conversion).
    pub converted_total_credit_minor: Option<i64>,
}

impl TrialBalanceRow {
    /// Net movement within the window, debit-positive (Σdebit − Σcredit).
    pub fn net_minor(&self) -> i64 {
        self.total_debit_minor - self.total_credit_minor
    }

    /// Closing balance, debit-positive (opening + net movement).
    #[allow(dead_code)]
    pub fn closing_minor(&self) -> i64 {
        self.opening_minor + self.net_minor()
    }

    /// Net movement converted to base currency, or None if no conversion requested.
    #[allow(dead_code)]
    pub fn converted_net_minor(&self) -> Option<i64> {
        self.converted_total_debit_minor
            .zip(self.converted_total_credit_minor)
            .map(|(d, c)| d - c)
    }

    /// Closing balance converted to base currency, or None if no conversion requested.
    #[allow(dead_code)]
    pub fn converted_closing_minor(&self) -> Option<i64> {
        self.converted_opening_minor
            .zip(self.converted_net_minor())
            .map(|(o, n)| o + n)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn row(opening: i64, debit: i64, credit: i64) -> TrialBalanceRow {
        TrialBalanceRow {
            account_id: "a".to_string(),
            code: "1000".to_string(),
            name: "Cash".to_string(),
            currency: "GBP".to_string(),
            minor_unit_exponent: 2,
            opening_minor: opening,
            total_debit_minor: debit,
            total_credit_minor: credit,
            base_currency: None,
            converted_opening_minor: None,
            converted_total_debit_minor: None,
            converted_total_credit_minor: None,
        }
    }

    #[test]
    fn net_is_debit_positive() {
        assert_eq!(row(0, 1000, 400).net_minor(), 600);
        assert_eq!(row(0, 0, 900).net_minor(), -900);
    }

    #[test]
    fn closing_is_opening_plus_net() {
        assert_eq!(row(500, 1000, 400).closing_minor(), 1100);
        assert_eq!(row(0, 300, 300).closing_minor(), 0);
    }
}

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct ProfitLossRow {
    pub account_id: String,
    pub code: String,
    pub name: String,
    pub account_type: String,
    pub currency: String,
    pub minor_unit_exponent: u32,
    pub total_debit_minor: i64,
    pub total_credit_minor: i64,
    pub net_minor: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct BalanceSheetRow {
    pub account_id: String,
    pub code: String,
    pub name: String,
    pub account_type: String,
    pub currency: String,
    pub minor_unit_exponent: u32,
    pub balance_minor: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct GeneralLedgerRow {
    pub entry_id: String,
    pub date: String,
    pub description: String,
    pub account_id: String,
    pub account_code: String,
    pub debit_minor: i64,
    pub credit_minor: i64,
    pub running_balance_minor: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct AgingBucket {
    pub bucket: String,
    pub amount_minor: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct AgingRow {
    pub account_id: String,
    pub account_code: String,
    pub account_name: String,
    pub currency: String,
    pub minor_unit_exponent: u32,
    pub total_minor: i64,
    pub buckets: Vec<AgingBucket>,
}

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
pub struct CashFlowRow {
    pub category: String,
    pub account_id: String,
    pub code: String,
    pub name: String,
    pub account_type: String,
    pub currency: String,
    pub minor_unit_exponent: u32,
    pub inflow_minor: i64,
    pub outflow_minor: i64,
    pub net_minor: i64,
}
