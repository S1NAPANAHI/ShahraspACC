use crate::application::payment_method::{
    create_payment_method as create_payment_method_uc,
    delete_payment_method as delete_payment_method_uc, get_payment_method as get_payment_method_uc,
    list_payment_methods as list_payment_methods_uc,
    set_default_payment_method as set_default_payment_method_uc,
    update_payment_method as update_payment_method_uc,
};
use crate::domain::payment_method::{
    CreatePaymentMethodInput, PaymentMethod, UpdatePaymentMethodInput,
};
use crate::error::AppError;
use crate::infrastructure::payment_method_repo::SqlitePaymentMethodRepo;
use crate::AppState;
use sqlx::SqlitePool;
use tauri::State;

async fn create_payment_method_inner(
    pool: &SqlitePool,
    input: CreatePaymentMethodInput,
) -> Result<PaymentMethod, AppError> {
    let repo = SqlitePaymentMethodRepo::new(pool.clone());
    create_payment_method_uc(&repo, input).await
}

async fn get_payment_method_inner(
    pool: &SqlitePool,
    id: &str,
) -> Result<Option<PaymentMethod>, AppError> {
    let repo = SqlitePaymentMethodRepo::new(pool.clone());
    get_payment_method_uc(&repo, id).await
}

async fn list_payment_methods_inner(
    pool: &SqlitePool,
    profile_id: &str,
) -> Result<Vec<PaymentMethod>, AppError> {
    let repo = SqlitePaymentMethodRepo::new(pool.clone());
    list_payment_methods_uc(&repo, profile_id).await
}

async fn update_payment_method_inner(
    pool: &SqlitePool,
    id: &str,
    input: UpdatePaymentMethodInput,
) -> Result<PaymentMethod, AppError> {
    let repo = SqlitePaymentMethodRepo::new(pool.clone());
    update_payment_method_uc(&repo, id, input).await
}

async fn delete_payment_method_inner(pool: &SqlitePool, id: &str) -> Result<(), AppError> {
    let repo = SqlitePaymentMethodRepo::new(pool.clone());
    delete_payment_method_uc(&repo, id).await
}

async fn set_default_payment_method_inner(
    pool: &SqlitePool,
    id: &str,
) -> Result<PaymentMethod, AppError> {
    let repo = SqlitePaymentMethodRepo::new(pool.clone());
    set_default_payment_method_uc(&repo, id).await
}

/// Create a payment method for a profile.
#[tauri::command]
pub async fn create_payment_method(
    state: State<'_, AppState>,
    input: CreatePaymentMethodInput,
) -> Result<PaymentMethod, AppError> {
    create_payment_method_inner(&state.pool, input).await
}

/// Fetch a single payment method by id.
#[tauri::command]
pub async fn get_payment_method(
    state: State<'_, AppState>,
    id: String,
) -> Result<Option<PaymentMethod>, AppError> {
    get_payment_method_inner(&state.pool, &id).await
}

/// List all payment methods for a profile.
#[tauri::command]
pub async fn list_payment_methods(
    state: State<'_, AppState>,
    profile_id: String,
) -> Result<Vec<PaymentMethod>, AppError> {
    list_payment_methods_inner(&state.pool, &profile_id).await
}

/// Update a payment method by id (all provided fields replaced).
#[tauri::command]
pub async fn update_payment_method(
    state: State<'_, AppState>,
    id: String,
    input: UpdatePaymentMethodInput,
) -> Result<PaymentMethod, AppError> {
    update_payment_method_inner(&state.pool, &id, input).await
}

/// Delete a payment method by id.
#[tauri::command]
pub async fn delete_payment_method(state: State<'_, AppState>, id: String) -> Result<(), AppError> {
    delete_payment_method_inner(&state.pool, &id).await
}

/// Set a payment method as the default for its type (per profile).
#[tauri::command]
pub async fn set_default_payment_method(
    state: State<'_, AppState>,
    id: String,
) -> Result<PaymentMethod, AppError> {
    set_default_payment_method_inner(&state.pool, &id).await
}

#[cfg(test)]
mod tests {
    use super::*;
    use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};
    use std::path::PathBuf;
    use uuid::Uuid;

    async fn test_pool() -> (AppState, PathBuf) {
        let db_path =
            std::env::temp_dir().join(format!("ledger_payment_method_test_{}.db", Uuid::new_v4()));
        let options = SqliteConnectOptions::new()
            .filename(&db_path)
            .create_if_missing(true);
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .connect_with(options)
            .await
            .expect("connect to test db");
        sqlx::migrate!("./migrations")
            .run(&pool)
            .await
            .expect("run migrations");
        (
            AppState {
                pool,
                seed_lock: Default::default(),
                db_path: db_path.clone(),
            },
            db_path,
        )
    }

    async fn seed_profile(pool: &sqlx::sqlite::SqlitePool) {
        let _ =
            sqlx::query("INSERT OR IGNORE INTO users (id, phone, full_name) VALUES (?1, ?2, ?3)")
                .bind("user-1")
                .bind("+989120000000")
                .bind("Test User 1")
                .execute(pool)
                .await;
    }

    #[tokio::test]
    async fn create_and_list_payment_methods_round_trip() {
        let (state, _) = test_pool().await;
        seed_profile(&state.pool).await;
        let created = create_payment_method_inner(
            &state.pool,
            CreatePaymentMethodInput {
                name: "Cash register".to_string(),
                method_type: "cash".to_string(),
                is_active: Some(true),
                is_default: Some(true),
                profile_id: "user-1".to_string(),
            },
        )
        .await
        .expect("create");
        assert!(!created.id.is_empty());
        assert_eq!(created.name, "Cash register");
        assert!(created.is_default);

        let listed = list_payment_methods_inner(&state.pool, "user-1")
            .await
            .expect("list");
        assert_eq!(listed.len(), 1);
        assert_eq!(listed[0].id, created.id);
    }

    #[tokio::test]
    async fn create_payment_method_rejects_empty_name() {
        let (state, _) = test_pool().await;
        let result = create_payment_method_inner(
            &state.pool,
            CreatePaymentMethodInput {
                name: "   ".to_string(),
                method_type: "cash".to_string(),
                is_active: Some(true),
                is_default: Some(false),
                profile_id: "user-1".to_string(),
            },
        )
        .await;
        assert!(result.is_err());
    }

    #[tokio::test]
    async fn set_default_unsets_siblings() {
        let (state, _) = test_pool().await;
        seed_profile(&state.pool).await;
        let m1 = create_payment_method_inner(
            &state.pool,
            CreatePaymentMethodInput {
                name: "POS 1".to_string(),
                method_type: "pos".to_string(),
                is_active: Some(true),
                is_default: Some(true),
                profile_id: "user-1".to_string(),
            },
        )
        .await
        .expect("create m1");
        let m2 = create_payment_method_inner(
            &state.pool,
            CreatePaymentMethodInput {
                name: "POS 2".to_string(),
                method_type: "pos".to_string(),
                is_active: Some(true),
                is_default: Some(false),
                profile_id: "user-1".to_string(),
            },
        )
        .await
        .expect("create m2");
        let updated = set_default_payment_method_inner(&state.pool, &m2.id)
            .await
            .expect("set default");
        assert!(updated.is_default);
        let listed = list_payment_methods_inner(&state.pool, "user-1")
            .await
            .expect("list");
        let defaults: Vec<_> = listed.iter().filter(|m| m.is_default).collect();
        assert_eq!(defaults.len(), 1);
        assert_eq!(defaults[0].id, m2.id);
        let m1_after = listed.iter().find(|m| m.id == m1.id).unwrap();
        assert!(!m1_after.is_default);
    }

    #[tokio::test]
    async fn get_payment_method_returns_none_when_missing() {
        let (state, _) = test_pool().await;
        let got = get_payment_method_inner(&state.pool, "nope")
            .await
            .expect("get");
        assert!(got.is_none());
    }

    #[tokio::test]
    async fn update_and_delete_payment_method() {
        let (state, _) = test_pool().await;
        seed_profile(&state.pool).await;
        let created = create_payment_method_inner(
            &state.pool,
            CreatePaymentMethodInput {
                name: "Old name".to_string(),
                method_type: "cash".to_string(),
                is_active: Some(true),
                is_default: Some(false),
                profile_id: "user-1".to_string(),
            },
        )
        .await
        .expect("create");
        let updated = update_payment_method_inner(
            &state.pool,
            &created.id,
            UpdatePaymentMethodInput {
                name: Some("New name".to_string()),
                method_type: None,
                is_active: Some(false),
                is_default: None,
            },
        )
        .await
        .expect("update");
        assert_eq!(updated.name, "New name");
        assert!(!updated.is_active);
        delete_payment_method_inner(&state.pool, &created.id)
            .await
            .expect("delete");
        let listed = list_payment_methods_inner(&state.pool, "user-1")
            .await
            .expect("list");
        assert!(listed.is_empty());
    }

    #[tokio::test]
    async fn only_one_default_per_type_per_profile() {
        let (state, _) = test_pool().await;
        seed_profile(&state.pool).await;
        let _ = create_payment_method_inner(
            &state.pool,
            CreatePaymentMethodInput {
                name: "Cash A".to_string(),
                method_type: "cash".to_string(),
                is_active: Some(true),
                is_default: Some(true),
                profile_id: "user-1".to_string(),
            },
        )
        .await
        .expect("create cash A");
        let _ = create_payment_method_inner(
            &state.pool,
            CreatePaymentMethodInput {
                name: "Cash B".to_string(),
                method_type: "cash".to_string(),
                is_active: Some(true),
                is_default: Some(true),
                profile_id: "user-1".to_string(),
            },
        )
        .await
        .expect("create cash B");
        let listed = list_payment_methods_inner(&state.pool, "user-1")
            .await
            .expect("list");
        let cash_defaults: Vec<_> = listed
            .iter()
            .filter(|m| m.method_type.as_str() == "cash" && m.is_default)
            .collect();
        assert_eq!(cash_defaults.len(), 1);
    }

    #[tokio::test]
    async fn different_types_can_each_have_a_default() {
        let (state, _) = test_pool().await;
        seed_profile(&state.pool).await;
        let _ = create_payment_method_inner(
            &state.pool,
            CreatePaymentMethodInput {
                name: "Cash default".to_string(),
                method_type: "cash".to_string(),
                is_active: Some(true),
                is_default: Some(true),
                profile_id: "user-1".to_string(),
            },
        )
        .await
        .expect("create cash");
        let _ = create_payment_method_inner(
            &state.pool,
            CreatePaymentMethodInput {
                name: "POS default".to_string(),
                method_type: "pos".to_string(),
                is_active: Some(true),
                is_default: Some(true),
                profile_id: "user-1".to_string(),
            },
        )
        .await
        .expect("create pos");
        let listed = list_payment_methods_inner(&state.pool, "user-1")
            .await
            .expect("list");
        let defaults: Vec<_> = listed.iter().filter(|m| m.is_default).collect();
        assert_eq!(defaults.len(), 2);
    }
}
