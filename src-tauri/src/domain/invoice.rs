//! Invoice domain model and validation.
//!
//! Pure domain logic — no I/O, no DB, no Tauri. Money is stored as integer
//! minor units (`*\_minor`) per L-001 — never floating point. `quantity` is a
//! real number (not money); `tax_rate`/`discount_rate` are real percentages.
//! Dates are canonical ISO-8601 strings (UTC); Jalali rendering is a UI concern.
//!
//! Totals are computed here and persisted by the repository — the client never
//! sends authoritative totals (D-073). Rounding is half-away-from-zero
//! (`f64::round` / `Math.round`), applied once per component.

use serde::{Deserialize, Serialize};

use crate::error::AppError;

/// Default currency for invoices — the base/reporting currency (IRR, D-021).
pub const DEFAULT_CURRENCY: &str = "IRR";

/// Prefix for invoice numbers; the numeric part comes from `invoice_counters`.
pub const INVOICE_NUMBER_PREFIX: &str = "INV";

/// Invoice lifecycle (D-071).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum InvoiceStatus {
    Draft,
    Sent,
    Paid,
    Cancelled,
}

impl InvoiceStatus {
    /// String form persisted to the `invoices.status` column.
    pub fn as_str(&self) -> &str {
        match self {
            InvoiceStatus::Draft => "draft",
            InvoiceStatus::Sent => "sent",
            InvoiceStatus::Paid => "paid",
            InvoiceStatus::Cancelled => "cancelled",
        }
    }

    /// Whether the invoice may be edited (draft/sent) rather than terminal.
    pub fn is_editable(self) -> bool {
        matches!(self, InvoiceStatus::Draft | InvoiceStatus::Sent)
    }

    /// Whether the invoice may receive a payment allocation (sent/paid).
    pub fn is_payable(self) -> bool {
        matches!(self, InvoiceStatus::Sent | InvoiceStatus::Paid)
    }
}

impl std::str::FromStr for InvoiceStatus {
    type Err = ();

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        match value {
            "draft" => Ok(InvoiceStatus::Draft),
            "sent" => Ok(InvoiceStatus::Sent),
            "paid" => Ok(InvoiceStatus::Paid),
            "cancelled" => Ok(InvoiceStatus::Cancelled),
            _ => Err(()),
        }
    }
}

/// True when `to` is a legal successor of `from` (D-071).
/// `cancelled` is terminal; every other transition is explicit.
pub fn is_valid_transition(from: InvoiceStatus, to: InvoiceStatus) -> bool {
    use InvoiceStatus::{Cancelled, Draft, Paid, Sent};
    matches!(
        (from, to),
        (Draft, Sent) | (Draft, Cancelled) | (Sent, Paid) | (Sent, Cancelled) | (Paid, Cancelled)
    )
}

/// One editable invoice line as received from the client (D-073).
/// `id`/`line_total_minor` are server-assigned; all monetary fields are integers.
#[derive(Debug, Clone, Deserialize)]
pub struct InvoiceLineInput {
    pub description: String,
    pub unit_price_minor: i64,
    #[serde(default)]
    pub cartons: Option<i64>,
    #[serde(default)]
    pub quantity: Option<f64>,
    #[serde(default)]
    pub unit: Option<String>,
    #[serde(default)]
    pub tax_rate: Option<f64>,
    #[serde(default)]
    pub discount_rate: Option<f64>,
    #[serde(default)]
    pub currency: Option<String>,
    #[serde(default)]
    pub product_id: Option<String>,
}

/// A persisted/returned invoice line. `line_total_minor` is server-computed.
#[derive(Debug, Clone, Serialize)]
pub struct InvoiceLine {
    pub id: String,
    pub description: String,
    pub cartons: i64,
    pub quantity: f64,
    pub unit: String,
    pub unit_price_minor: i64,
    pub tax_rate: f64,
    pub discount_rate: f64,
    pub line_total_minor: i64,
    pub currency: String,
    #[serde(default)]
    pub product_id: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct LineTotals {
    pub gross_minor: i64,
    pub discount_minor: i64,
    pub taxable_minor: i64,
    pub tax_minor: i64,
    pub line_total_minor: i64,
}

fn round_i64(value: f64) -> i64 {
    value.round() as i64
}

/// Row arithmetic in minor units (D-073): gross → discount → taxable → tax.
fn line_amounts(
    quantity: f64,
    unit_price_minor: i64,
    tax_rate: f64,
    discount_rate: f64,
) -> LineTotals {
    let gross = round_i64(quantity * unit_price_minor as f64);
    let discount = round_i64(gross as f64 * discount_rate / 100.0);
    let taxable = gross - discount;
    let tax = round_i64(taxable as f64 * tax_rate / 100.0);
    LineTotals {
        gross_minor: gross,
        discount_minor: discount,
        taxable_minor: taxable,
        tax_minor: tax,
        line_total_minor: taxable + tax,
    }
}

fn validate_line_input(input: &InvoiceLineInput) -> Result<(), AppError> {
    if input.description.trim().is_empty() {
        return Err(AppError::InvalidInput(
            "invoice line description is required".to_string(),
        ));
    }
    let quantity = input.quantity.unwrap_or(1.0);
    if !quantity.is_finite() || quantity <= 0.0 {
        return Err(AppError::InvalidInput(
            "invoice line quantity must be positive".to_string(),
        ));
    }
    let tax_rate = input.tax_rate.unwrap_or(0.0);
    let discount_rate = input.discount_rate.unwrap_or(0.0);
    if !(0.0..=100.0).contains(&tax_rate) {
        return Err(AppError::InvalidInput(
            "invoice line tax_rate must be between 0 and 100".to_string(),
        ));
    }
    if !(0.0..=100.0).contains(&discount_rate) {
        return Err(AppError::InvalidInput(
            "invoice line discount_rate must be between 0 and 100".to_string(),
        ));
    }
    if input.unit_price_minor < 0 {
        return Err(AppError::InvalidInput(
            "invoice line unit_price_minor must be non-negative".to_string(),
        ));
    }
    Ok(())
}

/// Price a single input line, assigning an id and computing `line_total_minor`.
pub fn price_line(input: &InvoiceLineInput, id: &str) -> Result<InvoiceLine, AppError> {
    validate_line_input(input)?;
    let amounts = line_amounts(
        input.quantity.unwrap_or(1.0),
        input.unit_price_minor,
        input.tax_rate.unwrap_or(0.0),
        input.discount_rate.unwrap_or(0.0),
    );
    Ok(InvoiceLine {
        id: id.to_string(),
        description: input.description.trim().to_string(),
        cartons: input.cartons.unwrap_or(0),
        quantity: input.quantity.unwrap_or(1.0),
        unit: input.unit.clone().unwrap_or_default(),
        unit_price_minor: input.unit_price_minor,
        tax_rate: input.tax_rate.unwrap_or(0.0),
        discount_rate: input.discount_rate.unwrap_or(0.0),
        line_total_minor: amounts.line_total_minor,
        currency: input
            .currency
            .clone()
            .filter(|c| !c.trim().is_empty())
            .unwrap_or_else(|| DEFAULT_CURRENCY.to_string()),
        product_id: input.product_id.clone(),
    })
}

pub(crate) fn validate_lines(inputs: &[InvoiceLineInput]) -> Result<(), AppError> {
    if inputs.is_empty() {
        return Err(AppError::InvalidInput(
            "at least one invoice line is required".to_string(),
        ));
    }
    for input in inputs {
        validate_line_input(input)?;
    }
    Ok(())
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
pub struct InvoiceTotals {
    pub subtotal_minor: i64,
    pub discount_total_minor: i64,
    pub tax_total_minor: i64,
    pub net_invoice_minor: i64,
    pub total_payable_minor: i64,
    pub amount_paid_minor: i64,
    pub amount_due_minor: i64,
}

/// Invoice-level totals from priced lines plus the invoice-level adjustments
/// (D-073). `amount_paid` drives `amount_due`; `paid_advance` drives
/// `total_payable` (the advance is included in the payable, not double-subtracted).
#[allow(clippy::too_many_arguments)]
pub fn compute_totals(
    lines: &[InvoiceLine],
    freight_charges_minor: i64,
    previous_balance_minor: i64,
    paid_advance_minor: i64,
    amount_paid_minor: i64,
) -> InvoiceTotals {
    let mut subtotal_minor = 0i64;
    let mut discount_total_minor = 0i64;
    let mut tax_total_minor = 0i64;
    for line in lines {
        let amounts = line_amounts(
            line.quantity,
            line.unit_price_minor,
            line.tax_rate,
            line.discount_rate,
        );
        subtotal_minor += amounts.gross_minor;
        discount_total_minor += amounts.discount_minor;
        tax_total_minor += amounts.tax_minor;
    }
    let net_invoice_minor =
        subtotal_minor - discount_total_minor + tax_total_minor + freight_charges_minor;
    let total_payable_minor = previous_balance_minor + net_invoice_minor - paid_advance_minor;
    let amount_due_minor = previous_balance_minor + net_invoice_minor - amount_paid_minor;
    InvoiceTotals {
        subtotal_minor,
        discount_total_minor,
        tax_total_minor,
        net_invoice_minor,
        total_payable_minor,
        amount_paid_minor,
        amount_due_minor,
    }
}

/// A persisted invoice. Iranian invoice fields use camelCase on the wire
/// (`posCode`, `buyerName`, …); generic accounting fields stay snake_case.
#[derive(Debug, Clone, Serialize)]
pub struct Invoice {
    pub id: String,
    pub number: String,
    pub date: String,
    pub due_date: String,
    pub status: InvoiceStatus,
    pub currency: String,
    #[serde(rename = "posCode")]
    pub pos_code: String,
    #[serde(rename = "dispatchTime")]
    pub dispatch_time: String,
    #[serde(rename = "secondaryRef")]
    pub secondary_ref: String,
    pub seller: String,
    #[serde(rename = "issuerCode")]
    pub issuer_code: String,
    pub buyer_id: Option<String>,
    #[serde(rename = "buyerName")]
    pub buyer_name: String,
    #[serde(rename = "buyerPhone")]
    pub buyer_phone: String,
    #[serde(rename = "buyerMobile")]
    pub buyer_mobile: String,
    #[serde(rename = "buyerAddress")]
    pub buyer_address: String,
    #[serde(rename = "buyerDescription")]
    pub buyer_description: String,
    #[serde(rename = "previousBalanceMinor")]
    pub previous_balance_minor: i64,
    #[serde(rename = "freightChargesMinor")]
    pub freight_charges_minor: i64,
    #[serde(rename = "paidAdvanceMinor")]
    pub paid_advance_minor: i64,
    pub deliverer: String,
    pub notes: String,
    pub lines: Vec<InvoiceLine>,
    pub subtotal_minor: i64,
    pub discount_total_minor: i64,
    pub tax_total_minor: i64,
    pub net_invoice_minor: i64,
    pub total_payable_minor: i64,
    pub amount_paid_minor: i64,
    pub amount_due_minor: i64,
    pub created_at: String,
    pub updated_at: String,
}

/// Input to create a new invoice (D-073). Totals are server-computed.
#[derive(Debug, Clone, Deserialize)]
pub struct CreateInvoiceInput {
    pub date: String,
    pub due_date: String,
    #[serde(default)]
    pub currency: Option<String>,
    #[serde(default, rename = "posCode")]
    pub pos_code: Option<String>,
    #[serde(default, rename = "dispatchTime")]
    pub dispatch_time: Option<String>,
    #[serde(default, rename = "secondaryRef")]
    pub secondary_ref: Option<String>,
    #[serde(default)]
    pub seller: Option<String>,
    #[serde(default, rename = "issuerCode")]
    pub issuer_code: Option<String>,
    pub buyer_id: Option<String>,
    #[serde(default, rename = "buyerName")]
    pub buyer_name: String,
    #[serde(default, rename = "buyerPhone")]
    pub buyer_phone: String,
    #[serde(default, rename = "buyerMobile")]
    pub buyer_mobile: String,
    #[serde(default, rename = "buyerAddress")]
    pub buyer_address: String,
    #[serde(default, rename = "buyerDescription")]
    pub buyer_description: String,
    #[serde(default, rename = "previousBalanceMinor")]
    pub previous_balance_minor: Option<i64>,
    #[serde(default, rename = "freightChargesMinor")]
    pub freight_charges_minor: Option<i64>,
    #[serde(default, rename = "paidAdvanceMinor")]
    pub paid_advance_minor: Option<i64>,
    #[serde(default)]
    pub deliverer: Option<String>,
    #[serde(default)]
    pub notes: Option<String>,
    pub lines: Vec<InvoiceLineInput>,
}

impl CreateInvoiceInput {
    /// Validate before persistence. Totals are not part of the input.
    pub fn validate(&self) -> Result<(), AppError> {
        if self.buyer_name.trim().is_empty() {
            return Err(AppError::InvalidInput("buyer name is required".to_string()));
        }
        parse_date(&self.date)?;
        parse_date(&self.due_date)?;
        validate_lines(&self.lines)?;
        if self.freight_charges_minor.unwrap_or(0).lt(&0) {
            return Err(AppError::InvalidInput(
                "freight charges must be non-negative".to_string(),
            ));
        }
        if self.paid_advance_minor.unwrap_or(0).lt(&0) {
            return Err(AppError::InvalidInput(
                "paid advance must be non-negative".to_string(),
            ));
        }
        Ok(())
    }

    /// Effective currency, defaulting to IRR when absent/blank.
    pub fn currency(&self) -> String {
        self.currency
            .clone()
            .filter(|c| !c.trim().is_empty())
            .unwrap_or_else(|| DEFAULT_CURRENCY.to_string())
    }
}

/// Input to update an existing invoice. Only supplied fields change; `lines`
/// replaces the line set when present; `status` enforces the lifecycle (D-071).
/// `amount_due_minor` is intentionally absent — it is derived (D-073).
#[derive(Debug, Clone, Deserialize, Default)]
pub struct UpdateInvoiceInput {
    pub id: String,
    #[serde(default)]
    pub date: Option<String>,
    #[serde(default)]
    pub due_date: Option<String>,
    #[serde(default)]
    pub currency: Option<String>,
    #[serde(default, rename = "posCode")]
    pub pos_code: Option<String>,
    #[serde(default, rename = "dispatchTime")]
    pub dispatch_time: Option<String>,
    #[serde(default, rename = "secondaryRef")]
    pub secondary_ref: Option<String>,
    #[serde(default)]
    pub seller: Option<String>,
    #[serde(default, rename = "issuerCode")]
    pub issuer_code: Option<String>,
    pub buyer_id: Option<String>,
    #[serde(default, rename = "buyerName")]
    pub buyer_name: Option<String>,
    #[serde(default, rename = "buyerPhone")]
    pub buyer_phone: Option<String>,
    #[serde(default, rename = "buyerMobile")]
    pub buyer_mobile: Option<String>,
    #[serde(default, rename = "buyerAddress")]
    pub buyer_address: Option<String>,
    #[serde(default, rename = "buyerDescription")]
    pub buyer_description: Option<String>,
    #[serde(default, rename = "previousBalanceMinor")]
    pub previous_balance_minor: Option<i64>,
    #[serde(default, rename = "freightChargesMinor")]
    pub freight_charges_minor: Option<i64>,
    #[serde(default, rename = "paidAdvanceMinor")]
    pub paid_advance_minor: Option<i64>,
    #[serde(default)]
    pub amount_paid_minor: Option<i64>,
    #[serde(default)]
    pub deliverer: Option<String>,
    #[serde(default)]
    pub notes: Option<String>,
    #[serde(default)]
    pub lines: Option<Vec<InvoiceLineInput>>,
    #[serde(default)]
    pub status: Option<InvoiceStatus>,
}

impl UpdateInvoiceInput {
    pub fn validate(&self) -> Result<(), AppError> {
        if self.id.trim().is_empty() {
            return Err(AppError::InvalidInput("invoice id is required".to_string()));
        }
        if let Some(ref date) = self.date {
            parse_date(date)?;
        }
        if let Some(ref due_date) = self.due_date {
            parse_date(due_date)?;
        }
        if let Some(ref buyer_name) = self.buyer_name {
            if buyer_name.trim().is_empty() {
                return Err(AppError::InvalidInput("buyer name is required".to_string()));
            }
        }
        if let Some(ref lines) = self.lines {
            validate_lines(lines)?;
        }
        if let Some(freight) = self.freight_charges_minor {
            if freight.lt(&0) {
                return Err(AppError::InvalidInput(
                    "freight charges must be non-negative".to_string(),
                ));
            }
        }
        if let Some(paid_advance) = self.paid_advance_minor {
            if paid_advance.lt(&0) {
                return Err(AppError::InvalidInput(
                    "paid advance must be non-negative".to_string(),
                ));
            }
        }
        if let Some(amount_paid) = self.amount_paid_minor {
            if amount_paid.lt(&0) {
                return Err(AppError::InvalidInput(
                    "amount paid must be non-negative".to_string(),
                ));
            }
        }
        Ok(())
    }
}

pub(crate) fn parse_date(value: &str) -> Result<(), AppError> {
    let date_part = value
        .split('T')
        .next()
        .ok_or_else(|| AppError::InvalidInput(format!("invalid invoice date: {value}")))?;
    chrono::NaiveDate::parse_from_str(date_part, "%Y-%m-%d")
        .map_err(|_| AppError::InvalidInput(format!("invalid invoice date: {value}")))
        .map(|_| ())
}

#[cfg(test)]
mod tests {
    use super::*;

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

    #[test]
    fn price_line_applies_discount_before_tax() {
        let priced =
            price_line(&line_input("item", 2.0, 1_000_000, 10.0, 10.0), "l1").expect("price");
        // gross 2,000,000; discount 200,000; taxable 1,800,000; tax 180,000
        assert_eq!(priced.line_total_minor, 1_980_000);
    }

    #[test]
    fn price_line_rounds_half_up() {
        let priced = price_line(&line_input("item", 0.5, 1, 0.0, 0.0), "l1").expect("price");
        assert_eq!(priced.line_total_minor, 1);
    }

    #[test]
    fn compute_totals_includes_freight_and_previous_balance() {
        let lines =
            vec![price_line(&line_input("item", 1.0, 1_000_000, 10.0, 0.0), "l1").expect("price")];
        let totals = compute_totals(&lines, 50_000, 250_000, 100_000, 100_000);
        // subtotal 1,000,000; tax 100,000; net 1,150,000; payable 1,300,000; due 1,300,000
        assert_eq!(totals.subtotal_minor, 1_000_000);
        assert_eq!(totals.discount_total_minor, 0);
        assert_eq!(totals.tax_total_minor, 100_000);
        assert_eq!(totals.net_invoice_minor, 1_150_000);
        assert_eq!(totals.total_payable_minor, 1_300_000);
        assert_eq!(totals.amount_due_minor, 1_300_000);
    }

    #[test]
    fn compute_totals_amount_paid_reduces_due_only() {
        let lines =
            vec![price_line(&line_input("item", 1.0, 1_000_000, 0.0, 0.0), "l1").expect("price")];
        let totals = compute_totals(&lines, 0, 0, 0, 400_000);
        assert_eq!(totals.total_payable_minor, 1_000_000);
        assert_eq!(totals.amount_due_minor, 600_000);
    }

    #[test]
    fn status_parses_and_serializes() {
        assert_eq!(
            "draft".parse::<InvoiceStatus>().expect("draft"),
            InvoiceStatus::Draft
        );
        assert_eq!(
            "sent".parse::<InvoiceStatus>().expect("sent"),
            InvoiceStatus::Sent
        );
        assert_eq!(
            "paid".parse::<InvoiceStatus>().expect("paid"),
            InvoiceStatus::Paid
        );
        assert_eq!(
            "cancelled".parse::<InvoiceStatus>().expect("cancelled"),
            InvoiceStatus::Cancelled
        );
        assert!("nope".parse::<InvoiceStatus>().is_err());
        assert_eq!(InvoiceStatus::Sent.as_str(), "sent");
    }

    #[test]
    fn lifecycle_transitions_are_strict() {
        assert!(is_valid_transition(
            InvoiceStatus::Draft,
            InvoiceStatus::Sent
        ));
        assert!(is_valid_transition(
            InvoiceStatus::Draft,
            InvoiceStatus::Cancelled
        ));
        assert!(is_valid_transition(
            InvoiceStatus::Sent,
            InvoiceStatus::Paid
        ));
        assert!(is_valid_transition(
            InvoiceStatus::Sent,
            InvoiceStatus::Cancelled
        ));
        assert!(is_valid_transition(
            InvoiceStatus::Paid,
            InvoiceStatus::Cancelled
        ));
        assert!(!is_valid_transition(
            InvoiceStatus::Paid,
            InvoiceStatus::Sent
        ));
        assert!(!is_valid_transition(
            InvoiceStatus::Cancelled,
            InvoiceStatus::Sent
        ));
        assert!(!is_valid_transition(
            InvoiceStatus::Draft,
            InvoiceStatus::Draft
        ));
    }

    #[test]
    fn editable_and_payable_flags() {
        assert!(InvoiceStatus::Draft.is_editable());
        assert!(InvoiceStatus::Sent.is_editable());
        assert!(!InvoiceStatus::Paid.is_editable());
        assert!(!InvoiceStatus::Cancelled.is_editable());
        assert!(InvoiceStatus::Sent.is_payable());
        assert!(InvoiceStatus::Paid.is_payable());
        assert!(!InvoiceStatus::Draft.is_payable());
    }

    #[test]
    fn create_input_requires_buyer_and_lines() {
        let input = CreateInvoiceInput {
            date: "2026-12-23".to_string(),
            due_date: "2027-01-06".to_string(),
            currency: None,
            pos_code: None,
            dispatch_time: None,
            secondary_ref: None,
            seller: None,
            issuer_code: None,
            buyer_id: None,
            buyer_name: "  ".to_string(),
            buyer_phone: String::new(),
            buyer_mobile: String::new(),
            buyer_address: String::new(),
            buyer_description: String::new(),
            previous_balance_minor: None,
            freight_charges_minor: None,
            paid_advance_minor: None,
            deliverer: None,
            notes: None,
            lines: vec![line_input("item", 1.0, 1000, 0.0, 0.0)],
        };
        assert!(input.validate().is_err());
    }

    #[test]
    fn create_input_rejects_bad_line() {
        let mut input = CreateInvoiceInput {
            date: "2026-12-23".to_string(),
            due_date: "2027-01-06".to_string(),
            currency: None,
            pos_code: None,
            dispatch_time: None,
            secondary_ref: None,
            seller: None,
            issuer_code: None,
            buyer_id: None,
            buyer_name: "Buyer".to_string(),
            buyer_phone: String::new(),
            buyer_mobile: String::new(),
            buyer_address: String::new(),
            buyer_description: String::new(),
            previous_balance_minor: None,
            freight_charges_minor: None,
            paid_advance_minor: None,
            deliverer: None,
            notes: None,
            lines: vec![line_input("item", 0.0, 1000, 0.0, 0.0)],
        };
        assert!(input.validate().is_err());
        input.lines = vec![line_input("item", 1.0, 1000, 150.0, 0.0)];
        assert!(input.validate().is_err());
    }

    #[test]
    fn update_input_rejects_negative_amounts() {
        let input = UpdateInvoiceInput {
            id: "i1".to_string(),
            date: None,
            due_date: None,
            currency: None,
            pos_code: None,
            dispatch_time: None,
            secondary_ref: None,
            seller: None,
            issuer_code: None,
            buyer_id: None,
            buyer_name: None,
            buyer_phone: None,
            buyer_mobile: None,
            buyer_address: None,
            buyer_description: None,
            previous_balance_minor: None,
            freight_charges_minor: Some(-1),
            paid_advance_minor: None,
            amount_paid_minor: None,
            deliverer: None,
            notes: None,
            lines: None,
            status: None,
        };
        assert!(input.validate().is_err());
    }
}
