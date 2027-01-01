//! Tauri commands for document numbering (S-122).
//!
//! Thin adapters: parse input, call an application use case, map the result.
//! Business logic lives in `application::document_numbering`.

use crate::application::document_numbering::{
    allocate_number, get_all_sequences as get_all_sequences_uc,
    get_next_preview as get_next_preview_uc, get_sequence as get_sequence_uc,
    upsert_sequence as upsert_sequence_uc,
};
use crate::application::ports::DocumentNumberingRepository;
use crate::domain::document_numbering::DocumentNumberingSequence;
use crate::error::AppError;
use crate::infrastructure::document_numbering_repo::SqliteDocumentNumberingRepo;
use crate::AppState;
use serde::{Deserialize, Serialize};
use tauri::State;

/// Input to `upsert_document_numbering_sequence`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UpsertDocumentNumberingSequenceInput {
    pub id: Option<String>,
    pub document_type: String,
    pub period_key: String,
    pub pattern: String,
    pub last_value: Option<i64>,
    pub prefix: Option<String>,
    pub digits: Option<usize>,
    pub reset_policy: String,
    pub is_active: Option<bool>,
    pub manual_override_allowed: Option<bool>,
    pub created_at: Option<String>,
    pub updated_at: Option<String>,
}

/// Input to `get_document_numbering_sequences`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GetDocumentNumberingSequencesInput {
    pub document_type: Option<String>,
}

/// Input to `allocate_document_number`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AllocateDocumentNumberInput {
    pub document_type: String,
    pub document_date: String,
    pub manual_override: Option<String>,
}

/// Input to `preview_document_number`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PreviewDocumentNumberInput {
    pub document_type: String,
    pub document_date: String,
}

fn repo(state: &State<'_, AppState>) -> SqliteDocumentNumberingRepo {
    SqliteDocumentNumberingRepo::new(state.pool.clone())
}

/// Create or update a document numbering sequence config.
#[tauri::command]
pub async fn upsert_document_numbering_sequence(
    state: State<'_, AppState>,
    input: UpsertDocumentNumberingSequenceInput,
) -> Result<DocumentNumberingSequence, AppError> {
    let id = input.id.unwrap_or_else(|| uuid::Uuid::new_v4().to_string());
    let now = chrono::Utc::now().to_rfc3339();
    let sequence = DocumentNumberingSequence {
        id,
        document_type: input.document_type,
        period_key: input.period_key,
        pattern: input.pattern,
        last_value: input.last_value.unwrap_or(0),
        prefix: input.prefix.unwrap_or_default(),
        digits: input.digits.unwrap_or(5),
        reset_policy: input.reset_policy,
        is_active: input.is_active.unwrap_or(true),
        manual_override_allowed: input.manual_override_allowed.unwrap_or(false),
        created_at: input.created_at.unwrap_or_else(|| now.clone()),
        updated_at: input.updated_at.unwrap_or(now),
    };
    upsert_sequence_uc(&repo(&state), &sequence).await?;
    Ok(sequence)
}

/// List configured numbering sequences, optionally filtered by document_type.
#[tauri::command]
pub async fn get_document_numbering_sequences(
    state: State<'_, AppState>,
    input: GetDocumentNumberingSequencesInput,
) -> Result<Vec<DocumentNumberingSequence>, AppError> {
    let all = get_all_sequences_uc(&repo(&state)).await?;
    match input.document_type {
        Some(document_type) => Ok(all
            .into_iter()
            .filter(|s| s.document_type == document_type)
            .collect()),
        None => Ok(all),
    }
}

/// Allocate the next gap-free document number (optionally with a manual override).
#[tauri::command]
pub async fn allocate_document_number(
    state: State<'_, AppState>,
    input: AllocateDocumentNumberInput,
) -> Result<String, AppError> {
    allocate_number(
        &repo(&state),
        &input.document_type,
        &input.document_date,
        input.manual_override.as_deref(),
    )
    .await
}

/// Preview the next document number without allocating it.
#[tauri::command]
pub async fn preview_document_number(
    state: State<'_, AppState>,
    input: PreviewDocumentNumberInput,
) -> Result<String, AppError> {
    get_next_preview_uc(&repo(&state), &input.document_type, &input.document_date).await
}
