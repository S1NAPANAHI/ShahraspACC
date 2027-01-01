//! Expense use cases.
//!
//! Orchestrates the `ExpenseRepository` port. Business rules live here; commands
//! are thin adapters that call these functions.

use crate::application::ports::ExpenseRepository;
use crate::domain::expense::{
    CreateExpenseInput, Expense, ExpenseStatus, ReceiptAttachResult, UpdateExpenseInput,
};
use crate::error::AppError;
use chrono::Utc;
use uuid::Uuid;

/// Use case: list all expenses, newest first by date then id.
pub async fn list_expenses<R: ExpenseRepository>(repo: &R) -> Result<Vec<Expense>, AppError> {
    repo.list_all().await
}

/// Use case: fetch a single expense by id, or `None` if absent.
pub async fn get_expense<R: ExpenseRepository>(
    repo: &R,
    id: &str,
) -> Result<Option<Expense>, AppError> {
    repo.get(id).await
}

/// Use case: create a new expense. Validates input, applies defaults, persists.
pub async fn create_expense<R: ExpenseRepository>(
    repo: &R,
    input: CreateExpenseInput,
) -> Result<Expense, AppError> {
    input.validate()?;
    let now = Utc::now().to_rfc3339();
    let expense = Expense {
        id: Uuid::new_v4().to_string(),
        currency: input.currency(),
        date: input.date,
        category: input.category,
        description: input.description,
        amount_minor: input.amount_minor,
        tax_minor: input.tax_minor.unwrap_or(0),
        reference: input.reference,
        receipt_url: None,
        receipt_file_name: None,
        account_id: input.account_id,
        status: ExpenseStatus::Draft,
        created_at: now.clone(),
        updated_at: now,
    };
    repo.insert(&expense).await?;
    Ok(expense)
}

/// Use case: update an existing expense. Only supplied fields are changed.
pub async fn update_expense<R: ExpenseRepository>(
    repo: &R,
    input: UpdateExpenseInput,
) -> Result<Expense, AppError> {
    input.validate()?;
    let existing = repo
        .get(&input.id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown expense id: {}", input.id)))?;
    let now = Utc::now().to_rfc3339();
    let expense = Expense {
        id: existing.id,
        date: input.date.unwrap_or(existing.date),
        category: input.category.unwrap_or(existing.category),
        description: input.description.or(existing.description),
        amount_minor: input.amount_minor.unwrap_or(existing.amount_minor),
        tax_minor: input.tax_minor.unwrap_or(existing.tax_minor),
        currency: input.currency.unwrap_or(existing.currency),
        reference: input.reference.or(existing.reference),
        receipt_url: existing.receipt_url,
        receipt_file_name: existing.receipt_file_name,
        account_id: input.account_id.or(existing.account_id),
        status: input.status.unwrap_or(existing.status),
        created_at: existing.created_at,
        updated_at: now,
    };
    repo.update(&expense).await?;
    Ok(expense)
}

/// Use case: delete an expense by id.
pub async fn delete_expense<R: ExpenseRepository>(repo: &R, id: &str) -> Result<(), AppError> {
    repo.get(id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown expense id: {id}")))?;
    repo.delete(id).await
}

/// Use case: attach a receipt to an expense.
///
/// `mime_type` is accepted for IPC contract compatibility; the MIME type is
/// already encoded in the `data_url` (`data:<mime>;base64,<bytes>`), so it is
/// not stored as a separate column in v1.
pub async fn attach_receipt<R: ExpenseRepository>(
    repo: &R,
    expense_id: &str,
    file_name: &str,
    mime_type: &str,
    data_url: &str,
) -> Result<ReceiptAttachResult, AppError> {
    let _ = mime_type; // carried by the data URL; see module docs
    repo.get(expense_id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown expense id: {expense_id}")))?;
    let now = Utc::now().to_rfc3339();
    repo.attach_receipt(expense_id, file_name, data_url, &now)
        .await?;
    Ok(ReceiptAttachResult {
        url: data_url.to_string(),
        file_name: file_name.to_string(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::expense::ExpenseStatus;

    /// Minimal in-memory fake for use-case tests (no DB).
    #[derive(Default, Clone)]
    struct FakeExpenseRepo {
        expenses: std::sync::Arc<std::sync::Mutex<Vec<Expense>>>,
    }

    impl FakeExpenseRepo {
        fn with(expenses: Vec<Expense>) -> Self {
            Self {
                expenses: std::sync::Arc::new(std::sync::Mutex::new(expenses)),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl ExpenseRepository for FakeExpenseRepo {
        async fn list_all(&self) -> Result<Vec<Expense>, AppError> {
            Ok(self.expenses.lock().unwrap().clone())
        }

        async fn get(&self, id: &str) -> Result<Option<Expense>, AppError> {
            Ok(self
                .expenses
                .lock()
                .unwrap()
                .iter()
                .find(|e| e.id == id)
                .cloned())
        }

        async fn insert(&self, expense: &Expense) -> Result<(), AppError> {
            self.expenses.lock().unwrap().push(expense.clone());
            Ok(())
        }

        async fn update(&self, expense: &Expense) -> Result<(), AppError> {
            let mut guard = self.expenses.lock().unwrap();
            match guard.iter_mut().find(|e| e.id == expense.id) {
                Some(existing) => *existing = expense.clone(),
                None => {
                    return Err(AppError::InvalidInput(format!(
                        "unknown expense id: {}",
                        expense.id
                    )))
                }
            }
            Ok(())
        }

        async fn delete(&self, id: &str) -> Result<(), AppError> {
            let mut guard = self.expenses.lock().unwrap();
            if !guard.iter().any(|e| e.id == id) {
                return Err(AppError::InvalidInput(format!("unknown expense id: {id}")));
            }
            guard.retain(|e| e.id != id);
            Ok(())
        }

        async fn attach_receipt(
            &self,
            expense_id: &str,
            file_name: &str,
            _data_url: &str,
            _updated_at: &str,
        ) -> Result<(), AppError> {
            let mut guard = self.expenses.lock().unwrap();
            match guard.iter_mut().find(|e| e.id == expense_id) {
                Some(expense) => {
                    expense.receipt_url = Some(format!("data:image/png;base64,fake:{file_name}"));
                    expense.receipt_file_name = Some(file_name.to_string());
                    expense.updated_at = _updated_at.to_string();
                    Ok(())
                }
                None => Err(AppError::InvalidInput(format!(
                    "unknown expense id: {expense_id}"
                ))),
            }
        }
    }

    fn expense(id: &str) -> Expense {
        Expense {
            id: id.to_string(),
            date: "2026-12-05".to_string(),
            category: "Office".to_string(),
            description: None,
            amount_minor: 1000,
            tax_minor: 0,
            currency: "IRR".to_string(),
            reference: None,
            receipt_url: None,
            receipt_file_name: None,
            account_id: None,
            status: ExpenseStatus::Draft,
            created_at: "2026-12-05T00:00:00Z".to_string(),
            updated_at: "2026-12-05T00:00:00Z".to_string(),
        }
    }

    fn input() -> CreateExpenseInput {
        CreateExpenseInput {
            date: "2026-12-05".to_string(),
            category: "Office".to_string(),
            description: None,
            amount_minor: 1000,
            tax_minor: None,
            currency: None,
            reference: None,
            account_id: None,
        }
    }

    #[tokio::test]
    async fn create_expense_inserts_valid_expense() {
        let repo = FakeExpenseRepo::default();
        let expense = create_expense(&repo, input()).await.expect("create");
        assert_eq!(expense.category, "Office");
        assert_eq!(expense.amount_minor, 1000);
        assert_eq!(expense.currency, "IRR");
        assert_eq!(expense.status, ExpenseStatus::Draft);
        assert!(expense.id.len() > 0);
        let all = list_expenses(&repo).await.expect("list");
        assert_eq!(all.len(), 1);
    }

    #[tokio::test]
    async fn create_expense_rejects_invalid_input() {
        let repo = FakeExpenseRepo::default();
        let mut bad = input();
        bad.amount_minor = 0;
        assert!(create_expense(&repo, bad).await.is_err());
        assert!(list_expenses(&repo).await.expect("list").is_empty());
    }

    #[tokio::test]
    async fn get_expense_returns_none_when_missing() {
        let repo = FakeExpenseRepo::default();
        assert!(get_expense(&repo, "nope").await.expect("get").is_none());
    }

    #[tokio::test]
    async fn get_expense_returns_inserted() {
        let repo = FakeExpenseRepo::with(vec![expense("e1")]);
        let got = get_expense(&repo, "e1").await.expect("get").expect("some");
        assert_eq!(got.id, "e1");
    }

    #[tokio::test]
    async fn update_expense_changes_fields() {
        let repo = FakeExpenseRepo::with(vec![expense("e1")]);
        let upd = UpdateExpenseInput {
            id: "e1".to_string(),
            date: None,
            category: Some("Supplies".to_string()),
            description: None,
            amount_minor: None,
            tax_minor: None,
            currency: None,
            reference: None,
            account_id: None,
            status: Some(ExpenseStatus::Posted),
        };
        let updated = update_expense(&repo, upd).await.expect("update");
        assert_eq!(updated.category, "Supplies");
        assert_eq!(updated.status, ExpenseStatus::Posted);
        assert_ne!(updated.updated_at, expense("e1").updated_at);
    }

    #[tokio::test]
    async fn update_expense_unknown_id_errs() {
        let repo = FakeExpenseRepo::default();
        let upd = UpdateExpenseInput {
            id: "missing".to_string(),
            date: None,
            category: None,
            description: None,
            amount_minor: None,
            tax_minor: None,
            currency: None,
            reference: None,
            account_id: None,
            status: None,
        };
        assert!(update_expense(&repo, upd).await.is_err());
    }

    #[tokio::test]
    async fn delete_expense_removes() {
        let repo = FakeExpenseRepo::with(vec![expense("e1"), expense("e2")]);
        delete_expense(&repo, "e1").await.expect("delete");
        let all = list_expenses(&repo).await.expect("list");
        assert_eq!(all.len(), 1);
        assert_eq!(all[0].id, "e2");
    }

    #[tokio::test]
    async fn delete_expense_unknown_errs() {
        let repo = FakeExpenseRepo::default();
        assert!(delete_expense(&repo, "missing").await.is_err());
    }

    #[tokio::test]
    async fn attach_receipt_stores_url_and_filename() {
        let repo = FakeExpenseRepo::with(vec![expense("e1")]);
        let result = attach_receipt(
            &repo,
            "e1",
            "receipt.png",
            "image/png",
            "data:image/png;base64,abc",
        )
        .await
        .expect("attach");
        assert_eq!(result.file_name, "receipt.png");
        assert_eq!(result.url, "data:image/png;base64,abc");
        let got = get_expense(&repo, "e1").await.expect("get").expect("some");
        assert_eq!(got.receipt_file_name.as_deref(), Some("receipt.png"));
        assert!(got
            .receipt_url
            .as_deref()
            .unwrap()
            .starts_with("data:image/png;base64,fake:"));
    }

    #[tokio::test]
    async fn attach_receipt_unknown_expense_errs() {
        let repo = FakeExpenseRepo::default();
        assert!(
            attach_receipt(&repo, "missing", "f.png", "image/png", "data:x")
                .await
                .is_err()
        );
    }
}
