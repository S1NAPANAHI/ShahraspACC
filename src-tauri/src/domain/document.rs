//! Document domain model and validation (S-085).
//!
//! A document is a user file stored as a base64 data URL alongside metadata.
//! Size/MIME are capped and validated here; content is not decoded/scanned.

use serde::{Deserialize, Serialize};

use crate::error::AppError;

/// Maximum accepted document size (5 MiB), matching the UI/client cap.
pub const MAX_DOCUMENT_BYTES: i64 = 5 * 1024 * 1024;

/// MIME types accepted for document uploads.
pub const ALLOWED_MIME_TYPES: &[&str] = &[
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/webp",
    "text/plain",
];

/// A stored document. `data_url` is a `data:<mime>;base64,<payload>` string.
#[derive(Debug, Clone, Serialize)]
pub struct Document {
    pub id: String,
    pub title: String,
    pub description: Option<String>,
    pub file_name: String,
    pub mime_type: String,
    pub size_bytes: i64,
    pub data_url: String,
    pub created_at: String,
    pub updated_at: String,
    pub number: Option<String>,
}

/// Input to create a new document.
#[derive(Debug, Clone, Deserialize)]
pub struct CreateDocumentInput {
    pub title: String,
    pub description: Option<String>,
    pub file_name: String,
    pub mime_type: String,
    pub size_bytes: i64,
    pub data_url: String,
    pub number: Option<String>,
}

impl CreateDocumentInput {
    /// Validate before persistence; returns `AppError::InvalidInput` on the first rule.
    pub fn validate(&self) -> Result<(), AppError> {
        if self.title.trim().is_empty() {
            return Err(AppError::InvalidInput("title is required".to_string()));
        }
        validate_file(
            &self.file_name,
            &self.mime_type,
            self.size_bytes,
            &self.data_url,
        )
    }
}

/// Input to update a document. File fields must be supplied together to replace the file.
#[derive(Debug, Clone, Deserialize, Default)]
pub struct UpdateDocumentInput {
    pub id: String,
    pub title: Option<String>,
    pub description: Option<String>,
    pub file_name: Option<String>,
    pub mime_type: Option<String>,
    pub size_bytes: Option<i64>,
    pub data_url: Option<String>,
    pub number: Option<String>,
}

impl UpdateDocumentInput {
    pub fn validate(&self) -> Result<(), AppError> {
        if let Some(ref title) = self.title {
            if title.trim().is_empty() {
                return Err(AppError::InvalidInput("title is required".to_string()));
            }
        }
        let any_file = self.file_name.is_some()
            || self.mime_type.is_some()
            || self.size_bytes.is_some()
            || self.data_url.is_some();
        if any_file {
            let file_name = self.file_name.as_deref().ok_or_else(|| {
                AppError::InvalidInput(
                    "file_name is required when replacing a document".to_string(),
                )
            })?;
            let mime_type = self.mime_type.as_deref().ok_or_else(|| {
                AppError::InvalidInput(
                    "mime_type is required when replacing a document".to_string(),
                )
            })?;
            let size_bytes = self.size_bytes.ok_or_else(|| {
                AppError::InvalidInput(
                    "size_bytes is required when replacing a document".to_string(),
                )
            })?;
            let data_url = self.data_url.as_deref().ok_or_else(|| {
                AppError::InvalidInput("data_url is required when replacing a document".to_string())
            })?;
            validate_file(file_name, mime_type, size_bytes, data_url)?;
        }
        Ok(())
    }
}

fn validate_file(
    file_name: &str,
    mime_type: &str,
    size_bytes: i64,
    data_url: &str,
) -> Result<(), AppError> {
    if file_name.trim().is_empty() {
        return Err(AppError::InvalidInput("file_name is required".to_string()));
    }
    let mime = mime_type.trim().to_lowercase();
    if !ALLOWED_MIME_TYPES.contains(&mime.as_str()) {
        return Err(AppError::InvalidInput(format!(
            "unsupported file type: {mime_type}"
        )));
    }
    if size_bytes <= 0 || size_bytes > MAX_DOCUMENT_BYTES {
        return Err(AppError::InvalidInput(format!(
            "file size must be between 1 and {MAX_DOCUMENT_BYTES} bytes"
        )));
    }
    let prefix = format!("data:{mime};base64,");
    let payload = data_url.strip_prefix(&prefix).ok_or_else(|| {
        AppError::InvalidInput("data_url does not match the declared MIME type".to_string())
    })?;
    if payload.is_empty() {
        return Err(AppError::InvalidInput("data_url is empty".to_string()));
    }
    let valid = payload
        .bytes()
        .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'+' | b'/' | b'='));
    if !valid || payload.len() % 4 != 0 {
        return Err(AppError::InvalidInput(
            "data_url is not valid base64".to_string(),
        ));
    }
    let padding = payload.bytes().rev().take_while(|&b| b == b'=').count();
    let decoded = (payload.len() / 4) * 3 - padding;
    if decoded as i64 != size_bytes {
        return Err(AppError::InvalidInput(
            "data_url does not match size_bytes".to_string(),
        ));
    }
    Ok(())
}
