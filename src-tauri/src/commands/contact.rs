//! Contact Tauri commands.
//!
//! Thin presentation layer: parse input, call the application use case, map the
//! result. Matches the IPC contract in `src/lib/ipc/contact.ts`:
//!   list_contacts        -> Contact[]
//!   get_contact { id }   -> Contact | null
//!   create_contact input -> Contact
//!   update_contact input -> Contact
//!   delete_contact { id } -> void
//!
//! All payloads use snake_case matching the frontend `CreateContactInput`/
//! `UpdateContactInput`.

use tauri::State;

use crate::application::contact::{
    create_contact as create_contact_use_case, delete_contact as delete_contact_use_case,
    get_contact as get_contact_use_case, list_contacts as list_contacts_use_case,
    update_contact as update_contact_use_case,
};
use crate::domain::contact::{Contact, CreateContactInput, UpdateContactInput};
use crate::error::AppError;
use crate::infrastructure::contact_repo::SqliteContactRepo;
use crate::AppState;

/// List all contacts.
#[tauri::command]
pub async fn list_contacts(state: State<'_, AppState>) -> Result<Vec<Contact>, AppError> {
    let repo = SqliteContactRepo::new(state.pool.clone());
    list_contacts_use_case(&repo).await
}

/// Get a single contact by id.
#[tauri::command]
pub async fn get_contact(
    state: State<'_, AppState>,
    id: String,
) -> Result<Option<Contact>, AppError> {
    let repo = SqliteContactRepo::new(state.pool.clone());
    get_contact_use_case(&repo, &id).await
}

/// Create a new contact.
#[tauri::command]
pub async fn create_contact(
    state: State<'_, AppState>,
    input: CreateContactInput,
) -> Result<Contact, AppError> {
    let repo = SqliteContactRepo::new(state.pool.clone());
    create_contact_use_case(&repo, input).await
}

/// Update an existing contact.
#[tauri::command]
pub async fn update_contact(
    state: State<'_, AppState>,
    input: UpdateContactInput,
) -> Result<Contact, AppError> {
    let repo = SqliteContactRepo::new(state.pool.clone());
    update_contact_use_case(&repo, input).await
}

/// Delete a contact by id.
#[tauri::command]
pub async fn delete_contact(state: State<'_, AppState>, id: String) -> Result<(), AppError> {
    let repo = SqliteContactRepo::new(state.pool.clone());
    delete_contact_use_case(&repo, &id).await
}
