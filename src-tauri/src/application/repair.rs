//! Opt-in historical-repair for `Sent` and `Paid` invoices (read-only inventory first).
//!
//! Repairs only `Missing` (no entry) and `ExactDraft` (draft matches the current
//! G5 posting) invoices. Mismatches, multiple entries, and unreconstructable
//! invoices are skipped for manual review. Every write is preceded by a timestamped
//! backup (run by the Tauri command), is a single per-invoice operation, and is
//! idempotent: a second run is a clean no-op.

use chrono::Utc;
use serde::Serialize;

use crate::application::ports::{
    AccountRepository, FxRepository, InvoiceRepository, JournalRepository, ProductRepository,
    RepairLogRepository,
};
use crate::application::posting::build_invoice_entry;
use crate::application::repair_inventory::{classify, JournalLinkClassification};
use crate::domain::invoice::InvoiceStatus;
use crate::domain::journal::JournalEntry;
use crate::domain::repair_log::RepairLogEntry;
use crate::error::AppError;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum RepairAction {
    Created,
    Marked,
    NoOp,
    Skipped,
}

#[derive(Debug, Clone, Serialize)]
pub struct InvoiceRepairOutcome {
    pub invoice_id: String,
    pub invoice_number: String,
    pub invoice_date: String,
    pub action: RepairAction,
    pub reason: Option<String>,
    pub entry_id: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct RepairSummary {
    pub created: usize,
    pub marked: usize,
    pub no_op: usize,
    pub skipped: usize,
}

#[derive(Debug, Clone, Serialize)]
pub struct RepairResponse {
    pub backup_path: String,
    pub outcomes: Vec<InvoiceRepairOutcome>,
    pub summary: RepairSummary,
}

#[allow(clippy::too_many_arguments)]
pub async fn repair_invoice<I, P, A, F, J, L>(
    invoices: &I,
    products: &P,
    accounts: &A,
    fx: &F,
    journal: &J,
    repair_log: &L,
    invoice_id: &str,
    backup_path: &str,
) -> Result<InvoiceRepairOutcome, AppError>
where
    I: InvoiceRepository,
    P: ProductRepository,
    A: AccountRepository,
    F: FxRepository,
    J: JournalRepository,
    L: RepairLogRepository,
{
    let invoice = invoices
        .get(invoice_id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown invoice id: {invoice_id}")))?;

    if !matches!(invoice.status, InvoiceStatus::Sent | InvoiceStatus::Paid) {
        return Ok(InvoiceRepairOutcome {
            invoice_id: invoice.id.clone(),
            invoice_number: invoice.number.clone(),
            invoice_date: invoice.date.clone(),
            action: RepairAction::Skipped,
            reason: Some("invoice is not sent or paid".to_string()),
            entry_id: None,
        });
    }

    let entries = journal.list_all().await?;
    let linked: Vec<&JournalEntry> = entries
        .iter()
        .filter(|e| e.reference.as_deref() == Some(invoice.number.as_str()))
        .collect();

    let (classification, notes, reconstruction_error) = if linked.is_empty() {
        (
            JournalLinkClassification::Missing,
            vec!["no journal entry references this invoice".to_string()],
            None,
        )
    } else {
        match build_invoice_entry(&invoice, products, accounts, fx, "posted").await {
            Ok(expected) => {
                let (c, n) = classify(&linked, &expected, expected.lines.len());
                (c, n, None)
            }
            Err(err) => {
                return Ok(InvoiceRepairOutcome {
                    invoice_id: invoice.id.clone(),
                    invoice_number: invoice.number.clone(),
                    invoice_date: invoice.date.clone(),
                    action: RepairAction::Skipped,
                    reason: Some(format!("cannot reconstruct current G5 posting: {err}")),
                    entry_id: linked.first().map(|e| e.id.clone()),
                });
            }
        }
    };

    let (action, entry_id) = match classification {
        JournalLinkClassification::Missing => {
            let entry = build_invoice_entry(&invoice, products, accounts, fx, "posted").await?;
            journal.insert(&entry).await?;
            (RepairAction::Created, Some(entry.id.clone()))
        }
        JournalLinkClassification::ExactDraft => {
            let id = linked[0].id.clone();
            let still_draft = journal
                .get(&id)
                .await?
                .map(|e| e.status == "draft")
                .unwrap_or(false);
            if still_draft {
                journal.update_status(&id, "posted").await?;
                (RepairAction::Marked, Some(id))
            } else {
                (RepairAction::Skipped, Some(id))
            }
        }
        JournalLinkClassification::ExactPosted => {
            (RepairAction::NoOp, linked.first().map(|e| e.id.clone()))
        }
        _ => (RepairAction::Skipped, linked.first().map(|e| e.id.clone())),
    };

    let reason = if action == RepairAction::Skipped {
        notes.first().cloned().or(reconstruction_error)
    } else {
        None
    };

    // Durable audit trail: one row per repair outcome (all actions). The
    // journal write commits first; the log insert is a second transaction.
    // Accounting correctness takes priority over audit completeness: if the
    // log insert fails after a successful journal write, the repair stands
    // but the action is unlogged (a retry is safe and idempotent).
    let action_str = match action {
        RepairAction::Created => "created",
        RepairAction::Marked => "marked",
        RepairAction::NoOp => "no_op",
        RepairAction::Skipped => "skipped",
    };
    let log_entry = RepairLogEntry {
        id: 0,
        invoice_id: invoice.id.clone(),
        invoice_number: invoice.number.clone(),
        action: action_str.to_string(),
        reason: reason.clone(),
        entry_id: entry_id.clone(),
        backup_path: backup_path.to_string(),
        created_at: Utc::now().to_rfc3339(),
    };
    repair_log.insert(&log_entry).await?;

    Ok(InvoiceRepairOutcome {
        invoice_id: invoice.id.clone(),
        invoice_number: invoice.number.clone(),
        invoice_date: invoice.date.clone(),
        action,
        reason,
        entry_id,
    })
}

pub async fn repair_all<I, P, A, F, J, L>(
    invoices: &I,
    products: &P,
    accounts: &A,
    fx: &F,
    journal: &J,
    repair_log: &L,
    backup_path: &str,
) -> Result<Vec<InvoiceRepairOutcome>, AppError>
where
    I: InvoiceRepository,
    P: ProductRepository,
    A: AccountRepository,
    F: FxRepository,
    J: JournalRepository,
    L: RepairLogRepository,
{
    let all_invoices = invoices.list_all().await?;
    let mut outcomes = Vec::new();
    for invoice in all_invoices
        .iter()
        .filter(|i| matches!(i.status, InvoiceStatus::Sent | InvoiceStatus::Paid))
    {
        outcomes.push(
            repair_invoice(
                invoices,
                products,
                accounts,
                fx,
                journal,
                repair_log,
                &invoice.id,
                backup_path,
            )
            .await?,
        );
    }
    Ok(outcomes)
}

impl RepairResponse {
    pub fn from_outcomes(backup_path: String, outcomes: Vec<InvoiceRepairOutcome>) -> Self {
        let mut summary = RepairSummary {
            created: 0,
            marked: 0,
            no_op: 0,
            skipped: 0,
        };
        for outcome in &outcomes {
            match outcome.action {
                RepairAction::Created => summary.created += 1,
                RepairAction::Marked => summary.marked += 1,
                RepairAction::NoOp => summary.no_op += 1,
                RepairAction::Skipped => summary.skipped += 1,
            }
        }
        Self {
            backup_path,
            outcomes,
            summary,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::application::repair_inventory::invoice_repair_inventory;
    use crate::domain::account::{Account, AccountType};
    use crate::domain::fx::RATE_SCALE;
    use crate::domain::invoice::{
        compute_totals, price_line, Invoice, InvoiceLine, InvoiceLineInput, InvoiceStatus,
    };
    use crate::domain::journal::JournalLine;
    use crate::domain::product::{Product, ProductType};
    use crate::infrastructure::account_repo::SqliteAccountRepo;
    use crate::infrastructure::fx_repo::SqliteFxRepo;
    use crate::infrastructure::invoice_repo::SqliteInvoiceRepo;
    use crate::infrastructure::journal_repo::SqliteJournalRepo;
    use crate::infrastructure::product_repo::SqliteProductRepo;
    use crate::infrastructure::repair_log_repo::SqliteRepairLogRepo;
    use sqlx::sqlite::{SqliteConnectOptions, SqlitePool, SqlitePoolOptions};

    async fn test_pool() -> SqlitePool {
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .idle_timeout(None)
            .max_lifetime(None)
            .connect_with(
                SqliteConnectOptions::new()
                    .filename(":memory:")
                    .foreign_keys(true),
            )
            .await
            .expect("in-memory pool");
        sqlx::migrate!("./migrations")
            .run(&pool)
            .await
            .expect("migrations");
        pool
    }

    async fn seed_account(
        pool: &SqlitePool,
        id: &str,
        code: &str,
        name: &str,
        account_type: &str,
        currency: &str,
    ) {
        sqlx::query(
            "INSERT INTO accounts (id, code, name, type, currency, minor_unit_exponent) \
             VALUES (?1, ?2, ?3, ?4, ?5, 2)",
        )
        .bind(id)
        .bind(code)
        .bind(name)
        .bind(account_type)
        .bind(currency)
        .execute(pool)
        .await
        .expect("seed account");
    }

    async fn seed_default_coa(pool: &SqlitePool, currency: &str) {
        seed_account(pool, "a-cash", "1110", "Cash", "asset", currency).await;
        seed_account(
            pool,
            "a-ar",
            "1210",
            "Accounts Receivable",
            "asset",
            currency,
        )
        .await;
        seed_account(pool, "a-inv", "1310", "Inventory", "asset", currency).await;
        seed_account(pool, "a-rev1", "4110", "Sales", "revenue", currency).await;
        seed_account(
            pool,
            "a-cogs",
            "5110",
            "Cost of Goods Sold",
            "expense",
            currency,
        )
        .await;
    }

    async fn seed_product(
        pool: &SqlitePool,
        id: &str,
        name: &str,
        category: ProductType,
        purchase_price_minor: i64,
        income_account_id: Option<&str>,
        expense_account_id: Option<&str>,
        currency: &str,
    ) {
        let product = Product {
            id: id.to_string(),
            name: name.to_string(),
            sku: None,
            category,
            sale_price_minor: 0,
            purchase_price_minor,
            currency: currency.to_string(),
            income_account_id: income_account_id.map(str::to_string),
            expense_account_id: expense_account_id.map(str::to_string),
            description: None,
            is_active: true,
            created_at: "2026-12-01T00:00:00Z".to_string(),
            updated_at: "2026-12-01T00:00:00Z".to_string(),
        };
        SqliteProductRepo::new(pool.clone())
            .insert(&product)
            .await
            .expect("seed product");
    }

    fn line_input(
        description: &str,
        quantity: f64,
        price: i64,
        tax: f64,
        discount: f64,
        product_id: Option<&str>,
    ) -> InvoiceLineInput {
        InvoiceLineInput {
            description: description.to_string(),
            unit_price_minor: price,
            cartons: Some(1),
            quantity: Some(quantity),
            unit: Some("unit".to_string()),
            tax_rate: Some(tax),
            discount_rate: Some(discount),
            currency: Some("IRR".to_string()),
            product_id: product_id.map(str::to_string),
        }
    }

    async fn seed_invoice(
        pool: &SqlitePool,
        id: &str,
        number: &str,
        status: InvoiceStatus,
        lines: &[InvoiceLine],
        freight: i64,
        previous: i64,
        advance: i64,
        paid: i64,
    ) -> Invoice {
        let totals = compute_totals(lines, freight, previous, advance, paid);
        let invoice = Invoice {
            id: id.to_string(),
            number: number.to_string(),
            date: "2026-12-01".to_string(),
            due_date: "2026-12-15".to_string(),
            status,
            currency: "IRR".to_string(),
            pos_code: "1".to_string(),
            dispatch_time: "10:00".to_string(),
            secondary_ref: "R-1".to_string(),
            seller: "Seller".to_string(),
            issuer_code: "I-1".to_string(),
            buyer_id: None,
            buyer_name: "Buyer".to_string(),
            buyer_phone: "0912".to_string(),
            buyer_mobile: "0912".to_string(),
            buyer_address: "Tehran".to_string(),
            buyer_description: "note".to_string(),
            previous_balance_minor: previous,
            freight_charges_minor: freight,
            paid_advance_minor: advance,
            deliverer: "courier".to_string(),
            notes: "notes".to_string(),
            lines: lines.to_vec(),
            subtotal_minor: totals.subtotal_minor,
            discount_total_minor: totals.discount_total_minor,
            tax_total_minor: totals.tax_total_minor,
            net_invoice_minor: totals.net_invoice_minor,
            total_payable_minor: totals.total_payable_minor,
            amount_paid_minor: totals.amount_paid_minor,
            amount_due_minor: totals.amount_due_minor,
            created_at: "2026-12-01T00:00:00Z".to_string(),
            updated_at: "2026-12-01T00:00:00Z".to_string(),
        };
        SqliteInvoiceRepo::new(pool.clone())
            .insert(&invoice)
            .await
            .expect("insert invoice");
        invoice
    }

    fn jline(account: &str, currency: &str, debit: i64, credit: i64) -> JournalLine {
        JournalLine {
            account_id: account.to_string(),
            currency: currency.to_string(),
            debit_minor: debit,
            credit_minor: credit,
            description: None,
            functional_amount_minor: debit + credit,
            functional_currency: currency.to_string(),
            functional_rate_micro: RATE_SCALE,
        }
    }

    async fn insert_entry(pool: &SqlitePool, entry: &JournalEntry) {
        SqliteJournalRepo::new(pool.clone())
            .insert(entry)
            .await
            .expect("insert entry");
    }

    async fn repos(
        pool: &SqlitePool,
    ) -> (
        SqliteInvoiceRepo,
        SqliteProductRepo,
        SqliteAccountRepo,
        SqliteFxRepo,
        SqliteJournalRepo,
        SqliteRepairLogRepo,
    ) {
        (
            SqliteInvoiceRepo::new(pool.clone()),
            SqliteProductRepo::new(pool.clone()),
            SqliteAccountRepo::new(pool.clone()),
            SqliteFxRepo::new(pool.clone()),
            SqliteJournalRepo::new(pool.clone()),
            SqliteRepairLogRepo::new(pool.clone()),
        )
    }

    async fn run(
        pool: &SqlitePool,
        invoice_id: &str,
    ) -> (
        InvoiceRepairOutcome,
        SqliteInvoiceRepo,
        SqliteProductRepo,
        SqliteAccountRepo,
        SqliteFxRepo,
        SqliteJournalRepo,
        SqliteRepairLogRepo,
    ) {
        let (invoices, products, accounts, fx, journal, repair_log) = repos(pool).await;
        let outcome = repair_invoice(
            &invoices,
            &products,
            &accounts,
            &fx,
            &journal,
            &repair_log,
            invoice_id,
            "ledger-repair-backup-test.db",
        )
        .await
        .expect("repair invoice");
        (
            outcome, invoices, products, accounts, fx, journal, repair_log,
        )
    }

    fn goods_lines(line_id: &str) -> Vec<InvoiceLine> {
        vec![price_line(
            &line_input("Goods", 1.0, 1_000_000, 0.0, 0.0, Some("p-goods")),
            line_id,
        )
        .expect("price line")]
    }

    #[tokio::test]
    async fn repair_missing_creates_posted_entry() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            Some("a-cogs"),
            "IRR",
        )
        .await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Sent,
            &goods_lines("l1"),
            0,
            0,
            0,
            0,
        )
        .await;

        let (outcome, ..) = run(&pool, &invoice.id).await;
        assert_eq!(outcome.action, RepairAction::Created);
        assert!(outcome.entry_id.is_some());

        let entry = SqliteJournalRepo::new(pool.clone())
            .get(outcome.entry_id.as_deref().unwrap())
            .await
            .expect("get")
            .expect("entry");
        assert_eq!(entry.status, "posted");
        assert_eq!(entry.reference.as_deref(), Some("INV-000001"));

        // idempotent: second run is a no-op
        let (outcome2, ..) = run(&pool, &invoice.id).await;
        assert_eq!(outcome2.action, RepairAction::NoOp);
    }

    #[tokio::test]
    async fn repair_exact_draft_marks_posted() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            Some("a-cogs"),
            "IRR",
        )
        .await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Sent,
            &goods_lines("l1"),
            0,
            0,
            0,
            0,
        )
        .await;

        let (_invoices, products, accounts, fx, _, _repair_log) = repos(&pool).await;
        let expected = build_invoice_entry(&invoice, &products, &accounts, &fx, "posted")
            .await
            .expect("build expected");
        let mut draft = expected.clone();
        draft.id = "entry-draft-1".to_string();
        draft.status = "draft".to_string();
        insert_entry(&pool, &draft).await;

        let (outcome, ..) = run(&pool, &invoice.id).await;
        assert_eq!(outcome.action, RepairAction::Marked);
        assert_eq!(outcome.entry_id, Some("entry-draft-1".to_string()));

        let status: String = sqlx::query_scalar("SELECT status FROM journal_entries WHERE id = ?1")
            .bind("entry-draft-1")
            .fetch_one(&pool)
            .await
            .expect("status");
        assert_eq!(status, "posted");

        // idempotent: second run is a no-op
        let (outcome2, ..) = run(&pool, &invoice.id).await;
        assert_eq!(outcome2.action, RepairAction::NoOp);
    }

    #[tokio::test]
    async fn repair_exact_posted_is_no_op() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            Some("a-cogs"),
            "IRR",
        )
        .await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Sent,
            &goods_lines("l1"),
            0,
            0,
            0,
            0,
        )
        .await;

        let (_invoices, products, accounts, fx, _, _repair_log) = repos(&pool).await;
        let expected = build_invoice_entry(&invoice, &products, &accounts, &fx, "posted")
            .await
            .expect("build expected");
        let mut posted = expected.clone();
        posted.id = "entry-posted-1".to_string();
        posted.status = "posted".to_string();
        insert_entry(&pool, &posted).await;

        let (outcome, ..) = run(&pool, &invoice.id).await;
        assert_eq!(outcome.action, RepairAction::NoOp);
        assert_eq!(outcome.entry_id, Some("entry-posted-1".to_string()));
    }

    #[tokio::test]
    async fn repair_mismatch_is_skipped_no_write() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            Some("a-cogs"),
            "IRR",
        )
        .await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Sent,
            &goods_lines("l1"),
            0,
            0,
            0,
            0,
        )
        .await;

        let (_invoices, products, accounts, fx, _, _repair_log) = repos(&pool).await;
        let expected = build_invoice_entry(&invoice, &products, &accounts, &fx, "posted")
            .await
            .expect("build expected");
        let mut wrong = expected.clone();
        wrong.id = "entry-wrong-1".to_string();
        wrong.status = "draft".to_string();
        if let Some(line) = wrong.lines.iter_mut().find(|l| l.account_id == "a-rev1") {
            line.credit_minor += 1;
        }
        insert_entry(&pool, &wrong).await;

        let before_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM journal_entries")
            .fetch_one(&pool)
            .await
            .expect("count");

        let (outcome, ..) = run(&pool, &invoice.id).await;
        assert_eq!(outcome.action, RepairAction::Skipped);
        assert!(outcome.reason.is_some());

        let after_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM journal_entries")
            .fetch_one(&pool)
            .await
            .expect("count");
        assert_eq!(before_count, after_count);
        let status: String = sqlx::query_scalar("SELECT status FROM journal_entries WHERE id = ?1")
            .bind("entry-wrong-1")
            .fetch_one(&pool)
            .await
            .expect("status");
        assert_eq!(status, "draft"); // untouched
    }

    #[tokio::test]
    async fn repair_all_sent_processes_multiple() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            Some("a-cogs"),
            "IRR",
        )
        .await;
        let inv1 = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Sent,
            &goods_lines("l6"),
            0,
            0,
            0,
            0,
        )
        .await;
        let inv2 = seed_invoice(
            &pool,
            "inv-2",
            "INV-000002",
            InvoiceStatus::Sent,
            &goods_lines("l7"),
            0,
            0,
            0,
            0,
        )
        .await;

        let (invoices, products, accounts, fx, journal, repair_log) = repos(&pool).await;
        let outcomes = repair_all(
            &invoices,
            &products,
            &accounts,
            &fx,
            &journal,
            &repair_log,
            "ledger-repair-backup-test.db",
        )
        .await
        .expect("repair all");
        assert_eq!(outcomes.len(), 2);
        assert!(outcomes
            .iter()
            .all(|o| matches!(o.action, RepairAction::Created)));

        // both now posted
        let report = invoice_repair_inventory(&invoices, &products, &accounts, &fx, &journal)
            .await
            .expect("inventory");
        assert_eq!(report.exact_posted_count, 2);
        let _ = inv1;
        let _ = inv2;
    }

    #[tokio::test]
    async fn repair_non_sent_invoice_is_skipped() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            Some("a-cogs"),
            "IRR",
        )
        .await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Draft,
            &goods_lines("l1"),
            0,
            0,
            0,
            0,
        )
        .await;

        let (outcome, ..) = run(&pool, &invoice.id).await;
        assert_eq!(outcome.action, RepairAction::Skipped);
        assert!(outcome.reason.is_some());
    }

    #[tokio::test]
    async fn repair_paid_missing_creates_posted_entry() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            Some("a-cogs"),
            "IRR",
        )
        .await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Paid,
            &goods_lines("l1"),
            0,
            0,
            0,
            0,
        )
        .await;

        let (outcome, ..) = run(&pool, &invoice.id).await;
        assert_eq!(outcome.action, RepairAction::Created);
        assert!(outcome.entry_id.is_some());

        let entry = SqliteJournalRepo::new(pool.clone())
            .get(outcome.entry_id.as_deref().unwrap())
            .await
            .expect("get")
            .expect("entry");
        assert_eq!(entry.status, "posted");
        assert_eq!(entry.reference.as_deref(), Some("INV-000001"));

        // idempotent: second run is a no-op
        let (outcome2, ..) = run(&pool, &invoice.id).await;
        assert_eq!(outcome2.action, RepairAction::NoOp);
    }

    #[tokio::test]
    async fn repair_paid_exact_draft_marks_posted() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            Some("a-cogs"),
            "IRR",
        )
        .await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Paid,
            &goods_lines("l1"),
            0,
            0,
            0,
            0,
        )
        .await;

        let (_invoices, products, accounts, fx, _, _repair_log) = repos(&pool).await;
        let expected = build_invoice_entry(&invoice, &products, &accounts, &fx, "posted")
            .await
            .expect("build expected");
        let mut draft = expected.clone();
        draft.id = "entry-draft-paid-1".to_string();
        draft.status = "draft".to_string();
        insert_entry(&pool, &draft).await;

        let (outcome, ..) = run(&pool, &invoice.id).await;
        assert_eq!(outcome.action, RepairAction::Marked);
        assert_eq!(outcome.entry_id, Some("entry-draft-paid-1".to_string()));

        let status: String = sqlx::query_scalar("SELECT status FROM journal_entries WHERE id = ?1")
            .bind("entry-draft-paid-1")
            .fetch_one(&pool)
            .await
            .expect("status");
        assert_eq!(status, "posted");

        // idempotent: second run is a no-op
        let (outcome2, ..) = run(&pool, &invoice.id).await;
        assert_eq!(outcome2.action, RepairAction::NoOp);
    }

    #[tokio::test]
    async fn repair_paid_exact_posted_is_no_op() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            Some("a-cogs"),
            "IRR",
        )
        .await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Paid,
            &goods_lines("l1"),
            0,
            0,
            0,
            0,
        )
        .await;

        let (_invoices, products, accounts, fx, _, _repair_log) = repos(&pool).await;
        let expected = build_invoice_entry(&invoice, &products, &accounts, &fx, "posted")
            .await
            .expect("build expected");
        let mut posted = expected.clone();
        posted.id = "entry-posted-paid-1".to_string();
        posted.status = "posted".to_string();
        insert_entry(&pool, &posted).await;

        let (outcome, ..) = run(&pool, &invoice.id).await;
        assert_eq!(outcome.action, RepairAction::NoOp);
        assert_eq!(outcome.entry_id, Some("entry-posted-paid-1".to_string()));
    }

    #[tokio::test]
    async fn repair_paid_mismatch_is_skipped_no_write() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            Some("a-cogs"),
            "IRR",
        )
        .await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Paid,
            &goods_lines("l1"),
            0,
            0,
            0,
            0,
        )
        .await;

        let (_invoices, products, accounts, fx, _, _repair_log) = repos(&pool).await;
        let expected = build_invoice_entry(&invoice, &products, &accounts, &fx, "posted")
            .await
            .expect("build expected");
        let mut wrong = expected.clone();
        wrong.id = "entry-wrong-paid-1".to_string();
        wrong.status = "draft".to_string();
        if let Some(line) = wrong.lines.iter_mut().find(|l| l.account_id == "a-rev1") {
            line.credit_minor += 1;
        }
        insert_entry(&pool, &wrong).await;

        let before_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM journal_entries")
            .fetch_one(&pool)
            .await
            .expect("count");

        let (outcome, ..) = run(&pool, &invoice.id).await;
        assert_eq!(outcome.action, RepairAction::Skipped);
        assert!(outcome.reason.is_some());

        let after_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM journal_entries")
            .fetch_one(&pool)
            .await
            .expect("count");
        assert_eq!(before_count, after_count);
        let status: String = sqlx::query_scalar("SELECT status FROM journal_entries WHERE id = ?1")
            .bind("entry-wrong-paid-1")
            .fetch_one(&pool)
            .await
            .expect("status");
        assert_eq!(status, "draft"); // untouched
    }

    #[tokio::test]
    async fn repair_writes_audit_log_row() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            Some("a-cogs"),
            "IRR",
        )
        .await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Sent,
            &goods_lines("l1"),
            0,
            0,
            0,
            0,
        )
        .await;

        let (_outcome, ..) = run(&pool, &invoice.id).await;

        let (_invoices, _products, _accounts, _fx, _journal, repair_log) = repos(&pool).await;
        let rows = repair_log.list_all().await.expect("list repair log");
        assert_eq!(rows.len(), 1);
        assert_eq!(rows[0].invoice_id, "inv-1");
        assert_eq!(rows[0].invoice_number, "INV-000001");
        assert_eq!(rows[0].action, "created");
        assert!(rows[0].entry_id.is_some());
        assert!(rows[0].id > 0);
        assert!(!rows[0].created_at.is_empty());
    }
}
