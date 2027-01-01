//! Cheque Tauri commands.
//!
//! Thin presentation layer: parse input, call the application use case, map the
//! result.
//!
//!   list_cheques        -> Cheque[]
//!   get_cheque { id }   -> Cheque | null
//!   create_cheque input -> Cheque
//!   update_cheque input -> Cheque
//!   delete_cheque { id} -> void

use tauri::State;

use crate::application::cheques::{
    create_cheque as create_cheque_use_case, delete_cheque as delete_cheque_use_case,
    get_cheque as get_cheque_use_case, list_cheques as list_cheques_use_case,
    update_cheque as update_cheque_use_case,
};
use crate::domain::cheque::{Cheque, CreateChequeInput, UpdateChequeInput};
use crate::error::AppError;
use crate::infrastructure::cheque_repo::SqliteChequeRepo;
use crate::AppState;

/// List all cheques.
#[tauri::command]
pub async fn list_cheques(state: State<'_, AppState>) -> Result<Vec<Cheque>, AppError> {
    let repo = SqliteChequeRepo::new(state.pool.clone());
    list_cheques_use_case(&repo).await
}

/// Get a single cheque by id.
#[tauri::command]
pub async fn get_cheque(
    state: State<'_, AppState>,
    id: String,
) -> Result<Option<Cheque>, AppError> {
    let repo = SqliteChequeRepo::new(state.pool.clone());
    get_cheque_use_case(&repo, &id).await
}

/// Create a new cheque.
#[tauri::command]
pub async fn create_cheque(
    state: State<'_, AppState>,
    input: CreateChequeInput,
) -> Result<Cheque, AppError> {
    let repo = SqliteChequeRepo::new(state.pool.clone());
    create_cheque_use_case(&repo, input).await
}

/// Update an existing cheque.
#[tauri::command]
pub async fn update_cheque(
    state: State<'_, AppState>,
    input: UpdateChequeInput,
) -> Result<Cheque, AppError> {
    let repo = SqliteChequeRepo::new(state.pool.clone());
    update_cheque_use_case(&repo, input).await
}

/// Delete a cheque by id.
#[tauri::command]
pub async fn delete_cheque(state: State<'_, AppState>, id: String) -> Result<(), AppError> {
    let repo = SqliteChequeRepo::new(state.pool.clone());
    delete_cheque_use_case(&repo, &id).await
}
