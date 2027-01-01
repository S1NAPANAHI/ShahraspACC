//! Document Tauri commands (S-085).
//!
//! Thin presentation layer: parse input, call the application use case, map the
//! result. Matches `src/lib/ipc/document.ts`.

use tauri::State;

use crate::application::document::{
    create_document as create_document_use_case, delete_document as delete_document_use_case,
    get_document as get_document_use_case, list_documents as list_documents_use_case,
    update_document as update_document_use_case,
};
use crate::domain::document::{CreateDocumentInput, Document, UpdateDocumentInput};
use crate::error::AppError;
use crate::infrastructure::document_numbering_repo::SqliteDocumentNumberingRepo;
use crate::infrastructure::document_repo::SqliteDocumentRepo;
use crate::AppState;

/// List all documents, newest first.
#[tauri::command]
pub async fn list_documents(state: State<'_, AppState>) -> Result<Vec<Document>, AppError> {
    let repo = SqliteDocumentRepo::new(state.pool.clone());
    list_documents_use_case(&repo).await
}

/// Get a single document by id, or `None` if absent.
#[tauri::command]
pub async fn get_document(
    state: State<'_, AppState>,
    id: String,
) -> Result<Option<Document>, AppError> {
    let repo = SqliteDocumentRepo::new(state.pool.clone());
    get_document_use_case(&repo, &id).await
}

/// Create a new document (metadata + base64 data URL, validated).
#[tauri::command]
pub async fn create_document(
    state: State<'_, AppState>,
    input: CreateDocumentInput,
) -> Result<Document, AppError> {
    let repo = SqliteDocumentRepo::new(state.pool.clone());
    let numbering_repo = SqliteDocumentNumberingRepo::new(state.pool.clone());
    create_document_use_case(&repo, &numbering_repo, input).await
}

/// Update an existing document (metadata-only or full file replacement).
#[tauri::command]
pub async fn update_document(
    state: State<'_, AppState>,
    input: UpdateDocumentInput,
) -> Result<Document, AppError> {
    let repo = SqliteDocumentRepo::new(state.pool.clone());
    update_document_use_case(&repo, input).await
}

/// Delete a document by id.
#[tauri::command]
pub async fn delete_document(state: State<'_, AppState>, id: String) -> Result<(), AppError> {
    let repo = SqliteDocumentRepo::new(state.pool.clone());
    delete_document_use_case(&repo, &id).await
}
