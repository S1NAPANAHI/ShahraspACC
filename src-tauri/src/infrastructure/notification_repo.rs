//! SQLite-backed notification repository.
//!
//! All SQL is parameterized and lives here (never in commands). Implements the
//! [`NotificationRepository`](crate::application::ports::NotificationRepository) port.
//! `insert` is an upsert on `id`, so callers can re-insert a notification to flip
//! `read` or refresh fields.

use sqlx::sqlite::SqlitePool;
use sqlx::FromRow;

use crate::application::ports::NotificationRepository;
use crate::domain::notification::{Notification, NotificationInput, NotificationType};
use crate::error::AppError;

/// SQLite-backed implementation of [`NotificationRepository`].
pub struct SqliteNotificationRepo {
    pool: SqlitePool,
}

impl SqliteNotificationRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct NotificationRow {
    id: String,
    profile_id: String,
    r#type: String,
    title: String,
    message: Option<String>,
    timestamp: String,
    read: i64,
    action_type: Option<String>,
    action_label: Option<String>,
    dismissible: i64,
    created_at: String,
}

impl From<NotificationRow> for Notification {
    fn from(row: NotificationRow) -> Self {
        Notification {
            id: row.id,
            profile_id: row.profile_id,
            r#type: NotificationType::from_str(&row.r#type)
                .expect("stored notification type is valid"),
            title: row.title,
            message: row.message,
            timestamp: row.timestamp,
            read: row.read != 0,
            action_type: row.action_type,
            action_label: row.action_label,
            dismissible: row.dismissible != 0,
            created_at: row.created_at,
        }
    }
}

#[allow(async_fn_in_trait)]
impl NotificationRepository for SqliteNotificationRepo {
    async fn insert(&self, notification: &Notification) -> Result<(), AppError> {
        sqlx::query(
            "INSERT OR REPLACE INTO notifications \
             (id, profile_id, type, title, message, timestamp, read, \
              action_type, action_label, dismissible, created_at) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)",
        )
        .bind(&notification.id)
        .bind(&notification.profile_id)
        .bind(notification.r#type.as_str())
        .bind(&notification.title)
        .bind(&notification.message)
        .bind(&notification.timestamp)
        .bind(if notification.read { 1i64 } else { 0i64 })
        .bind(&notification.action_type)
        .bind(&notification.action_label)
        .bind(if notification.dismissible { 1i64 } else { 0i64 })
        .bind(&notification.created_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn list_all(&self, profile_id: &str) -> Result<Vec<Notification>, AppError> {
        let rows: Vec<NotificationRow> = sqlx::query_as(
            "SELECT id, profile_id, type, title, message, timestamp, read, \
             action_type, action_label, dismissible, created_at FROM notifications \
             WHERE profile_id = ?1 \
             ORDER BY timestamp DESC, id DESC",
        )
        .bind(profile_id)
        .fetch_all(&self.pool)
        .await?;
        Ok(rows.into_iter().map(Notification::from).collect())
    }

    async fn mark_read(&self, notification_id: &str) -> Result<(), AppError> {
        sqlx::query("UPDATE notifications SET read = 1 WHERE id = ?1")
            .bind(notification_id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    async fn mark_all_read(&self, profile_id: &str) -> Result<(), AppError> {
        sqlx::query("UPDATE notifications SET read = 1 WHERE profile_id = ?1")
            .bind(profile_id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    async fn delete(&self, notification_id: &str) -> Result<(), AppError> {
        sqlx::query("DELETE FROM notifications WHERE id = ?1")
            .bind(notification_id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::notification::NotificationType;
    use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

    async fn test_pool() -> SqlitePool {
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .idle_timeout(None)
            .max_lifetime(None)
            .connect_with(
                SqliteConnectOptions::new()
                    .filename(":memory:")
                    .foreign_keys(true),
            )
            .await
            .expect("in-memory pool");

        sqlx::migrate!("./migrations")
            .run(&pool)
            .await
            .expect("migrations");

        // Seed a user so profile_id FK (users(id)) is satisfied.
        sqlx::query("INSERT INTO users (id, phone, full_name) VALUES (?1, ?2, ?3)")
            .bind("user-1")
            .bind("+989120000000")
            .bind("Test User 1")
            .execute(&pool)
            .await
            .expect("seed user 1");
        sqlx::query("INSERT INTO users (id, phone, full_name) VALUES (?1, ?2, ?3)")
            .bind("user-2")
            .bind("+989120000001")
            .bind("Test User 2")
            .execute(&pool)
            .await
            .expect("seed user 2");

        pool
    }

    #[tokio::test]
    async fn insert_then_get_by_id_round_trips() {
        let pool = test_pool().await;
        let repo = SqliteNotificationRepo::new(pool.clone());
        let notification = Notification {
            id: "n-1".to_string(),
            profile_id: "user-1".to_string(),
            r#type: NotificationType::Info,
            title: "Test notification".to_string(),
            message: Some("Hello".to_string()),
            timestamp: "2026-12-31T12:00:00Z".to_string(),
            read: false,
            action_type: None,
            action_label: None,
            dismissible: true,
            created_at: "2026-12-31T12:00:00Z".to_string(),
        };
        repo.insert(&notification).await.expect("insert");
        let all = repo.list_all("user-1").await.expect("list");
        assert_eq!(all.len(), 1);
        assert_eq!(all[0].id, "n-1");
        assert_eq!(all[0].title, "Test notification");
        assert!(!all[0].read);
    }

    #[tokio::test]
    async fn mark_read_marks_read() {
        let pool = test_pool().await;
        let repo = SqliteNotificationRepo::new(pool.clone());
        repo.insert(&Notification {
            id: "n-1".to_string(),
            profile_id: "user-1".to_string(),
            r#type: NotificationType::Info,
            title: "Test".to_string(),
            message: None,
            timestamp: "2026-12-31T12:00:00Z".to_string(),
            read: false,
            action_type: None,
            action_label: None,
            dismissible: true,
            created_at: "2026-12-31T12:00:00Z".to_string(),
        })
        .await
        .expect("insert");
        repo.mark_read("n-1").await.expect("mark read");
        let all = repo.list_all("user-1").await.expect("list");
        assert!(all[0].read);
    }

    #[tokio::test]
    async fn mark_all_read_marks_all() {
        let pool = test_pool().await;
        let repo = SqliteNotificationRepo::new(pool.clone());
        repo.insert(&Notification {
            id: "n-1".to_string(),
            profile_id: "user-1".to_string(),
            r#type: NotificationType::Info,
            title: "One".to_string(),
            message: None,
            timestamp: "2026-12-31T12:00:00Z".to_string(),
            read: false,
            action_type: None,
            action_label: None,
            dismissible: true,
            created_at: "2026-12-31T12:00:00Z".to_string(),
        })
        .await
        .expect("insert 1");
        repo.insert(&Notification {
            id: "n-2".to_string(),
            profile_id: "user-1".to_string(),
            r#type: NotificationType::Warning,
            title: "Two".to_string(),
            message: None,
            timestamp: "2026-12-31T12:00:00Z".to_string(),
            read: false,
            action_type: None,
            action_label: None,
            dismissible: true,
            created_at: "2026-12-31T12:00:00Z".to_string(),
        })
        .await
        .expect("insert 2");
        repo.mark_all_read("user-1").await.expect("mark all");
        let all = repo.list_all("user-1").await.expect("list");
        assert!(all.iter().all(|n| n.read));
    }

    #[tokio::test]
    async fn delete_removes_notification() {
        let pool = test_pool().await;
        let repo = SqliteNotificationRepo::new(pool.clone());
        repo.insert(&Notification {
            id: "n-1".to_string(),
            profile_id: "user-1".to_string(),
            r#type: NotificationType::Info,
            title: "Test".to_string(),
            message: None,
            timestamp: "2026-12-31T12:00:00Z".to_string(),
            read: false,
            action_type: None,
            action_label: None,
            dismissible: true,
            created_at: "2026-12-31T12:00:00Z".to_string(),
        })
        .await
        .expect("insert");
        repo.delete("n-1").await.expect("delete");
        let all = repo.list_all("user-1").await.expect("list");
        assert!(all.is_empty());
    }

    #[tokio::test]
    async fn list_all_sorted_by_timestamp_desc() {
        let pool = test_pool().await;
        let repo = SqliteNotificationRepo::new(pool.clone());
        repo.insert(&Notification {
            id: "n-1".to_string(),
            profile_id: "user-1".to_string(),
            r#type: NotificationType::Info,
            title: "Older".to_string(),
            message: None,
            timestamp: "2026-12-30T12:00:00Z".to_string(),
            read: false,
            action_type: None,
            action_label: None,
            dismissible: true,
            created_at: "2026-12-30T12:00:00Z".to_string(),
        })
        .await
        .expect("insert old");
        repo.insert(&Notification {
            id: "n-2".to_string(),
            profile_id: "user-1".to_string(),
            r#type: NotificationType::Warning,
            title: "Newer".to_string(),
            message: None,
            timestamp: "2026-12-31T12:00:00Z".to_string(),
            read: false,
            action_type: None,
            action_label: None,
            dismissible: true,
            created_at: "2026-12-31T12:00:00Z".to_string(),
        })
        .await
        .expect("insert new");
        let all = repo.list_all("user-1").await.expect("list");
        assert_eq!(all.len(), 2);
        assert_eq!(all[0].id, "n-2");
        assert_eq!(all[1].id, "n-1");
    }

    #[tokio::test]
    async fn list_all_scoped_by_profile() {
        let pool = test_pool().await;
        let repo = SqliteNotificationRepo::new(pool.clone());
        repo.insert(&Notification {
            id: "n-1".to_string(),
            profile_id: "user-1".to_string(),
            r#type: NotificationType::Info,
            title: "User 1 notification".to_string(),
            message: None,
            timestamp: "2026-12-31T12:00:00Z".to_string(),
            read: false,
            action_type: None,
            action_label: None,
            dismissible: true,
            created_at: "2026-12-31T12:00:00Z".to_string(),
        })
        .await
        .expect("insert user1");
        repo.insert(&Notification {
            id: "n-2".to_string(),
            profile_id: "user-2".to_string(),
            r#type: NotificationType::Warning,
            title: "User 2 notification".to_string(),
            message: None,
            timestamp: "2026-12-31T12:00:00Z".to_string(),
            read: false,
            action_type: None,
            action_label: None,
            dismissible: true,
            created_at: "2026-12-31T12:00:00Z".to_string(),
        })
        .await
        .expect("insert user2");
        let all = repo.list_all("user-1").await.expect("all user1");
        assert_eq!(all.len(), 1);
        assert_eq!(all[0].profile_id, "user-1");
    }
}
