//! Read-only historical-repair inventory for `Sent` invoices.
//!
//! Reconstructs the current G5 posting for every `Sent` invoice and classifies
//! its linked journal entries (via `reference = invoice.number`) as missing,
//! exact draft, exact posted, draft mismatch, posted mismatch, multiple
//! entries, or unreconstructable. Orphan/unlinked entries are reported
//! separately. This use case performs no writes.

use std::collections::{BTreeMap, HashMap};

use chrono::Utc;
use serde::Serialize;

use crate::application::ports::{
    AccountRepository, FxRepository, InvoiceRepository, JournalRepository, ProductRepository,
};
use crate::application::posting::build_invoice_entry;
use crate::domain::invoice::InvoiceStatus;
use crate::domain::journal::{JournalEntry, JournalLine};
use crate::error::AppError;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum JournalLinkClassification {
    Missing,
    ExactDraft,
    ExactPosted,
    DraftMismatch,
    PostedMismatch,
    MultipleEntries,
    Unreconstructable,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum OrphanReason {
    NoReference,
    UnknownInvoice,
    InvoiceNotSent,
}

#[derive(Debug, Clone, Serialize)]
pub struct InvoiceJournalFinding {
    pub invoice_id: String,
    pub invoice_number: String,
    pub invoice_date: String,
    pub classification: JournalLinkClassification,
    pub entry_ids: Vec<String>,
    pub entry_statuses: Vec<String>,
    pub entry_line_counts: Vec<usize>,
    pub expected_line_count: usize,
    pub reconstruction_error: Option<String>,
    pub notes: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct OrphanEntryFinding {
    pub entry_id: String,
    pub entry_date: String,
    pub status: String,
    pub reference: Option<String>,
    pub line_count: usize,
    pub total_debit_minor: i64,
    pub total_credit_minor: i64,
    pub reason: OrphanReason,
}

#[derive(Debug, Clone, Serialize)]
pub struct RepairInventoryReport {
    pub generated_at: String,
    pub sent_invoice_count: usize,
    pub missing_count: usize,
    pub exact_draft_count: usize,
    pub exact_posted_count: usize,
    pub draft_mismatch_count: usize,
    pub posted_mismatch_count: usize,
    pub multiple_entries_count: usize,
    pub unreconstructable_count: usize,
    pub invoice_findings: Vec<InvoiceJournalFinding>,
    pub orphan_entry_count: usize,
    pub orphan_entries: Vec<OrphanEntryFinding>,
}

#[derive(PartialEq, Eq, PartialOrd, Ord)]
struct LineSignature {
    account_id: String,
    debit_minor: i64,
    credit_minor: i64,
    functional_amount_minor: i64,
    functional_currency: String,
    functional_rate_micro: i64,
}

pub async fn invoice_repair_inventory<I, P, A, F, J>(
    invoices: &I,
    products: &P,
    accounts: &A,
    fx: &F,
    journal: &J,
) -> Result<RepairInventoryReport, AppError>
where
    I: InvoiceRepository,
    P: ProductRepository,
    A: AccountRepository,
    F: FxRepository,
    J: JournalRepository,
{
    let all_invoices = invoices.list_all().await?;
    let entries = journal.list_all().await?;

    let invoices_by_number: HashMap<&str, &crate::domain::invoice::Invoice> = all_invoices
        .iter()
        .map(|i| (i.number.as_str(), i))
        .collect();

    let mut findings: Vec<InvoiceJournalFinding> = Vec::new();
    let mut missing_count = 0usize;
    let mut exact_draft_count = 0usize;
    let mut exact_posted_count = 0usize;
    let mut draft_mismatch_count = 0usize;
    let mut posted_mismatch_count = 0usize;
    let mut multiple_entries_count = 0usize;
    let mut unreconstructable_count = 0usize;

    for invoice in all_invoices
        .iter()
        .filter(|i| matches!(i.status, InvoiceStatus::Sent | InvoiceStatus::Paid))
    {
        let linked: Vec<&JournalEntry> = entries
            .iter()
            .filter(|e| e.reference.as_deref() == Some(invoice.number.as_str()))
            .collect();

        let (classification, notes, reconstruction_error, expected_line_count) = if linked
            .is_empty()
        {
            (
                JournalLinkClassification::Missing,
                vec!["no journal entry references this invoice".to_string()],
                None,
                0,
            )
        } else {
            match build_invoice_entry(invoice, products, accounts, fx, "posted").await {
                Ok(expected) => {
                    let expected_line_count = expected.lines.len();
                    let (classification, notes) = classify(&linked, &expected, expected_line_count);
                    (classification, notes, None, expected_line_count)
                }
                Err(err) => (
                    JournalLinkClassification::Unreconstructable,
                    vec![format!("cannot reconstruct current G5 posting: {}", err)],
                    Some(err.to_string()),
                    0,
                ),
            }
        };

        findings.push(InvoiceJournalFinding {
            invoice_id: invoice.id.clone(),
            invoice_number: invoice.number.clone(),
            invoice_date: invoice.date.clone(),
            classification,
            entry_ids: linked.iter().map(|e| e.id.clone()).collect(),
            entry_statuses: linked.iter().map(|e| e.status.clone()).collect(),
            entry_line_counts: linked.iter().map(|e| e.lines.len()).collect(),
            expected_line_count,
            reconstruction_error,
            notes,
        });

        match classification {
            JournalLinkClassification::Missing => missing_count += 1,
            JournalLinkClassification::ExactDraft => exact_draft_count += 1,
            JournalLinkClassification::ExactPosted => exact_posted_count += 1,
            JournalLinkClassification::DraftMismatch => draft_mismatch_count += 1,
            JournalLinkClassification::PostedMismatch => posted_mismatch_count += 1,
            JournalLinkClassification::MultipleEntries => multiple_entries_count += 1,
            JournalLinkClassification::Unreconstructable => unreconstructable_count += 1,
        }
    }

    let mut orphan_entries: Vec<OrphanEntryFinding> = Vec::new();
    for entry in &entries {
        let reason = match &entry.reference {
            None => Some(OrphanReason::NoReference),
            Some(number) => match invoices_by_number.get(number.as_str()) {
                None => Some(OrphanReason::UnknownInvoice),
                Some(invoice)
                    if !matches!(invoice.status, InvoiceStatus::Sent | InvoiceStatus::Paid) =>
                {
                    Some(OrphanReason::InvoiceNotSent)
                }
                Some(_) => None,
            },
        };
        if let Some(reason) = reason {
            let (total_debit, total_credit) = entry.lines.iter().fold((0i64, 0i64), |(d, c), l| {
                (d + l.debit_minor, c + l.credit_minor)
            });
            orphan_entries.push(OrphanEntryFinding {
                entry_id: entry.id.clone(),
                entry_date: entry.date.clone(),
                status: entry.status.clone(),
                reference: entry.reference.clone(),
                line_count: entry.lines.len(),
                total_debit_minor: total_debit,
                total_credit_minor: total_credit,
                reason,
            });
        }
    }

    orphan_entries.sort_by(|a, b| a.entry_id.cmp(&b.entry_id));

    Ok(RepairInventoryReport {
        generated_at: Utc::now().to_rfc3339(),
        sent_invoice_count: all_invoices
            .iter()
            .filter(|i| matches!(i.status, InvoiceStatus::Sent | InvoiceStatus::Paid))
            .count(),
        missing_count,
        exact_draft_count,
        exact_posted_count,
        draft_mismatch_count,
        posted_mismatch_count,
        multiple_entries_count,
        unreconstructable_count,
        invoice_findings: findings,
        orphan_entry_count: orphan_entries.len(),
        orphan_entries,
    })
}

pub(crate) fn classify(
    linked: &[&JournalEntry],
    expected: &JournalEntry,
    expected_line_count: usize,
) -> (JournalLinkClassification, Vec<String>) {
    let non_reversed: Vec<&JournalEntry> = linked
        .iter()
        .filter(|e| e.status != "reversed")
        .copied()
        .collect();
    let mut notes: Vec<String> = Vec::new();

    if non_reversed.is_empty() {
        notes.push("only reversed entries reference this invoice".to_string());
        return (JournalLinkClassification::MultipleEntries, notes);
    }
    if non_reversed.len() > 1 {
        notes.push(format!(
            "{} non-reversed entries reference this invoice",
            non_reversed.len()
        ));
        return (JournalLinkClassification::MultipleEntries, notes);
    }

    let entry = &non_reversed[0];
    if entries_match(entry, expected) {
        match entry.status.as_str() {
            "draft" => notes.push("draft matches current G5 posting".to_string()),
            "posted" => notes.push("posted entry matches current G5 posting".to_string()),
            status => notes.push(format!("entry status {status} is not draft or posted")),
        }
        match entry.status.as_str() {
            "draft" => (JournalLinkClassification::ExactDraft, notes),
            "posted" => (JournalLinkClassification::ExactPosted, notes),
            _ => (JournalLinkClassification::MultipleEntries, notes),
        }
    } else {
        notes.push(format!(
            "expected {} lines, found {}",
            expected_line_count,
            entry.lines.len()
        ));
        match entry.status.as_str() {
            "draft" => (JournalLinkClassification::DraftMismatch, notes),
            "posted" => (JournalLinkClassification::PostedMismatch, notes),
            _ => (JournalLinkClassification::MultipleEntries, notes),
        }
    }
}

fn signatures(lines: &[JournalLine]) -> Vec<LineSignature> {
    let mut sigs: Vec<LineSignature> = lines
        .iter()
        .map(|l| LineSignature {
            account_id: l.account_id.clone(),
            debit_minor: l.debit_minor,
            credit_minor: l.credit_minor,
            functional_amount_minor: l.functional_amount_minor,
            functional_currency: l.functional_currency.clone(),
            functional_rate_micro: l.functional_rate_micro,
        })
        .collect();
    sigs.sort();
    sigs
}

fn entries_match(existing: &JournalEntry, expected: &JournalEntry) -> bool {
    existing.date == expected.date
        && existing.reference == expected.reference
        && signatures(&existing.lines) == signatures(&expected.lines)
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
    ) {
        (
            SqliteInvoiceRepo::new(pool.clone()),
            SqliteProductRepo::new(pool.clone()),
            SqliteAccountRepo::new(pool.clone()),
            SqliteFxRepo::new(pool.clone()),
            SqliteJournalRepo::new(pool.clone()),
        )
    }

    async fn report(pool: &SqlitePool) -> RepairInventoryReport {
        let (invoices, products, accounts, fx, journal) = repos(pool).await;
        invoice_repair_inventory(&invoices, &products, &accounts, &fx, &journal)
            .await
            .expect("inventory")
    }

    fn finding_by_number<'a>(
        report: &'a RepairInventoryReport,
        number: &'a str,
    ) -> &'a InvoiceJournalFinding {
        report
            .invoice_findings
            .iter()
            .find(|f| f.invoice_number == number)
            .unwrap_or_else(|| panic!("no finding for invoice {number}"))
    }

    #[tokio::test]
    async fn sent_invoice_with_no_entry_is_missing() {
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
        let lines = vec![price_line(
            &line_input("Goods", 1.0, 1_000_000, 0.0, 0.0, Some("p-goods")),
            "l1",
        )
        .expect("price line")];
        seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Sent,
            &lines,
            0,
            0,
            0,
            0,
        )
        .await;

        let report = report(&pool).await;
        assert_eq!(report.sent_invoice_count, 1);
        assert_eq!(report.missing_count, 1);
        let f = finding_by_number(&report, "INV-000001");
        assert_eq!(f.classification, JournalLinkClassification::Missing);
        assert!(f.entry_ids.is_empty());
        assert_eq!(f.reconstruction_error, None);
    }

    #[tokio::test]
    async fn exact_draft_is_reported_as_exact_draft() {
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
        let lines = vec![price_line(
            &line_input("Goods", 1.0, 1_000_000, 0.0, 0.0, Some("p-goods")),
            "l1",
        )
        .expect("price line")];
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Sent,
            &lines,
            0,
            0,
            0,
            0,
        )
        .await;

        let (_invoices, products, accounts, fx, _) = repos(&pool).await;
        let expected = build_invoice_entry(&invoice, &products, &accounts, &fx, "posted")
            .await
            .expect("build expected");
        let mut draft = expected.clone();
        draft.id = "entry-draft-1".to_string();
        draft.status = "draft".to_string();
        insert_entry(&pool, &draft).await;

        let report = report(&pool).await;
        assert_eq!(report.exact_draft_count, 1);
        let f = finding_by_number(&report, "INV-000001");
        assert_eq!(f.classification, JournalLinkClassification::ExactDraft);
        assert_eq!(f.entry_ids, vec!["entry-draft-1"]);
        assert_eq!(f.entry_statuses, vec!["draft"]);
        assert_eq!(f.reconstruction_error, None);
    }

    #[tokio::test]
    async fn exact_posted_is_reported_as_exact_posted() {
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
        let lines = vec![price_line(
            &line_input("Goods", 1.0, 1_000_000, 0.0, 0.0, Some("p-goods")),
            "l1",
        )
        .expect("price line")];
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Sent,
            &lines,
            0,
            0,
            0,
            0,
        )
        .await;

        let (_invoices, products, accounts, fx, _) = repos(&pool).await;
        let expected = build_invoice_entry(&invoice, &products, &accounts, &fx, "posted")
            .await
            .expect("build expected");
        let mut posted = expected.clone();
        posted.id = "entry-posted-1".to_string();
        posted.status = "posted".to_string();
        insert_entry(&pool, &posted).await;

        let report = report(&pool).await;
        assert_eq!(report.exact_posted_count, 1);
        let f = finding_by_number(&report, "INV-000001");
        assert_eq!(f.classification, JournalLinkClassification::ExactPosted);
        assert_eq!(f.entry_statuses, vec!["posted"]);
    }

    #[tokio::test]
    async fn draft_with_wrong_amount_is_mismatch() {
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
        let lines = vec![price_line(
            &line_input("Goods", 1.0, 1_000_000, 0.0, 0.0, Some("p-goods")),
            "l1",
        )
        .expect("price line")];
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Sent,
            &lines,
            0,
            0,
            0,
            0,
        )
        .await;

        let (_invoices, products, accounts, fx, _) = repos(&pool).await;
        let expected = build_invoice_entry(&invoice, &products, &accounts, &fx, "posted")
            .await
            .expect("build expected");
        let mut wrong = expected.clone();
        wrong.id = "entry-wrong-1".to_string();
        wrong.status = "draft".to_string();
        // Change the revenue credit amount so it no longer matches.
        if let Some(line) = wrong.lines.iter_mut().find(|l| l.account_id == "a-rev1") {
            line.credit_minor += 1;
        }
        insert_entry(&pool, &wrong).await;

        let report = report(&pool).await;
        assert_eq!(report.draft_mismatch_count, 1);
        let f = finding_by_number(&report, "INV-000001");
        assert_eq!(f.classification, JournalLinkClassification::DraftMismatch);
        assert!(f.notes.iter().any(|n: &String| n.contains("expected")));
    }

    #[tokio::test]
    async fn multiple_entries_reported() {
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
        let lines = vec![price_line(
            &line_input("Goods", 1.0, 1_000_000, 0.0, 0.0, Some("p-goods")),
            "l1",
        )
        .expect("price line")];
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Sent,
            &lines,
            0,
            0,
            0,
            0,
        )
        .await;

        let (_invoices, products, accounts, fx, _) = repos(&pool).await;
        let expected = build_invoice_entry(&invoice, &products, &accounts, &fx, "posted")
            .await
            .expect("build expected");
        let mut d1 = expected.clone();
        d1.id = "entry-d-1".to_string();
        d1.status = "draft".to_string();
        let mut p1 = expected.clone();
        p1.id = "entry-p-1".to_string();
        p1.status = "posted".to_string();
        insert_entry(&pool, &d1).await;
        insert_entry(&pool, &p1).await;

        let report = report(&pool).await;
        assert_eq!(report.multiple_entries_count, 1);
        let f = finding_by_number(&report, "INV-000001");
        assert_eq!(f.classification, JournalLinkClassification::MultipleEntries);
        assert_eq!(f.entry_ids.len(), 2);
    }

    #[tokio::test]
    async fn orphan_entries_are_reported_with_reasons() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        let draft_invoice = seed_invoice(
            &pool,
            "inv-draft",
            "INV-DRAFT",
            InvoiceStatus::Draft,
            &[],
            0,
            0,
            0,
            0,
        )
        .await;
        let _ = draft_invoice;

        // entry with no reference
        insert_entry(
            &pool,
            &JournalEntry {
                id: "e-no-ref".to_string(),
                date: "2026-12-01".to_string(),
                description: "x".to_string(),
                reference: None,
                status: "draft".to_string(),
                lines: vec![jline("a-ar", "IRR", 100, 0)],
            },
        )
        .await;
        // entry referencing unknown invoice number
        insert_entry(
            &pool,
            &JournalEntry {
                id: "e-unknown".to_string(),
                date: "2026-12-01".to_string(),
                description: "x".to_string(),
                reference: Some("INV-999999".to_string()),
                status: "posted".to_string(),
                lines: vec![jline("a-ar", "IRR", 100, 0)],
            },
        )
        .await;
        // entry referencing a draft (non-Sent) invoice
        insert_entry(
            &pool,
            &JournalEntry {
                id: "e-draft-ref".to_string(),
                date: "2026-12-01".to_string(),
                description: "x".to_string(),
                reference: Some("INV-DRAFT".to_string()),
                status: "posted".to_string(),
                lines: vec![jline("a-ar", "IRR", 100, 0)],
            },
        )
        .await;

        let report = report(&pool).await;
        assert_eq!(report.orphan_entry_count, 3);
        let reasons: BTreeMap<String, OrphanReason> = report
            .orphan_entries
            .iter()
            .map(|o| (o.entry_id.clone(), o.reason))
            .collect();
        assert_eq!(reasons.get("e-no-ref"), Some(&OrphanReason::NoReference));
        assert_eq!(
            reasons.get("e-unknown"),
            Some(&OrphanReason::UnknownInvoice)
        );
        assert_eq!(
            reasons.get("e-draft-ref"),
            Some(&OrphanReason::InvoiceNotSent)
        );
    }

    #[tokio::test]
    async fn inventory_is_read_only() {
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
        let lines = vec![price_line(
            &line_input("Goods", 1.0, 1_000_000, 0.0, 0.0, Some("p-goods")),
            "l1",
        )
        .expect("price line")];
        seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Sent,
            &lines,
            0,
            0,
            0,
            0,
        )
        .await;

        let before: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM journal_entries")
            .fetch_one(&pool)
            .await
            .expect("count");
        let statuses_before: Vec<String> =
            sqlx::query_scalar("SELECT status FROM journal_entries ORDER BY id")
                .fetch_all(&pool)
                .await
                .expect("statuses");

        let _ = report(&pool).await;
        let _ = report(&pool).await;

        let after: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM journal_entries")
            .fetch_one(&pool)
            .await
            .expect("count");
        assert_eq!(before, after);
        let statuses_after: Vec<String> =
            sqlx::query_scalar("SELECT status FROM journal_entries ORDER BY id")
                .fetch_all(&pool)
                .await
                .expect("statuses");
        assert_eq!(statuses_before, statuses_after);
    }

    #[tokio::test]
    async fn unreconstructable_invoice_reports_error() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        // zero-net invoice with a draft entry referencing it -> reconstruction attempted and fails
        let lines = vec![
            price_line(&line_input("Free", 1.0, 0, 0.0, 0.0, None), "l1").expect("price line"),
        ];
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Sent,
            &lines,
            0,
            0,
            0,
            0,
        )
        .await;

        insert_entry(
            &pool,
            &JournalEntry {
                id: "entry-dummy".to_string(),
                date: "2026-12-01".to_string(),
                description: "dummy".to_string(),
                reference: Some("INV-000001".to_string()),
                status: "draft".to_string(),
                lines: vec![jline("a-ar", "IRR", 100, 0)],
            },
        )
        .await;
        let _ = invoice;

        let report = report(&pool).await;
        assert_eq!(report.unreconstructable_count, 1);
        let f = finding_by_number(&report, "INV-000001");
        assert_eq!(
            f.classification,
            JournalLinkClassification::Unreconstructable
        );
        assert!(f.reconstruction_error.is_some());
    }

    #[tokio::test]
    async fn paid_invoice_with_no_entry_is_missing() {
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
        let lines = vec![price_line(
            &line_input("Goods", 1.0, 1_000_000, 0.0, 0.0, Some("p-goods")),
            "l1",
        )
        .expect("price line")];
        seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Paid,
            &lines,
            0,
            0,
            0,
            0,
        )
        .await;

        let report = report(&pool).await;
        assert_eq!(report.sent_invoice_count, 1);
        assert_eq!(report.missing_count, 1);
        let f = finding_by_number(&report, "INV-000001");
        assert_eq!(f.classification, JournalLinkClassification::Missing);
        assert!(f.entry_ids.is_empty());
    }

    #[tokio::test]
    async fn paid_invoice_with_exact_draft_is_exact_draft() {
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
        let lines = vec![price_line(
            &line_input("Goods", 1.0, 1_000_000, 0.0, 0.0, Some("p-goods")),
            "l1",
        )
        .expect("price line")];
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            InvoiceStatus::Paid,
            &lines,
            0,
            0,
            0,
            0,
        )
        .await;

        let (_invoices, products, accounts, fx, _) = repos(&pool).await;
        let expected = build_invoice_entry(&invoice, &products, &accounts, &fx, "posted")
            .await
            .expect("build expected");
        let mut draft = expected.clone();
        draft.id = "entry-draft-paid-1".to_string();
        draft.status = "draft".to_string();
        insert_entry(&pool, &draft).await;

        let report = report(&pool).await;
        assert_eq!(report.exact_draft_count, 1);
        let f = finding_by_number(&report, "INV-000001");
        assert_eq!(f.classification, JournalLinkClassification::ExactDraft);
        assert_eq!(f.entry_ids, vec!["entry-draft-paid-1"]);
        assert_eq!(f.entry_statuses, vec!["draft"]);
    }

    #[tokio::test]
    async fn entry_referencing_paid_invoice_is_not_an_orphan() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        let paid_invoice = seed_invoice(
            &pool,
            "inv-paid",
            "INV-PAID",
            InvoiceStatus::Paid,
            &[],
            0,
            0,
            0,
            0,
        )
        .await;
        let _ = paid_invoice;

        // entry referencing a Paid invoice must NOT be flagged as orphan
        insert_entry(
            &pool,
            &JournalEntry {
                id: "e-paid-ref".to_string(),
                date: "2026-12-01".to_string(),
                description: "x".to_string(),
                reference: Some("INV-PAID".to_string()),
                status: "posted".to_string(),
                lines: vec![jline("a-ar", "IRR", 100, 0)],
            },
        )
        .await;

        let report = report(&pool).await;
        assert_eq!(report.orphan_entry_count, 0);
        assert!(report
            .orphan_entries
            .iter()
            .all(|o| o.entry_id != "e-paid-ref"));
    }
}
