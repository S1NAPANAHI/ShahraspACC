use crate::error::AppError;
use crate::AppState;
use serde::{Deserialize, Serialize};
use sqlx::SqlitePool;
use tauri::State;

const KNOWN_MODULES: &[&str] = &[
    "chart_of_accounts",
    "calendar",
    "fiscal_periods",
    "entries",
    "trial",
    "profit_loss",
    "balance_sheet",
    "general_ledger",
    "ar_ap_aging",
    "cash_flow",
    "invoices",
    "documents",
    "contacts",
    "expenses",
    "cheques",
    "products",
];

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SetProfileModulesInput {
    pub profile_id: String,
    pub modules: Vec<String>,
}

#[tauri::command]
pub async fn set_profile_modules(
    state: State<'_, AppState>,
    input: SetProfileModulesInput,
) -> Result<(), AppError> {
    let pool = &state.pool;

    for m in &input.modules {
        if !KNOWN_MODULES.contains(&m.as_str()) {
            return Err(AppError::InvalidInput(format!("unknown module: {}", m)));
        }
    }

    let workspace_id: Option<String> =
        sqlx::query_scalar("SELECT workspace_id FROM users WHERE id = ?")
            .bind(&input.profile_id)
            .fetch_optional(pool)
            .await?;

    let workspace_id =
        workspace_id.ok_or_else(|| AppError::InvalidInput("profile not found".into()))?;

    let modules_json =
        serde_json::to_string(&input.modules).map_err(|e| AppError::InvalidInput(e.to_string()))?;

    sqlx::query("UPDATE workspaces SET modules_json = ? WHERE id = ?")
        .bind(&modules_json)
        .bind(&workspace_id)
        .execute(pool)
        .await?;

    Ok(())
}
