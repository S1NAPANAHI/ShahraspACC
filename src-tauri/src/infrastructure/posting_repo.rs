//! SQLite implementation of the atomic invoice→journal posting port.
//!
//! The invoice conditional `draft → sent` update and the posted journal entry
//! insert share one SQLite transaction. A failure (or a concurrent post that
//! moves the invoice out of `draft`) drops the transaction and rolls back both.

use sqlx::sqlite::SqlitePool;

use crate::application::ports::InvoicePostingRepository;
use crate::domain::invoice::Invoice;
use crate::domain::journal::JournalEntry;
use crate::error::AppError;
use crate::infrastructure::invoice_repo::update_invoice_draft_tx;
use crate::infrastructure::journal_repo::insert_entry;

/// SQLite-backed implementation of [`InvoicePostingRepository`].
pub struct SqlitePostingRepo {
    pool: SqlitePool,
}

impl SqlitePostingRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[allow(async_fn_in_trait)]
impl InvoicePostingRepository for SqlitePostingRepo {
    async fn post_invoice_atomic(
        &self,
        invoice: &Invoice,
        entry: &JournalEntry,
    ) -> Result<Invoice, AppError> {
        let mut tx = self.pool.begin().await?;
        let affected = update_invoice_draft_tx(&mut tx, invoice).await?;
        if affected == 0 {
            return Err(AppError::InvalidInput(format!(
                "invoice {} is no longer draft and cannot be posted",
                invoice.id
            )));
        }
        insert_entry(&mut tx, entry).await?;
        tx.commit().await?;
        Ok(invoice.clone())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::application::ports::{
        AccountRepository, FxRepository, InvoiceRepository, JournalRepository, ProductRepository,
    };
    use crate::application::posting::post_invoice;
    use crate::domain::fx::ExchangeRate;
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
    use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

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

    fn line(
        currency: &str,
        id: &str,
        description: &str,
        quantity: f64,
        unit_price_minor: i64,
        tax_rate: f64,
        discount_rate: f64,
        product_id: Option<&str>,
    ) -> InvoiceLine {
        let input = InvoiceLineInput {
            description: description.to_string(),
            unit_price_minor,
            cartons: Some(1),
            quantity: Some(quantity),
            unit: Some("unit".to_string()),
            tax_rate: Some(tax_rate),
            discount_rate: Some(discount_rate),
            currency: Some(currency.to_string()),
            product_id: product_id.map(str::to_string),
        };
        price_line(&input, id).expect("price line")
    }

    #[allow(clippy::too_many_arguments)]
    async fn seed_invoice(
        pool: &SqlitePool,
        id: &str,
        number: &str,
        lines: &[InvoiceLine],
        freight: i64,
        previous: i64,
        advance: i64,
        paid: i64,
        currency: &str,
    ) -> Invoice {
        let totals = compute_totals(lines, freight, previous, advance, paid);
        let invoice = Invoice {
            id: id.to_string(),
            number: number.to_string(),
            date: "2026-12-01".to_string(),
            due_date: "2026-12-15".to_string(),
            status: InvoiceStatus::Draft,
            currency: currency.to_string(),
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

    async fn post(pool: &SqlitePool, invoice_id: &str) -> Result<Invoice, AppError> {
        let invoice_repo = SqliteInvoiceRepo::new(pool.clone());
        let posting_repo = SqlitePostingRepo::new(pool.clone());
        let account_repo = SqliteAccountRepo::new(pool.clone());
        let fx_repo = SqliteFxRepo::new(pool.clone());
        let product_repo = SqliteProductRepo::new(pool.clone());
        post_invoice(
            &invoice_repo,
            &product_repo,
            &account_repo,
            &fx_repo,
            &posting_repo,
            invoice_id,
        )
        .await
    }

    async fn posted_entry(pool: &SqlitePool, invoice: &Invoice) -> JournalEntry {
        let entries = SqliteJournalRepo::new(pool.clone())
            .list_all()
            .await
            .expect("list entries");
        entries
            .into_iter()
            .find(|entry| {
                entry.status == "posted"
                    && entry.reference.as_deref() == Some(invoice.number.as_str())
            })
            .expect("posted entry")
    }

    fn sum_side(entry: &JournalEntry, account: &str, debit: bool) -> i64 {
        entry
            .lines
            .iter()
            .filter(|line| line.account_id == account && (line.debit_minor > 0) == debit)
            .map(|line| {
                if debit {
                    line.debit_minor
                } else {
                    line.credit_minor
                }
            })
            .sum()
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
        seed_account(pool, "a-rev2", "4120", "Other Revenue", "revenue", currency).await;
        seed_account(
            pool,
            "a-cogs1",
            "5110",
            "Cost of Goods Sold",
            "expense",
            currency,
        )
        .await;
        seed_account(pool, "a-cogs2", "5120", "Direct Costs", "expense", currency).await;
    }

    #[tokio::test]
    async fn posts_multiline_multiproduct_with_tax_freight_and_cogs() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            Some("a-cogs2"),
            "IRR",
        )
        .await;
        seed_product(
            &pool,
            "p-service",
            "Service",
            ProductType::Service,
            999_999,
            Some("a-rev1"),
            Some("a-cogs1"),
            "IRR",
        )
        .await;
        seed_product(
            &pool,
            "p-service2",
            "Service 2",
            ProductType::Service,
            888_888,
            Some("a-rev2"),
            None,
            "IRR",
        )
        .await;
        seed_product(
            &pool,
            "p-goods2",
            "Goods 2",
            ProductType::Goods,
            2_000,
            Some("a-rev1"),
            None,
            "IRR",
        )
        .await;

        let lines = vec![
            line(
                "IRR",
                "l1",
                "Goods",
                2.0,
                1_000_000,
                10.0,
                0.0,
                Some("p-goods"),
            ),
            line(
                "IRR",
                "l2",
                "Service",
                1.0,
                500_000,
                0.0,
                0.0,
                Some("p-service"),
            ),
            line(
                "IRR",
                "l3",
                "Service 2",
                1.0,
                300_000,
                0.0,
                0.0,
                Some("p-service2"),
            ),
            line(
                "IRR",
                "l4",
                "Goods 2",
                1.0,
                400_000,
                10.0,
                0.0,
                Some("p-goods2"),
            ),
        ];
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            &lines,
            50_000,
            250_000,
            100_000,
            100_000,
            "IRR",
        )
        .await;

        let posted = post(&pool, &invoice.id).await.expect("post invoice");
        assert_eq!(posted.status, InvoiceStatus::Sent);
        assert_eq!(posted.net_invoice_minor, 3_490_000);

        let entry = posted_entry(&pool, &posted).await;
        assert_eq!(entry.status, "posted");
        assert_eq!(entry.reference.as_deref(), Some("INV-000001"));
        assert_eq!(entry.lines.len(), 12);

        // AR is debited for the current invoice net only; prior balance 250k is excluded.
        assert_eq!(sum_side(&entry, "a-ar", true), 3_490_000);
        // Cash offset is the advance once (amount_paid includes it); not 200k.
        assert_eq!(sum_side(&entry, "a-ar", false), 100_000);
        assert_eq!(sum_side(&entry, "a-cash", true), 100_000);

        // Per-line revenue accounts, with tax and freight included.
        assert_eq!(sum_side(&entry, "a-rev1", false), 3_190_000);
        assert_eq!(sum_side(&entry, "a-rev2", false), 300_000);

        // Goods COGS to product expense/5110 fallback; services produce no COGS.
        assert_eq!(sum_side(&entry, "a-cogs2", true), 2_000);
        assert_eq!(sum_side(&entry, "a-cogs1", true), 2_000);
        assert_eq!(sum_side(&entry, "a-inv", false), 4_000);

        assert_eq!(
            entry.lines.iter().map(|l| l.debit_minor).sum::<i64>(),
            entry.lines.iter().map(|l| l.credit_minor).sum::<i64>()
        );
        for line in &entry.lines {
            assert_eq!(line.currency, "IRR");
            assert_eq!(line.functional_currency, "IRR");
            assert_eq!(line.functional_rate_micro, 1_000_000);
            assert_eq!(
                line.functional_amount_minor,
                line.debit_minor + line.credit_minor
            );
        }
    }

    #[tokio::test]
    async fn rolls_back_invoice_update_when_entry_insert_fails() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            &[line("IRR", "l1", "Goods", 1.0, 1_000_000, 0.0, 0.0, None)],
            0,
            0,
            0,
            0,
            "IRR",
        )
        .await;

        let mut sent = invoice.clone();
        sent.status = InvoiceStatus::Sent;
        sent.updated_at = "2026-12-02T00:00:00Z".to_string();
        let bad_entry = JournalEntry {
            id: "bad-entry".to_string(),
            date: invoice.date.clone(),
            description: "bad".to_string(),
            reference: Some(invoice.number.clone()),
            status: "posted".to_string(),
            lines: vec![
                JournalLine {
                    account_id: "missing-account".to_string(),
                    currency: "IRR".to_string(),
                    debit_minor: 1_000,
                    credit_minor: 0,
                    description: None,
                    functional_amount_minor: 1_000,
                    functional_currency: "IRR".to_string(),
                    functional_rate_micro: 1_000_000,
                },
                JournalLine {
                    account_id: "a-rev1".to_string(),
                    currency: "IRR".to_string(),
                    debit_minor: 0,
                    credit_minor: 1_000,
                    description: None,
                    functional_amount_minor: 1_000,
                    functional_currency: "IRR".to_string(),
                    functional_rate_micro: 1_000_000,
                },
            ],
        };

        let posting = SqlitePostingRepo::new(pool.clone());
        assert!(posting
            .post_invoice_atomic(&sent, &bad_entry)
            .await
            .is_err());

        let got = SqliteInvoiceRepo::new(pool.clone())
            .get(&invoice.id)
            .await
            .expect("get invoice")
            .expect("invoice exists");
        assert_eq!(got.status, InvoiceStatus::Draft);
        assert!(SqliteJournalRepo::new(pool.clone())
            .get("bad-entry")
            .await
            .expect("get entry")
            .is_none());
    }

    #[tokio::test]
    async fn rejects_second_post() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            &[line("IRR", "l1", "Goods", 1.0, 1_000_000, 0.0, 0.0, None)],
            0,
            0,
            0,
            0,
            "IRR",
        )
        .await;

        let posted = post(&pool, &invoice.id).await.expect("post invoice");
        let entry = posted_entry(&pool, &posted).await;
        let posting = SqlitePostingRepo::new(pool.clone());
        assert!(posting.post_invoice_atomic(&posted, &entry).await.is_err());

        assert_eq!(posted.status, InvoiceStatus::Sent);
        assert_eq!(
            SqliteJournalRepo::new(pool.clone())
                .list_all()
                .await
                .expect("list entries")
                .len(),
            1
        );
    }

    #[tokio::test]
    async fn missing_product_income_account_is_rejected_without_posting() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        seed_product(
            &pool,
            "p-bad",
            "Bad Goods",
            ProductType::Goods,
            1_000,
            Some("a-missing"),
            None,
            "IRR",
        )
        .await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            &[line(
                "IRR",
                "l1",
                "Bad Goods",
                1.0,
                100_000,
                0.0,
                0.0,
                Some("p-bad"),
            )],
            0,
            0,
            0,
            0,
            "IRR",
        )
        .await;

        assert!(post(&pool, &invoice.id).await.is_err());
        let got = SqliteInvoiceRepo::new(pool.clone())
            .get(&invoice.id)
            .await
            .expect("get invoice")
            .expect("invoice exists");
        assert_eq!(got.status, InvoiceStatus::Draft);
        assert!(SqliteJournalRepo::new(pool.clone())
            .list_all()
            .await
            .expect("list entries")
            .is_empty());
    }

    #[tokio::test]
    async fn missing_cogs_fallback_is_rejected_without_posting() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "IRR").await;
        sqlx::query("DELETE FROM accounts WHERE code = '5110'")
            .execute(&pool)
            .await
            .expect("remove 5110");
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            None,
            "IRR",
        )
        .await;
        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            &[line(
                "IRR",
                "l1",
                "Goods",
                1.0,
                100_000,
                0.0,
                0.0,
                Some("p-goods"),
            )],
            0,
            0,
            0,
            0,
            "IRR",
        )
        .await;

        assert!(post(&pool, &invoice.id).await.is_err());
        let got = SqliteInvoiceRepo::new(pool.clone())
            .get(&invoice.id)
            .await
            .expect("get invoice")
            .expect("invoice exists");
        assert_eq!(got.status, InvoiceStatus::Draft);
        assert!(SqliteJournalRepo::new(pool.clone())
            .list_all()
            .await
            .expect("list entries")
            .is_empty());
    }

    #[tokio::test]
    async fn posts_non_ir_invoice_with_fx() {
        let pool = test_pool().await;
        seed_default_coa(&pool, "GBP").await;
        seed_product(
            &pool,
            "p-goods",
            "Goods",
            ProductType::Goods,
            1_000,
            Some("a-rev1"),
            Some("a-cogs1"),
            "GBP",
        )
        .await;
        SqliteFxRepo::new(pool.clone())
            .upsert_rate(&ExchangeRate {
                base_currency: "GBP".to_string(),
                target_currency: "IRR".to_string(),
                rate_date: "2026-12-01".to_string(),
                rate: 50_000.0,
                rate_micro: 50_000_000_000,
                source: "manual".to_string(),
                rate_type: "manual".to_string(),
            })
            .await
            .expect("seed fx");

        let invoice = seed_invoice(
            &pool,
            "inv-1",
            "INV-000001",
            &[line(
                "GBP",
                "l1",
                "Goods",
                2.0,
                1_000_000,
                10.0,
                0.0,
                Some("p-goods"),
            )],
            0,
            0,
            0,
            0,
            "GBP",
        )
        .await;

        let posted = post(&pool, &invoice.id).await.expect("post invoice");
        assert_eq!(posted.status, InvoiceStatus::Sent);
        assert_eq!(posted.net_invoice_minor, 2_200_000);

        let entry = posted_entry(&pool, &posted).await;
        assert_eq!(entry.status, "posted");
        assert_eq!(sum_side(&entry, "a-ar", true), 2_200_000);
        assert_eq!(sum_side(&entry, "a-rev1", false), 2_200_000);
        assert_eq!(sum_side(&entry, "a-cogs1", true), 2_000);
        assert_eq!(sum_side(&entry, "a-inv", false), 2_000);

        let revenue = entry
            .lines
            .iter()
            .find(|line| line.account_id == "a-rev1" && line.credit_minor > 0)
            .expect("revenue line");
        assert_eq!(revenue.currency, "GBP");
        assert_eq!(revenue.functional_currency, "IRR");
        assert_eq!(revenue.functional_rate_micro, 50_000_000_000);
        assert_eq!(revenue.functional_amount_minor, 110_000_000_000);

        let cogs = entry
            .lines
            .iter()
            .find(|line| line.account_id == "a-cogs1" && line.debit_minor > 0)
            .expect("cogs line");
        assert_eq!(cogs.functional_amount_minor, 100_000_000);
    }
}
