use crate::application::fiscal_period::{
    close_period as close_period_uc, get_all_periods as get_all_periods_uc,
    get_current_period as get_current_period_uc, is_date_allowed as is_date_allowed_uc,
    open_period as open_period_uc, reopen_period as reopen_period_uc,
};
use crate::application::ports::FiscalPeriodRepository;
use crate::domain::fiscal_period::FiscalPeriod;
use crate::error::AppError;
use crate::infrastructure::fiscal_period_repo::SqliteFiscalPeriodRepo;
use crate::AppState;
use serde::{Deserialize, Serialize};
use tauri::State;

/// Input to `open_fiscal_period`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OpenFiscalPeriodInput {
    pub profile_id: String,
    pub start_date: String,
    pub end_date: String,
}

/// Input to `close_fiscal_period`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CloseFiscalPeriodInput {
    pub profile_id: String,
    pub reason: String,
}

/// Input to `reopen_fiscal_period`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReopenFiscalPeriodInput {
    pub period_id: String,
}

/// Input to `get_fiscal_periods`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GetFiscalPeriodsInput {
    pub profile_id: String,
}

/// Input to `get_current_fiscal_period`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GetCurrentFiscalPeriodInput {
    pub profile_id: String,
}

/// Input to `is_date_in_open_period`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct IsDateInOpenPeriodInput {
    pub profile_id: String,
    pub date: String,
}

fn repo(state: &State<'_, AppState>) -> SqliteFiscalPeriodRepo {
    SqliteFiscalPeriodRepo::new(state.pool.clone())
}

/// Open a new fiscal period for a profile (sets it as current).
#[tauri::command]
pub async fn open_fiscal_period(
    state: State<'_, AppState>,
    input: OpenFiscalPeriodInput,
) -> Result<FiscalPeriod, AppError> {
    open_period_uc(
        &repo(&state),
        &input.profile_id,
        &input.start_date,
        &input.end_date,
    )
    .await
}

/// Close the current period for a profile and open the next one.
#[tauri::command]
pub async fn close_fiscal_period(
    state: State<'_, AppState>,
    input: CloseFiscalPeriodInput,
) -> Result<FiscalPeriod, AppError> {
    close_period_uc(&repo(&state), &input.profile_id, &input.reason).await
}

/// Reopen a closed period.
#[tauri::command]
pub async fn reopen_fiscal_period(
    state: State<'_, AppState>,
    input: ReopenFiscalPeriodInput,
) -> Result<FiscalPeriod, AppError> {
    reopen_period_uc(&repo(&state), &input.period_id).await
}

/// List all fiscal periods for a profile.
#[tauri::command]
pub async fn get_fiscal_periods(
    state: State<'_, AppState>,
    input: GetFiscalPeriodsInput,
) -> Result<Vec<FiscalPeriod>, AppError> {
    get_all_periods_uc(&repo(&state), &input.profile_id).await
}

/// Get the current fiscal period for a profile.
#[tauri::command]
pub async fn get_current_fiscal_period(
    state: State<'_, AppState>,
    input: GetCurrentFiscalPeriodInput,
) -> Result<Option<FiscalPeriod>, AppError> {
    get_current_period_uc(&repo(&state), &input.profile_id).await
}

/// Return `true` if `date` falls within an open period (posting guard).
#[tauri::command]
pub async fn is_date_in_open_period(
    state: State<'_, AppState>,
    input: IsDateInOpenPeriodInput,
) -> Result<bool, AppError> {
    is_date_allowed_uc(&repo(&state), &input.profile_id, &input.date).await
}
