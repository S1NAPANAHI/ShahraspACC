use crate::application::ports::AccountRepository;
use crate::domain::account::{Account, AccountType, CreateAccountInput, UpdateAccountInput};
use crate::error::AppError;
use chrono::Utc;
use uuid::Uuid;

/// Use case: list every account, ordered by code.
pub async fn list_accounts<R: AccountRepository>(repo: &R) -> Result<Vec<Account>, AppError> {
    repo.list_all().await
}

/// Use case: fetch a single account by id.
pub async fn get_account<R: AccountRepository>(
    repo: &R,
    id: &str,
) -> Result<Option<Account>, AppError> {
    repo.get(id).await
}

/// Use case: create a new account. Validates input, persists.
pub async fn create_account<R: AccountRepository>(
    repo: &R,
    input: CreateAccountInput,
) -> Result<Account, AppError> {
    input.validate()?;
    let now = Utc::now().to_rfc3339();
    let account = Account {
        id: Uuid::new_v4().to_string(),
        code: input.code,
        name: input.name,
        account_type: input.account_type,
        currency: input.currency,
        minor_unit_exponent: input.minor_unit_exponent,
        parent_id: input.parent_id,
        created_at: now.clone(),
        updated_at: now,
    };
    repo.insert(&account).await?;
    Ok(account)
}

/// Use case: update an existing account. Only supplied fields are changed.
pub async fn update_account<R: AccountRepository>(
    repo: &R,
    input: UpdateAccountInput,
) -> Result<Account, AppError> {
    input.validate()?;
    let existing = repo
        .get(&input.id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown account id: {}", input.id)))?;
    let now = Utc::now().to_rfc3339();
    let account = Account {
        id: existing.id,
        code: input.code.unwrap_or(existing.code),
        name: input.name.unwrap_or(existing.name),
        account_type: input.account_type.unwrap_or(existing.account_type),
        currency: input.currency.unwrap_or(existing.currency),
        minor_unit_exponent: input
            .minor_unit_exponent
            .unwrap_or(existing.minor_unit_exponent),
        parent_id: match input.parent_id {
            Some(p) => p,
            None => existing.parent_id,
        },
        created_at: existing.created_at,
        updated_at: now,
    };
    repo.update(&account).await?;
    Ok(account)
}

/// Use case: delete an account by id.
pub async fn delete_account<R: AccountRepository>(repo: &R, id: &str) -> Result<(), AppError> {
    repo.get(id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown account id: {id}")))?;
    repo.delete(id).await
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::account::AccountType;

    #[derive(Default, Clone)]
    struct FakeAccountRepo {
        accounts: std::sync::Arc<std::sync::Mutex<Vec<Account>>>,
    }

    impl FakeAccountRepo {
        fn with(accounts: Vec<Account>) -> Self {
            Self {
                accounts: std::sync::Arc::new(std::sync::Mutex::new(accounts)),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl AccountRepository for FakeAccountRepo {
        async fn list_all(&self) -> Result<Vec<Account>, AppError> {
            Ok(self.accounts.lock().unwrap().clone())
        }
        async fn get(&self, id: &str) -> Result<Option<Account>, AppError> {
            Ok(self
                .accounts
                .lock()
                .unwrap()
                .iter()
                .find(|a| a.id == id)
                .cloned())
        }
        async fn get_by_ids(&self, ids: &[String]) -> Result<Vec<Account>, AppError> {
            Ok(self
                .accounts
                .lock()
                .unwrap()
                .iter()
                .filter(|a| ids.contains(&a.id))
                .cloned()
                .collect())
        }
        async fn insert(&self, account: &Account) -> Result<(), AppError> {
            self.accounts.lock().unwrap().push(account.clone());
            Ok(())
        }
        async fn update(&self, account: &Account) -> Result<(), AppError> {
            let mut guard = self.accounts.lock().unwrap();
            match guard.iter_mut().find(|a| a.id == account.id) {
                Some(e) => *e = account.clone(),
                None => {
                    return Err(AppError::InvalidInput(format!(
                        "unknown account id: {}",
                        account.id
                    )))
                }
            }
            Ok(())
        }
        async fn delete(&self, id: &str) -> Result<(), AppError> {
            let mut guard = self.accounts.lock().unwrap();
            if !guard.iter().any(|a| a.id == id) {
                return Err(AppError::InvalidInput(format!("unknown account id: {id}")));
            }
            guard.retain(|a| a.id != id);
            Ok(())
        }
    }

    fn account(id: &str) -> Account {
        Account {
            id: id.to_string(),
            code: "1000".to_string(),
            name: "Cash".to_string(),
            account_type: AccountType::Asset,
            currency: "GBP".to_string(),
            minor_unit_exponent: 2,
            parent_id: None,
            created_at: "2026-12-05T00:00:00Z".to_string(),
            updated_at: "2026-12-05T00:00:00Z".to_string(),
        }
    }

    #[tokio::test]
    async fn create_account_inserts() {
        let repo = FakeAccountRepo::default();
        let input = CreateAccountInput {
            code: "1000".to_string(),
            name: "Cash".to_string(),
            account_type: AccountType::Asset,
            currency: "GBP".to_string(),
            minor_unit_exponent: 2,
            parent_id: None,
        };
        let a = create_account(&repo, input).await.expect("create");
        assert_eq!(a.code, "1000");
        assert_eq!(list_accounts(&repo).await.unwrap().len(), 1);
    }

    #[tokio::test]
    async fn create_account_rejects_empty_code() {
        let repo = FakeAccountRepo::default();
        let input = CreateAccountInput {
            code: "   ".to_string(),
            name: "Cash".to_string(),
            account_type: AccountType::Asset,
            currency: "GBP".to_string(),
            minor_unit_exponent: 2,
            parent_id: None,
        };
        assert!(create_account(&repo, input).await.is_err());
    }

    #[tokio::test]
    async fn update_account_changes_fields() {
        let repo = FakeAccountRepo::with(vec![account("a1")]);
        let input = UpdateAccountInput {
            id: "a1".to_string(),
            code: Some("1010".to_string()),
            name: None,
            account_type: None,
            currency: None,
            minor_unit_exponent: None,
            parent_id: None,
        };
        let u = update_account(&repo, input).await.expect("update");
        assert_eq!(u.code, "1010");
    }

    #[tokio::test]
    async fn update_account_unknown_errs() {
        let repo = FakeAccountRepo::default();
        let input = UpdateAccountInput {
            id: "missing".to_string(),
            code: None,
            name: None,
            account_type: None,
            currency: None,
            minor_unit_exponent: None,
            parent_id: None,
        };
        assert!(update_account(&repo, input).await.is_err());
    }

    #[tokio::test]
    async fn delete_account_removes() {
        let repo = FakeAccountRepo::with(vec![account("a1"), account("a2")]);
        delete_account(&repo, "a1").await.expect("delete");
        assert_eq!(list_accounts(&repo).await.unwrap().len(), 1);
    }

    #[tokio::test]
    async fn delete_account_unknown_errs() {
        let repo = FakeAccountRepo::default();
        assert!(delete_account(&repo, "missing").await.is_err());
    }
}
