//! SQLite-backed document repository (S-085).
//!
//! All SQL is parameterized and lives here (never in commands). Implements the
//! [`DocumentRepository`](crate::application::ports::DocumentRepository) port.

use sqlx::sqlite::{SqliteConnectOptions, SqlitePool, SqlitePoolOptions};
use sqlx::FromRow;

use crate::application::ports::DocumentRepository;
use crate::domain::document::Document;
use crate::error::AppError;

/// SQLite-backed implementation of [`DocumentRepository`].
pub struct SqliteDocumentRepo {
    pool: SqlitePool,
}

impl SqliteDocumentRepo {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

#[derive(FromRow)]
struct DocumentRow {
    id: String,
    title: String,
    description: Option<String>,
    file_name: String,
    mime_type: String,
    size_bytes: i64,
    data_url: String,
    created_at: String,
    updated_at: String,
    number: Option<String>,
}

impl TryFrom<DocumentRow> for Document {
    type Error = AppError;

    fn try_from(row: DocumentRow) -> Result<Self, Self::Error> {
        Ok(Document {
            id: row.id,
            title: row.title,
            description: row.description,
            file_name: row.file_name,
            mime_type: row.mime_type,
            size_bytes: row.size_bytes,
            data_url: row.data_url,
            created_at: row.created_at,
            updated_at: row.updated_at,
            number: row.number,
        })
    }
}

const DOCUMENT_COLUMNS: &str = "id, title, description, file_name, mime_type, size_bytes, \
    data_url, created_at, updated_at, number";

#[allow(async_fn_in_trait)]
impl DocumentRepository for SqliteDocumentRepo {
    async fn list_all(&self) -> Result<Vec<Document>, AppError> {
        let rows: Vec<DocumentRow> = sqlx::query_as(&format!(
            "SELECT {DOCUMENT_COLUMNS} FROM documents ORDER BY created_at DESC, id DESC"
        ))
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter().map(Document::try_from).collect()
    }

    async fn get(&self, id: &str) -> Result<Option<Document>, AppError> {
        let row: Option<DocumentRow> = sqlx::query_as(&format!(
            "SELECT {DOCUMENT_COLUMNS} FROM documents WHERE id = ?1"
        ))
        .bind(id)
        .fetch_optional(&self.pool)
        .await?;
        row.map(Document::try_from).transpose()
    }

    async fn insert(&self, document: &Document) -> Result<(), AppError> {
        sqlx::query(
            "INSERT INTO documents (id, title, description, file_name, mime_type, size_bytes, \
             data_url, created_at, updated_at, number) \
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
        )
        .bind(&document.id)
        .bind(&document.title)
        .bind(&document.description)
        .bind(&document.file_name)
        .bind(&document.mime_type)
        .bind(document.size_bytes)
        .bind(&document.data_url)
        .bind(&document.created_at)
        .bind(&document.updated_at)
        .bind(&document.number)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn update(&self, document: &Document) -> Result<(), AppError> {
        sqlx::query(
            "UPDATE documents SET \
             title = ?2, description = ?3, file_name = ?4, mime_type = ?5, size_bytes = ?6, \
             data_url = ?7, updated_at = ?9 \
             WHERE id = ?1",
        )
        .bind(&document.id)
        .bind(&document.title)
        .bind(&document.description)
        .bind(&document.file_name)
        .bind(&document.mime_type)
        .bind(document.size_bytes)
        .bind(&document.data_url)
        .bind(&document.created_at)
        .bind(&document.updated_at)
        .bind(&document.number)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn delete(&self, id: &str) -> Result<(), AppError> {
        sqlx::query("DELETE FROM documents WHERE id = ?1")
            .bind(id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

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
        pool
    }

    fn document(id: &str) -> Document {
        Document {
            id: id.to_string(),
            title: "Contract".to_string(),
            description: Some("lease".to_string()),
            file_name: "contract.pdf".to_string(),
            mime_type: "application/pdf".to_string(),
            size_bytes: 2,
            data_url: "data:application/pdf;base64,aGk=".to_string(),
            created_at: "2026-12-05T00:00:00Z".to_string(),
            updated_at: "2026-12-05T00:00:00Z".to_string(),
            number: None,
        }
    }

    #[tokio::test]
    async fn insert_then_get_round_trips() {
        let pool = test_pool().await;
        let repo = SqliteDocumentRepo::new(pool.clone());
        let doc = document("d1");
        repo.insert(&doc).await.expect("insert");
        let got = repo.get("d1").await.expect("get").expect("some");
        assert_eq!(got.id, "d1");
        assert_eq!(got.mime_type, "application/pdf");
        assert_eq!(got.size_bytes, 2);
    }

    #[tokio::test]
    async fn get_missing_returns_none() {
        let pool = test_pool().await;
        let repo = SqliteDocumentRepo::new(pool);
        assert!(repo.get("nope").await.expect("get").is_none());
    }

    #[tokio::test]
    async fn list_all_returns_inserted_newest_first() {
        let pool = test_pool().await;
        let repo = SqliteDocumentRepo::new(pool.clone());
        repo.insert(&document("d1")).await.expect("insert d1");
        let mut newer = document("d2");
        newer.created_at = "2026-12-06T00:00:00Z".to_string();
        newer.updated_at = newer.created_at.clone();
        repo.insert(&newer).await.expect("insert d2");
        let all = repo.list_all().await.expect("list");
        assert_eq!(all.len(), 2);
        assert_eq!(all[0].id, "d2");
    }

    #[tokio::test]
    async fn update_changes_fields() {
        let pool = test_pool().await;
        let repo = SqliteDocumentRepo::new(pool.clone());
        repo.insert(&document("d1")).await.expect("insert");
        let mut updated = document("d1");
        updated.title = "Amended".to_string();
        updated.size_bytes = 8;
        updated.data_url = "data:application/pdf;base64,YWJjZGVmZ2g=".to_string();
        repo.update(&updated).await.expect("update");
        let got = repo.get("d1").await.expect("get").expect("some");
        assert_eq!(got.title, "Amended");
        assert_eq!(got.size_bytes, 8);
        assert_eq!(got.data_url, "data:application/pdf;base64,YWJjZGVmZ2g=");
    }

    #[tokio::test]
    async fn delete_removes() {
        let pool = test_pool().await;
        let repo = SqliteDocumentRepo::new(pool);
        repo.insert(&document("d1")).await.expect("insert");
        repo.delete("d1").await.expect("delete");
        assert!(repo.get("d1").await.expect("get").is_none());
    }

    #[tokio::test]
    async fn create_document_errors_when_no_sequence() {
        use crate::application::document::create_document;
        use crate::application::ports::DocumentNumberingRepository;
        use crate::domain::document::CreateDocumentInput;
        use crate::infrastructure::document_numbering_repo::SqliteDocumentNumberingRepo;
        let pool = test_pool().await;
        let doc_repo = SqliteDocumentRepo::new(pool.clone());
        let numbering_repo = SqliteDocumentNumberingRepo::new(pool);
        let input = CreateDocumentInput {
            title: "Contract".to_string(),
            description: None,
            file_name: "contract.pdf".to_string(),
            mime_type: "application/pdf".to_string(),
            size_bytes: 2,
            data_url: "data:application/pdf;base64,aGk=".to_string(),
            number: None,
        };
        let err = create_document(&doc_repo, &numbering_repo, input)
            .await
            .unwrap_err();
        match err {
            crate::error::AppError::InvalidInput(msg) => {
                assert!(
                    msg.contains("no active numbering sequence configured"),
                    "msg={}",
                    msg
                );
            }
            other => panic!("expected InvalidInput, got {:?}", other),
        }
    }

    #[tokio::test]
    async fn create_document_persists_allocated_number() {
        use crate::application::document::create_document;
        use crate::application::ports::DocumentNumberingRepository;
        use crate::domain::document::CreateDocumentInput;
        use crate::domain::document_numbering::DocumentNumberingSequence;
        use crate::infrastructure::document_numbering_repo::SqliteDocumentNumberingRepo;
        let pool = test_pool().await;
        let seq_repo = SqliteDocumentNumberingRepo::new(pool.clone());
        let seq = DocumentNumberingSequence {
            id: "s1".to_string(),
            document_type: "document".to_string(),
            period_key: "never".to_string(),
            pattern: "DOC-{seq:06}".to_string(),
            last_value: 0,
            prefix: "DOC-".to_string(),
            digits: 6,
            reset_policy: "never".to_string(),
            is_active: true,
            manual_override_allowed: false,
            created_at: "2026-01-01T00:00:00Z".to_string(),
            updated_at: "2026-01-01T00:00:00Z".to_string(),
        };
        seq_repo.upsert_sequence(&seq).await.expect("upsert");
        let doc_repo = SqliteDocumentRepo::new(pool.clone());
        let numbering_repo = SqliteDocumentNumberingRepo::new(pool.clone());
        let input = CreateDocumentInput {
            title: "Contract".to_string(),
            description: None,
            file_name: "contract.pdf".to_string(),
            mime_type: "application/pdf".to_string(),
            size_bytes: 2,
            data_url: "data:application/pdf;base64,aGk=".to_string(),
            number: None,
        };
        let doc = create_document(&doc_repo, &numbering_repo, input)
            .await
            .expect("create");
        assert_eq!(doc.number, Some("DOC-DOC-000001".to_string()));
        let got = doc_repo.get(&doc.id).await.expect("get").expect("some");
        assert_eq!(got.number, Some("DOC-DOC-000001".to_string()));
    }

    #[tokio::test]
    async fn update_document_preserves_number() {
        use crate::application::document::{create_document, update_document};
        use crate::application::ports::DocumentNumberingRepository;
        use crate::domain::document::CreateDocumentInput;
        use crate::domain::document::UpdateDocumentInput;
        use crate::domain::document_numbering::DocumentNumberingSequence;
        use crate::infrastructure::document_numbering_repo::SqliteDocumentNumberingRepo;
        let pool = test_pool().await;
        let seq_repo = SqliteDocumentNumberingRepo::new(pool.clone());
        let seq = DocumentNumberingSequence {
            id: "s1".to_string(),
            document_type: "document".to_string(),
            period_key: "never".to_string(),
            pattern: "DOC-{seq:06}".to_string(),
            last_value: 0,
            prefix: "DOC-".to_string(),
            digits: 6,
            reset_policy: "never".to_string(),
            is_active: true,
            manual_override_allowed: false,
            created_at: "2026-01-01T00:00:00Z".to_string(),
            updated_at: "2026-01-01T00:00:00Z".to_string(),
        };
        seq_repo.upsert_sequence(&seq).await.expect("upsert");
        let doc_repo = SqliteDocumentRepo::new(pool.clone());
        let numbering_repo = SqliteDocumentNumberingRepo::new(pool.clone());
        let input = CreateDocumentInput {
            title: "Contract".to_string(),
            description: None,
            file_name: "contract.pdf".to_string(),
            mime_type: "application/pdf".to_string(),
            size_bytes: 2,
            data_url: "data:application/pdf;base64,aGk=".to_string(),
            number: None,
        };
        let created = create_document(&doc_repo, &numbering_repo, input)
            .await
            .expect("create");
        let updated = update_document(
            &doc_repo,
            UpdateDocumentInput {
                id: created.id.clone(),
                title: Some("Amended".to_string()),
                ..Default::default()
            },
        )
        .await
        .expect("update");
        assert_eq!(updated.number, Some("DOC-DOC-000001".to_string()));
    }
}
