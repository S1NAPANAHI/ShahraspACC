//! Transactional invoice→journal posting (G5).
//!
//! A draft invoice is posted as a single `draft → sent` transition plus one posted
//! journal entry. Revenue follows each line's product income account (fallback 4110/4120);
//! goods lines also debit COGS (product expense/5110) and credit inventory 1310.
//! Tax and freight are part of revenue. Prior balances are excluded from this entry;
//! cash received (`amount_paid_minor`, which already includes the advance per D-073)
//! is applied against AR. The invoice update and entry insert commit together or not at all.

use std::collections::HashMap;

use chrono::Utc;

use crate::application::journal::{build_entry, NewEntryInput, NewLineInput};
use crate::application::ports::{
    AccountRepository, FxRepository, InvoicePostingRepository, InvoiceRepository, ProductRepository,
};
use crate::domain::account::{Account, AccountType};
use crate::domain::invoice::{Invoice, InvoiceStatus};
use crate::domain::journal::JournalEntry;
use crate::domain::product::{Product, ProductType};
use crate::error::AppError;

const AR_CODE: &str = "1210";
const CASH_CODE: &str = "1110";
const INVENTORY_CODE: &str = "1310";
const REVENUE_FALLBACK_CODE: &str = "4110";
const REVENUE_FALLBACK_ALT_CODE: &str = "4120";
const COGS_FALLBACK_CODE: &str = "5110";

/// Post a draft invoice atomically.
///
/// # Errors
/// - unknown/non-draft/empty/zero-net invoice;
/// - missing or wrong-currency posting accounts, or a dangling product/account;
/// - any failure while inserting the posted entry (the invoice update rolls back).
pub async fn post_invoice<I, P, A, F, R>(
    invoices: &I,
    products: &P,
    accounts: &A,
    fx: &F,
    posting: &R,
    invoice_id: &str,
) -> Result<Invoice, AppError>
where
    I: InvoiceRepository,
    P: ProductRepository,
    A: AccountRepository,
    F: FxRepository,
    R: InvoicePostingRepository,
{
    let invoice = invoices
        .get(invoice_id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown invoice id: {invoice_id}")))?;

    if invoice.status != InvoiceStatus::Draft {
        return Err(AppError::InvalidInput(format!(
            "invoice {} is {} and cannot be posted",
            invoice.id,
            invoice.status.as_str()
        )));
    }
    if invoice.lines.is_empty() {
        return Err(AppError::InvalidInput(format!(
            "invoice {} has no lines and cannot be posted",
            invoice.id
        )));
    }
    if invoice.net_invoice_minor == 0 {
        return Err(AppError::InvalidInput(format!(
            "invoice {} has a zero net total and cannot be posted",
            invoice.id
        )));
    }
    if invoice.amount_paid_minor < 0 {
        return Err(AppError::InvalidInput(format!(
            "invoice {} has negative amount paid",
            invoice.id
        )));
    }
    let entry = build_invoice_entry(&invoice, products, accounts, fx, "posted").await?;

    let mut posted_invoice = invoice;
    posted_invoice.status = InvoiceStatus::Sent;
    posted_invoice.updated_at = Utc::now().to_rfc3339();

    posting.post_invoice_atomic(&posted_invoice, &entry).await
}

pub(crate) async fn build_invoice_entry<P, A, F>(
    invoice: &Invoice,
    products: &P,
    accounts: &A,
    fx: &F,
    status: &str,
) -> Result<JournalEntry, AppError>
where
    P: ProductRepository,
    A: AccountRepository,
    F: FxRepository,
{
    if invoice.lines.is_empty() {
        return Err(AppError::InvalidInput(format!(
            "invoice {} has no lines and cannot be posted",
            invoice.id
        )));
    }
    if invoice.net_invoice_minor == 0 {
        return Err(AppError::InvalidInput(format!(
            "invoice {} has a zero net total and cannot be posted",
            invoice.id
        )));
    }
    if invoice.amount_paid_minor < 0 {
        return Err(AppError::InvalidInput(format!(
            "invoice {} has negative amount paid",
            invoice.id
        )));
    }

    let account_list = accounts.list_all().await?;
    let accounts_by_id: HashMap<&str, &Account> =
        account_list.iter().map(|a| (a.id.as_str(), a)).collect();
    let accounts_by_code: HashMap<&str, &Account> =
        account_list.iter().map(|a| (a.code.as_str(), a)).collect();

    let ar = account_by_code(&accounts_by_code, AR_CODE, "accounts receivable")?;
    let cash = account_by_code(&accounts_by_code, CASH_CODE, "cash")?;
    let inventory = account_by_code(&accounts_by_code, INVENTORY_CODE, "inventory")?;
    let revenue_fallback = match accounts_by_code.get(REVENUE_FALLBACK_CODE).copied() {
        Some(account) => account,
        None => accounts_by_code
            .get(REVENUE_FALLBACK_ALT_CODE)
            .copied()
            .ok_or_else(|| {
                AppError::InvalidInput(format!(
                    "revenue account {REVENUE_FALLBACK_CODE}/{REVENUE_FALLBACK_ALT_CODE} not found"
                ))
            })?,
    };
    let cogs_fallback =
        account_by_code(&accounts_by_code, COGS_FALLBACK_CODE, "cost of goods sold")?;

    ensure_account(ar, AccountType::Asset, "accounts receivable", invoice)?;
    ensure_account(cash, AccountType::Asset, "cash", invoice)?;
    ensure_account(inventory, AccountType::Asset, "inventory", invoice)?;
    ensure_account(revenue_fallback, AccountType::Revenue, "revenue", invoice)?;
    ensure_account(
        cogs_fallback,
        AccountType::Expense,
        "cost of goods sold",
        invoice,
    )?;

    let product_list = products.list_all().await?;
    let products_by_id: HashMap<&str, &Product> =
        product_list.iter().map(|p| (p.id.as_str(), p)).collect();

    let mut lines: Vec<NewLineInput> = Vec::new();
    let mut revenue_account: Option<&Account> = None;

    lines.push(NewLineInput {
        account_id: ar.id.clone(),
        debit_minor: invoice.net_invoice_minor,
        credit_minor: 0,
        description: Some(format!("AR — {}", invoice.buyer_name)),
        functional_currency: None,
        functional_rate_micro: None,
    });

    for line in &invoice.lines {
        let product = match line.product_id.as_deref() {
            Some(product_id) => Some(products_by_id.get(product_id).ok_or_else(|| {
                AppError::InvalidInput(format!(
                    "invoice line {} references unknown product {}",
                    line.id, product_id
                ))
            })?),
            None => None,
        };

        let line_revenue_account = match product.and_then(|p| p.income_account_id.as_deref()) {
            Some(account_id) => account_by_id(&accounts_by_id, account_id, "product income")?,
            None => revenue_fallback,
        };
        ensure_account(
            line_revenue_account,
            AccountType::Revenue,
            "product income",
            invoice,
        )?;
        if revenue_account.is_none() {
            revenue_account = Some(line_revenue_account);
        }

        lines.push(NewLineInput {
            account_id: line_revenue_account.id.clone(),
            debit_minor: 0,
            credit_minor: line.line_total_minor,
            description: Some(format!("Revenue — {}", line.description)),
            functional_currency: None,
            functional_rate_micro: None,
        });

        if let Some(product) = product {
            if product.category == ProductType::Goods {
                let cogs_account = match product.expense_account_id.as_deref() {
                    Some(account_id) => {
                        account_by_id(&accounts_by_id, account_id, "product expense")?
                    }
                    None => cogs_fallback,
                };
                ensure_account(
                    cogs_account,
                    AccountType::Expense,
                    "product expense",
                    invoice,
                )?;
                let cogs_minor =
                    (line.quantity * product.purchase_price_minor as f64).round() as i64;
                if cogs_minor != 0 {
                    lines.push(NewLineInput {
                        account_id: cogs_account.id.clone(),
                        debit_minor: cogs_minor,
                        credit_minor: 0,
                        description: Some(format!("COGS — {}", line.description)),
                        functional_currency: None,
                        functional_rate_micro: None,
                    });
                    lines.push(NewLineInput {
                        account_id: inventory.id.clone(),
                        debit_minor: 0,
                        credit_minor: cogs_minor,
                        description: Some(format!("Inventory — {}", line.description)),
                        functional_currency: None,
                        functional_rate_micro: None,
                    });
                }
            }
        }
    }

    let revenue_account = revenue_account.ok_or_else(|| {
        AppError::InvalidInput("invoice has no lines to assign revenue".to_string())
    })?;

    if invoice.freight_charges_minor != 0 {
        lines.push(NewLineInput {
            account_id: revenue_account.id.clone(),
            debit_minor: 0,
            credit_minor: invoice.freight_charges_minor,
            description: Some(format!("Freight — {}", invoice.buyer_name)),
            functional_currency: None,
            functional_rate_micro: None,
        });
    }

    if invoice.amount_paid_minor > 0 {
        lines.push(NewLineInput {
            account_id: cash.id.clone(),
            debit_minor: invoice.amount_paid_minor,
            credit_minor: 0,
            description: Some(format!("Cash received — {}", invoice.buyer_name)),
            functional_currency: None,
            functional_rate_micro: None,
        });
        lines.push(NewLineInput {
            account_id: ar.id.clone(),
            debit_minor: 0,
            credit_minor: invoice.amount_paid_minor,
            description: Some(format!("AR payment — {}", invoice.buyer_name)),
            functional_currency: None,
            functional_rate_micro: None,
        });
    }

    let input = NewEntryInput {
        date: invoice.date.clone(),
        description: format!("Invoice {} — {}", invoice.number, invoice.buyer_name),
        reference: Some(invoice.number.clone()),
        lines,
        profile_id: String::new(),
    };
    build_entry(accounts, fx, &input, status).await
}

fn account_by_code<'a>(
    accounts: &'a HashMap<&str, &Account>,
    code: &str,
    label: &str,
) -> Result<&'a Account, AppError> {
    accounts
        .get(code)
        .copied()
        .ok_or_else(|| AppError::InvalidInput(format!("{label} account {code} not found")))
}

fn account_by_id<'a>(
    accounts: &'a HashMap<&str, &Account>,
    id: &str,
    label: &str,
) -> Result<&'a Account, AppError> {
    accounts
        .get(id)
        .copied()
        .ok_or_else(|| AppError::InvalidInput(format!("{label} account {id} not found")))
}

fn ensure_account(
    account: &Account,
    expected: AccountType,
    label: &str,
    invoice: &Invoice,
) -> Result<(), AppError> {
    if account.account_type != expected {
        return Err(AppError::InvalidInput(format!(
            "invoice {} {label} account {} ({}) is {:?}, expected {:?}",
            invoice.id, account.code, account.name, account.account_type, expected
        )));
    }
    if account.currency != invoice.currency {
        return Err(AppError::InvalidInput(format!(
            "invoice {} is in {} but {label} account {} ({}) is in {}; S-112 posts only single-currency invoices",
            invoice.id,
            invoice.currency,
            account.code,
            account.name,
            account.currency
        )));
    }
    Ok(())
}
