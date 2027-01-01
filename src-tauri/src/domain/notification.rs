//! Notification domain model and validation.
//!
//! Pure domain logic — no I/O, no DB, no Tauri. Defines the `Notification`
//! entity with severity types, read/dismiss state, and optional action links.

use crate::error::AppError;

/// Notification severity/type.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, serde::Serialize, serde::Deserialize)]
pub enum NotificationType {
    #[default]
    Info,
    Success,
    Warning,
    Error,
    Overdue,
    DueSoon,
    Draft,
    Backup,
}

impl NotificationType {
    pub fn as_str(&self) -> &'static str {
        match self {
            NotificationType::Info => "info",
            NotificationType::Success => "success",
            NotificationType::Warning => "warning",
            NotificationType::Error => "error",
            NotificationType::Overdue => "overdue",
            NotificationType::DueSoon => "due-soon",
            NotificationType::Draft => "draft",
            NotificationType::Backup => "backup",
        }
    }

    pub fn from_str(s: &str) -> Result<NotificationType, AppError> {
        match s {
            "info" => Ok(NotificationType::Info),
            "success" => Ok(NotificationType::Success),
            "warning" => Ok(NotificationType::Warning),
            "error" => Ok(NotificationType::Error),
            "overdue" => Ok(NotificationType::Overdue),
            "due-soon" => Ok(NotificationType::DueSoon),
            "draft" => Ok(NotificationType::Draft),
            "backup" => Ok(NotificationType::Backup),
            _ => Err(AppError::InvalidInput(format!(
                "invalid notification type: {s} (expected info/success/warning/error/overdue/due-soon/draft/backup)"
            ))),
        }
    }
}

/// A single notification record.
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub struct Notification {
    pub id: String,
    pub profile_id: String,
    pub r#type: NotificationType,
    pub title: String,
    pub message: Option<String>,
    pub timestamp: String,
    pub read: bool,
    pub action_type: Option<String>,
    pub action_label: Option<String>,
    pub dismissible: bool,
    pub created_at: String,
}

/// Input for creating a notification.
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub struct NotificationInput {
    pub profile_id: String,
    pub r#type: String,
    pub title: String,
    pub message: Option<String>,
    pub timestamp: Option<String>,
    pub action_type: Option<String>,
    pub action_label: Option<String>,
    pub dismissible: Option<bool>,
}

/// Input for marking a notification read.
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub struct MarkReadInput {
    pub notification_id: String,
}

/// Input for dismissing a notification.
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub struct DismissInput {
    pub notification_id: String,
}

impl Notification {
    /// Validate a new notification input.
    pub fn validate_input(input: &NotificationInput) -> Result<(), AppError> {
        if input.profile_id.trim().is_empty() {
            return Err(AppError::InvalidInput("profile id is required".to_string()));
        }
        if input.title.trim().is_empty() {
            return Err(AppError::InvalidInput("title is required".to_string()));
        }
        NotificationType::from_str(&input.r#type)?;
        Ok(())
    }
}
