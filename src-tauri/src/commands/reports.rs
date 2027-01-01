use tauri::State;

use crate::application::reports::{parse_range, trial_balance as trial_balance_use_case};
use crate::domain::report::TrialBalanceRow;
use crate::error::AppError;
use crate::infrastructure::report_repo::SqliteReportRepo;
use crate::AppState;

/// Trial balance: per-account net movement over posted lines within an inclusive range.
/// Thin.
///
/// `start`/`end` are optional ISO `YYYY-MM-DD` dates; omitted/blank means an open bound.
/// `base_currency` is an optional ISO currency code (e.g. "IRR"); when set, amounts are
/// converted to base currency using exchange rates.
#[tauri::command]
pub async fn get_trial_balance(
    state: State<'_, AppState>,
    start: Option<String>,
    end: Option<String>,
    base_currency: Option<String>,
) -> Result<Vec<TrialBalanceRow>, AppError> {
    parse_range(&start, &end)?;
    let repo = SqliteReportRepo::new(state.pool.clone());
    trial_balance_use_case(
        &repo,
        start.as_deref(),
        end.as_deref(),
        base_currency.as_deref(),
    )
    .await
}

use crate::application::reports::{
    ar_ap_aging as aging_uc, balance_sheet as bs_uc, cash_flow as cf_uc, general_ledger as gl_uc,
    profit_loss as pl_uc,
};
use crate::domain::report::{
    AgingRow, BalanceSheetRow, CashFlowRow, GeneralLedgerRow, ProfitLossRow,
};

#[tauri::command]
pub async fn get_profit_loss(
    state: State<'_, AppState>,
    start: Option<String>,
    end: Option<String>,
) -> Result<Vec<ProfitLossRow>, AppError> {
    let repo = SqliteReportRepo::new(state.pool.clone());
    pl_uc(&repo, start.as_deref(), end.as_deref()).await
}
#[tauri::command]
pub async fn get_balance_sheet(
    state: State<'_, AppState>,
    as_of: Option<String>,
) -> Result<Vec<BalanceSheetRow>, AppError> {
    let repo = SqliteReportRepo::new(state.pool.clone());
    bs_uc(&repo, as_of.as_deref()).await
}
#[tauri::command]
pub async fn get_general_ledger(
    state: State<'_, AppState>,
    account_id: Option<String>,
    start: Option<String>,
    end: Option<String>,
) -> Result<Vec<GeneralLedgerRow>, AppError> {
    let repo = SqliteReportRepo::new(state.pool.clone());
    gl_uc(
        &repo,
        account_id.as_deref(),
        start.as_deref(),
        end.as_deref(),
    )
    .await
}
#[tauri::command]
pub async fn get_ar_ap_aging(
    state: State<'_, AppState>,
    as_of: Option<String>,
) -> Result<Vec<AgingRow>, AppError> {
    let repo = SqliteReportRepo::new(state.pool.clone());
    aging_uc(&repo, as_of.as_deref()).await
}

#[tauri::command]
pub async fn get_cash_flow(
    state: State<'_, AppState>,
    start: Option<String>,
    end: Option<String>,
) -> Result<Vec<CashFlowRow>, AppError> {
    let repo = SqliteReportRepo::new(state.pool.clone());
    cf_uc(&repo, start.as_deref(), end.as_deref()).await
}
