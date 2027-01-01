//! Expense Tauri commands.
//!
//! Thin presentation layer: parse input, call the application use case, map the
//! result. Matches the IPC contract in `src/lib/ipc/expense.ts`:
//!   list_expenses        -> Expense[]
//!   get_expense { id }   -> Expense | null
//!   create_expense input -> Expense
//!   update_expense input -> Expense
//!   delete_expense { id } -> void
//!   attach_receipt { expenseId, fileName, mimeType, dataUrl } -> ReceiptAttachResult
//!
//! `attach_receipt` receives camelCase keys from the webview (see
//! `AttachReceiptParams`); all other commands use snake-case payloads matching
//! the frontend `CreateExpenseInput`/`UpdateExpenseInput`.

use tauri::State;

use crate::application::expense::{
    attach_receipt as attach_receipt_use_case, create_expense as create_expense_use_case,
    delete_expense as delete_expense_use_case, get_expense as get_expense_use_case,
    list_expenses as list_expenses_use_case, update_expense as update_expense_use_case,
};
use crate::domain::expense::{
    CreateExpenseInput, Expense, ReceiptAttachResult, UpdateExpenseInput,
};
use crate::error::AppError;
use crate::infrastructure::expense_repo::SqliteExpenseRepo;
use crate::AppState;

/// List all expenses.
#[tauri::command]
pub async fn list_expenses(state: State<'_, AppState>) -> Result<Vec<Expense>, AppError> {
    let repo = SqliteExpenseRepo::new(state.pool.clone());
    list_expenses_use_case(&repo).await
}

/// Get a single expense by id.
#[tauri::command]
pub async fn get_expense(
    state: State<'_, AppState>,
    id: String,
) -> Result<Option<Expense>, AppError> {
    let repo = SqliteExpenseRepo::new(state.pool.clone());
    get_expense_use_case(&repo, &id).await
}

/// Create a new expense.
#[tauri::command]
pub async fn create_expense(
    state: State<'_, AppState>,
    input: CreateExpenseInput,
) -> Result<Expense, AppError> {
    let repo = SqliteExpenseRepo::new(state.pool.clone());
    create_expense_use_case(&repo, input).await
}

/// Update an existing expense.
#[tauri::command]
pub async fn update_expense(
    state: State<'_, AppState>,
    input: UpdateExpenseInput,
) -> Result<Expense, AppError> {
    let repo = SqliteExpenseRepo::new(state.pool.clone());
    update_expense_use_case(&repo, input).await
}

/// Delete an expense by id.
#[tauri::command]
pub async fn delete_expense(state: State<'_, AppState>, id: String) -> Result<(), AppError> {
    let repo = SqliteExpenseRepo::new(state.pool.clone());
    delete_expense_use_case(&repo, &id).await
}

/// Attach a receipt to an expense.
///
/// Receives camelCase keys (`expenseId`, `fileName`, `mimeType`, `dataUrl`)
/// from the webview; `mimeType` is carried by the data URL itself.
#[tauri::command]
pub async fn attach_receipt(
    state: State<'_, AppState>,
    params: AttachReceiptParams,
) -> Result<ReceiptAttachResult, AppError> {
    let repo = SqliteExpenseRepo::new(state.pool.clone());
    attach_receipt_use_case(
        &repo,
        &params.expense_id,
        &params.file_name,
        &params.mime_type,
        &params.data_url,
    )
    .await
}

/// Parameters for `attach_receipt`, deserialized from camelCase IPC payload.
#[derive(Debug, Clone, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AttachReceiptParams {
    pub expense_id: String,
    pub file_name: String,
    pub mime_type: String,
    pub data_url: String,
}
