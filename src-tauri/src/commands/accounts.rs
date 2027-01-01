use tauri::State;

use crate::application::accounts::{
    create_account as create_account_use_case, delete_account as delete_account_use_case,
    get_account as get_account_use_case, list_accounts as list_accounts_use_case,
    update_account as update_account_use_case,
};
use crate::domain::account::{Account, CreateAccountInput, UpdateAccountInput};
use crate::error::AppError;
use crate::infrastructure::account_repo::SqliteAccountRepo;
use crate::AppState;

#[tauri::command]
pub async fn list_accounts(state: State<'_, AppState>) -> Result<Vec<Account>, AppError> {
    let repo = SqliteAccountRepo::new(state.pool.clone());
    list_accounts_use_case(&repo).await
}

#[tauri::command]
pub async fn create_account(
    state: State<'_, AppState>,
    input: CreateAccountInput,
) -> Result<Account, AppError> {
    let repo = SqliteAccountRepo::new(state.pool.clone());
    create_account_use_case(&repo, input).await
}

#[tauri::command]
pub async fn update_account(
    state: State<'_, AppState>,
    input: UpdateAccountInput,
) -> Result<Account, AppError> {
    let repo = SqliteAccountRepo::new(state.pool.clone());
    update_account_use_case(&repo, input).await
}

#[tauri::command]
pub async fn delete_account(state: State<'_, AppState>, id: String) -> Result<(), AppError> {
    let repo = SqliteAccountRepo::new(state.pool.clone());
    delete_account_use_case(&repo, &id).await
}

#[tauri::command]
pub async fn get_account(
    state: State<'_, AppState>,
    id: String,
) -> Result<Option<Account>, AppError> {
    let repo = SqliteAccountRepo::new(state.pool.clone());
    get_account_use_case(&repo, &id).await
}
