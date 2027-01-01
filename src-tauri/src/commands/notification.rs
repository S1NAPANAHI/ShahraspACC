use crate::application::notification::{
    create_notification as create_notification_uc, dismiss_notification as dismiss_notification_uc,
    list_notifications as list_notifications_uc, mark_all_notifications_read as mark_all_read_uc,
    mark_notification_read as mark_read_uc,
};
use crate::application::ports::NotificationRepository;
use crate::domain::notification::Notification;
use crate::error::AppError;
use crate::infrastructure::notification_repo::SqliteNotificationRepo;
use crate::AppState;
use serde::{Deserialize, Serialize};
use tauri::State;

fn repo(state: &State<'_, AppState>) -> SqliteNotificationRepo {
    SqliteNotificationRepo::new(state.pool.clone())
}

/// Input to `create_notification`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CreateNotificationInput {
    pub profile_id: String,
    pub r#type: String,
    pub title: String,
    pub message: Option<String>,
    pub timestamp: Option<String>,
    pub action_type: Option<String>,
    pub action_label: Option<String>,
    pub dismissible: Option<bool>,
}

/// Input to `mark_notification_read`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MarkNotificationReadInput {
    pub notification_id: String,
}

/// Input to `mark_all_notifications_read`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MarkAllNotificationsReadInput {
    pub profile_id: String,
}

/// Input to `dismiss_notification`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DismissNotificationInput {
    pub notification_id: String,
}

/// Input to `list_notifications`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ListNotificationsInput {
    pub profile_id: String,
}

/// Create a new notification for a profile.
#[tauri::command]
pub async fn create_notification(
    state: State<'_, AppState>,
    input: CreateNotificationInput,
) -> Result<Notification, AppError> {
    create_notification_uc(
        &repo(&state),
        crate::domain::notification::NotificationInput {
            profile_id: input.profile_id,
            r#type: input.r#type,
            title: input.title,
            message: input.message,
            timestamp: input.timestamp,
            action_type: input.action_type,
            action_label: input.action_label,
            dismissible: input.dismissible,
        },
    )
    .await
}

/// List all notifications for a profile, newest first.
#[tauri::command]
pub async fn list_notifications(
    state: State<'_, AppState>,
    input: ListNotificationsInput,
) -> Result<Vec<Notification>, AppError> {
    list_notifications_uc(&repo(&state), &input.profile_id).await
}

/// Mark a notification as read.
#[tauri::command]
pub async fn mark_notification_read(
    state: State<'_, AppState>,
    input: MarkNotificationReadInput,
) -> Result<(), AppError> {
    mark_read_uc(&repo(&state), &input.notification_id).await
}

/// Mark all notifications for a profile as read.
#[tauri::command]
pub async fn mark_all_notifications_read(
    state: State<'_, AppState>,
    input: MarkAllNotificationsReadInput,
) -> Result<(), AppError> {
    mark_all_read_uc(&repo(&state), &input.profile_id).await
}

/// Dismiss (delete) a notification.
#[tauri::command]
pub async fn dismiss_notification(
    state: State<'_, AppState>,
    input: DismissNotificationInput,
) -> Result<(), AppError> {
    dismiss_notification_uc(&repo(&state), &input.notification_id).await
}
