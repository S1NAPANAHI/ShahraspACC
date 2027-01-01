//! SQLite-backed invoice repository.
//!
//! All SQL is parameterized and lives here (never in commands). Implements the
//! [`InvoiceRepository`](crate::application::ports::InvoiceRepository) port.
//! Inserts/updates/deletes write the invoice and its lines atomically.

use sqlx::sqlite::SqlitePool;
use sqlx::{FromRow, Sqlite};
use std::collections::HashMap;
use std::str::FromStr;

use crate::application::ports::InvoiceRepository;
use crate::domain::invoice::{Invoice, InvoiceLine, InvoiceStatus};
use crate::error::AppError;

/// SQLite-backed implementation of [`InvoiceRepository`].
pub struct SqliteInvoiceRepo {
    pool: SqlitePool,
}

impl SqliteInvoiceRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct InvoiceRow {
    id: String,
    number: String,
    date: String,
    due_date: String,
    status: String,
    currency: String,
    pos_code: String,
    dispatch_time: String,
    secondary_ref: String,
    seller: String,
    issuer_code: String,
    buyer_id: Option<String>,
    buyer_name: String,
    buyer_phone: String,
    buyer_mobile: String,
    buyer_address: String,
    buyer_description: String,
    previous_balance_minor: i64,
    freight_charges_minor: i64,
    paid_advance_minor: i64,
    deliverer: String,
    notes: String,
    subtotal_minor: i64,
    discount_total_minor: i64,
    tax_total_minor: i64,
    net_invoice_minor: i64,
    total_payable_minor: i64,
    amount_paid_minor: i64,
    amount_due_minor: i64,
    created_at: String,
    updated_at: String,
}

#[derive(FromRow)]
struct LineRow {
    id: String,
    invoice_id: String,
    description: String,
    cartons: i64,
    quantity: f64,
    unit: String,
    unit_price_minor: i64,
    tax_rate: f64,
    discount_rate: f64,
    line_total_minor: i64,
    currency: String,
    product_id: Option<String>,
}

fn invoice_from_row(row: InvoiceRow, lines: Vec<InvoiceLine>) -> Result<Invoice, AppError> {
    let status = InvoiceStatus::from_str(&row.status)
        .map_err(|_| AppError::InvalidInput(format!("unknown invoice status: {}", row.status)))?;
    Ok(Invoice {
        id: row.id,
        number: row.number,
        date: row.date,
        due_date: row.due_date,
        status,
        currency: row.currency,
        pos_code: row.pos_code,
        dispatch_time: row.dispatch_time,
        secondary_ref: row.secondary_ref,
        seller: row.seller,
        issuer_code: row.issuer_code,
        buyer_id: row.buyer_id,
        buyer_name: row.buyer_name,
        buyer_phone: row.buyer_phone,
        buyer_mobile: row.buyer_mobile,
        buyer_address: row.buyer_address,
        buyer_description: row.buyer_description,
        previous_balance_minor: row.previous_balance_minor,
        freight_charges_minor: row.freight_charges_minor,
        paid_advance_minor: row.paid_advance_minor,
        deliverer: row.deliverer,
        notes: row.notes,
        lines,
        subtotal_minor: row.subtotal_minor,
        discount_total_minor: row.discount_total_minor,
        tax_total_minor: row.tax_total_minor,
        net_invoice_minor: row.net_invoice_minor,
        total_payable_minor: row.total_payable_minor,
        amount_paid_minor: row.amount_paid_minor,
        amount_due_minor: row.amount_due_minor,
        created_at: row.created_at,
        updated_at: row.updated_at,
    })
}

fn line_from_row(row: LineRow) -> InvoiceLine {
    InvoiceLine {
        id: row.id,
        description: row.description,
        cartons: row.cartons,
        quantity: row.quantity,
        unit: row.unit,
        unit_price_minor: row.unit_price_minor,
        tax_rate: row.tax_rate,
        discount_rate: row.discount_rate,
        line_total_minor: row.line_total_minor,
        currency: row.currency,
        product_id: row.product_id,
    }
}

const INVOICE_COLUMNS: &str = "id, number, date, due_date, status, currency, pos_code, \
    dispatch_time, secondary_ref, seller, issuer_code, buyer_id, buyer_name, buyer_phone, \
    buyer_mobile, buyer_address, buyer_description, previous_balance_minor, \
    freight_charges_minor, paid_advance_minor, deliverer, notes, subtotal_minor, \
    discount_total_minor, tax_total_minor, net_invoice_minor, total_payable_minor, \
    amount_paid_minor, amount_due_minor, created_at, updated_at";

const LINE_COLUMNS: &str = "id, invoice_id, description, cartons, quantity, unit, \
    unit_price_minor, tax_rate, discount_rate, line_total_minor, currency, product_id";

async fn load_line_rows(
    pool: &SqlitePool,
    invoice_ids: &[String],
) -> Result<Vec<LineRow>, AppError> {
    if invoice_ids.is_empty() {
        return Ok(Vec::new());
    }
    let placeholders = vec!["?"; invoice_ids.len()].join(", ");
    let sql = format!(
        "SELECT {LINE_COLUMNS} FROM invoice_lines WHERE invoice_id IN ({placeholders}) ORDER BY rowid"
    );
    let mut query = sqlx::query_as::<Sqlite, LineRow>(&sql);
    for id in invoice_ids {
        query = query.bind(id);
    }
    Ok(query.fetch_all(pool).await?)
}

fn group_lines(rows: Vec<LineRow>) -> HashMap<String, Vec<InvoiceLine>> {
    let mut grouped: HashMap<String, Vec<InvoiceLine>> = HashMap::new();
    for row in rows {
        grouped
            .entry(row.invoice_id.clone())
            .or_default()
            .push(line_from_row(row));
    }
    grouped
}

async fn load_invoices(pool: &SqlitePool, rows: Vec<InvoiceRow>) -> Result<Vec<Invoice>, AppError> {
    let ids: Vec<String> = rows.iter().map(|r| r.id.clone()).collect();
    let lines = load_line_rows(pool, &ids).await?;
    let mut grouped = group_lines(lines);
    let mut invoices = Vec::with_capacity(rows.len());
    for row in rows {
        let invoice_lines = grouped.remove(&row.id).unwrap_or_default();
        invoices.push(invoice_from_row(row, invoice_lines)?);
    }
    Ok(invoices)
}

async fn fetch_invoice_rows(
    pool: &SqlitePool,
    id: Option<&str>,
) -> Result<Vec<InvoiceRow>, AppError> {
    match id {
        Some(id) => {
            let row: Option<InvoiceRow> = sqlx::query_as(&format!(
                "SELECT {INVOICE_COLUMNS} FROM invoices WHERE id = ?1"
            ))
            .bind(id)
            .fetch_optional(pool)
            .await?;
            Ok(row.into_iter().collect())
        }
        None => {
            let rows = sqlx::query_as::<Sqlite, InvoiceRow>(&format!(
                "SELECT {INVOICE_COLUMNS} FROM invoices ORDER BY date DESC, id DESC"
            ))
            .fetch_all(pool)
            .await?;
            Ok(rows)
        }
    }
}

#[allow(async_fn_in_trait)]
impl InvoiceRepository for SqliteInvoiceRepo {
    async fn list_all(&self) -> Result<Vec<Invoice>, AppError> {
        let rows = fetch_invoice_rows(&self.pool, None).await?;
        load_invoices(&self.pool, rows).await
    }

    async fn get(&self, id: &str) -> Result<Option<Invoice>, AppError> {
        let rows = fetch_invoice_rows(&self.pool, Some(id)).await?;
        let mut invoices = load_invoices(&self.pool, rows).await?;
        Ok(invoices.pop())
    }

    async fn insert(&self, invoice: &Invoice) -> Result<(), AppError> {
        let mut tx = self.pool.begin().await?;
        sqlx::query(&format!(
            "INSERT INTO invoices ({INVOICE_COLUMNS}) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20, ?21, ?22, ?23, ?24, ?25, ?26, ?27, ?28, ?29, ?30, ?31)"
        ))
        .bind(&invoice.id)
        .bind(&invoice.number)
        .bind(&invoice.date)
        .bind(&invoice.due_date)
        .bind(invoice.status.as_str())
        .bind(&invoice.currency)
        .bind(&invoice.pos_code)
        .bind(&invoice.dispatch_time)
        .bind(&invoice.secondary_ref)
        .bind(&invoice.seller)
        .bind(&invoice.issuer_code)
        .bind(&invoice.buyer_id)
        .bind(&invoice.buyer_name)
        .bind(&invoice.buyer_phone)
        .bind(&invoice.buyer_mobile)
        .bind(&invoice.buyer_address)
        .bind(&invoice.buyer_description)
        .bind(invoice.previous_balance_minor)
        .bind(invoice.freight_charges_minor)
        .bind(invoice.paid_advance_minor)
        .bind(&invoice.deliverer)
        .bind(&invoice.notes)
        .bind(invoice.subtotal_minor)
        .bind(invoice.discount_total_minor)
        .bind(invoice.tax_total_minor)
        .bind(invoice.net_invoice_minor)
        .bind(invoice.total_payable_minor)
        .bind(invoice.amount_paid_minor)
        .bind(invoice.amount_due_minor)
        .bind(&invoice.created_at)
        .bind(&invoice.updated_at)
        .execute(&mut *tx)
        .await?;
        for line in &invoice.lines {
            sqlx::query(
                "INSERT INTO invoice_lines (id, invoice_id, description, cartons, quantity, unit, \
                 unit_price_minor, tax_rate, discount_rate, line_total_minor, currency, product_id) \
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
            )
            .bind(&line.id)
            .bind(&invoice.id)
            .bind(&line.description)
            .bind(line.cartons)
            .bind(line.quantity)
            .bind(&line.unit)
            .bind(line.unit_price_minor)
            .bind(line.tax_rate)
            .bind(line.discount_rate)
            .bind(line.line_total_minor)
            .bind(&line.currency)
            .bind(&line.product_id)
            .execute(&mut *tx)
            .await?;
        }
        tx.commit().await?;
        Ok(())
    }

    async fn update(&self, invoice: &Invoice) -> Result<(), AppError> {
        let mut tx = self.pool.begin().await?;
        sqlx::query(
        "UPDATE invoices SET number = ?2, date = ?3, due_date = ?4, status = ?5, currency = ?6, \
         pos_code = ?7, dispatch_time = ?8, secondary_ref = ?9, seller = ?10, issuer_code = ?11, \
         buyer_id = ?12, buyer_name = ?13, buyer_phone = ?14, buyer_mobile = ?15, \
         buyer_address = ?16, buyer_description = ?17, previous_balance_minor = ?18, \
         freight_charges_minor = ?19, paid_advance_minor = ?20, deliverer = ?21, notes = ?22, \
         subtotal_minor = ?23, discount_total_minor = ?24, tax_total_minor = ?25, \
         net_invoice_minor = ?26, total_payable_minor = ?27, amount_paid_minor = ?28, \
         amount_due_minor = ?29, updated_at = ?30 WHERE id = ?1",
    )
    .bind(&invoice.id)
    .bind(&invoice.number)
    .bind(&invoice.date)
    .bind(&invoice.due_date)
    .bind(invoice.status.as_str())
    .bind(&invoice.currency)
    .bind(&invoice.pos_code)
    .bind(&invoice.dispatch_time)
    .bind(&invoice.secondary_ref)
    .bind(&invoice.seller)
    .bind(&invoice.issuer_code)
    .bind(&invoice.buyer_id)
    .bind(&invoice.buyer_name)
    .bind(&invoice.buyer_phone)
    .bind(&invoice.buyer_mobile)
    .bind(&invoice.buyer_address)
    .bind(&invoice.buyer_description)
    .bind(invoice.previous_balance_minor)
    .bind(invoice.freight_charges_minor)
    .bind(invoice.paid_advance_minor)
    .bind(&invoice.deliverer)
    .bind(&invoice.notes)
    .bind(invoice.subtotal_minor)
    .bind(invoice.discount_total_minor)
    .bind(invoice.tax_total_minor)
    .bind(invoice.net_invoice_minor)
    .bind(invoice.total_payable_minor)
    .bind(invoice.amount_paid_minor)
    .bind(invoice.amount_due_minor)
    .bind(&invoice.updated_at)
    .execute(&mut *tx)
    .await?;
        replace_invoice_lines_tx(&mut tx, invoice).await?;
        tx.commit().await?;
        Ok(())
    }

    async fn delete(&self, id: &str) -> Result<(), AppError> {
        let mut tx = self.pool.begin().await?;
        sqlx::query("DELETE FROM invoice_lines WHERE invoice_id = ?1")
            .bind(id)
            .execute(&mut *tx)
            .await?;
        sqlx::query("DELETE FROM invoices WHERE id = ?1")
            .bind(id)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok(())
    }

    async fn next_sequence(&self) -> Result<i64, AppError> {
        let mut tx = self.pool.begin().await?;
        sqlx::query("UPDATE invoice_counters SET last_value = last_value + 1 WHERE id = 1")
            .execute(&mut *tx)
            .await?;
        let value: i64 = sqlx::query_scalar("SELECT last_value FROM invoice_counters WHERE id = 1")
            .fetch_one(&mut *tx)
            .await?;
        tx.commit().await?;
        Ok(value)
    }
}

/// Replace all lines of an invoice inside an existing transaction.
async fn replace_invoice_lines_tx(
    tx: &mut sqlx::Transaction<'_, sqlx::Sqlite>,
    invoice: &Invoice,
) -> Result<(), AppError> {
    sqlx::query("DELETE FROM invoice_lines WHERE invoice_id = ?1")
        .bind(&invoice.id)
        .execute(&mut **tx)
        .await?;
    for line in &invoice.lines {
        sqlx::query(
            "INSERT INTO invoice_lines (id, invoice_id, description, cartons, quantity, unit, \
             unit_price_minor, tax_rate, discount_rate, line_total_minor, currency, product_id) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
        )
        .bind(&line.id)
        .bind(&invoice.id)
        .bind(&line.description)
        .bind(line.cartons)
        .bind(line.quantity)
        .bind(&line.unit)
        .bind(line.unit_price_minor)
        .bind(line.tax_rate)
        .bind(line.discount_rate)
        .bind(line.line_total_minor)
        .bind(&line.currency)
        .bind(&line.product_id)
        .execute(&mut **tx)
        .await?;
    }
    Ok(())
}

/// Atomically mark a draft invoice as sent and replace its lines. Returns 0 when the
/// invoice is no longer draft (concurrent post/cancel) so the caller can roll back.
pub(crate) async fn update_invoice_draft_tx(
    tx: &mut sqlx::Transaction<'_, sqlx::Sqlite>,
    invoice: &Invoice,
) -> Result<u64, AppError> {
    let affected = sqlx::query(
        "UPDATE invoices SET number = ?2, date = ?3, due_date = ?4, status = ?5, currency = ?6, \
         pos_code = ?7, dispatch_time = ?8, secondary_ref = ?9, seller = ?10, issuer_code = ?11, \
         buyer_id = ?12, buyer_name = ?13, buyer_phone = ?14, buyer_mobile = ?15, \
         buyer_address = ?16, buyer_description = ?17, previous_balance_minor = ?18, \
         freight_charges_minor = ?19, paid_advance_minor = ?20, deliverer = ?21, notes = ?22, \
         subtotal_minor = ?23, discount_total_minor = ?24, tax_total_minor = ?25, \
         net_invoice_minor = ?26, total_payable_minor = ?27, amount_paid_minor = ?28, \
         amount_due_minor = ?29, updated_at = ?30 WHERE id = ?1 AND status = 'draft'",
    )
    .bind(&invoice.id)
    .bind(&invoice.number)
    .bind(&invoice.date)
    .bind(&invoice.due_date)
    .bind(invoice.status.as_str())
    .bind(&invoice.currency)
    .bind(&invoice.pos_code)
    .bind(&invoice.dispatch_time)
    .bind(&invoice.secondary_ref)
    .bind(&invoice.seller)
    .bind(&invoice.issuer_code)
    .bind(&invoice.buyer_id)
    .bind(&invoice.buyer_name)
    .bind(&invoice.buyer_phone)
    .bind(&invoice.buyer_mobile)
    .bind(&invoice.buyer_address)
    .bind(&invoice.buyer_description)
    .bind(invoice.previous_balance_minor)
    .bind(invoice.freight_charges_minor)
    .bind(invoice.paid_advance_minor)
    .bind(&invoice.deliverer)
    .bind(&invoice.notes)
    .bind(invoice.subtotal_minor)
    .bind(invoice.discount_total_minor)
    .bind(invoice.tax_total_minor)
    .bind(invoice.net_invoice_minor)
    .bind(invoice.total_payable_minor)
    .bind(invoice.amount_paid_minor)
    .bind(invoice.amount_due_minor)
    .bind(&invoice.updated_at)
    .execute(&mut **tx)
    .await?
    .rows_affected();
    if affected == 0 {
        return Ok(0);
    }
    replace_invoice_lines_tx(tx, invoice).await?;
    Ok(affected)
}

#[cfg(test)]
mod tests {
    use super::*;
    use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

    use crate::domain::invoice::{price_line, InvoiceLineInput, InvoiceStatus};

    async fn test_pool() -> SqlitePool {
        // In-memory DB is per-connection; a single never-reaped connection keeps
        // the schema alive for the whole test (see sqlx issues #2510 / #1647).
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
        // Seed FK parent row required by migration 015 (buyer_id -> contacts.id)
        // and L-006 (seed FK parent rows in test pools).
        sqlx::query(
            "INSERT INTO contacts (id, name, contact_type, currency, created_at, updated_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
        )
        .bind("c1")
        .bind("Test Contact")
        .bind("customer")
        .bind("IRR")
        .bind("2026-12-01T00:00:00Z")
        .bind("2026-12-01T00:00:00Z")
        .execute(&pool)
        .await
        .expect("seed contact");
        pool
    }

    fn line_input(
        description: &str,
        quantity: f64,
        price: i64,
        tax: f64,
        discount: f64,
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
            product_id: None,
        }
    }

    fn sample_invoice() -> Invoice {
        let line =
            price_line(&line_input("item", 2.0, 1_000_000, 10.0, 10.0), "l1").expect("price");
        let totals = crate::domain::invoice::compute_totals(
            std::slice::from_ref(&line),
            50_000,
            250_000,
            100_000,
            100_000,
        );
        Invoice {
            id: "inv-1".to_string(),
            number: "INV-000001".to_string(),
            date: "2026-12-01".to_string(),
            due_date: "2026-12-15".to_string(),
            status: InvoiceStatus::Draft,
            currency: "IRR".to_string(),
            pos_code: "1".to_string(),
            dispatch_time: "10:00".to_string(),
            secondary_ref: "R-1".to_string(),
            seller: "Seller".to_string(),
            issuer_code: "I-1".to_string(),
            buyer_id: Some("c1".to_string()),
            buyer_name: "Buyer".to_string(),
            buyer_phone: "0912".to_string(),
            buyer_mobile: "0912".to_string(),
            buyer_address: "Tehran".to_string(),
            buyer_description: "note".to_string(),
            previous_balance_minor: 250_000,
            freight_charges_minor: 50_000,
            paid_advance_minor: 100_000,
            deliverer: "courier".to_string(),
            notes: "notes".to_string(),
            lines: vec![line],
            subtotal_minor: totals.subtotal_minor,
            discount_total_minor: totals.discount_total_minor,
            tax_total_minor: totals.tax_total_minor,
            net_invoice_minor: totals.net_invoice_minor,
            total_payable_minor: totals.total_payable_minor,
            amount_paid_minor: totals.amount_paid_minor,
            amount_due_minor: totals.amount_due_minor,
            created_at: "2026-12-01T00:00:00Z".to_string(),
            updated_at: "2026-12-01T00:00:00Z".to_string(),
        }
    }

    #[tokio::test]
    async fn insert_get_list_round_trips_with_lines() {
        let pool = test_pool().await;
        let repo = SqliteInvoiceRepo::new(pool.clone());
        let invoice = sample_invoice();
        repo.insert(&invoice).await.expect("insert");

        let got = repo.get("inv-1").await.expect("get").expect("some");
        assert_eq!(got.number, "INV-000001");
        assert_eq!(got.buyer_name, "Buyer");
        assert_eq!(got.lines.len(), 1);
        assert_eq!(
            got.lines[0].line_total_minor,
            invoice.lines[0].line_total_minor
        );
        assert_eq!(got.subtotal_minor, invoice.subtotal_minor);
        assert_eq!(got.amount_due_minor, invoice.amount_due_minor);
        assert_eq!(repo.list_all().await.expect("list").len(), 1);
    }

    #[tokio::test]
    async fn update_replaces_lines() {
        let pool = test_pool().await;
        let repo = SqliteInvoiceRepo::new(pool.clone());
        repo.insert(&sample_invoice()).await.expect("insert");

        let mut updated = sample_invoice();
        updated.id = "inv-1".to_string();
        updated.lines =
            vec![price_line(&line_input("replaced", 1.0, 1000, 0.0, 0.0), "l2").expect("price")];
        updated.subtotal_minor = 1_000;
        updated.discount_total_minor = 0;
        updated.tax_total_minor = 0;
        updated.net_invoice_minor = 1_050_000;
        updated.total_payable_minor = 1_200_000;
        updated.amount_paid_minor = 100_000;
        updated.amount_due_minor = 1_100_000;
        updated.updated_at = "2026-12-02T00:00:00Z".to_string();
        repo.update(&updated).await.expect("update");

        let got = repo.get("inv-1").await.expect("get").expect("some");
        assert_eq!(got.lines.len(), 1);
        assert_eq!(got.lines[0].description, "replaced");
        assert_eq!(got.amount_due_minor, 1_100_000);
    }

    #[tokio::test]
    async fn delete_removes_lines_too() {
        let pool = test_pool().await;
        let repo = SqliteInvoiceRepo::new(pool.clone());
        repo.insert(&sample_invoice()).await.expect("insert");
        repo.delete("inv-1").await.expect("delete");
        assert!(repo.get("inv-1").await.expect("get").is_none());
        let orphan: i64 =
            sqlx::query_scalar("SELECT COUNT(*) FROM invoice_lines WHERE invoice_id = ?1")
                .bind("inv-1")
                .fetch_one(&pool)
                .await
                .expect("count");
        assert_eq!(orphan, 0);
    }

    #[tokio::test]
    async fn next_sequence_increments() {
        let pool = test_pool().await;
        let repo = SqliteInvoiceRepo::new(pool.clone());
        assert_eq!(repo.next_sequence().await.expect("seq"), 1);
        assert_eq!(repo.next_sequence().await.expect("seq"), 2);
    }
}
