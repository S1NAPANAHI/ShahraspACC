use tauri::State;

use crate::application::fx;
use crate::domain::fx::ExchangeRate;
use crate::error::AppError;
use crate::infrastructure::fx_repo::SqliteFxRepo;
use crate::AppState;

/// Set or upsert an exchange rate. Manual entry only (no live feeds per scope).
///
/// Thin command: parses input, calls the application use case, maps the result. All SQL
/// lives in `infrastructure::fx_repo` (CONVENTIONS §6/§17).
#[tauri::command]
pub async fn set_exchange_rate(
    state: State<'_, AppState>,
    base_currency: String,
    target_currency: String,
    rate_date: String,
    rate: f64,
    source: String,
    rate_type: Option<String>,
) -> Result<ExchangeRate, AppError> {
    let entry = ExchangeRate {
        base_currency,
        target_currency,
        rate_date,
        rate,
        // rate_micro is derived from `rate` inside the repository when left at 0.
        rate_micro: 0,
        source,
        rate_type: rate_type.unwrap_or_else(|| "manual".to_string()),
    };

    let repo = SqliteFxRepo::new(state.pool.clone());
    fx::upsert_rate(&repo, entry).await
}

/// Get the latest exchange rate on or before `as_of_date` for a currency pair.
#[tauri::command]
pub async fn get_exchange_rate(
    state: State<'_, AppState>,
    base_currency: String,
    target_currency: String,
    as_of_date: String,
) -> Result<Option<ExchangeRate>, AppError> {
    let repo = SqliteFxRepo::new(state.pool.clone());
    fx::get_rate(&repo, &base_currency, &target_currency, &as_of_date).await
}
