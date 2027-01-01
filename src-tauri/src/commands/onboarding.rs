use argon2::{
    password_hash::phc::PasswordHash,
    password_hash::{PasswordHasher, PasswordVerifier},
    Argon2,
};
use chrono::{Datelike, Duration, NaiveDate, NaiveDateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::SqliteConnection;
use sqlx::SqlitePool;
use tauri::State;
use uuid::Uuid;

use crate::application::fiscal_period::open_period as open_period_uc;
use crate::error::AppError;
use crate::infrastructure::fiscal_period_repo::SqliteFiscalPeriodRepo;
use crate::AppState;

/// COA Template mapping to module sets
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CoaTemplate {
    pub id: String,
    pub label: String,
    pub description: String,
    pub modules: Vec<String>,
}

fn get_coa_templates() -> Vec<CoaTemplate> {
    vec![
        CoaTemplate {
            id: "minimal".to_string(),
            label: "حداقل (Minimal)".to_string(),
            description: "مودول‌های پایه: دفتر giornall، دفتر کل، تراز آزمایشی. مناسب کسبوکارهای بسیار کوچک.".to_string(),
            modules: vec!["journal".to_string(), "ledger".to_string(), "trial_balance".to_string()],
        },
        CoaTemplate {
            id: "standard".to_string(),
            label: "استاندارد (Standard)".to_string(),
            description: "مودول‌های پیشرفته: انبار، خرید، فروش، چک/سند، گزارش‌های مالی. مناسب کسبوکارهای متوسط.".to_string(),
            modules: vec![
                "journal".to_string(),
                "ledger".to_string(),
                "trial_balance".to_string(),
                "inventory".to_string(),
                "purchase".to_string(),
                "sales".to_string(),
                "checks".to_string(),
                "financial_reports".to_string(),
            ],
        },
        CoaTemplate {
            id: "full".to_string(),
            label: "کامل (Full)".to_string(),
            description: "همه مودول‌ها: حسابداری هزینه، بودجه، پروجکشن، چند شعبه، API. مناسب سازمان‌ها.".to_string(),
            modules: vec![
                "journal".to_string(),
                "ledger".to_string(),
                "trial_balance".to_string(),
                "inventory".to_string(),
                "purchase".to_string(),
                "sales".to_string(),
                "checks".to_string(),
                "financial_reports".to_string(),
                "cost_accounting".to_string(),
                "budgeting".to_string(),
                "multi_branch".to_string(),
                "api".to_string(),
            ],
        },
    ]
}

fn get_modules_for_template(template_id: &str) -> Vec<String> {
    get_coa_templates()
        .into_iter()
        .find(|t| t.id == template_id)
        .map(|t| t.modules)
        .unwrap_or_else(|| get_coa_templates()[1].modules.clone()) // default to standard
}

/// Compute the fiscal period `[start, end]` (inclusive, `YYYY-MM-DD`) that
/// contains today, given a `fiscal_year_start` of `MM-DD` (e.g. `"03-21"`).
///
/// If today is on/after this year's fiscal start, the period started this
/// year; otherwise it started last year. The end is 364 days after start
/// (a 365-day fiscal year). The `open_period` use case validates `start <= end`
/// and the `YYYY-MM-DD` format, so no domain import is needed here.
fn fiscal_period_dates(fiscal_year_start: &str) -> Result<(String, String), AppError> {
    let (month_str, day_str) = fiscal_year_start
        .split_once('-')
        .ok_or_else(|| AppError::InvalidInput("fiscal_year_start must be MM-DD".to_string()))?;
    let month: u32 = month_str.parse().map_err(|_| {
        AppError::InvalidInput("fiscal_year_start month must be numeric".to_string())
    })?;
    let day: u32 = day_str
        .parse()
        .map_err(|_| AppError::InvalidInput("fiscal_year_start day must be numeric".to_string()))?;
    let today = Utc::now().date_naive();
    let this_year_start = NaiveDate::from_ymd_opt(today.year(), month, day)
        .ok_or_else(|| AppError::InvalidInput("invalid fiscal_year_start date".to_string()))?;
    let start = if today >= this_year_start {
        this_year_start
    } else {
        NaiveDate::from_ymd_opt(today.year() - 1, month, day)
            .ok_or_else(|| AppError::InvalidInput("invalid fiscal_year_start date".to_string()))?
    };
    let end = start
        .checked_add_signed(Duration::days(364))
        .ok_or_else(|| AppError::InvalidInput("cannot compute fiscal period end".to_string()))?;
    Ok((
        start.format("%Y-%m-%d").to_string(),
        end.format("%Y-%m-%d").to_string(),
    ))
}

/// Profile returned for the frontend
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OnboardingProfile {
    pub id: String,
    pub username: String,
    pub business_name: String,
    pub currency: String,
    pub fiscal_year_start: String,
    pub coa_template: String,
    pub modules: Vec<String>,
    pub is_dev_mode: bool,
}

/// Hash password using Argon2id
fn hash_password(password: &str) -> Result<String, AppError> {
    let argon2 = Argon2::default(); // Argon2id v19 with default params (m=19456, t=2, p=1)
    let password_hash = argon2
        .hash_password(password.as_bytes())
        .map_err(|e| AppError::InvalidInput(format!("Password hashing failed: {}", e)))?
        .to_string();
    Ok(password_hash)
}

/// Verify password against Argon2 hash
fn verify_password(password: &str, hash: &str) -> Result<bool, AppError> {
    let parsed_hash = PasswordHash::new(hash)
        .map_err(|e| AppError::InvalidInput(format!("Invalid password hash: {}", e)))?;
    let argon2 = Argon2::default();
    Ok(argon2
        .verify_password(password.as_bytes(), &parsed_hash)
        .is_ok())
}

#[allow(clippy::explicit_auto_deref)]
#[allow(clippy::too_many_arguments)]
pub async fn complete_setup_inner(
    pool: &SqlitePool,
    business_name: String,
    currency: String,
    fiscal_year_start: String,
    coa_template: String,
    username: String,
    password: String,
    security_answers: Option<serde_json::Value>,
) -> Result<OnboardingProfile, AppError> {
    // Minimum password length
    if password.len() < 8 {
        return Err(AppError::InvalidInput(
            "Password must be at least 8 characters long".to_string(),
        ));
    }

    // Hash password
    let password_hash = hash_password(&password)?;

    // Hash security answers if provided
    let security_questions_json = if let Some(answers) = security_answers {
        let mut hashed_answers = serde_json::Map::new();
        if let Some(obj) = answers.as_object() {
            for (key, value) in obj {
                if let Some(answer_str) = value.as_str() {
                    let hashed = hash_password(answer_str)?;
                    hashed_answers.insert(key.clone(), serde_json::Value::String(hashed));
                }
            }
        }
        serde_json::to_string(&hashed_answers).unwrap_or_else(|_| "{}".to_string())
    } else {
        "{}".to_string()
    };

    let user_id = Uuid::new_v4().to_string();
    let workspace_id = Uuid::new_v4().to_string();
    let modules = get_modules_for_template(&coa_template);
    // users.phone is NOT NULL; generate a unique placeholder.
    let phone = format!("+98912{}", Uuid::new_v4().to_string()[..6].replace('-', ""));
    let profile_json = serde_json::to_string(&serde_json::json!({
        "business_name": business_name,
        "currency": currency,
        "fiscal_year_start": fiscal_year_start,
        "coa_template": coa_template,
        "modules": modules,
    }))
    .unwrap();

    let mut tx = pool.begin().await.map_err(AppError::from)?;

    // Reject duplicate username within the transaction.
    let dup: Option<(String,)> = sqlx::query_as("SELECT id FROM users WHERE username = ?")
        .bind(&username)
        .fetch_optional(&mut *tx)
        .await?;
    if dup.is_some() {
        tx.rollback().await.ok();
        return Err(AppError::InvalidInput(
            "Username already exists".to_string(),
        ));
    }

    // Create user first: users.workspace_id is a nullable plain column, so this
    // is safe before the workspace exists.
    sqlx::query(
        r#"
        INSERT INTO users (id, phone, username, password_hash, business_name, security_questions_json, is_dev_mode, workspace_id, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, 0, NULL, datetime('now'), datetime('now'))
        "#,
    )
    .bind(&user_id)
    .bind(&phone)
    .bind(&username)
    .bind(&password_hash)
    .bind(&business_name)
    .bind(&security_questions_json)
    .execute(&mut *tx)
    .await?;

    // Create workspace: user_id FK is satisfied by the user inserted above.
    sqlx::query(
        r#"
        INSERT INTO workspaces (id, user_id, business_name, currency, fiscal_year_start, coa_template, modules_json, profile_json, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
        "#,
    )
    .bind(&workspace_id)
    .bind(&user_id)
    .bind(&business_name)
    .bind(&currency)
    .bind(&fiscal_year_start)
    .bind(&coa_template)
    .bind(serde_json::to_string(&modules).unwrap())
    .bind(&profile_json)
    .execute(&mut *tx)
    .await?;

    // Link the user to the workspace.
    sqlx::query("UPDATE users SET workspace_id = ? WHERE id = ?")
        .bind(&workspace_id)
        .bind(&user_id)
        .execute(&mut *tx)
        .await?;

    // Create default chart of accounts based on template
    create_default_coa_conn(&mut *tx, &currency, &modules).await?;

    // Seed default document numbering sequence for "document" type
    sqlx::query(
        r#"
        INSERT OR IGNORE INTO document_number_sequences
        (id, document_type, period_key, pattern, last_value, prefix, digits, reset_policy, is_active, manual_override_allowed, created_at, updated_at)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, datetime('now'), datetime('now'))
        "#,
    )
    .bind(Uuid::new_v4().to_string())
    .bind("document")
    .bind("never")
    .bind("DOC-{seq:06}")
    .bind(0i64)
    .bind("DOC-")
    .bind(6i64)
    .bind("never")
    .bind(1i64)
    .bind(0i64)
    .execute(&mut *tx)
    .await?;

    // Auto-create the current fiscal period inside the transaction.
    let (start_date, end_date) = fiscal_period_dates(&fiscal_year_start)?;
    sqlx::query("UPDATE fiscal_periods SET is_current=0, updated_at=datetime('now') WHERE profile_id=? AND is_current=1")
        .bind(&workspace_id)
        .execute(&mut *tx)
        .await?;
    sqlx::query(
        r#"
        INSERT OR REPLACE INTO fiscal_periods (id, profile_id, start_date, end_date, is_current, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, 1, 'open', datetime('now'), datetime('now'))
        "#,
    )
    .bind(Uuid::new_v4().to_string())
    .bind(&workspace_id)
    .bind(&start_date)
    .bind(&end_date)
    .execute(&mut *tx)
    .await?;

    tx.commit().await.map_err(AppError::from)?;

    Ok(OnboardingProfile {
        id: user_id,
        username,
        business_name,
        currency,
        fiscal_year_start,
        coa_template,
        modules,
        is_dev_mode: false,
    })
}

/// Complete setup: create workspace, user, COA, sequence, and fiscal period atomically.
#[tauri::command]
#[allow(clippy::too_many_arguments)]
pub async fn onboarding_complete_setup(
    state: State<'_, AppState>,
    business_name: String,
    currency: String,
    fiscal_year_start: String,
    coa_template: String,
    username: String,
    password: String,
    security_answers: Option<serde_json::Value>,
) -> Result<serde_json::Value, AppError> {
    let pool = &state.pool;
    let profile = complete_setup_inner(
        pool,
        business_name,
        currency,
        fiscal_year_start,
        coa_template,
        username,
        password,
        security_answers,
    )
    .await?;
    Ok(serde_json::to_value(profile).unwrap())
}

#[allow(clippy::too_many_arguments)]
async fn insert_default_account(
    conn: &mut SqliteConnection,
    id: &str,
    code: &str,
    name: &str,
    account_type: &str,
    currency: &str,
    minor_unit_exponent: i64,
    parent_id: Option<&str>,
    is_postable: bool,
) -> Result<(), AppError> {
    sqlx::query(
        "INSERT OR IGNORE INTO accounts (id, code, name, type, currency, minor_unit_exponent, parent_id, is_postable, created_at, updated_at) \
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, datetime('now'), datetime('now'))",
    )
    .bind(id)
    .bind(code)
    .bind(name)
    .bind(account_type)
    .bind(currency)
    .bind(minor_unit_exponent)
    .bind(parent_id)
    .bind(is_postable)
    .execute(conn)
    .await?;
    Ok(())
}

/// Create default chart of accounts for the workspace
///
/// Inserts the Iranian COA hierarchy group -> kol -> moein so every child
/// has its parent already present. All inserts use `INSERT OR IGNORE` so
/// re-running (or running after migration 019, which seeds the same base
/// template with deterministic IDs) is idempotent.
async fn create_default_coa(
    pool: &SqlitePool,
    currency: &str,
    modules: &[String],
) -> Result<(), AppError> {
    let mut conn = pool.acquire().await.map_err(AppError::from)?;
    create_default_coa_conn(&mut conn, currency, modules).await
}

async fn create_default_coa_conn(
    conn: &mut SqliteConnection,
    currency: &str,
    modules: &[String],
) -> Result<(), AppError> {
    let irr_exponent: i64 = 2;

    // Group accounts (1-digit): is_postable=0 (rollups), parent_id = NULL
    let groups = &[
        (
            "00000000-0000-0000-0000-000000000001",
            "1",
            "دارایی‌های جاری",
            "asset",
            2,
            None,
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000002",
            "2",
            "دارایی‌های غیرجاری",
            "asset",
            2,
            None,
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000003",
            "3",
            "بدهی‌های جاری",
            "liability",
            2,
            None,
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000004",
            "4",
            "بدهی‌های غیرجاری",
            "liability",
            2,
            None,
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000005",
            "5",
            "حقوق مالکانه",
            "equity",
            2,
            None,
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000006",
            "6",
            "درآمدها",
            "revenue",
            2,
            None,
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000007",
            "7",
            "بهای تمام‌شده",
            "expense",
            2,
            None,
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000008",
            "8",
            "هزینه‌ها",
            "expense",
            2,
            None,
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000009",
            "9",
            "سایر درآمدها و هزینه‌ها",
            "expense",
            2,
            None,
            false,
        ),
    ];

    // Kol accounts (2-digit): is_postable=0 (rollups), parent = group
    let kols = &[
        (
            "00000000-0000-0000-0000-000000000011",
            "11",
            "موجودی نقد و معادل نقد",
            "asset",
            2,
            Some("00000000-0000-0000-0000-000000000001"),
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000012",
            "12",
            "دریافات کوتاه‌مدت",
            "asset",
            2,
            Some("00000000-0000-0000-0000-000000000001"),
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000013",
            "13",
            "موجودی انبار",
            "asset",
            2,
            Some("00000000-0000-0000-0000-000000000001"),
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000021",
            "21",
            "بدهی‌های کوتاه‌مدت تجاری",
            "liability",
            2,
            Some("00000000-0000-0000-0000-000000000003"),
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000031",
            "31",
            "سرمایه",
            "equity",
            2,
            Some("00000000-0000-0000-0000-000000000005"),
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000041",
            "41",
            "درآمده‌ها",
            "revenue",
            2,
            Some("00000000-0000-0000-0000-000000000006"),
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000051",
            "51",
            "بهای تمام‌شده کالای فروخته شده",
            "expense",
            2,
            Some("00000000-0000-0000-0000-000000000007"),
            false,
        ),
        (
            "00000000-0000-0000-0000-000000000052",
            "52",
            "پردازشات کارکنان",
            "expense",
            2,
            Some("00000000-0000-0000-0000-000000000008"),
            false,
        ),
    ];

    // Moein accounts (4-digit): is_postable=1 (postable), parent = kol
    let moeins = &[
        (
            "00000000-0000-0000-0000-000000000111",
            "1110",
            "نقدینگی",
            "asset",
            2,
            Some("00000000-0000-0000-0000-000000000011"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000112",
            "1120",
            "بانک",
            "asset",
            2,
            Some("00000000-0000-0000-0000-000000000011"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000113",
            "1130",
            "صندوق",
            "asset",
            2,
            Some("00000000-0000-0000-0000-000000000011"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000121",
            "1210",
            "حساب‌های دریافتنی تجاری",
            "asset",
            2,
            Some("00000000-0000-0000-0000-000000000012"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000122",
            "1220",
            "حساب‌های دریافتنی غیرتجاری",
            "asset",
            2,
            Some("00000000-0000-0000-0000-000000000012"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000131",
            "1310",
            "موجودی کالا",
            "asset",
            2,
            Some("00000000-0000-0000-0000-000000000013"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000151",
            "1510",
            "ماشین‌آلات و تجهیزات",
            "asset",
            2,
            Some("00000000-0000-0000-0000-000000000002"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000152",
            "1520",
            "وسایل نقلیه",
            "asset",
            2,
            Some("00000000-0000-0000-0000-000000000002"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000153",
            "1530",
            "مبلمان و ادارات",
            "asset",
            2,
            Some("00000000-0000-0000-0000-000000000002"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000211",
            "2110",
            "حساب‌های پرداختنی تجاری",
            "liability",
            2,
            Some("00000000-0000-0000-0000-000000000021"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000212",
            "2120",
            "حساب‌های پرداختنی غیرتجاری",
            "liability",
            2,
            Some("00000000-0000-0000-0000-000000000021"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000221",
            "2210",
            "وام‌های کوتاه‌مدت",
            "liability",
            2,
            Some("00000000-0000-0000-0000-000000000021"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000231",
            "2310",
            "حقوق و دستمزد بهای پرداختی",
            "liability",
            2,
            Some("00000000-0000-0000-0000-000000000021"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000241",
            "2410",
            "مالیات بر ارزش افزوده بهای پرداختی",
            "liability",
            2,
            Some("00000000-0000-0000-0000-000000000021"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000311",
            "3110",
            "سرمایه",
            "equity",
            2,
            Some("00000000-0000-0000-0000-000000000031"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000321",
            "3210",
            "سود انباشته",
            "equity",
            2,
            Some("00000000-0000-0000-0000-000000000031"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000411",
            "4110",
            "درآمد از فروش کالا",
            "revenue",
            2,
            Some("00000000-0000-0000-0000-000000000041"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000412",
            "4120",
            "درآمد از ارائه خدمات",
            "revenue",
            2,
            Some("00000000-0000-0000-0000-000000000041"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000511",
            "5110",
            "بهای تمام شده کالای فروخته شده",
            "expense",
            2,
            Some("00000000-0000-0000-0000-000000000051"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000521",
            "5210",
            "حقوق و دستمزد",
            "expense",
            2,
            Some("00000000-0000-0000-0000-000000000052"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000522",
            "5220",
            "اجاره",
            "expense",
            2,
            Some("00000000-0000-0000-0000-000000000052"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000523",
            "5230",
            "آب، برق، گاز",
            "expense",
            2,
            Some("00000000-0000-0000-0000-000000000052"),
            true,
        ),
        (
            "00000000-0000-0000-0000-000000000524",
            "5240",
            "مصرفات اداری",
            "expense",
            2,
            Some("00000000-0000-0000-0000-000000000052"),
            true,
        ),
    ];

    for (id, code, name, acc_type, _exponent, parent_id, is_postable) in groups {
        insert_default_account(
            conn,
            id,
            code,
            name,
            acc_type,
            currency,
            irr_exponent,
            *parent_id,
            *is_postable,
        )
        .await?;
    }
    for (id, code, name, acc_type, _exponent, parent_id, is_postable) in kols {
        insert_default_account(
            conn,
            id,
            code,
            name,
            acc_type,
            currency,
            irr_exponent,
            *parent_id,
            *is_postable,
        )
        .await?;
    }
    for (id, code, name, acc_type, _exponent, parent_id, is_postable) in moeins {
        insert_default_account(
            conn,
            id,
            code,
            name,
            acc_type,
            currency,
            irr_exponent,
            *parent_id,
            *is_postable,
        )
        .await?;
    }

    // Add inventory accounts if inventory module is enabled
    if modules.iter().any(|m| m == "inventory") {
        let inventory_accounts = &[
            (
                "00000000-0000-0000-0000-000000000132",
                "1320",
                "کالای در انتقال",
                "asset",
                Some("00000000-0000-0000-0000-000000000013"),
            ),
            (
                "00000000-0000-0000-0000-000000000133",
                "1330",
                "موجودی کالا در انبار",
                "asset",
                Some("00000000-0000-0000-0000-000000000013"),
            ),
        ];
        for (id, code, name, acc_type, parent_id) in inventory_accounts {
            insert_default_account(
                conn,
                id,
                code,
                name,
                acc_type,
                currency,
                irr_exponent,
                *parent_id,
                true,
            )
            .await?;
        }
    }

    // Add checks accounts if checks module is enabled
    if modules.iter().any(|m| m == "checks") {
        let checks_accounts = &[
            (
                "00000000-0000-0000-0000-000000000114",
                "1140",
                "چک‌های دریافتی",
                "asset",
                Some("00000000-0000-0000-0000-000000000011"),
            ),
            (
                "00000000-0000-0000-0000-000000000213",
                "2130",
                "چک‌های پرداختی",
                "liability",
                Some("00000000-0000-0000-0000-000000000021"),
            ),
        ];
        for (id, code, name, acc_type, parent_id) in checks_accounts {
            insert_default_account(
                conn,
                id,
                code,
                name,
                acc_type,
                currency,
                irr_exponent,
                *parent_id,
                true,
            )
            .await?;
        }
    }

    // Add multi-currency accounts if multi_currency or api module is enabled
    if modules.iter().any(|m| m == "multi_currency" || m == "api") {
        let fx_accounts = &[
            (
                "00000000-0000-0000-0000-000000000115",
                "1150",
                "ارز خارجی",
                "asset",
                Some("00000000-0000-0000-0000-000000000011"),
            ),
            (
                "00000000-0000-0000-0000-000000000421",
                "4210",
                "سود اختلاف ارز",
                "revenue",
                Some("00000000-0000-0000-0000-000000000041"),
            ),
            (
                "00000000-0000-0000-0000-000000000531",
                "5310",
                "زیان اختلاف ارز",
                "expense",
                Some("00000000-0000-0000-0000-000000000051"),
            ),
        ];
        for (id, code, name, acc_type, parent_id) in fx_accounts {
            insert_default_account(
                conn,
                id,
                code,
                name,
                acc_type,
                currency,
                irr_exponent,
                *parent_id,
                true,
            )
            .await?;
        }
    }

    Ok(())
}

/// Retired: onboarding_create_user is replaced by the atomic onboarding_complete_setup.
/// The legacy command is kept registered (no lib.rs change) but returns an error so
/// the broken separate create_user path cannot be used.
#[tauri::command]
pub async fn onboarding_create_user(
    _state: State<'_, AppState>,
    _workspace_id: String,
    _username: String,
    _password: String,
    _business_name: String,
    _security_answers: Option<serde_json::Value>,
) -> Result<serde_json::Value, AppError> {
    Err(AppError::InvalidInput(
        "onboarding_create_user is retired; use onboarding_complete_setup".to_string(),
    ))
}

/// Dev login: create dev user with all modules
#[tauri::command]
pub async fn onboarding_dev_login(
    state: State<'_, AppState>,
    business_name: String,
) -> Result<serde_json::Value, AppError> {
    let pool = &state.pool;
    let workspace_id = Uuid::new_v4().to_string();
    let user_id = Uuid::new_v4().to_string();

    // Use full template for dev mode
    let modules = get_modules_for_template("full");

    // Create workspace
    sqlx::query(
        r#"
        INSERT INTO workspaces (id, business_name, currency, fiscal_year_start, coa_template, modules_json, created_at, updated_at)
        VALUES (?, ?, 'RIAL', '03-21', 'full', ?, datetime('now'), datetime('now'))
        "#,
    )
    .bind(&workspace_id)
    .bind(&business_name)
    .bind(serde_json::to_string(&modules).unwrap())
    .execute(pool)
    .await?;

    // Create default COA
    create_default_coa(pool, "RIAL", &modules).await?;

    // Create dev user (no password needed)
    sqlx::query(
        r#"
        INSERT INTO users (id, workspace_id, username, password_hash, business_name, is_dev_mode, created_at, updated_at)
        VALUES (?, ?, 'dev', '', ?, 1, datetime('now'), datetime('now'))
        "#,
    )
    .bind(&user_id)
    .bind(&workspace_id)
    .bind(&business_name)
    .execute(pool)
    .await?;

    let profile = OnboardingProfile {
        id: user_id,
        username: "dev".to_string(),
        business_name,
        currency: "RIAL".to_string(),
        fiscal_year_start: "03-21".to_string(),
        coa_template: "full".to_string(),
        modules,
        is_dev_mode: true,
    };

    Ok(serde_json::json!({
        "profile": profile,
        "token": format!("dev-token-{}", Uuid::new_v4().to_string())
    }))
}

/// Get user profile
#[tauri::command]
pub async fn onboarding_get_profile(
    state: State<'_, AppState>,
    profile_id: Option<String>,
) -> Result<Option<serde_json::Value>, AppError> {
    let pool = &state.pool;

    let user_row: Option<(String, String, String, String, String, i64)> = if let Some(id) =
        profile_id
    {
        sqlx::query_as(
            "SELECT id, username, password_hash, business_name, workspace_id, is_dev_mode FROM users WHERE id = ?"
        )
        .bind(&id)
        .fetch_optional(pool)
        .await?
    } else {
        // Get the first user (single-user app)
        sqlx::query_as(
            "SELECT id, username, password_hash, business_name, workspace_id, is_dev_mode FROM users LIMIT 1"
        )
        .fetch_optional(pool)
        .await?
    };

    match user_row {
        Some((user_id, username, _password_hash, business_name, workspace_id, is_dev_mode)) => {
            let workspace: (String, String, String, String, String) = sqlx::query_as(
                "SELECT business_name, currency, fiscal_year_start, coa_template, modules_json FROM workspaces WHERE id = ?"
            )
            .bind(&workspace_id)
            .fetch_one(pool)
            .await?;

            let modules: Vec<String> = serde_json::from_str(&workspace.4).unwrap_or_default();

            let profile = OnboardingProfile {
                id: user_id,
                username,
                business_name,
                currency: workspace.1,
                fiscal_year_start: workspace.2,
                coa_template: workspace.3,
                modules,
                is_dev_mode: is_dev_mode != 0,
            };

            Ok(Some(serde_json::to_value(profile).unwrap()))
        }
        None => Ok(None),
    }
}

/// Verify user login credentials and return the profile plus a session token.
///
/// Extracted from the Tauri command so the login path is testable against a real
/// SQLite pool without constructing a `tauri::State` (S-142). The registered
/// command keeps its name/signature and behavior.
#[allow(clippy::type_complexity)]
async fn verify_login_inner(
    pool: &SqlitePool,
    username: String,
    password: String,
) -> Result<serde_json::Value, AppError> {
    let user_row: Option<(String, String, String, String, String, i64, i64, Option<String>)> = sqlx::query_as(
        "SELECT id, username, password_hash, business_name, workspace_id, is_dev_mode, failed_login_count, lockout_until FROM users WHERE username = ?"
    )
    .bind(&username)
    .fetch_optional(pool)
    .await?;

    match user_row {
        Some((
            user_id,
            username,
            password_hash,
            business_name,
            workspace_id,
            is_dev_mode,
            failed_login_count,
            lockout_until,
        )) => {
            // Enforce lockout before checking the password.
            let now = Utc::now().naive_utc();
            if let Some(lockout_str) = lockout_until.as_deref() {
                if let Ok(lockout_time) =
                    NaiveDateTime::parse_from_str(lockout_str, "%Y-%m-%d %H:%M:%S")
                {
                    if lockout_time > now {
                        let remaining = (lockout_time - now).num_seconds().max(0);
                        return Err(AppError::InvalidInput(format!(
                            "Account locked. Try again in {} seconds.",
                            remaining
                        )));
                    }
                }
                // Lockout expired: reset the counter so a fresh attempt is allowed.
                sqlx::query(
                    "UPDATE users SET failed_login_count = 0, lockout_until = NULL WHERE id = ?",
                )
                .bind(&user_id)
                .execute(pool)
                .await?;
            }

            // Verify password
            if password_hash.is_empty() {
                return Err(AppError::InvalidInput(
                    "این کاربر رمز عبور ندارد".to_string(),
                ));
            }
            let valid = verify_password(&password, &password_hash)?;
            if !valid {
                let new_count = failed_login_count + 1;
                if new_count >= 5 {
                    sqlx::query(
                        "UPDATE users SET failed_login_count = ?, lockout_until = datetime('now', '+15 minutes') WHERE id = ?",
                    )
                    .bind(new_count)
                    .bind(&user_id)
                    .execute(pool)
                    .await?;
                } else {
                    sqlx::query("UPDATE users SET failed_login_count = ? WHERE id = ?")
                        .bind(new_count)
                        .bind(&user_id)
                        .execute(pool)
                        .await?;
                }
                return Err(AppError::InvalidInput(
                    "نام کاربری یا رمز عبور اشتباه است".to_string(),
                ));
            }

            // Successful login: reset any prior lockout state.
            sqlx::query(
                "UPDATE users SET failed_login_count = 0, lockout_until = NULL WHERE id = ?",
            )
            .bind(&user_id)
            .execute(pool)
            .await?;

            // Get workspace details
            let workspace: (String, String, String, String, String) = sqlx::query_as(
                "SELECT business_name, currency, fiscal_year_start, coa_template, modules_json FROM workspaces WHERE id = ?"
            )
            .bind(&workspace_id)
            .fetch_one(pool)
            .await?;

            let modules: Vec<String> = serde_json::from_str(&workspace.4).unwrap_or_default();

            let profile = OnboardingProfile {
                id: user_id,
                username,
                business_name,
                currency: workspace.1,
                fiscal_year_start: workspace.2,
                coa_template: workspace.3,
                modules,
                is_dev_mode: is_dev_mode != 0,
            };

            Ok(serde_json::json!({
                "profile": profile,
                "token": format!("user-token-{}", Uuid::new_v4().to_string())
            }))
        }
        None => Err(AppError::InvalidInput("کاربر یافت نشد".to_string())),
    }
}

/// Verify user login credentials (Tauri command; delegates to `verify_login_inner`).
#[tauri::command]
pub async fn onboarding_verify_login(
    state: State<'_, AppState>,
    username: String,
    password: String,
) -> Result<serde_json::Value, AppError> {
    verify_login_inner(&state.pool, username, password).await
}

/// List all profiles (users) for the profile picker.
/// Seeds dev-only mock profiles on first run in debug builds.
/// If `show_dev_bubble` is false, filters out dev profiles.
#[tauri::command]
pub async fn onboarding_list_profiles(
    state: State<'_, AppState>,
    show_dev_bubble: Option<bool>,
) -> Result<Vec<serde_json::Value>, AppError> {
    let pool = &state.pool;
    let show_dev = show_dev_bubble.unwrap_or(false);

    #[cfg(debug_assertions)]
    {
        match seed_dev_profiles(&state).await {
            Ok(()) => eprintln!("[seed_dev_profiles] completed successfully"),
            Err(e) => eprintln!("[seed_dev_profiles] ERROR: {}", e),
        }
    }

    let count: (i64,) = sqlx::query_as("SELECT COUNT(*) FROM users")
        .fetch_one(pool)
        .await?;
    eprintln!("[onboarding_list_profiles] user count in DB: {}", count.0);

    let users: Vec<(String, String, String, String, String, i64)> = sqlx::query_as(
        "SELECT id, username, password_hash, business_name, workspace_id, is_dev_mode FROM users",
    )
    .fetch_all(pool)
    .await?;
    eprintln!("[onboarding_list_profiles] fetched {} users", users.len());

    let mut profiles = Vec::new();
    for (user_id, username, _password_hash, business_name, workspace_id, is_dev_mode) in users {
        let is_dev = is_dev_mode != 0;
        if is_dev && !show_dev {
            continue;
        }
        eprintln!(
            "[onboarding_list_profiles] processing user: {} ({}) workspace_id={}",
            username, user_id, workspace_id
        );
        let workspace: (String, String, String, String, String) = sqlx::query_as(
            "SELECT business_name, currency, fiscal_year_start, coa_template, modules_json FROM workspaces WHERE id = ?"
        )
        .bind(&workspace_id)
        .fetch_one(pool)
        .await?;

        let modules: Vec<String> = serde_json::from_str(&workspace.4).unwrap_or_default();

        let profile = OnboardingProfile {
            id: user_id,
            username,
            business_name: business_name.clone(),
            currency: workspace.1,
            fiscal_year_start: workspace.2,
            coa_template: workspace.3,
            modules,
            is_dev_mode: is_dev,
        };

        eprintln!(
            "[onboarding_list_profiles] created profile: {} is_dev_mode={}",
            business_name, is_dev
        );
        profiles.push(serde_json::to_value(profile).unwrap());
    }

    eprintln!(
        "[onboarding_list_profiles] returning {} profiles",
        profiles.len()
    );
    Ok(profiles)
}

/// Verify security answers for password reset
#[tauri::command]
pub async fn onboarding_verify_security_answers(
    state: State<'_, AppState>,
    username: String,
    answers: serde_json::Value,
) -> Result<serde_json::Value, AppError> {
    let pool = &state.pool;

    let user_row: Option<(String, String, String, String)> = sqlx::query_as(
        "SELECT id, username, password_hash, security_questions_json FROM users WHERE username = ?",
    )
    .bind(&username)
    .fetch_optional(pool)
    .await?;

    match user_row {
        Some((user_id, _username, _password_hash, security_questions_json)) => {
            let stored_answers: serde_json::Map<String, serde_json::Value> =
                serde_json::from_str(&security_questions_json).unwrap_or_default();

            let input_answers = answers
                .as_object()
                .ok_or_else(|| AppError::InvalidInput("فرمت پاسخ‌ها نامعتبر است".to_string()))?;

            // Verify all three security questions
            for (key, stored_hash) in stored_answers {
                let input_answer = input_answers
                    .get(&key)
                    .and_then(|v| v.as_str())
                    .unwrap_or("");
                let valid = verify_password(input_answer, stored_hash.as_str().unwrap_or(""))?;
                if !valid {
                    return Err(AppError::InvalidInput(
                        "پاسخ‌های امنیتی اشتباه است".to_string(),
                    ));
                }
            }

            // Invalidate any existing unconsumed reset tokens for this user.
            sqlx::query(
                "DELETE FROM password_reset_tokens WHERE user_id = ? AND consumed_at IS NULL",
            )
            .bind(&user_id)
            .execute(pool)
            .await?;

            // Generate a CSPRNG reset token and store its hash with a 15-minute expiry.
            let reset_token = Uuid::new_v4().to_string();
            let token_hash = hash_password(&reset_token)?;
            sqlx::query(
                "INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
                 VALUES (?, ?, datetime('now', '+15 minutes'))",
            )
            .bind(&user_id)
            .bind(&token_hash)
            .execute(pool)
            .await?;

            Ok(serde_json::json!({
                "reset_token": reset_token,
                "user_id": user_id,
            }))
        }
        None => Err(AppError::InvalidInput("کاربر یافت نشد".to_string())),
    }
}

/// Reset password using reset token (testable core).
pub async fn reset_password_inner(
    pool: &SqlitePool,
    username: &str,
    reset_token: &str,
    new_password: &str,
) -> Result<serde_json::Value, AppError> {
    // Validate new password length before consuming the token so a short
    // password cannot burn a valid token.
    if new_password.len() < 8 {
        return Err(AppError::InvalidInput(
            "Password must be at least 8 characters long".to_string(),
        ));
    }

    // Verify user exists
    let user_row: Option<(String,)> = sqlx::query_as("SELECT id FROM users WHERE username = ?")
        .bind(username)
        .fetch_optional(pool)
        .await?;

    let user_id = match user_row {
        Some((id,)) => id,
        None => return Err(AppError::InvalidInput("کاربر یافت نشد".to_string())),
    };

    // Find a valid (unconsumed, unexpired) reset token for this user.
    let token_row: Option<(i64, String)> = sqlx::query_as(
        "SELECT id, token_hash FROM password_reset_tokens
         WHERE user_id = ? AND consumed_at IS NULL AND expires_at > datetime('now')",
    )
    .bind(&user_id)
    .fetch_optional(pool)
    .await?;

    let (token_id, token_hash) = match token_row {
        Some(row) => row,
        None => {
            return Err(AppError::InvalidInput(
                "Invalid or expired reset token.".to_string(),
            ))
        }
    };

    // Verify the presented token against the stored hash.
    let parsed_hash = PasswordHash::new(&token_hash)
        .map_err(|e| AppError::InvalidInput(format!("Invalid token hash: {}", e)))?;
    if Argon2::default()
        .verify_password(reset_token.as_bytes(), &parsed_hash)
        .is_err()
    {
        return Err(AppError::InvalidInput(
            "Invalid or expired reset token.".to_string(),
        ));
    }

    // Atomically consume the token and replace the password.
    let mut tx = pool.begin().await?;
    let result = sqlx::query("UPDATE password_reset_tokens SET consumed_at = datetime('now') WHERE id = ? AND consumed_at IS NULL")
        .bind(token_id)
        .execute(&mut *tx)
        .await?;
    if result.rows_affected() != 1 {
        tx.rollback().await.ok();
        return Err(AppError::InvalidInput(
            "Invalid or expired reset token.".to_string(),
        ));
    }
    let password_hash = hash_password(new_password)?;
    sqlx::query(
        "UPDATE users SET password_hash = ?, failed_login_count = 0, lockout_until = NULL, updated_at = datetime('now') WHERE id = ?",
    )
    .bind(&password_hash)
    .bind(&user_id)
    .execute(&mut *tx)
    .await?;
    tx.commit().await?;

    Ok(serde_json::json!({ "success": true }))
}

/// Reset password using reset token
#[tauri::command]
pub async fn onboarding_reset_password(
    state: State<'_, AppState>,
    username: String,
    reset_token: String,
    new_password: String,
) -> Result<serde_json::Value, AppError> {
    reset_password_inner(&state.pool, &username, &reset_token, &new_password).await
}

/// Parameters for changing a user's password.
#[derive(Debug, Deserialize)]
pub struct ChangePasswordParams {
    pub user_id: String,
    pub current_password: String,
    pub new_password: String,
}

/// Change a user's password after verifying the current one.
async fn change_password_inner(
    pool: &SqlitePool,
    user_id: &str,
    current_password: &str,
    new_password: &str,
) -> Result<serde_json::Value, AppError> {
    let user_row: Option<(String, String)> =
        sqlx::query_as("SELECT id, password_hash FROM users WHERE id = ?")
            .bind(user_id)
            .fetch_optional(pool)
            .await?;

    let (_user_id, password_hash) =
        user_row.ok_or_else(|| AppError::InvalidInput("کاربر یافت نشد".to_string()))?;

    if password_hash.is_empty() {
        return Err(AppError::InvalidInput(
            "این کاربر رمز عبور ندارد".to_string(),
        ));
    }

    let valid = verify_password(current_password, &password_hash)?;
    if !valid {
        return Err(AppError::InvalidInput(
            "رمز عبور فعلی اشتباه است".to_string(),
        ));
    }

    if new_password.len() < 8 {
        return Err(AppError::InvalidInput(
            "Password must be at least 8 characters long".to_string(),
        ));
    }

    let new_hash = hash_password(new_password)?;
    sqlx::query("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?")
        .bind(&new_hash)
        .bind(user_id)
        .execute(pool)
        .await?;

    Ok(serde_json::json!({ "success": true }))
}

/// Change a user's password after verifying the current one.
#[tauri::command]
pub async fn onboarding_change_password(
    state: State<'_, AppState>,
    params: ChangePasswordParams,
) -> Result<serde_json::Value, AppError> {
    change_password_inner(
        &state.pool,
        &params.user_id,
        &params.current_password,
        &params.new_password,
    )
    .await
}

/// Seed dev-only mock profiles when no users exist. Runs only in debug builds
/// so the dev bubble and mock accounts can be stripped before release.
#[cfg(debug_assertions)]
async fn seed_dev_profiles(state: &AppState) -> Result<(), AppError> {
    let _guard = state.seed_lock.lock().await;
    let pool = &state.pool;

    let existing_templates: Vec<(String,)> = sqlx::query_as(
        "SELECT DISTINCT w.coa_template FROM users u JOIN workspaces w ON u.workspace_id = w.id WHERE u.is_dev_mode = 0"
    )
    .fetch_all(pool)
    .await?;

    let has_minimal = existing_templates.iter().any(|(t,)| t == "minimal");
    let has_standard = existing_templates.iter().any(|(t,)| t == "standard");
    let has_full = existing_templates.iter().any(|(t,)| t == "full");
    let has_dev: (i64,) = sqlx::query_as("SELECT COUNT(*) FROM users WHERE is_dev_mode = 1")
        .fetch_one(pool)
        .await?;

    let mut seeded = false;

    if !has_minimal {
        match create_dev_profile(pool, "minimal", "مغازه کوچک", "1234", false).await {
            Ok(()) => {
                eprintln!("[seed_dev_profiles] creating minimal profile");
                seeded = true;
            }
            Err(e) => eprintln!("[seed_dev_profiles] minimal failed: {}", e),
        }
    }
    if !has_standard {
        match create_dev_profile(pool, "standard", "شرکت استاندارد", "1234", false).await
        {
            Ok(()) => {
                eprintln!("[seed_dev_profiles] creating standard profile");
                seeded = true;
            }
            Err(e) => eprintln!("[seed_dev_profiles] standard failed: {}", e),
        }
    }
    if !has_full {
        match create_dev_profile(pool, "full", "سازمان کامل", "1234", false).await {
            Ok(()) => {
                eprintln!("[seed_dev_profiles] creating full profile");
                seeded = true;
            }
            Err(e) => eprintln!("[seed_dev_profiles] full failed: {}", e),
        }
    }
    if has_dev.0 == 0 {
        match create_dev_profile(pool, "full", "توسعه‌دهنده", "", true).await {
            Ok(()) => {
                eprintln!("[seed_dev_profiles] creating dev profile");
                seeded = true;
            }
            Err(e) => eprintln!("[seed_dev_profiles] dev failed: {}", e),
        }
    }

    if seeded {
        eprintln!("[seed_dev_profiles] seeded missing dev profiles");
    } else {
        eprintln!("[seed_dev_profiles] all dev profiles already exist");
    }

    Ok(())
}

/// Create a single dev profile with the given template and settings.
#[cfg(debug_assertions)]
async fn create_dev_profile(
    pool: &SqlitePool,
    template: &str,
    business_name: &str,
    password: &str,
    is_dev_mode: bool,
) -> Result<(), AppError> {
    let user_id = Uuid::new_v4().to_string();
    let workspace_id = Uuid::new_v4().to_string();
    let modules = get_modules_for_template(template);

    let phone = format!("+98912{}", Uuid::new_v4().to_string()[..6].replace('-', ""));
    let username = if is_dev_mode {
        "dev".to_string()
    } else {
        format!("user_{}", template)
    };
    let full_name = business_name.to_string();
    let password_hash = if password.is_empty() {
        String::new()
    } else {
        hash_password(password)?
    };
    let is_dev_mode_flag: i64 = if is_dev_mode { 1 } else { 0 };

    sqlx::query(
        r#"
        INSERT INTO users (id, phone, full_name, username, password_hash, business_name, workspace_id, is_dev_mode, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
        "#,
    )
    .bind(&user_id)
    .bind(&phone)
    .bind(&full_name)
    .bind(&username)
    .bind(&password_hash)
    .bind(business_name)
    .bind(&workspace_id)
    .bind(is_dev_mode_flag)
    .execute(pool)
    .await?;

    let profile_json = serde_json::json!({
        "business_name": business_name,
        "currency": "RIAL",
        "fiscal_year_start": "03-21",
        "coa_template": template,
        "modules": modules
    });
    sqlx::query(
        r#"
        INSERT INTO workspaces (id, user_id, business_name, currency, fiscal_year_start, coa_template, modules_json, profile_json, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
        "#,
    )
    .bind(&workspace_id)
    .bind(&user_id)
    .bind(business_name)
    .bind("RIAL")
    .bind("03-21")
    .bind(template)
    .bind(serde_json::to_string(&modules).unwrap())
    .bind(serde_json::to_string(&profile_json).unwrap())
    .execute(pool)
    .await?;

    create_default_coa(pool, "RIAL", &modules).await?;

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use sqlx::sqlite::{SqliteConnectOptions, SqliteJournalMode, SqlitePoolOptions};
    use std::path::PathBuf;
    use std::time::Duration;
    use tokio::sync::Mutex;
    use uuid::Uuid;

    async fn test_pool() -> (AppState, PathBuf) {
        let db_path =
            std::env::temp_dir().join(format!("ledger_onboarding_test_{}.db", Uuid::new_v4()));
        let options = SqliteConnectOptions::new()
            .filename(&db_path)
            .create_if_missing(true)
            .journal_mode(SqliteJournalMode::Wal)
            .foreign_keys(false)
            .busy_timeout(Duration::from_secs(5));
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
                seed_lock: Mutex::new(()),
                db_path: db_path.clone(),
            },
            db_path,
        )
    }

    #[tokio::test]
    async fn test_default_coa_generates_non_null_ids() {
        let (state, db_path) = test_pool().await;
        create_default_coa(&state.pool, "IRR", &["full".to_string()])
            .await
            .expect("create default COA");

        let rows: Vec<(String, String)> = sqlx::query_as(
            "SELECT id, code FROM accounts \
             WHERE code IN ('1110', '1210', '1310', '4110', '4120', '5110') \
             ORDER BY code",
        )
        .fetch_all(&state.pool)
        .await
        .expect("fetch COA accounts");

        assert_eq!(rows.len(), 6);
        assert!(rows.iter().all(|(id, _)| !id.is_empty()));
        let currencies: Vec<(String, String)> = sqlx::query_as(
            "SELECT code, currency FROM accounts WHERE code IN ('1210', '5110') ORDER BY code",
        )
        .fetch_all(&state.pool)
        .await
        .expect("fetch COA currencies");
        assert_eq!(
            currencies,
            vec![
                ("1210".to_string(), "IRR".to_string()),
                ("5110".to_string(), "IRR".to_string())
            ]
        );
        let null_ids: i64 = sqlx::query_scalar("SELECT count(*) FROM accounts WHERE id IS NULL")
            .fetch_one(&state.pool)
            .await
            .expect("count null ids");
        assert_eq!(null_ids, 0);
        let _ = tokio::fs::remove_file(db_path).await;
    }

    #[tokio::test]
    async fn test_change_password_wrong_current_fails() {
        let (state, db_path) = test_pool().await;
        let user_id = Uuid::new_v4().to_string();
        let hash = hash_password("current123").expect("hash");
        sqlx::query(
            "INSERT INTO users (id, phone, username, password_hash, business_name, is_dev_mode, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 0, datetime('now'), datetime('now'))",
        )
        .bind(&user_id)
        .bind("+989120000000")
        .bind("u1")
        .bind(&hash)
        .bind("biz")
        .execute(&state.pool)
        .await
        .expect("insert user");

        let err = change_password_inner(&state.pool, &user_id, "wrong", "newPass123!")
            .await
            .expect_err("wrong password should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));
        let _ = tokio::fs::remove_file(&db_path).await;
    }

    #[tokio::test]
    async fn test_change_password_correct_updates() {
        let (state, db_path) = test_pool().await;
        let user_id = Uuid::new_v4().to_string();
        let hash = hash_password("current123").expect("hash");
        sqlx::query(
            "INSERT INTO users (id, phone, username, password_hash, business_name, is_dev_mode, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 0, datetime('now'), datetime('now'))",
        )
        .bind(&user_id)
        .bind("+989120000000")
        .bind("u1")
        .bind(&hash)
        .bind("biz")
        .execute(&state.pool)
        .await
        .expect("insert user");

        let res = change_password_inner(&state.pool, &user_id, "current123", "newPass123!")
            .await
            .expect("change password");
        assert_eq!(res.get("success"), Some(&serde_json::Value::Bool(true)));

        let row: (String,) = sqlx::query_as("SELECT password_hash FROM users WHERE id = ?")
            .bind(&user_id)
            .fetch_one(&state.pool)
            .await
            .expect("fetch hash");
        assert!(verify_password("newPass123!", &row.0).expect("verify new"));
        assert!(!verify_password("current123", &row.0).expect("verify old"));
        let _ = tokio::fs::remove_file(&db_path).await;
    }

    #[test]
    fn test_hash_and_verify_password() {
        let password = "test_password_123";
        let hash = hash_password(password).expect("Hashing failed");
        assert!(!hash.is_empty());
        assert!(hash.starts_with("$argon2id$"));

        let valid = verify_password(password, &hash).expect("Verification failed");
        assert!(valid);

        let invalid = verify_password("wrong_password", &hash).expect("Verification failed");
        assert!(!invalid);
    }

    #[test]
    fn test_get_coa_templates() {
        let templates = get_coa_templates();
        assert_eq!(templates.len(), 3);

        let minimal = templates.iter().find(|t| t.id == "minimal").unwrap();
        assert_eq!(minimal.modules, vec!["journal", "ledger", "trial_balance"]);

        let standard = templates.iter().find(|t| t.id == "standard").unwrap();
        assert!(standard.modules.contains(&"inventory".to_string()));
        assert!(standard.modules.contains(&"purchase".to_string()));

        let full = templates.iter().find(|t| t.id == "full").unwrap();
        assert!(full.modules.contains(&"cost_accounting".to_string()));
        assert!(full.modules.contains(&"multi_branch".to_string()));
    }

    #[test]
    fn test_get_modules_for_template() {
        let minimal_modules = get_modules_for_template("minimal");
        assert_eq!(minimal_modules, vec!["journal", "ledger", "trial_balance"]);

        let standard_modules = get_modules_for_template("standard");
        assert!(standard_modules.contains(&"inventory".to_string()));

        let full_modules = get_modules_for_template("full");
        assert!(full_modules.contains(&"api".to_string()));

        // Unknown template defaults to standard
        let unknown_modules = get_modules_for_template("unknown");
        assert_eq!(unknown_modules, standard_modules);
    }

    #[tokio::test]
    async fn test_migration_019_applies_schema() {
        let (_state, _db_path) = test_pool().await;

        // is_postable column added
        let has_column: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM pragma_table_info('accounts') WHERE name = 'is_postable'",
        )
        .fetch_one(&_state.pool)
        .await
        .expect("check is_postable column");
        assert_eq!(has_column, 1);

        // parent index added
        let has_index: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM pragma_index_list('accounts') WHERE name = 'idx_accounts_parent'",
        )
        .fetch_one(&_state.pool)
        .await
        .expect("check parent index");
        assert_eq!(has_index, 1);
    }

    #[tokio::test]
    async fn test_insert_default_account_idempotent() {
        let (state, _db_path) = test_pool().await;
        let mut conn = state.pool.acquire().await.expect("acquire connection");

        insert_default_account(
            &mut conn,
            "00000000-0000-0000-0000-000000000111",
            "1110",
            "نقدینگی",
            "asset",
            "IRR",
            2,
            Some("00000000-0000-0000-0000-000000000011"),
            true,
        )
        .await
        .expect("first insert");
        insert_default_account(
            &mut conn,
            "00000000-0000-0000-0000-000000000111",
            "1110",
            "نقدینگی",
            "asset",
            "IRR",
            2,
            Some("00000000-0000-0000-0000-000000000011"),
            true,
        )
        .await
        .expect("second insert");

        // Release the single pooled connection before querying the pool again
        // (test_pool uses max_connections(1)).
        drop(conn);

        let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM accounts WHERE code = '1110'")
            .fetch_one(&state.pool)
            .await
            .expect("count 1110");
        assert_eq!(count, 1);
    }

    #[tokio::test]
    async fn test_complete_setup_rolls_back_on_coa_failure() {
        let (state, _db_path) = test_pool().await;

        // Trigger aborts the first COA insert (group account code "1").
        sqlx::query(
            "CREATE TRIGGER abort_coa_insert              BEFORE INSERT ON accounts              WHEN NEW.code = '1'              BEGIN                  SELECT RAISE(ABORT, 'test abort');              END",
        )
        .execute(&state.pool)
        .await
        .expect("create trigger");

        let result = complete_setup_inner(
            &state.pool,
            "Rollback Biz".to_string(),
            "IRR".to_string(),
            "03-21".to_string(),
            "minimal".to_string(),
            "rollback_user".to_string(),
            "Password123!".to_string(),
            None,
        )
        .await;
        assert!(result.is_err(), "expected rollback error");

        // Cleanup trigger regardless of outcome.
        let _ = sqlx::query("DROP TRIGGER IF EXISTS abort_coa_insert")
            .execute(&state.pool)
            .await;

        // Nothing may have persisted: transaction rolled back everything.
        let users: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM users")
            .fetch_one(&state.pool)
            .await
            .expect("count users");
        assert_eq!(users, 0, "no user may persist after rollback");

        let workspaces: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM workspaces")
            .fetch_one(&state.pool)
            .await
            .expect("count workspaces");
        assert_eq!(workspaces, 0, "no workspace may persist after rollback");

        let periods: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM fiscal_periods")
            .fetch_one(&state.pool)
            .await
            .expect("count fiscal_periods");
        assert_eq!(periods, 0, "no fiscal period may persist after rollback");

        let sequences: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM document_number_sequences")
            .fetch_one(&state.pool)
            .await
            .expect("count document_number_sequences");
        assert_eq!(
            sequences, 0,
            "no document sequence may persist after rollback"
        );
    }

    #[tokio::test]
    async fn test_complete_setup_success() {
        let (state, _db_path) = test_pool().await;

        let username = "alice".to_string();
        let profile = complete_setup_inner(
            &state.pool,
            "Acme Corp".to_string(),
            "IRR".to_string(),
            "03-21".to_string(),
            "minimal".to_string(),
            username.clone(),
            "Password123!".to_string(),
            None,
        )
        .await
        .expect("successful combined setup");

        // User exists with verifiable password hash.
        let user_row: (String, String, String) =
            sqlx::query_as("SELECT id, username, password_hash FROM users WHERE username = ?")
                .bind(&username)
                .fetch_one(&state.pool)
                .await
                .expect("fetch user");
        assert_eq!(user_row.1, username);
        assert!(verify_password("Password123!", &user_row.2).expect("verify password"));
        let user_id = user_row.0;

        // Workspace exists with user_id FK satisfied and non-null profile_json.
        let ws_row: (String, String, Option<String>) =
            sqlx::query_as("SELECT id, user_id, profile_json FROM workspaces WHERE user_id = ?")
                .bind(&user_id)
                .fetch_one(&state.pool)
                .await
                .expect("fetch workspace");
        assert_eq!(
            ws_row.1, user_id,
            "workspace.user_id must equal the user id"
        );
        assert!(ws_row.2.is_some(), "profile_json must be non-null");

        // user.workspace_id equals workspace id.
        let ws_id: (String,) = sqlx::query_as("SELECT workspace_id FROM users WHERE id = ?")
            .bind(&user_id)
            .fetch_one(&state.pool)
            .await
            .expect("fetch user workspace_id");
        assert_eq!(
            ws_id.0, ws_row.0,
            "user.workspace_id must equal workspace id"
        );

        // COA accounts exist.
        let accounts: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM accounts")
            .fetch_one(&state.pool)
            .await
            .expect("count accounts");
        assert!(accounts > 0, "COA accounts must be seeded");

        // Exactly one current fiscal period exists.
        let periods: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM fiscal_periods WHERE profile_id = ? AND is_current = 1",
        )
        .bind(&ws_row.0)
        .fetch_one(&state.pool)
        .await
        .expect("count current fiscal periods");
        assert_eq!(periods, 1, "exactly one current fiscal period must exist");

        let _ = profile;
    }

    #[tokio::test]
    async fn test_complete_setup_duplicate_username() {
        let (state, _db_path) = test_pool().await;

        let username = "bob".to_string();
        complete_setup_inner(
            &state.pool,
            "First Biz".to_string(),
            "IRR".to_string(),
            "03-21".to_string(),
            "minimal".to_string(),
            username.clone(),
            "Password123!".to_string(),
            None,
        )
        .await
        .expect("first combined setup");

        // Second setup with the same username must fail.
        let err = complete_setup_inner(
            &state.pool,
            "Second Biz".to_string(),
            "IRR".to_string(),
            "03-21".to_string(),
            "minimal".to_string(),
            username.clone(),
            "Password123!".to_string(),
            None,
        )
        .await
        .expect_err("duplicate username should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));

        // No new user, workspace, or period may have been created for the second attempt.
        let user_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM users WHERE username = ?")
            .bind(&username)
            .fetch_one(&state.pool)
            .await
            .expect("count users");
        assert_eq!(
            user_count, 1,
            "duplicate username must not create a second user"
        );

        let workspace_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM workspaces")
            .fetch_one(&state.pool)
            .await
            .expect("count workspaces");
        assert_eq!(workspace_count, 1, "only one workspace must exist");

        let period_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM fiscal_periods")
            .fetch_one(&state.pool)
            .await
            .expect("count fiscal_periods");
        assert_eq!(period_count, 1, "only one fiscal period must exist");
    }

    #[tokio::test]
    async fn test_complete_setup_short_password_rejected() {
        let (state, _db_path) = test_pool().await;

        let err = complete_setup_inner(
            &state.pool,
            "Short Biz".to_string(),
            "IRR".to_string(),
            "03-21".to_string(),
            "minimal".to_string(),
            "short_user".to_string(),
            "short".to_string(),
            None,
        )
        .await
        .expect_err("short password should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));

        // No writes may have persisted.
        let user_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM users")
            .fetch_one(&state.pool)
            .await
            .expect("count users");
        assert_eq!(
            user_count, 0,
            "no user may exist after short-password rejection"
        );

        let workspace_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM workspaces")
            .fetch_one(&state.pool)
            .await
            .expect("count workspaces");
        assert_eq!(
            workspace_count, 0,
            "no workspace may exist after short-password rejection"
        );
    }

    #[tokio::test]
    async fn test_create_default_coa_hierarchy() {
        let (state, _db_path) = test_pool().await;

        create_default_coa(&state.pool, "IRR", &["full".to_string()])
            .await
            .expect("create default COA");

        // base template seeded: 9 groups + 8 kols + 23 moeins = 40
        // (modules param is ["full"] template id, not expanded module list,
        //  so conditional inventory/checks/fx accounts are not added here)
        let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM accounts")
            .fetch_one(&state.pool)
            .await
            .expect("count accounts");
        assert_eq!(count, 40);

        // only moein accounts are postable
        let postable: i64 =
            sqlx::query_scalar("SELECT COUNT(*) FROM accounts WHERE is_postable = 1")
                .fetch_one(&state.pool)
                .await
                .expect("count postable");
        assert_eq!(postable, 23);

        let rollup: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM accounts WHERE is_postable = 0")
            .fetch_one(&state.pool)
            .await
            .expect("count rollup");
        assert_eq!(rollup, 17);

        // group 1 has no parent
        let group_parent: Option<String> =
            sqlx::query_scalar("SELECT parent_id FROM accounts WHERE code = '1'")
                .fetch_one(&state.pool)
                .await
                .expect("fetch group 1 parent");
        assert_eq!(group_parent, None);

        // kol 11 -> group 1
        let kol_parent: Option<String> =
            sqlx::query_scalar("SELECT parent_id FROM accounts WHERE code = '11'")
                .fetch_one(&state.pool)
                .await
                .expect("fetch kol 11 parent");
        let group1_id: String = sqlx::query_scalar("SELECT id FROM accounts WHERE code = '1'")
            .fetch_one(&state.pool)
            .await
            .expect("fetch group 1 id");
        assert_eq!(kol_parent, Some(group1_id));

        // moein 1110 -> kol 11
        let moein_parent: Option<String> =
            sqlx::query_scalar("SELECT parent_id FROM accounts WHERE code = '1110'")
                .fetch_one(&state.pool)
                .await
                .expect("fetch moein 1110 parent");
        let kol11_id: String = sqlx::query_scalar("SELECT id FROM accounts WHERE code = '11'")
            .fetch_one(&state.pool)
            .await
            .expect("fetch kol 11 id");
        assert_eq!(moein_parent, Some(kol11_id));
    }

    /// Insert a test user and return its id.
    async fn insert_test_user(pool: &SqlitePool, username: &str) -> String {
        let user_id = Uuid::new_v4().to_string();
        let hash = hash_password("oldPass123!").expect("hash");
        sqlx::query(
            "INSERT INTO users (id, phone, username, password_hash, business_name, is_dev_mode, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, 0, datetime('now'), datetime('now'))",
        )
        .bind(&user_id)
        .bind("+989120000000")
        .bind(username)
        .bind(&hash)
        .bind("biz")
        .execute(pool)
        .await
        .expect("insert user");
        user_id
    }

    /// Insert a reset token for a user using the same hash/expiry convention as production,
    /// and return the raw (unhashed) token. `modifier` is passed to datetime('now', ?).
    async fn insert_reset_token(pool: &SqlitePool, user_id: &str, modifier: &str) -> String {
        let reset_token = Uuid::new_v4().to_string();
        let token_hash = hash_password(&reset_token).expect("hash");
        sqlx::query(
            "INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
             VALUES (?, ?, datetime('now', ?))",
        )
        .bind(user_id)
        .bind(&token_hash)
        .bind(modifier)
        .execute(pool)
        .await
        .expect("insert token");
        reset_token
    }

    /// Count unconsumed reset tokens for a user.
    async fn unconsumed_token_count(pool: &SqlitePool, user_id: &str) -> i64 {
        sqlx::query_scalar(
            "SELECT COUNT(*) FROM password_reset_tokens WHERE user_id = ? AND consumed_at IS NULL",
        )
        .bind(user_id)
        .fetch_one(pool)
        .await
        .expect("count unconsumed tokens")
    }

    #[tokio::test]
    async fn test_reset_short_password_rejected_token_unconsumed() {
        let (state, db_path) = test_pool().await;
        let user_id = insert_test_user(&state.pool, "reset_user_1").await;
        let raw_token = insert_reset_token(&state.pool, &user_id, "+15 minutes").await;

        // Short password (< 8) must be rejected BEFORE consuming the token.
        let err = reset_password_inner(&state.pool, "reset_user_1", &raw_token, "short")
            .await
            .expect_err("short password should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));

        // Token must still be unconsumed (proves ordering + non-consumption).
        assert_eq!(unconsumed_token_count(&state.pool, &user_id).await, 1);

        // Same token, now with an 8+ password, must succeed.
        let res = reset_password_inner(&state.pool, "reset_user_1", &raw_token, "newPass123!")
            .await
            .expect("reset with 8+ password");
        assert_eq!(res.get("success"), Some(&serde_json::Value::Bool(true)));

        let row: (String,) = sqlx::query_as("SELECT password_hash FROM users WHERE id = ?")
            .bind(&user_id)
            .fetch_one(&state.pool)
            .await
            .expect("fetch hash");
        assert!(verify_password("newPass123!", &row.0).expect("verify new"));
        assert!(!verify_password("oldPass123!", &row.0).expect("verify old"));

        let _ = tokio::fs::remove_file(&db_path).await;
    }

    #[tokio::test]
    async fn test_reset_valid_succeeds() {
        let (state, db_path) = test_pool().await;
        let user_id = insert_test_user(&state.pool, "reset_user_2").await;
        let raw_token = insert_reset_token(&state.pool, &user_id, "+15 minutes").await;

        let res = reset_password_inner(&state.pool, "reset_user_2", &raw_token, "newPass123!")
            .await
            .expect("valid reset");
        assert_eq!(res.get("success"), Some(&serde_json::Value::Bool(true)));

        let row: (String,) = sqlx::query_as("SELECT password_hash FROM users WHERE id = ?")
            .bind(&user_id)
            .fetch_one(&state.pool)
            .await
            .expect("fetch hash");
        assert!(verify_password("newPass123!", &row.0).expect("verify new"));
        assert!(!verify_password("oldPass123!", &row.0).expect("verify old"));

        // Token consumed by the successful reset.
        assert_eq!(unconsumed_token_count(&state.pool, &user_id).await, 0);

        let _ = tokio::fs::remove_file(&db_path).await;
    }

    #[tokio::test]
    async fn test_reset_token_reuse_rejected() {
        let (state, db_path) = test_pool().await;
        let user_id = insert_test_user(&state.pool, "reset_user_3").await;
        let raw_token = insert_reset_token(&state.pool, &user_id, "+15 minutes").await;

        let res = reset_password_inner(&state.pool, "reset_user_3", &raw_token, "firstPass123!")
            .await
            .expect("first reset");
        assert_eq!(res.get("success"), Some(&serde_json::Value::Bool(true)));

        // Reusing the same token must be rejected (rows_affected == 0 -> rollback).
        let err = reset_password_inner(&state.pool, "reset_user_3", &raw_token, "secondPass123!")
            .await
            .expect_err("token reuse should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));

        // Password must remain the first one, not the second.
        let row: (String,) = sqlx::query_as("SELECT password_hash FROM users WHERE id = ?")
            .bind(&user_id)
            .fetch_one(&state.pool)
            .await
            .expect("fetch hash");
        assert!(verify_password("firstPass123!", &row.0).expect("verify first"));
        assert!(!verify_password("secondPass123!", &row.0).expect("verify second"));

        let _ = tokio::fs::remove_file(&db_path).await;
    }

    #[tokio::test]
    async fn test_reset_invalid_token_rejected() {
        let (state, db_path) = test_pool().await;
        let user_id = insert_test_user(&state.pool, "reset_user_4").await;
        insert_reset_token(&state.pool, &user_id, "+15 minutes").await;

        let err = reset_password_inner(
            &state.pool,
            "reset_user_4",
            "does-not-exist-token",
            "newPass123!",
        )
        .await
        .expect_err("invalid token should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));

        // Password unchanged: old still works.
        let row: (String,) = sqlx::query_as("SELECT password_hash FROM users WHERE id = ?")
            .bind(&user_id)
            .fetch_one(&state.pool)
            .await
            .expect("fetch hash");
        assert!(verify_password("oldPass123!", &row.0).expect("verify old unchanged"));

        let _ = tokio::fs::remove_file(&db_path).await;
    }

    #[tokio::test]
    async fn test_reset_expired_token_rejected() {
        let (state, db_path) = test_pool().await;
        let user_id = insert_test_user(&state.pool, "reset_user_5").await;
        let raw_token = insert_reset_token(&state.pool, &user_id, "-1 minute").await;

        let err = reset_password_inner(&state.pool, "reset_user_5", &raw_token, "newPass123!")
            .await
            .expect_err("expired token should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));

        // Password unchanged and token not consumed.
        let row: (String,) = sqlx::query_as("SELECT password_hash FROM users WHERE id = ?")
            .bind(&user_id)
            .fetch_one(&state.pool)
            .await
            .expect("fetch hash");
        assert!(verify_password("oldPass123!", &row.0).expect("verify old unchanged"));
        assert_eq!(unconsumed_token_count(&state.pool, &user_id).await, 1);

        let _ = tokio::fs::remove_file(&db_path).await;
    }

    #[tokio::test]
    async fn test_verify_login_success_and_wrong_password() {
        let (state, db_path) = test_pool().await;
        let username = format!("login_{}", Uuid::new_v4().simple());
        complete_setup_inner(
            &state.pool,
            "Login Biz".to_string(),
            "IRR".to_string(),
            "03-21".to_string(),
            "minimal".to_string(),
            username.clone(),
            "Password123!".to_string(),
            None,
        )
        .await
        .expect("complete setup before login test");

        let json = verify_login_inner(&state.pool, username.clone(), "Password123!".to_string())
            .await
            .expect("valid credentials should log in");
        let profile: OnboardingProfile = serde_json::from_value(
            json.get("profile")
                .cloned()
                .expect("profile in login response"),
        )
        .expect("parse login profile");
        assert_eq!(profile.username, username);
        assert_eq!(profile.business_name, "Login Biz");
        assert_eq!(profile.coa_template, "minimal");

        // A wrong password is rejected and records exactly one failed attempt
        // (no lockout) — the account remains usable.
        let err = verify_login_inner(&state.pool, username.clone(), "WrongPassword!".to_string())
            .await
            .expect_err("wrong password should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));
        let failed_count: i64 =
            sqlx::query_scalar("SELECT failed_login_count FROM users WHERE username = ?")
                .bind(&username)
                .fetch_one(&state.pool)
                .await
                .expect("fetch failed login count");
        assert_eq!(
            failed_count, 1,
            "a wrong password should record one failed attempt"
        );

        let _ = tokio::fs::remove_file(db_path).await;
    }
}
