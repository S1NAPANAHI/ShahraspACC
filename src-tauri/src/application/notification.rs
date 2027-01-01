//! Notification use cases.
//!
//! Orchestrates the `NotificationRepository` port: create, list, mark read,
//! mark all read, dismiss. Business rules live here; commands are thin adapters.

use crate::application::ports::NotificationRepository;
use crate::domain::notification::{Notification, NotificationInput, NotificationType};
use crate::error::AppError;
use chrono::Utc;
use uuid::Uuid;

/// Use case: create a new notification for a profile.
pub async fn create_notification<R: NotificationRepository>(
    repo: &R,
    input: NotificationInput,
) -> Result<Notification, AppError> {
    Notification::validate_input(&input)?;
    let now = Utc::now().to_rfc3339();
    let id = Uuid::new_v4().to_string();
    let notification = Notification {
        id: id.clone(),
        profile_id: input.profile_id.clone(),
        r#type: NotificationType::from_str(&input.r#type)?,
        title: input.title.clone(),
        message: input.message.clone(),
        timestamp: input.timestamp.unwrap_or_else(|| now.clone()),
        read: false,
        action_type: input.action_type.clone(),
        action_label: input.action_label.clone(),
        dismissible: input.dismissible.unwrap_or(true),
        created_at: now,
    };
    repo.insert(&notification).await?;
    Ok(notification)
}

/// Use case: list all notifications for a profile, newest first.
pub async fn list_notifications<R: NotificationRepository>(
    repo: &R,
    profile_id: &str,
) -> Result<Vec<Notification>, AppError> {
    if profile_id.trim().is_empty() {
        return Err(AppError::InvalidInput("profile id is required".to_string()));
    }
    repo.list_all(profile_id).await
}

/// Use case: mark a notification as read.
pub async fn mark_notification_read<R: NotificationRepository>(
    repo: &R,
    notification_id: &str,
) -> Result<(), AppError> {
    if notification_id.trim().is_empty() {
        return Err(AppError::InvalidInput(
            "notification id is required".to_string(),
        ));
    }
    repo.mark_read(notification_id).await
}

/// Use case: mark all notifications as read for a profile.
pub async fn mark_all_notifications_read<R: NotificationRepository>(
    repo: &R,
    profile_id: &str,
) -> Result<(), AppError> {
    if profile_id.trim().is_empty() {
        return Err(AppError::InvalidInput("profile id is required".to_string()));
    }
    repo.mark_all_read(profile_id).await
}

/// Use case: dismiss (delete) a notification.
pub async fn dismiss_notification<R: NotificationRepository>(
    repo: &R,
    notification_id: &str,
) -> Result<(), AppError> {
    if notification_id.trim().is_empty() {
        return Err(AppError::InvalidInput(
            "notification id is required".to_string(),
        ));
    }
    repo.delete(notification_id).await
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::notification::NotificationType;
    use std::sync::{Arc, Mutex};

    #[derive(Default, Clone)]
    struct FakeNotificationRepo {
        notifications: Arc<Mutex<Vec<Notification>>>,
    }

    impl FakeNotificationRepo {
        fn with(notifications: Vec<Notification>) -> Self {
            Self {
                notifications: Arc::new(Mutex::new(notifications)),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl NotificationRepository for FakeNotificationRepo {
        async fn insert(&self, notification: &Notification) -> Result<(), AppError> {
            let mut guard = self.notifications.lock().unwrap();
            if let Some(pos) = guard.iter().position(|n| n.id == notification.id) {
                guard[pos] = notification.clone();
            } else {
                guard.push(notification.clone());
            }
            Ok(())
        }

        async fn list_all(&self, profile_id: &str) -> Result<Vec<Notification>, AppError> {
            Ok(self
                .notifications
                .lock()
                .unwrap()
                .iter()
                .filter(|n| n.profile_id == profile_id)
                .cloned()
                .collect())
        }

        async fn mark_read(&self, notification_id: &str) -> Result<(), AppError> {
            let mut guard = self.notifications.lock().unwrap();
            if let Some(n) = guard.iter_mut().find(|n| n.id == notification_id) {
                n.read = true;
            }
            Ok(())
        }

        async fn mark_all_read(&self, profile_id: &str) -> Result<(), AppError> {
            let mut guard = self.notifications.lock().unwrap();
            for n in guard.iter_mut().filter(|n| n.profile_id == profile_id) {
                n.read = true;
            }
            Ok(())
        }

        async fn delete(&self, notification_id: &str) -> Result<(), AppError> {
            let mut guard = self.notifications.lock().unwrap();
            guard.retain(|n| n.id != notification_id);
            Ok(())
        }
    }

    fn mk_notification(id: &str, profile_id: &str, r#type: NotificationType) -> Notification {
        Notification {
            id: id.to_string(),
            profile_id: profile_id.to_string(),
            r#type,
            title: "Test notification".to_string(),
            message: Some("Test message".to_string()),
            timestamp: "2026-12-31T12:00:00Z".to_string(),
            read: false,
            action_type: None,
            action_label: None,
            dismissible: true,
            created_at: "2026-12-31T12:00:00Z".to_string(),
        }
    }

    #[tokio::test]
    async fn create_notification_inserts() {
        let repo = FakeNotificationRepo::default();
        let input = NotificationInput {
            profile_id: "user-1".to_string(),
            r#type: "info".to_string(),
            title: "Test notification".to_string(),
            message: Some("Hello".to_string()),
            timestamp: None,
            action_type: None,
            action_label: None,
            dismissible: Some(true),
        };
        let n = create_notification(&repo, input).await.expect("create");
        assert_eq!(n.profile_id, "user-1");
        assert_eq!(n.r#type, NotificationType::Info);
        assert!(!n.read);
        let all = list_notifications(&repo, "user-1").await.expect("list");
        assert_eq!(all.len(), 1);
    }

    #[tokio::test]
    async fn mark_notification_read_marks_read() {
        let repo = FakeNotificationRepo::with(vec![mk_notification(
            "n-1",
            "user-1",
            NotificationType::Info,
        )]);
        mark_notification_read(&repo, "n-1")
            .await
            .expect("mark read");
        let all = list_notifications(&repo, "user-1").await.expect("list");
        assert!(all[0].read);
    }

    #[tokio::test]
    async fn mark_all_notifications_read_marks_all() {
        let repo = FakeNotificationRepo::with(vec![
            mk_notification("n-1", "user-1", NotificationType::Info),
            mk_notification("n-2", "user-1", NotificationType::Warning),
        ]);
        mark_all_notifications_read(&repo, "user-1")
            .await
            .expect("mark all");
        let all = list_notifications(&repo, "user-1").await.expect("list");
        assert!(all.iter().all(|n| n.read));
    }

    #[tokio::test]
    async fn dismiss_notification_deletes() {
        let repo = FakeNotificationRepo::with(vec![mk_notification(
            "n-1",
            "user-1",
            NotificationType::Info,
        )]);
        dismiss_notification(&repo, "n-1").await.expect("dismiss");
        let all = list_notifications(&repo, "user-1").await.expect("list");
        assert!(all.is_empty());
    }

    #[tokio::test]
    async fn create_notification_rejects_empty_profile_id() {
        let repo = FakeNotificationRepo::default();
        let input = NotificationInput {
            profile_id: "".to_string(),
            r#type: "info".to_string(),
            title: "Test".to_string(),
            message: None,
            timestamp: None,
            action_type: None,
            action_label: None,
            dismissible: Some(true),
        };
        let err = create_notification(&repo, input)
            .await
            .expect_err("empty profile should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));
    }

    #[tokio::test]
    async fn create_notification_rejects_invalid_type() {
        let repo = FakeNotificationRepo::default();
        let input = NotificationInput {
            profile_id: "user-1".to_string(),
            r#type: "invalid-type".to_string(),
            title: "Test".to_string(),
            message: None,
            timestamp: None,
            action_type: None,
            action_label: None,
            dismissible: Some(true),
        };
        let err = create_notification(&repo, input)
            .await
            .expect_err("invalid type should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));
    }
}
