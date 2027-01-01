//! Invoice Tauri commands.
//!
//! Thin presentation layer: parse input, call the application use case, map the
//! result. Matches the IPC contract in `src/lib/ipc/invoice.ts`:
//!   list_invoices        -> Invoice[]
//!   get_invoice { id }   -> Invoice | null
//!   create_invoice input -> Invoice
//!   update_invoice input -> Invoice
//!   delete_invoice { id } -> void
//!   allocate_payment { invoice_id, amount_minor } -> Invoice
//!
//! All payloads use the domain DTO field names (Iranian fields camelCase via
//! serde rename, generic accounting fields snake_case) — see domain/invoice.rs.

use tauri::State;

use crate::application::invoice::{
    allocate_payment as allocate_payment_use_case, create_invoice as create_invoice_use_case,
    delete_invoice as delete_invoice_use_case, get_invoice as get_invoice_use_case,
    list_invoices as list_invoices_use_case, update_invoice as update_invoice_use_case,
};
use crate::application::posting::post_invoice as post_invoice_use_case;
use crate::application::repair::{repair_all, repair_invoice, RepairResponse};
use crate::application::repair_inventory::RepairInventoryReport;
use crate::commands::settings::backup_database_inner;
use crate::domain::invoice::{CreateInvoiceInput, Invoice, UpdateInvoiceInput};
use crate::error::AppError;
use crate::infrastructure::account_repo::SqliteAccountRepo;
use crate::infrastructure::fx_repo::SqliteFxRepo;
use crate::infrastructure::invoice_repo::SqliteInvoiceRepo;
use crate::infrastructure::journal_repo::SqliteJournalRepo;
use crate::infrastructure::posting_repo::SqlitePostingRepo;
use crate::infrastructure::product_repo::SqliteProductRepo;
use crate::infrastructure::repair_log_repo::SqliteRepairLogRepo;
use crate::AppState;
use chrono::Utc;
use std::env;

/// List all invoices with lines, newest first.
#[tauri::command]
pub async fn list_invoices(state: State<'_, AppState>) -> Result<Vec<Invoice>, AppError> {
    let repo = SqliteInvoiceRepo::new(state.pool.clone());
    list_invoices_use_case(&repo).await
}

/// Get a single invoice by id, or `None` if absent.
#[tauri::command]
pub async fn get_invoice(
    state: State<'_, AppState>,
    id: String,
) -> Result<Option<Invoice>, AppError> {
    let repo = SqliteInvoiceRepo::new(state.pool.clone());
    get_invoice_use_case(&repo, &id).await
}

/// Create a new invoice (persisted as `draft`; totals are server-computed).
#[tauri::command]
pub async fn create_invoice(
    state: State<'_, AppState>,
    input: CreateInvoiceInput,
) -> Result<Invoice, AppError> {
    let repo = SqliteInvoiceRepo::new(state.pool.clone());
    create_invoice_use_case(&repo, input).await
}

/// Update an invoice (lifecycle- and totals-enforced).
#[tauri::command]
pub async fn update_invoice(
    state: State<'_, AppState>,
    input: UpdateInvoiceInput,
) -> Result<Invoice, AppError> {
    let repo = SqliteInvoiceRepo::new(state.pool.clone());
    update_invoice_use_case(&repo, input).await
}

/// Post (send) a draft invoice: transitions draft→sent and posts a balanced
/// journal entry in one transaction. Returns the updated invoice.
#[tauri::command]
pub async fn post_invoice(state: State<'_, AppState>, id: String) -> Result<Invoice, AppError> {
    let invoice_repo = SqliteInvoiceRepo::new(state.pool.clone());
    let posting_repo = SqlitePostingRepo::new(state.pool.clone());
    let account_repo = SqliteAccountRepo::new(state.pool.clone());
    let fx_repo = SqliteFxRepo::new(state.pool.clone());
    let product_repo = SqliteProductRepo::new(state.pool.clone());

    post_invoice_use_case(
        &invoice_repo,
        &product_repo,
        &account_repo,
        &fx_repo,
        &posting_repo,
        &id,
    )
    .await
}

/// Read-only inventory of historical-repair candidates: classifies each `Sent`
/// invoice's linked journal entries as missing, exact draft, exact posted,
/// draft/posted mismatch, multiple entries, or unreconstructable, plus
/// orphan/unlinked entries. Performs no writes.
#[tauri::command]
pub async fn invoice_repair_inventory(
    state: State<'_, AppState>,
) -> Result<RepairInventoryReport, AppError> {
    let invoice_repo = SqliteInvoiceRepo::new(state.pool.clone());
    let product_repo = SqliteProductRepo::new(state.pool.clone());
    let account_repo = SqliteAccountRepo::new(state.pool.clone());
    let fx_repo = SqliteFxRepo::new(state.pool.clone());
    let journal_repo = SqliteJournalRepo::new(state.pool.clone());

    crate::application::repair_inventory::invoice_repair_inventory(
        &invoice_repo,
        &product_repo,
        &account_repo,
        &fx_repo,
        &journal_repo,
    )
    .await
}

/// Opt-in repair of `Sent` and `Paid` invoices whose journal entries are missing or carry an
/// exact draft matching the current G5 posting. Runs a timestamped backup before
/// any write, repairs one invoice (`invoice_id`) or all `Sent`/`Paid` invoices, and never
/// touches mismatches, multiple entries, or unreconstructable invoices (skipped for
/// manual review). Idempotent: a second run is a clean no-op.
#[tauri::command]
pub async fn invoice_repair(
    state: State<'_, AppState>,
    invoice_id: Option<String>,
) -> Result<RepairResponse, AppError> {
    let backup_path = env::temp_dir().join(format!(
        "ledger-repair-backup-{}.db",
        Utc::now().timestamp()
    ));
    backup_database_inner(
        &state.pool,
        &state.db_path,
        backup_path.to_string_lossy().as_ref(),
    )
    .await?;

    let invoice_repo = SqliteInvoiceRepo::new(state.pool.clone());
    let product_repo = SqliteProductRepo::new(state.pool.clone());
    let account_repo = SqliteAccountRepo::new(state.pool.clone());
    let fx_repo = SqliteFxRepo::new(state.pool.clone());
    let journal_repo = SqliteJournalRepo::new(state.pool.clone());
    let repair_log_repo = SqliteRepairLogRepo::new(state.pool.clone());

    let backup_path_str = backup_path.to_string_lossy().to_string();

    let outcomes = match invoice_id {
        Some(id) => vec![
            repair_invoice(
                &invoice_repo,
                &product_repo,
                &account_repo,
                &fx_repo,
                &journal_repo,
                &repair_log_repo,
                &id,
                &backup_path_str,
            )
            .await?,
        ],
        None => {
            repair_all(
                &invoice_repo,
                &product_repo,
                &account_repo,
                &fx_repo,
                &journal_repo,
                &repair_log_repo,
                &backup_path_str,
            )
            .await?
        }
    };

    Ok(RepairResponse::from_outcomes(
        backup_path.to_string_lossy().to_string(),
        outcomes,
    ))
}

/// Delete a draft invoice by id.
#[tauri::command]
pub async fn delete_invoice(state: State<'_, AppState>, id: String) -> Result<(), AppError> {
    let repo = SqliteInvoiceRepo::new(state.pool.clone());
    delete_invoice_use_case(&repo, &id).await
}

/// Allocate a payment to a sent/paid invoice, reducing its amount due.
#[tauri::command]
pub async fn allocate_payment(
    state: State<'_, AppState>,
    invoice_id: String,
    amount_minor: i64,
) -> Result<Invoice, AppError> {
    let repo = SqliteInvoiceRepo::new(state.pool.clone());
    allocate_payment_use_case(&repo, &invoice_id, amount_minor).await
}
