use serde::Serialize;

/// Single application error type (CONVENTIONS §8).
/// Serializes to a stable `{ code, message }` shape for the webview.
#[derive(Debug, thiserror::Error)]
pub enum AppError {
    #[error("database error: {0}")]
    Sqlx(#[from] sqlx::Error),

    #[error("migration error: {0}")]
    Migration(#[from] sqlx::migrate::MigrateError),

    #[error("invalid input: {0}")]
    InvalidInput(String),
}

impl Serialize for AppError {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::Serializer,
    {
        #[derive(Serialize)]
        struct Payload<'a> {
            code: &'a str,
            message: &'a str,
        }

        let (code, message): (&'static str, String) = match self {
            AppError::Sqlx(err) => ("DB_ERROR", err.to_string()),
            AppError::Migration(err) => ("MIGRATION_ERROR", err.to_string()),
            AppError::InvalidInput(msg) => ("INVALID_INPUT", msg.clone()),
        };

        Payload {
            code,
            message: &message,
        }
        .serialize(serializer)
    }
}
