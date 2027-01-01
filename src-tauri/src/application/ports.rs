use crate::domain::account::Account;
use crate::domain::cheque::Cheque;
use crate::domain::contact::Contact;
use crate::domain::document::Document;
use crate::domain::document_numbering::DocumentNumberingSequence;
use crate::domain::expense::Expense;
use crate::domain::fiscal_period::FiscalPeriod;
use crate::domain::fx::ExchangeRate;
use crate::domain::invoice::Invoice;
use crate::domain::journal::JournalEntry;
use crate::domain::payment_method::PaymentMethod;
use crate::domain::product::Product;
use crate::domain::repair_log::RepairLogEntry;
use crate::domain::report::TrialBalanceRow;
use crate::error::AppError;

/// Port the application depends on; implemented by the infrastructure layer.
#[allow(async_fn_in_trait)]
pub trait AccountRepository {
    fn list_all(&self) -> impl std::future::Future<Output = Result<Vec<Account>, AppError>>;
    fn get(&self, id: &str)
        -> impl std::future::Future<Output = Result<Option<Account>, AppError>>;
    fn get_by_ids(
        &self,
        ids: &[String],
    ) -> impl std::future::Future<Output = Result<Vec<Account>, AppError>>;
    fn insert(&self, account: &Account) -> impl std::future::Future<Output = Result<(), AppError>>;
    fn update(&self, account: &Account) -> impl std::future::Future<Output = Result<(), AppError>>;
    fn delete(&self, id: &str) -> impl std::future::Future<Output = Result<(), AppError>>;
}

/// Port for contact persistence.
#[allow(async_fn_in_trait)]
pub trait ContactRepository {
    /// List all contacts, newest first by created_at then id.
    fn list_all(&self) -> impl std::future::Future<Output = Result<Vec<Contact>, AppError>>;

    /// Fetch a single contact by id, or `None` if absent.
    fn get(&self, id: &str)
        -> impl std::future::Future<Output = Result<Option<Contact>, AppError>>;

    /// Insert a new contact.
    fn insert(&self, contact: &Contact) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Update an existing contact (all fields replaced).
    fn update(&self, contact: &Contact) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Delete a contact by id.
    fn delete(&self, id: &str) -> impl std::future::Future<Output = Result<(), AppError>>;
}

/// Port for product persistence.
#[allow(async_fn_in_trait)]
pub trait ProductRepository {
    fn list_all(&self) -> impl std::future::Future<Output = Result<Vec<Product>, AppError>>;
    fn get(&self, id: &str)
        -> impl std::future::Future<Output = Result<Option<Product>, AppError>>;
    fn insert(&self, product: &Product) -> impl std::future::Future<Output = Result<(), AppError>>;
    fn update(&self, product: &Product) -> impl std::future::Future<Output = Result<(), AppError>>;
    fn delete(&self, id: &str) -> impl std::future::Future<Output = Result<(), AppError>>;
}

/// Port for persisting and transitioning journal entries.
#[allow(async_fn_in_trait)]
pub trait JournalRepository {
    fn insert(
        &self,
        entry: &JournalEntry,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Fetch a single entry (with its lines), or `None` if absent.
    fn get(
        &self,
        id: &str,
    ) -> impl std::future::Future<Output = Result<Option<JournalEntry>, AppError>>;

    /// Update an entry's status (`draft` / `posted` / `reversed`).
    fn update_status(
        &self,
        id: &str,
        status: &str,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Atomically mark `original_id` as `reversed` and insert the compensating entry.
    fn reverse(
        &self,
        original_id: &str,
        compensating: &JournalEntry,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// List all entries (any status), newest first by date then id.
    fn list_all(&self) -> impl std::future::Future<Output = Result<Vec<JournalEntry>, AppError>>;
}

/// Port for atomic invoice→journal posting (G5).
#[allow(async_fn_in_trait)]
pub trait InvoicePostingRepository {
    /// Atomically mark the invoice sent and insert the posted journal entry.
    /// Returns an error if the invoice is no longer draft or the write fails.
    fn post_invoice_atomic(
        &self,
        invoice: &Invoice,
        entry: &JournalEntry,
    ) -> impl std::future::Future<Output = Result<Invoice, AppError>>;
}

/// Port for durable repair-log audit persistence.
///
/// Append-only: rows are inserted, never updated or deleted.
#[allow(async_fn_in_trait)]
pub trait RepairLogRepository {
    /// Insert a repair-log row. `entry.id` is ignored (assigned by the
    /// database); on success the database assigns the durable id.
    fn insert(
        &self,
        entry: &RepairLogEntry,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// List all repair-log rows, newest first by `created_at` then `id`.
    fn list_all(&self) -> impl std::future::Future<Output = Result<Vec<RepairLogEntry>, AppError>>;
}

/// Port for read-only reports.
#[allow(async_fn_in_trait)]
pub trait TrialBalanceRepository {
    fn trial_balance(
        &self,
        start: Option<&str>,
        end: Option<&str>,
    ) -> impl std::future::Future<Output = Result<Vec<TrialBalanceRow>, AppError>>;

    /// Fetch all exchange rates for as-of lookups.
    fn exchange_rates(
        &self,
    ) -> impl std::future::Future<Output = Result<Vec<ExchangeRate>, AppError>>;
}

/// Port for exchange-rate persistence (FX management).
#[allow(async_fn_in_trait)]
pub trait FxRepository {
    /// Insert or update a rate, keyed on the unique tuple
    /// `(base, target, date, source, rate_type)` (idempotent upsert).
    fn upsert_rate(
        &self,
        rate: &ExchangeRate,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// List all stored rates, ordered by base, target, date.
    fn list_rates(&self) -> impl std::future::Future<Output = Result<Vec<ExchangeRate>, AppError>>;
}

/// Port for expense persistence.
#[allow(async_fn_in_trait)]
pub trait ExpenseRepository {
    fn list_all(&self) -> impl std::future::Future<Output = Result<Vec<Expense>, AppError>>;

    /// Fetch a single expense by id, or `None` if absent.
    fn get(&self, id: &str)
        -> impl std::future::Future<Output = Result<Option<Expense>, AppError>>;

    /// Insert a new expense.
    fn insert(&self, expense: &Expense) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Update an existing expense (all fields replaced).
    fn update(&self, expense: &Expense) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Delete an expense by id.
    fn delete(&self, id: &str) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Attach a receipt to an expense.
    fn attach_receipt(
        &self,
        expense_id: &str,
        file_name: &str,
        data_url: &str,
        updated_at: &str,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;
}

/// Port for cheque persistence.
#[allow(async_fn_in_trait)]
pub trait ChequeRepository {
    fn list_all(&self) -> impl std::future::Future<Output = Result<Vec<Cheque>, AppError>>;

    /// Fetch a single cheque by id, or `None` if absent.
    fn get(&self, id: &str) -> impl std::future::Future<Output = Result<Option<Cheque>, AppError>>;

    /// Insert a new cheque.
    fn insert(&self, cheque: &Cheque) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Update an existing cheque (all fields replaced).
    fn update(&self, cheque: &Cheque) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Delete a cheque by id.
    fn delete(&self, id: &str) -> impl std::future::Future<Output = Result<(), AppError>>;
}

/// Port for fiscal period persistence and state transitions.
#[allow(async_fn_in_trait)]
pub trait FiscalPeriodRepository {
    /// Insert or replace a period by `id` (upsert semantics on the PK).
    fn insert(
        &self,
        period: &FiscalPeriod,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Fetch a single period by id, or `None` if absent.
    fn get_by_id(
        &self,
        id: &str,
    ) -> impl std::future::Future<Output = Result<Option<FiscalPeriod>, AppError>>;

    /// Fetch the current period for a profile (`is_current = 1`), or `None`.
    fn get_current(
        &self,
        profile_id: &str,
    ) -> impl std::future::Future<Output = Result<Option<FiscalPeriod>, AppError>>;

    /// List all periods for a profile.
    fn get_all(
        &self,
        profile_id: &str,
    ) -> impl std::future::Future<Output = Result<Vec<FiscalPeriod>, AppError>>;

    /// Transition a period status (`open`/`closed`/`locked`).
    fn update_status(
        &self,
        id: &str,
        status: &str,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Return `true` if `date` falls within an open period for `profile_id`.
    fn is_date_allowed(
        &self,
        profile_id: &str,
        date: &str,
    ) -> impl std::future::Future<Output = Result<bool, AppError>>;
}

/// Port for document persistence (S-085).
#[allow(async_fn_in_trait)]
pub trait DocumentRepository {
    /// List all documents, newest first by created_at then id.
    async fn list_all(&self) -> Result<Vec<Document>, AppError>;

    /// Fetch a single document by id, or `None` if absent.
    async fn get(&self, id: &str) -> Result<Option<Document>, AppError>;

    /// Insert a new document.
    async fn insert(&self, document: &Document) -> Result<(), AppError>;

    /// Replace an existing document (all fields).
    async fn update(&self, document: &Document) -> Result<(), AppError>;

    /// Delete a document by id (callers enforce existence).
    async fn delete(&self, id: &str) -> Result<(), AppError>;
}

/// Port for document numbering (S-122).
#[allow(async_fn_in_trait)]
pub trait DocumentNumberingRepository {
    /// Create or update a numbering sequence config.
    fn upsert_sequence(
        &self,
        sequence: &DocumentNumberingSequence,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Fetch a single sequence by (document_type, period_key), or `None` if absent.
    fn get_sequence(
        &self,
        document_type: &str,
        period_key: &str,
    ) -> impl std::future::Future<Output = Result<Option<DocumentNumberingSequence>, AppError>>;

    /// List all configured numbering sequences.
    fn get_all_sequences(
        &self,
    ) -> impl std::future::Future<Output = Result<Vec<DocumentNumberingSequence>, AppError>>;

    /// Atomically increment the sequence for `(document_type, period_key)` and
    /// return the new `last_value` (the allocated counter). `sequence` supplies
    /// the config values inserted on first allocation.
    fn allocate_number(
        &self,
        document_type: &str,
        period_key: &str,
        sequence: &DocumentNumberingSequence,
    ) -> impl std::future::Future<Output = Result<i64, AppError>>;

    /// Return `true` if `number` is not already in use for `document_type`.
    fn validate_uniqueness(
        &self,
        document_type: &str,
        number: &str,
    ) -> impl std::future::Future<Output = Result<bool, AppError>>;
}

/// Port for invoice persistence and numbering (D-071/D-073).
#[allow(async_fn_in_trait)]
pub trait InvoiceRepository {
    /// List all invoices, newest first by date then id (lines included).
    fn list_all(&self) -> impl std::future::Future<Output = Result<Vec<Invoice>, AppError>>;

    /// Fetch a single invoice with its lines, or `None` if absent.
    fn get(&self, id: &str)
        -> impl std::future::Future<Output = Result<Option<Invoice>, AppError>>;

    /// Insert an invoice and its lines in one transaction.
    fn insert(&self, invoice: &Invoice) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Replace an invoice and its lines in one transaction.
    fn update(&self, invoice: &Invoice) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Delete an invoice and its lines (callers enforce draft-only, D-071).
    fn delete(&self, id: &str) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Increment and return the durable invoice sequence number.
    fn next_sequence(&self) -> impl std::future::Future<Output = Result<i64, AppError>>;
}

/// Port for settings persistence. Keyed on (key, profile_id).
#[allow(async_fn_in_trait)]
pub trait SettingsRepository {
    /// Upsert a setting value for a profile. Returns the persisted setting.
    fn upsert(
        &self,
        key: &str,
        value: &str,
        profile_id: &str,
    ) -> impl std::future::Future<Output = Result<crate::domain::settings::Setting, AppError>>;

    /// Fetch a single setting by (key, profile_id), or `None` if absent.
    fn get(
        &self,
        key: &str,
        profile_id: &str,
    ) -> impl std::future::Future<Output = Result<Option<crate::domain::settings::Setting>, AppError>>;

    /// List all settings for a profile, optionally filtered by a key-prefix
    /// (e.g. a section name followed by ":").
    fn list(
        &self,
        profile_id: &str,
        section: Option<&str>,
    ) -> impl std::future::Future<Output = Result<Vec<crate::domain::settings::Setting>, AppError>>;
}

/// Port for payment method persistence. Scoped per profile; one default per
/// method type per profile.
#[allow(async_fn_in_trait)]
pub trait PaymentMethodRepository {
    /// Insert a new payment method.
    fn insert(
        &self,
        method: &PaymentMethod,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Fetch a single payment method by id, or `None` if absent.
    fn get(
        &self,
        id: &str,
    ) -> impl std::future::Future<Output = Result<Option<PaymentMethod>, AppError>>;

    /// List all payment methods for a profile, ordered by created_at then id.
    fn list_all(
        &self,
        profile_id: &str,
    ) -> impl std::future::Future<Output = Result<Vec<PaymentMethod>, AppError>>;

    /// Replace all fields of an existing payment method.
    fn update(
        &self,
        method: &PaymentMethod,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Delete a payment method by id.
    fn delete(&self, id: &str) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Unset `is_default` for all methods of `method_type` for `profile_id`
    /// except `except_id`, enforcing one default per type.
    fn unset_defaults_of_type(
        &self,
        profile_id: &str,
        method_type: &str,
        except_id: &str,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;
}

use crate::domain::report::{
    AgingRow, BalanceSheetRow, CashFlowRow, GeneralLedgerRow, ProfitLossRow,
};

#[allow(async_fn_in_trait)]
pub trait ReportRepository {
    fn profit_loss(
        &self,
        start: Option<&str>,
        end: Option<&str>,
    ) -> impl std::future::Future<Output = Result<Vec<ProfitLossRow>, AppError>>;
    fn balance_sheet(
        &self,
        as_of: Option<&str>,
    ) -> impl std::future::Future<Output = Result<Vec<BalanceSheetRow>, AppError>>;
    fn general_ledger(
        &self,
        account_id: Option<&str>,
        start: Option<&str>,
        end: Option<&str>,
    ) -> impl std::future::Future<Output = Result<Vec<GeneralLedgerRow>, AppError>>;
    fn ar_ap_aging(
        &self,
        as_of: Option<&str>,
    ) -> impl std::future::Future<Output = Result<Vec<AgingRow>, AppError>>;
    fn cash_flow(
        &self,
        start: Option<&str>,
        end: Option<&str>,
    ) -> impl std::future::Future<Output = Result<Vec<CashFlowRow>, AppError>>;
}

/// Port for notification persistence.
#[allow(async_fn_in_trait)]
pub trait NotificationRepository {
    /// Insert (upsert on id) a notification.
    fn insert(
        &self,
        notification: &crate::domain::notification::Notification,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// List all notifications for a profile, newest first by timestamp then id.
    fn list_all(
        &self,
        profile_id: &str,
    ) -> impl std::future::Future<
        Output = Result<Vec<crate::domain::notification::Notification>, AppError>,
    >;

    /// Mark a single notification as read.
    fn mark_read(
        &self,
        notification_id: &str,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Mark all notifications for a profile as read.
    fn mark_all_read(
        &self,
        profile_id: &str,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;

    /// Delete (dismiss) a notification by id.
    fn delete(
        &self,
        notification_id: &str,
    ) -> impl std::future::Future<Output = Result<(), AppError>>;
}
