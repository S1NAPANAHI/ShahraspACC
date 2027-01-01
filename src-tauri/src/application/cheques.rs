//! Cheque use cases.
//!
//! Orchestrates the `ChequeRepository` port. Business rules live here; commands
//! are thin adapters that call these functions.

use crate::application::ports::ChequeRepository;
use crate::domain::cheque::{Cheque, ChequeStatus, CreateChequeInput, UpdateChequeInput};
use crate::error::AppError;
use chrono::Utc;
use uuid::Uuid;

/// Use case: list all cheques, newest first by issue date then id.
pub async fn list_cheques<R: ChequeRepository>(repo: &R) -> Result<Vec<Cheque>, AppError> {
    repo.list_all().await
}

/// Use case: fetch a single cheque by id, or `None` if absent.
pub async fn get_cheque<R: ChequeRepository>(
    repo: &R,
    id: &str,
) -> Result<Option<Cheque>, AppError> {
    repo.get(id).await
}

/// Use case: create a new cheque. Validates input, applies defaults, persists.
pub async fn create_cheque<R: ChequeRepository>(
    repo: &R,
    input: CreateChequeInput,
) -> Result<Cheque, AppError> {
    input.validate()?;
    let now = Utc::now().to_rfc3339();
    let currency = input.currency();
    let cheque = Cheque {
        id: Uuid::new_v4().to_string(),
        cheque_number: input.cheque_number,
        direction: input.direction,
        party: input.party,
        bank: input.bank,
        account_number: input.account_number,
        amount_minor: input.amount_minor,
        currency,
        issue_date: input.issue_date,
        due_date: input.due_date,
        status: ChequeStatus::Issued,
        description: input.description,
        created_at: now.clone(),
        updated_at: now,
    };
    repo.insert(&cheque).await?;
    Ok(cheque)
}

/// Use case: update an existing cheque. Only supplied fields are changed.
pub async fn update_cheque<R: ChequeRepository>(
    repo: &R,
    input: UpdateChequeInput,
) -> Result<Cheque, AppError> {
    input.validate()?;
    let existing = repo
        .get(&input.id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown cheque id: {}", input.id)))?;
    let now = Utc::now().to_rfc3339();
    let cheque = Cheque {
        id: existing.id,
        cheque_number: input.cheque_number.unwrap_or(existing.cheque_number),
        direction: input.direction.unwrap_or(existing.direction),
        party: input.party.unwrap_or(existing.party),
        bank: input.bank.unwrap_or(existing.bank),
        account_number: input.account_number.unwrap_or(existing.account_number),
        amount_minor: input.amount_minor.unwrap_or(existing.amount_minor),
        currency: input.currency.unwrap_or(existing.currency),
        issue_date: input.issue_date.unwrap_or(existing.issue_date),
        due_date: input.due_date.unwrap_or(existing.due_date),
        status: input.status.unwrap_or(existing.status),
        description: input.description.or(existing.description),
        created_at: existing.created_at,
        updated_at: now,
    };
    repo.update(&cheque).await?;
    Ok(cheque)
}

/// Use case: delete a cheque by id.
pub async fn delete_cheque<R: ChequeRepository>(repo: &R, id: &str) -> Result<(), AppError> {
    repo.get(id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown cheque id: {id}")))?;
    repo.delete(id).await
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::cheque::ChequeStatus;

    /// Minimal in-memory fake for use-case tests (no DB).
    #[derive(Default, Clone)]
    struct FakeChequeRepo {
        cheques: std::sync::Arc<std::sync::Mutex<Vec<Cheque>>>,
    }

    impl FakeChequeRepo {
        fn with(cheques: Vec<Cheque>) -> Self {
            Self {
                cheques: std::sync::Arc::new(std::sync::Mutex::new(cheques)),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl ChequeRepository for FakeChequeRepo {
        async fn list_all(&self) -> Result<Vec<Cheque>, AppError> {
            Ok(self.cheques.lock().unwrap().clone())
        }

        async fn get(&self, id: &str) -> Result<Option<Cheque>, AppError> {
            Ok(self
                .cheques
                .lock()
                .unwrap()
                .iter()
                .find(|c| c.id == id)
                .cloned())
        }

        async fn insert(&self, cheque: &Cheque) -> Result<(), AppError> {
            self.cheques.lock().unwrap().push(cheque.clone());
            Ok(())
        }

        async fn update(&self, cheque: &Cheque) -> Result<(), AppError> {
            let mut guard = self.cheques.lock().unwrap();
            match guard.iter_mut().find(|c| c.id == cheque.id) {
                Some(existing) => *existing = cheque.clone(),
                None => {
                    return Err(AppError::InvalidInput(format!(
                        "unknown cheque id: {}",
                        cheque.id
                    )))
                }
            }
            Ok(())
        }

        async fn delete(&self, id: &str) -> Result<(), AppError> {
            let mut guard = self.cheques.lock().unwrap();
            if !guard.iter().any(|c| c.id == id) {
                return Err(AppError::InvalidInput(format!("unknown cheque id: {id}")));
            }
            guard.retain(|c| c.id != id);
            Ok(())
        }
    }

    fn cheque(id: &str) -> Cheque {
        Cheque {
            id: id.to_string(),
            cheque_number: "123456".to_string(),
            direction: "receivable".to_string(),
            party: "Acme".to_string(),
            bank: "Bank".to_string(),
            account_number: "IR123".to_string(),
            amount_minor: 1000,
            currency: "IRR".to_string(),
            issue_date: "2026-12-05".to_string(),
            due_date: "2026-12-20".to_string(),
            status: ChequeStatus::Issued,
            description: None,
            created_at: "2026-12-05T00:00:00Z".to_string(),
            updated_at: "2026-12-05T00:00:00Z".to_string(),
        }
    }

    fn input() -> CreateChequeInput {
        CreateChequeInput {
            cheque_number: "123456".to_string(),
            direction: "receivable".to_string(),
            party: "Acme".to_string(),
            bank: "Bank".to_string(),
            account_number: "IR123".to_string(),
            amount_minor: 1000,
            currency: "IRR".to_string(),
            issue_date: "2026-12-05".to_string(),
            due_date: "2026-12-20".to_string(),
            description: None,
        }
    }

    #[tokio::test]
    async fn create_cheque_inserts_valid_cheque() {
        let repo = FakeChequeRepo::default();
        let cheque = create_cheque(&repo, input()).await.expect("create");
        assert_eq!(cheque.party, "Acme");
        assert_eq!(cheque.amount_minor, 1000);
        assert_eq!(cheque.currency, "IRR");
        assert_eq!(cheque.status, ChequeStatus::Issued);
        assert!(cheque.id.len() > 0);
        let all = list_cheques(&repo).await.expect("list");
        assert_eq!(all.len(), 1);
    }

    #[tokio::test]
    async fn create_cheque_rejects_invalid_input() {
        let repo = FakeChequeRepo::default();
        let mut bad = input();
        bad.amount_minor = 0;
        assert!(create_cheque(&repo, bad).await.is_err());
        assert!(list_cheques(&repo).await.expect("list").is_empty());
    }

    #[tokio::test]
    async fn get_cheque_returns_none_when_missing() {
        let repo = FakeChequeRepo::default();
        assert!(get_cheque(&repo, "nope").await.expect("get").is_none());
    }

    #[tokio::test]
    async fn get_cheque_returns_inserted() {
        let repo = FakeChequeRepo::with(vec![cheque("c1")]);
        let got = get_cheque(&repo, "c1").await.expect("get").expect("some");
        assert_eq!(got.id, "c1");
    }

    #[tokio::test]
    async fn update_cheque_changes_fields() {
        let repo = FakeChequeRepo::with(vec![cheque("c1")]);
        let upd = UpdateChequeInput {
            id: "c1".to_string(),
            cheque_number: Some("654321".to_string()),
            direction: Some("payable".to_string()),
            party: None,
            bank: None,
            account_number: None,
            amount_minor: None,
            currency: None,
            issue_date: None,
            due_date: None,
            status: Some(ChequeStatus::Deposited),
            description: None,
        };
        let updated = update_cheque(&repo, upd).await.expect("update");
        assert_eq!(updated.cheque_number, "654321");
        assert_eq!(updated.direction, "payable");
        assert_eq!(updated.status, ChequeStatus::Deposited);
        assert_ne!(updated.updated_at, cheque("c1").updated_at);
    }

    #[tokio::test]
    async fn update_cheque_unknown_id_errs() {
        let repo = FakeChequeRepo::default();
        let upd = UpdateChequeInput {
            id: "missing".to_string(),
            cheque_number: None,
            direction: None,
            party: None,
            bank: None,
            account_number: None,
            amount_minor: None,
            currency: None,
            issue_date: None,
            due_date: None,
            status: None,
            description: None,
        };
        assert!(update_cheque(&repo, upd).await.is_err());
    }

    #[tokio::test]
    async fn delete_cheque_removes() {
        let repo = FakeChequeRepo::with(vec![cheque("c1"), cheque("c2")]);
        delete_cheque(&repo, "c1").await.expect("delete");
        let all = list_cheques(&repo).await.expect("list");
        assert_eq!(all.len(), 1);
        assert_eq!(all[0].id, "c2");
    }

    #[tokio::test]
    async fn delete_cheque_unknown_errs() {
        let repo = FakeChequeRepo::default();
        assert!(delete_cheque(&repo, "missing").await.is_err());
    }
}
