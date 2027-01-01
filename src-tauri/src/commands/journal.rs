use tauri::State;

use crate::application::journal::{
    list_entries, post_draft, post_drafts, post_entry, reverse_entry, NewEntryInput,
};
use crate::application::ports::FiscalPeriodRepository;
use crate::application::ports::JournalRepository;
use crate::domain::journal::JournalEntry;
use crate::error::AppError;
use crate::infrastructure::account_repo::SqliteAccountRepo;
use crate::infrastructure::fiscal_period_repo::SqliteFiscalPeriodRepo;
use crate::infrastructure::fx_repo::SqliteFxRepo;
use crate::infrastructure::journal_repo::SqliteJournalRepo;
use crate::AppState;

/// Create a balanced journal entry as a draft. Thin: build repos, call the use case.
/// Looks up exchange rates from exchange_rates table for lines without explicit rate.
#[tauri::command]
pub async fn post_journal_entry(
    state: State<'_, AppState>,
    input: NewEntryInput,
) -> Result<JournalEntry, AppError> {
    let accounts = SqliteAccountRepo::new(state.pool.clone());
    let journal = SqliteJournalRepo::new(state.pool.clone());
    let fx = SqliteFxRepo::new(state.pool.clone());
    let fiscal = SqliteFiscalPeriodRepo::new(state.pool.clone());
    post_entry(&accounts, &journal, &fx, &fiscal, input).await
}

/// List all journal entries (any status).
#[tauri::command]
pub async fn list_journal_entries(
    state: State<'_, AppState>,
) -> Result<Vec<JournalEntry>, AppError> {
    let journal = SqliteJournalRepo::new(state.pool.clone());
    list_entries(&journal).await
}

/// Post a draft (draft → posted).
#[tauri::command]
pub async fn post_journal_draft(
    state: State<'_, AppState>,
    id: String,
    profile_id: String,
) -> Result<(), AppError> {
    let journal = SqliteJournalRepo::new(state.pool.clone());
    let fiscal = SqliteFiscalPeriodRepo::new(state.pool.clone());
    let entry = journal
        .get(&id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown entry id: {id}")))?;
    use crate::application::fiscal_period::is_date_allowed as is_date_allowed_uc;
    if !is_date_allowed_uc(&fiscal, &profile_id, &entry.date).await? {
        return Err(AppError::InvalidInput(format!(
            "date {} is outside the open fiscal period for profile {}",
            entry.date, profile_id
        )));
    }
    post_draft(&journal, &profile_id, &fiscal, &id).await
}

/// Post multiple drafts (per-entry independent). Skips non-drafts.
/// Returns per-id results so the caller can surface which ids failed.
#[tauri::command]
pub async fn post_journal_drafts(
    state: State<'_, AppState>,
    ids: Vec<String>,
    profile_id: String,
) -> Result<BulkPostSummary, AppError> {
    let journal = SqliteJournalRepo::new(state.pool.clone());
    let fiscal = SqliteFiscalPeriodRepo::new(state.pool.clone());
    let results = post_drafts(&journal, &profile_id, &fiscal, &ids).await;
    Ok(BulkPostSummary {
        results: ids
            .iter()
            .zip(results)
            .map(|(id, result)| BulkPostResult {
                id: id.clone(),
                ok: result.is_ok(),
                error: result.err().map(|e| e.to_string()),
            })
            .collect(),
    })
}

/// Reverse a posted entry (posted → reversed) via a compensating entry.
/// `reason` is optional and, when present, stored on the compensating entry.
/// Computes FX gain/loss using current exchange rates and posts to gain/loss account.
#[tauri::command]
pub async fn reverse_journal_entry(
    state: State<'_, AppState>,
    id: String,
    reason: Option<String>,
) -> Result<JournalEntry, AppError> {
    let journal = SqliteJournalRepo::new(state.pool.clone());
    let fx = SqliteFxRepo::new(state.pool.clone());
    // Default gain/loss account ID; in production this would be configurable
    const GAIN_LOSS_ACCOUNT_ID: &str = "fx-gain-loss";
    reverse_entry(&journal, &fx, &id, reason, GAIN_LOSS_ACCOUNT_ID).await
}

/// Per-id result of a bulk post, serializable across the Tauri boundary.
#[derive(Debug, Clone, serde::Serialize)]
pub struct BulkPostResult {
    pub id: String,
    pub ok: bool,
    pub error: Option<String>,
}

/// Summary of a bulk post operation.
#[derive(Debug, Clone, serde::Serialize)]
pub struct BulkPostSummary {
    pub results: Vec<BulkPostResult>,
}
