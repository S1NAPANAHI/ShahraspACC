mod application;
mod commands;
mod domain;
mod error;
mod infrastructure;

use sqlx::sqlite::SqlitePool;
use std::path::PathBuf;
use tauri::Manager;

/// Shared application state managed by Tauri.
pub struct AppState {
    pub pool: SqlitePool,
    pub seed_lock: tokio::sync::Mutex<()>,
    pub db_path: PathBuf,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let data_dir = app.path().app_data_dir()?;
            std::fs::create_dir_all(&data_dir)?;
            let db_path = data_dir.join("ledger.db");
            let pool = tauri::async_runtime::block_on(infrastructure::db::init_db(&db_path))?;
            app.manage(AppState {
                pool,
                seed_lock: tokio::sync::Mutex::new(()),
                db_path: db_path.clone(),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::accounts::list_accounts,
            commands::accounts::create_account,
            commands::accounts::update_account,
            commands::accounts::delete_account,
            commands::accounts::get_account,
            commands::contact::list_contacts,
            commands::contact::get_contact,
            commands::contact::create_contact,
            commands::contact::update_contact,
            commands::contact::delete_contact,
            commands::product::list_products,
            commands::product::get_product,
            commands::product::create_product,
            commands::product::update_product,
            commands::product::delete_product,
            commands::journal::post_journal_entry,
            commands::journal::list_journal_entries,
            commands::journal::post_journal_draft,
            commands::journal::post_journal_drafts,
            commands::journal::reverse_journal_entry,
            commands::invoice::list_invoices,
            commands::invoice::get_invoice,
            commands::invoice::create_invoice,
            commands::invoice::update_invoice,
            commands::invoice::delete_invoice,
            commands::invoice::allocate_payment,
            commands::invoice::post_invoice,
            commands::invoice::invoice_repair_inventory,
            commands::invoice::invoice_repair,
            commands::reports::get_trial_balance,
            commands::reports::get_balance_sheet,
            commands::reports::get_general_ledger,
            commands::reports::get_ar_ap_aging,
            commands::reports::get_profit_loss,
            commands::reports::get_cash_flow,
            commands::fx::set_exchange_rate,
            commands::fx::get_exchange_rate,
            commands::expense::list_expenses,
            commands::expense::get_expense,
            commands::expense::create_expense,
            commands::expense::update_expense,
            commands::expense::delete_expense,
            commands::expense::attach_receipt,
            commands::cheque::list_cheques,
            commands::cheque::get_cheque,
            commands::cheque::create_cheque,
            commands::cheque::update_cheque,
            commands::cheque::delete_cheque,
            commands::document::list_documents,
            commands::document::get_document,
            commands::document::create_document,
            commands::document::update_document,
            commands::document::delete_document,
            commands::onboarding::onboarding_complete_setup,
            commands::onboarding::onboarding_create_user,
            commands::onboarding::onboarding_dev_login,
            commands::onboarding::onboarding_get_profile,
            commands::onboarding::onboarding_list_profiles,
            commands::onboarding::onboarding_verify_login,
            commands::onboarding::onboarding_change_password,
            commands::settings::backup_database,
            commands::settings::restore_database,
            commands::settings::get_database_info,
            commands::settings::upsert_setting,
            commands::settings::set_setting,
            commands::settings::get_setting,
            commands::settings::get_section_settings,
            commands::profile::set_profile_modules,
            commands::payment_method::create_payment_method,
            commands::payment_method::get_payment_method,
            commands::payment_method::list_payment_methods,
            commands::payment_method::update_payment_method,
            commands::payment_method::delete_payment_method,
            commands::payment_method::set_default_payment_method,
            commands::document_numbering::upsert_document_numbering_sequence,
            commands::document_numbering::get_document_numbering_sequences,
            commands::document_numbering::allocate_document_number,
            commands::document_numbering::preview_document_number,
            commands::fiscal_period::open_fiscal_period,
            commands::fiscal_period::close_fiscal_period,
            commands::fiscal_period::reopen_fiscal_period,
            commands::fiscal_period::get_fiscal_periods,
            commands::fiscal_period::get_current_fiscal_period,
            commands::fiscal_period::is_date_in_open_period,
            commands::notification::create_notification,
            commands::notification::list_notifications,
            commands::notification::mark_notification_read,
            commands::notification::mark_all_notifications_read,
            commands::notification::dismiss_notification,
            commands::persian_normalization::normalize_persian,
            commands::rial_toman::rial_to_toman,
            commands::rial_toman::toman_to_rial,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
