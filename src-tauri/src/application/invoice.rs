//! Invoice use cases.
//!
//! Orchestrates the `InvoiceRepository` port. Totals are computed in the domain
//! and persisted here (D-073); lifecycle and deletion rules are enforced here
//! (D-071). Commands are thin adapters that call these functions.

use crate::application::ports::InvoiceRepository;
use crate::domain::invoice::{
    compute_totals, price_line, validate_lines, CreateInvoiceInput, Invoice, InvoiceLine,
    InvoiceStatus, UpdateInvoiceInput,
};
use crate::error::AppError;
use chrono::Utc;
use uuid::Uuid;

/// Use case: list all invoices (lines included), newest first.
pub async fn list_invoices<R: InvoiceRepository>(repo: &R) -> Result<Vec<Invoice>, AppError> {
    repo.list_all().await
}

/// Use case: fetch a single invoice by id, or `None` if absent.
pub async fn get_invoice<R: InvoiceRepository>(
    repo: &R,
    id: &str,
) -> Result<Option<Invoice>, AppError> {
    repo.get(id).await
}

/// Use case: create a new invoice as `draft` (D-071). Assigns the next sequence
/// number and computes all totals from the lines (D-073).
pub async fn create_invoice<R: InvoiceRepository>(
    repo: &R,
    input: CreateInvoiceInput,
) -> Result<Invoice, AppError> {
    input.validate()?;
    let mut lines: Vec<InvoiceLine> = Vec::with_capacity(input.lines.len());
    for (index, line) in input.lines.iter().enumerate() {
        lines.push(price_line(
            line,
            &format!("line-{}-{}", Uuid::new_v4(), index + 1),
        )?);
    }
    let sequence = repo.next_sequence().await?;
    let number = format!(
        "{}-{:06}",
        crate::domain::invoice::INVOICE_NUMBER_PREFIX,
        sequence
    );
    let now = Utc::now().to_rfc3339();

    let freight = input.freight_charges_minor.unwrap_or(0);
    let previous = input.previous_balance_minor.unwrap_or(0);
    let paid_advance = input.paid_advance_minor.unwrap_or(0);
    let currency = input.currency();
    let totals = compute_totals(&lines, freight, previous, paid_advance, paid_advance);

    let invoice = Invoice {
        id: Uuid::new_v4().to_string(),
        number,
        date: input.date,
        due_date: input.due_date,
        status: InvoiceStatus::Draft,
        currency,
        pos_code: input.pos_code.unwrap_or_default(),
        dispatch_time: input.dispatch_time.unwrap_or_default(),
        secondary_ref: input.secondary_ref.unwrap_or_default(),
        seller: input.seller.unwrap_or_default(),
        issuer_code: input.issuer_code.unwrap_or_default(),
        buyer_id: input.buyer_id,
        buyer_name: input.buyer_name.trim().to_string(),
        buyer_phone: input.buyer_phone,
        buyer_mobile: input.buyer_mobile,
        buyer_address: input.buyer_address,
        buyer_description: input.buyer_description,
        previous_balance_minor: previous,
        freight_charges_minor: freight,
        paid_advance_minor: paid_advance,
        deliverer: input.deliverer.unwrap_or_default(),
        notes: input.notes.unwrap_or_default(),
        lines,
        subtotal_minor: totals.subtotal_minor,
        discount_total_minor: totals.discount_total_minor,
        tax_total_minor: totals.tax_total_minor,
        net_invoice_minor: totals.net_invoice_minor,
        total_payable_minor: totals.total_payable_minor,
        amount_paid_minor: totals.amount_paid_minor,
        amount_due_minor: totals.amount_due_minor,
        created_at: now.clone(),
        updated_at: now,
    };
    repo.insert(&invoice).await?;
    Ok(invoice)
}

/// Use case: update an invoice. Terminal invoices cannot be edited; status
/// changes must follow the lifecycle; replacing lines re-prices and recomputes
/// totals (D-071/D-073).
pub async fn update_invoice<R: InvoiceRepository>(
    repo: &R,
    input: UpdateInvoiceInput,
) -> Result<Invoice, AppError> {
    input.validate()?;
    let existing = repo
        .get(&input.id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown invoice id: {}", input.id)))?;

    if !existing.status.is_editable() {
        return Err(AppError::InvalidInput(format!(
            "invoice {} is {} and cannot be edited",
            existing.id,
            existing.status.as_str()
        )));
    }
    if let Some(status) = input.status {
        if !crate::domain::invoice::is_valid_transition(existing.status, status) {
            return Err(AppError::InvalidInput(format!(
                "invalid invoice status transition: {} -> {}",
                existing.status.as_str(),
                status.as_str()
            )));
        }
    }

    let lines = match &input.lines {
        Some(inputs) => {
            validate_lines(inputs)?;
            inputs
                .iter()
                .enumerate()
                .map(|(index, line)| {
                    price_line(line, &format!("{}-line-{}", Uuid::new_v4(), index + 1))
                })
                .collect::<Result<Vec<_>, AppError>>()?
        }
        None => existing.lines.clone(),
    };

    let date = input.date.clone().unwrap_or_else(|| existing.date.clone());
    let due_date = input
        .due_date
        .clone()
        .unwrap_or_else(|| existing.due_date.clone());
    crate::domain::invoice::parse_date(&date)?;
    crate::domain::invoice::parse_date(&due_date)?;

    let freight = input
        .freight_charges_minor
        .unwrap_or(existing.freight_charges_minor);
    let previous = input
        .previous_balance_minor
        .unwrap_or(existing.previous_balance_minor);
    let paid_advance = input
        .paid_advance_minor
        .unwrap_or(existing.paid_advance_minor);
    let amount_paid = input
        .amount_paid_minor
        .unwrap_or(existing.amount_paid_minor);
    let totals = compute_totals(&lines, freight, previous, paid_advance, amount_paid);

    let updated = Invoice {
        id: existing.id,
        number: existing.number,
        date,
        due_date,
        status: input.status.unwrap_or(existing.status),
        currency: input
            .currency
            .clone()
            .filter(|c| !c.trim().is_empty())
            .unwrap_or_else(|| existing.currency.clone()),
        pos_code: input
            .pos_code
            .clone()
            .unwrap_or_else(|| existing.pos_code.clone()),
        dispatch_time: input
            .dispatch_time
            .clone()
            .unwrap_or_else(|| existing.dispatch_time.clone()),
        secondary_ref: input
            .secondary_ref
            .clone()
            .unwrap_or_else(|| existing.secondary_ref.clone()),
        seller: input
            .seller
            .clone()
            .unwrap_or_else(|| existing.seller.clone()),
        issuer_code: input
            .issuer_code
            .clone()
            .unwrap_or_else(|| existing.issuer_code.clone()),
        buyer_id: input.buyer_id.clone().or(existing.buyer_id.clone()),
        buyer_name: input
            .buyer_name
            .clone()
            .unwrap_or_else(|| existing.buyer_name.clone()),
        buyer_phone: input
            .buyer_phone
            .clone()
            .unwrap_or_else(|| existing.buyer_phone.clone()),
        buyer_mobile: input
            .buyer_mobile
            .clone()
            .unwrap_or_else(|| existing.buyer_mobile.clone()),
        buyer_address: input
            .buyer_address
            .clone()
            .unwrap_or_else(|| existing.buyer_address.clone()),
        buyer_description: input
            .buyer_description
            .clone()
            .unwrap_or_else(|| existing.buyer_description.clone()),
        previous_balance_minor: previous,
        freight_charges_minor: freight,
        paid_advance_minor: paid_advance,
        deliverer: input
            .deliverer
            .clone()
            .unwrap_or_else(|| existing.deliverer.clone()),
        notes: input
            .notes
            .clone()
            .unwrap_or_else(|| existing.notes.clone()),
        lines,
        subtotal_minor: totals.subtotal_minor,
        discount_total_minor: totals.discount_total_minor,
        tax_total_minor: totals.tax_total_minor,
        net_invoice_minor: totals.net_invoice_minor,
        total_payable_minor: totals.total_payable_minor,
        amount_paid_minor: totals.amount_paid_minor,
        amount_due_minor: totals.amount_due_minor,
        created_at: existing.created_at,
        updated_at: Utc::now().to_rfc3339(),
    };
    repo.update(&updated).await?;
    Ok(updated)
}

/// Use case: hard-delete a draft invoice (D-071). Non-drafts must be cancelled
/// first; the repository deletes lines with the parent in one transaction.
pub async fn delete_invoice<R: InvoiceRepository>(repo: &R, id: &str) -> Result<(), AppError> {
    let invoice = repo
        .get(id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown invoice id: {id}")))?;
    if invoice.status != InvoiceStatus::Draft {
        return Err(AppError::InvalidInput(format!(
            "only draft invoices can be deleted ({} is {})",
            invoice.id,
            invoice.status.as_str()
        )));
    }
    repo.delete(id).await
}

/// Use case: allocate a payment to a sent/paid invoice (D-071). Increases
/// `amount_paid_minor` and reduces `amount_due_minor`; `total_payable_minor`
/// (which includes the paid advance) is unchanged. Rejects non-positive,
/// terminal-status, or over-allocation requests.
pub async fn allocate_payment<R: InvoiceRepository>(
    repo: &R,
    invoice_id: &str,
    amount_minor: i64,
) -> Result<Invoice, AppError> {
    if amount_minor <= 0 {
        return Err(AppError::InvalidInput(
            "allocation amount must be positive".to_string(),
        ));
    }
    let mut invoice = repo
        .get(invoice_id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown invoice id: {invoice_id}")))?;
    if !invoice.status.is_payable() {
        return Err(AppError::InvalidInput(format!(
            "invoice {} is {} and cannot receive payments",
            invoice.id,
            invoice.status.as_str()
        )));
    }
    if amount_minor > invoice.amount_due_minor {
        return Err(AppError::InvalidInput(
            "allocation exceeds amount due".to_string(),
        ));
    }
    invoice.amount_paid_minor += amount_minor;
    invoice.amount_due_minor -= amount_minor;
    invoice.updated_at = Utc::now().to_rfc3339();
    repo.update(&invoice).await?;
    Ok(invoice)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::invoice::InvoiceLineInput;

    #[derive(Default, Clone)]
    struct FakeInvoiceRepo {
        invoices: std::sync::Arc<std::sync::Mutex<Vec<Invoice>>>,
        sequence: std::sync::Arc<std::sync::Mutex<i64>>,
    }

    impl FakeInvoiceRepo {
        fn with(invoices: Vec<Invoice>) -> Self {
            Self {
                invoices: std::sync::Arc::new(std::sync::Mutex::new(invoices)),
                sequence: std::sync::Arc::new(std::sync::Mutex::new(0)),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl InvoiceRepository for FakeInvoiceRepo {
        async fn list_all(&self) -> Result<Vec<Invoice>, AppError> {
            let mut invoices = self.invoices.lock().unwrap().clone();
            invoices.sort_by(|a, b| b.date.cmp(&a.date).then(b.id.cmp(&a.id)));
            Ok(invoices)
        }

        async fn get(&self, id: &str) -> Result<Option<Invoice>, AppError> {
            Ok(self
                .invoices
                .lock()
                .unwrap()
                .iter()
                .find(|i| i.id == id)
                .cloned())
        }

        async fn insert(&self, invoice: &Invoice) -> Result<(), AppError> {
            self.invoices.lock().unwrap().push(invoice.clone());
            Ok(())
        }

        async fn update(&self, invoice: &Invoice) -> Result<(), AppError> {
            let mut guard = self.invoices.lock().unwrap();
            match guard.iter_mut().find(|i| i.id == invoice.id) {
                Some(existing) => *existing = invoice.clone(),
                None => {
                    return Err(AppError::InvalidInput(format!(
                        "unknown invoice id: {}",
                        invoice.id
                    )))
                }
            }
            Ok(())
        }

        async fn delete(&self, id: &str) -> Result<(), AppError> {
            let mut guard = self.invoices.lock().unwrap();
            let before = guard.len();
            guard.retain(|i| i.id != id);
            if guard.len() == before {
                return Err(AppError::InvalidInput(format!("unknown invoice id: {id}")));
            }
            Ok(())
        }

        async fn next_sequence(&self) -> Result<i64, AppError> {
            let mut counter = self.sequence.lock().unwrap();
            *counter += 1;
            Ok(*counter)
        }
    }

    fn line_input(
        description: &str,
        quantity: f64,
        price: i64,
        tax_rate: f64,
        discount_rate: f64,
    ) -> InvoiceLineInput {
        InvoiceLineInput {
            description: description.to_string(),
            unit_price_minor: price,
            cartons: Some(1),
            quantity: Some(quantity),
            unit: Some("unit".to_string()),
            tax_rate: Some(tax_rate),
            discount_rate: Some(discount_rate),
            currency: Some("IRR".to_string()),
            product_id: None,
        }
    }

    fn create_input() -> CreateInvoiceInput {
        CreateInvoiceInput {
            date: "2026-12-01".to_string(),
            due_date: "2026-12-15".to_string(),
            currency: None,
            pos_code: Some("1".to_string()),
            dispatch_time: Some("10:00".to_string()),
            secondary_ref: Some("R-1".to_string()),
            seller: Some("Seller".to_string()),
            issuer_code: Some("I-1".to_string()),
            buyer_id: Some("c1".to_string()),
            buyer_name: "Buyer".to_string(),
            buyer_phone: "0912".to_string(),
            buyer_mobile: "0912".to_string(),
            buyer_address: "Tehran".to_string(),
            buyer_description: "note".to_string(),
            previous_balance_minor: Some(250_000),
            freight_charges_minor: Some(50_000),
            paid_advance_minor: Some(100_000),
            deliverer: Some("courier".to_string()),
            notes: Some("notes".to_string()),
            lines: vec![
                line_input("item", 2.0, 1_000_000, 10.0, 10.0),
                line_input("service", 1.0, 500_000, 0.0, 0.0),
            ],
        }
    }

    fn update_input(id: &str) -> UpdateInvoiceInput {
        UpdateInvoiceInput {
            id: id.to_string(),
            ..Default::default()
        }
    }

    fn sample_invoice(id: &str, number: &str, status: InvoiceStatus) -> Invoice {
        let line =
            price_line(&line_input("item", 2.0, 1_000_000, 10.0, 10.0), "l1").expect("price");
        let totals = compute_totals(std::slice::from_ref(&line), 0, 0, 0, 0);
        Invoice {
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
            buyer_id: Some("c1".to_string()),
            buyer_name: "Buyer".to_string(),
            buyer_phone: "0912".to_string(),
            buyer_mobile: "0912".to_string(),
            buyer_address: "Tehran".to_string(),
            buyer_description: "note".to_string(),
            previous_balance_minor: 0,
            freight_charges_minor: 0,
            paid_advance_minor: 0,
            deliverer: "courier".to_string(),
            notes: "notes".to_string(),
            lines: vec![line],
            subtotal_minor: totals.subtotal_minor,
            discount_total_minor: totals.discount_total_minor,
            tax_total_minor: totals.tax_total_minor,
            net_invoice_minor: totals.net_invoice_minor,
            total_payable_minor: totals.total_payable_minor,
            amount_paid_minor: 0,
            amount_due_minor: totals.amount_due_minor,
            created_at: "2026-12-01T00:00:00Z".to_string(),
            updated_at: "2026-12-01T00:00:00Z".to_string(),
        }
    }

    #[tokio::test]
    async fn create_inserts_computed_totals_and_first_number() {
        let repo = FakeInvoiceRepo::default();
        let invoice = create_invoice(&repo, create_input()).await.expect("create");
        assert_eq!(invoice.number, "INV-000001");
        assert_eq!(invoice.status, InvoiceStatus::Draft);
        // line 1: gross 2,000,000, discount 200,000, taxable 1,800,000, tax 180,000
        // line 2: gross 500,000, tax 0
        assert_eq!(invoice.subtotal_minor, 2_500_000);
        assert_eq!(invoice.discount_total_minor, 200_000);
        assert_eq!(invoice.tax_total_minor, 180_000);
        assert_eq!(invoice.net_invoice_minor, 2_530_000);
        // payable = 250,000 + 2,530,000 - 100,000; due = same (amount_paid = advance)
        assert_eq!(invoice.total_payable_minor, 2_680_000);
        assert_eq!(invoice.amount_due_minor, 2_680_000);
        assert_eq!(invoice.amount_paid_minor, 100_000);
        assert_eq!(invoice.lines.len(), 2);
        assert!(repo.get(&invoice.id).await.expect("get").is_some());
    }

    #[tokio::test]
    async fn create_assigns_increasing_numbers() {
        let repo = FakeInvoiceRepo::default();
        let first = create_invoice(&repo, create_input()).await.expect("first");
        let mut second = create_input();
        second.buyer_name = "Buyer 2".to_string();
        let second = create_invoice(&repo, second).await.expect("second");
        assert_eq!(first.number, "INV-000001");
        assert_eq!(second.number, "INV-000002");
    }

    #[tokio::test]
    async fn create_rejects_empty_lines() {
        let repo = FakeInvoiceRepo::default();
        let mut input = create_input();
        input.lines.clear();
        assert!(create_invoice(&repo, input).await.is_err());
        assert!(repo.list_all().await.expect("list").is_empty());
    }

    #[tokio::test]
    async fn update_replaces_lines_and_recomputes() {
        let repo = FakeInvoiceRepo::default();
        let created = create_invoice(&repo, create_input()).await.expect("create");
        let mut updated_input = update_input(&created.id);
        updated_input.lines = Some(vec![line_input("only", 1.0, 100_000, 0.0, 0.0)]);
        updated_input.status = Some(InvoiceStatus::Sent);
        let updated = update_invoice(&repo, updated_input).await.expect("update");
        assert_eq!(updated.status, InvoiceStatus::Sent);
        assert_eq!(updated.lines.len(), 1);
        assert_eq!(updated.subtotal_minor, 100_000);
        assert_eq!(updated.discount_total_minor, 0);
        assert_eq!(updated.tax_total_minor, 0);
        // previous/freight/advance are preserved from the original input
        assert_eq!(updated.net_invoice_minor, 150_000);
        assert_eq!(updated.total_payable_minor, 300_000);
    }

    #[tokio::test]
    async fn update_blocks_terminal_invoice_edit() {
        let repo = FakeInvoiceRepo::with(vec![sample_invoice(
            "p1",
            "INV-000001",
            InvoiceStatus::Paid,
        )]);
        let mut input = update_input("p1");
        input.status = Some(InvoiceStatus::Cancelled);
        assert!(update_invoice(&repo, input).await.is_err());
    }

    #[tokio::test]
    async fn update_rejects_invalid_status_transition() {
        let repo = FakeInvoiceRepo::default();
        let created = create_invoice(&repo, create_input()).await.expect("create");
        let mut input = update_input(&created.id);
        input.status = Some(InvoiceStatus::Paid);
        assert!(update_invoice(&repo, input).await.is_err());
    }

    #[tokio::test]
    async fn delete_only_drafts() {
        let repo = FakeInvoiceRepo::default();
        let draft = create_invoice(&repo, create_input()).await.expect("draft");
        delete_invoice(&repo, &draft.id)
            .await
            .expect("delete draft");
        assert!(repo.get(&draft.id).await.expect("get").is_none());

        let sent = sample_invoice("s1", "INV-000001", InvoiceStatus::Sent);
        repo.insert(&sent).await.expect("insert sent");
        assert!(delete_invoice(&repo, "s1").await.is_err());
        assert!(repo.get("s1").await.expect("get").is_some());
    }

    #[tokio::test]
    async fn allocate_payment_reduces_due_only() {
        let repo = FakeInvoiceRepo::with(vec![sample_invoice(
            "s1",
            "INV-000001",
            InvoiceStatus::Sent,
        )]);
        let updated = allocate_payment(&repo, "s1", 300_000)
            .await
            .expect("allocate");
        assert_eq!(updated.amount_paid_minor, 300_000);
        assert_eq!(
            updated.amount_due_minor,
            updated.total_payable_minor - 300_000
        );
        assert_eq!(updated.total_payable_minor, 1_980_000);
    }

    #[tokio::test]
    async fn allocate_payment_rejects_over_allocation() {
        let repo = FakeInvoiceRepo::with(vec![sample_invoice(
            "s1",
            "INV-000001",
            InvoiceStatus::Sent,
        )]);
        assert!(allocate_payment(&repo, "s1", 10_000_000).await.is_err());
    }

    #[tokio::test]
    async fn allocate_payment_rejects_draft() {
        let repo = FakeInvoiceRepo::with(vec![sample_invoice(
            "d1",
            "INV-000001",
            InvoiceStatus::Draft,
        )]);
        assert!(allocate_payment(&repo, "d1", 1000).await.is_err());
    }
}
