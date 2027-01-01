//! Payment method use cases.
//!
//! Orchestrates the `PaymentMethodRepository` port. Business rules live here;
//! commands are thin adapters that call these functions.

use crate::application::ports::PaymentMethodRepository;
use crate::domain::payment_method::{
    CreatePaymentMethodInput, PaymentMethod, PaymentMethodType, UpdatePaymentMethodInput,
};
use crate::error::AppError;
use chrono::Utc;
use uuid::Uuid;

fn now() -> String {
    Utc::now().to_rfc3339()
}

/// Use case: create a payment method for a profile.
/// When `is_default` is set, all other defaults of the same type for the
/// profile are unset first so only one default per type exists.
pub async fn create_payment_method<R: PaymentMethodRepository>(
    repo: &R,
    input: CreatePaymentMethodInput,
) -> Result<PaymentMethod, AppError> {
    input.validate()?;
    let method_type = PaymentMethodType::from_str(&input.method_type)?;
    let is_default = input.is_default.unwrap_or(false);
    let is_active = input.is_active.unwrap_or(true);
    let id = Uuid::new_v4().to_string();
    let created = now();
    let method = PaymentMethod {
        id,
        name: input.name.trim().to_string(),
        method_type,
        is_active,
        is_default,
        profile_id: input.profile_id.clone(),
        created_at: created.clone(),
        updated_at: created,
    };
    if is_default {
        repo.unset_defaults_of_type(&input.profile_id, input.method_type.as_str(), "")
            .await?;
    }
    repo.insert(&method).await?;
    Ok(method)
}

/// Use case: fetch a single payment method by id.
pub async fn get_payment_method<R: PaymentMethodRepository>(
    repo: &R,
    id: &str,
) -> Result<Option<PaymentMethod>, AppError> {
    if id.trim().is_empty() {
        return Err(AppError::InvalidInput(
            "payment method id is required".to_string(),
        ));
    }
    repo.get(id).await
}

/// Use case: list all payment methods for a profile.
pub async fn list_payment_methods<R: PaymentMethodRepository>(
    repo: &R,
    profile_id: &str,
) -> Result<Vec<PaymentMethod>, AppError> {
    if profile_id.trim().is_empty() {
        return Err(AppError::InvalidInput("profile id is required".to_string()));
    }
    repo.list_all(profile_id).await
}

/// Use case: update a payment method (all provided fields replaced).
/// Re-establishes the one-default-per-type invariant when `is_default` or
/// `method_type` changes.
pub async fn update_payment_method<R: PaymentMethodRepository>(
    repo: &R,
    id: &str,
    input: UpdatePaymentMethodInput,
) -> Result<PaymentMethod, AppError> {
    let mut method = repo
        .get(id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("payment method not found: {id}")))?;
    if let Some(name) = input.name {
        if name.trim().is_empty() {
            return Err(AppError::InvalidInput(
                "payment method name is required".to_string(),
            ));
        }
        method.name = name.trim().to_string();
    }
    let mut new_type_str = method.method_type.as_str().to_string();
    if let Some(method_type) = input.method_type {
        let parsed = PaymentMethodType::from_str(&method_type)?;
        new_type_str = parsed.as_str().to_string();
        method.method_type = parsed;
    }
    if let Some(is_active) = input.is_active {
        method.is_active = is_active;
    }
    let mut is_default = method.is_default;
    if let Some(flag) = input.is_default {
        is_default = flag;
        method.is_default = flag;
    }
    method.updated_at = now();
    if is_default {
        repo.unset_defaults_of_type(&method.profile_id, &new_type_str, id)
            .await?;
    }
    repo.update(&method).await?;
    Ok(method)
}

/// Use case: delete a payment method by id.
pub async fn delete_payment_method<R: PaymentMethodRepository>(
    repo: &R,
    id: &str,
) -> Result<(), AppError> {
    if id.trim().is_empty() {
        return Err(AppError::InvalidInput(
            "payment method id is required".to_string(),
        ));
    }
    repo.delete(id).await
}

/// Use case: set a payment method as the default for its type (per profile).
/// Unsets all other defaults of the same type for the profile first.
pub async fn set_default_payment_method<R: PaymentMethodRepository>(
    repo: &R,
    id: &str,
) -> Result<PaymentMethod, AppError> {
    let method = repo
        .get(id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("payment method not found: {id}")))?;
    repo.unset_defaults_of_type(&method.profile_id, method.method_type.as_str(), id)
        .await?;
    let mut updated = method;
    updated.is_default = true;
    updated.updated_at = now();
    repo.update(&updated).await?;
    Ok(updated)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::payment_method::PaymentMethod;

    #[derive(Default, Clone)]
    struct FakePaymentMethodRepo {
        methods: std::sync::Arc<std::sync::Mutex<Vec<PaymentMethod>>>,
    }

    impl FakePaymentMethodRepo {
        fn with(methods: Vec<PaymentMethod>) -> Self {
            Self {
                methods: std::sync::Arc::new(std::sync::Mutex::new(methods)),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl PaymentMethodRepository for FakePaymentMethodRepo {
        async fn insert(&self, method: &PaymentMethod) -> Result<(), AppError> {
            let mut guard = self.methods.lock().unwrap();
            guard.push(method.clone());
            Ok(())
        }

        async fn get(&self, id: &str) -> Result<Option<PaymentMethod>, AppError> {
            Ok(self
                .methods
                .lock()
                .unwrap()
                .iter()
                .find(|m| m.id == id)
                .cloned())
        }

        async fn list_all(&self, profile_id: &str) -> Result<Vec<PaymentMethod>, AppError> {
            let guard = self.methods.lock().unwrap();
            Ok(guard
                .iter()
                .filter(|m| m.profile_id == profile_id)
                .cloned()
                .collect())
        }

        async fn update(&self, method: &PaymentMethod) -> Result<(), AppError> {
            let mut guard = self.methods.lock().unwrap();
            if let Some(pos) = guard.iter().position(|m| m.id == method.id) {
                guard[pos] = method.clone();
            }
            Ok(())
        }

        async fn delete(&self, id: &str) -> Result<(), AppError> {
            let mut guard = self.methods.lock().unwrap();
            guard.retain(|m| m.id != id);
            Ok(())
        }

        async fn unset_defaults_of_type(
            &self,
            profile_id: &str,
            method_type: &str,
            except_id: &str,
        ) -> Result<(), AppError> {
            let mut guard = self.methods.lock().unwrap();
            for m in guard.iter_mut() {
                if m.profile_id == profile_id
                    && m.method_type.as_str() == method_type
                    && m.id != except_id
                    && m.is_default
                {
                    m.is_default = false;
                    m.updated_at = now();
                }
            }
            Ok(())
        }
    }

    fn method(id: &str, profile_id: &str, method_type: &str, is_default: bool) -> PaymentMethod {
        PaymentMethod {
            id: id.to_string(),
            name: "Cash".to_string(),
            method_type: PaymentMethodType::from_str(method_type).unwrap(),
            is_active: true,
            is_default,
            profile_id: profile_id.to_string(),
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        }
    }

    fn create_input() -> CreatePaymentMethodInput {
        CreatePaymentMethodInput {
            name: "Cash register".to_string(),
            method_type: "cash".to_string(),
            is_active: Some(true),
            is_default: Some(false),
            profile_id: "user-1".to_string(),
        }
    }

    #[tokio::test]
    async fn create_payment_method_inserts_and_returns() {
        let repo = FakePaymentMethodRepo::default();
        let method = create_payment_method(&repo, create_input())
            .await
            .expect("create");
        assert_eq!(method.name, "Cash register");
        assert_eq!(method.profile_id, "user-1");
        assert!(!method.id.is_empty());
        let all = list_payment_methods(&repo, "user-1").await.expect("list");
        assert_eq!(all.len(), 1);
    }

    #[tokio::test]
    async fn create_payment_method_rejects_empty_name() {
        let repo = FakePaymentMethodRepo::default();
        let mut bad = create_input();
        bad.name = "   ".to_string();
        assert!(create_payment_method(&repo, bad).await.is_err());
    }

    #[tokio::test]
    async fn create_payment_method_rejects_bad_type() {
        let repo = FakePaymentMethodRepo::default();
        let mut bad = create_input();
        bad.method_type = "credit_card".to_string();
        assert!(create_payment_method(&repo, bad).await.is_err());
    }

    #[tokio::test]
    async fn create_default_unsets_other_defaults_of_same_type() {
        let repo = FakePaymentMethodRepo::with(vec![
            method("m1", "user-1", "cash", true),
            method("m2", "user-1", "cash", false),
        ]);
        let input = CreatePaymentMethodInput {
            name: "New cash".to_string(),
            method_type: "cash".to_string(),
            is_active: Some(true),
            is_default: Some(true),
            profile_id: "user-1".to_string(),
        };
        let _new = create_payment_method(&repo, input)
            .await
            .expect("create default");
        let all = list_payment_methods(&repo, "user-1").await.expect("list");
        let defaults: Vec<_> = all
            .iter()
            .filter(|m| m.method_type.as_str() == "cash" && m.is_default)
            .collect();
        assert_eq!(defaults.len(), 1);
        let m1 = all.iter().find(|m| m.id == "m1").unwrap();
        assert!(!m1.is_default);
    }

    #[tokio::test]
    async fn get_payment_method_returns_none_when_missing() {
        let repo = FakePaymentMethodRepo::default();
        assert!(get_payment_method(&repo, "nope")
            .await
            .expect("get")
            .is_none());
    }

    #[tokio::test]
    async fn update_payment_method_replaces_fields() {
        let repo = FakePaymentMethodRepo::with(vec![method("m1", "user-1", "cash", false)]);
        let input = UpdatePaymentMethodInput {
            name: Some("Renamed cash".to_string()),
            method_type: None,
            is_active: Some(false),
            is_default: None,
        };
        let updated = update_payment_method(&repo, "m1", input)
            .await
            .expect("update");
        assert_eq!(updated.name, "Renamed cash");
        assert!(!updated.is_active);
    }

    #[tokio::test]
    async fn update_payment_method_rejects_empty_name() {
        let repo = FakePaymentMethodRepo::with(vec![method("m1", "user-1", "cash", false)]);
        let input = UpdatePaymentMethodInput {
            name: Some("   ".to_string()),
            method_type: None,
            is_active: None,
            is_default: None,
        };
        assert!(update_payment_method(&repo, "m1", input).await.is_err());
    }

    #[tokio::test]
    async fn set_default_unsets_sibling_defaults() {
        let repo = FakePaymentMethodRepo::with(vec![
            method("m1", "user-1", "pos", true),
            method("m2", "user-1", "pos", false),
        ]);
        let updated = set_default_payment_method(&repo, "m2")
            .await
            .expect("set default");
        assert!(updated.is_default);
        let all = list_payment_methods(&repo, "user-1").await.expect("list");
        let m1 = all.iter().find(|m| m.id == "m1").unwrap();
        assert!(!m1.is_default);
        let defaults: Vec<_> = all.iter().filter(|m| m.is_default).collect();
        assert_eq!(defaults.len(), 1);
    }

    #[tokio::test]
    async fn delete_payment_method_removes() {
        let repo = FakePaymentMethodRepo::with(vec![method("m1", "user-1", "cash", false)]);
        delete_payment_method(&repo, "m1").await.expect("delete");
        let all = list_payment_methods(&repo, "user-1").await.expect("list");
        assert!(all.is_empty());
    }

    #[tokio::test]
    async fn list_payment_methods_scoped_by_profile() {
        let repo = FakePaymentMethodRepo::with(vec![
            method("m1", "user-1", "cash", false),
            method("m2", "user-2", "cash", false),
        ]);
        let got = list_payment_methods(&repo, "user-1").await.expect("list");
        assert_eq!(got.len(), 1);
        assert_eq!(got[0].profile_id, "user-1");
    }

    #[tokio::test]
    async fn list_payment_methods_rejects_empty_profile() {
        let repo = FakePaymentMethodRepo::default();
        assert!(list_payment_methods(&repo, "").await.is_err());
    }
}
