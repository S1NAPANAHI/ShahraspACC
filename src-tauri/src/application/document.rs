//! Document use cases (S-085).
//!
//! Orchestrates the `DocumentRepository` port. Business rules live here; commands
//! are thin adapters that call these functions.

use crate::application::document_numbering::allocate_number;
use crate::application::ports::{DocumentNumberingRepository, DocumentRepository};
use crate::domain::document::{CreateDocumentInput, Document, UpdateDocumentInput};
use crate::error::AppError;
use chrono::Utc;
use uuid::Uuid;

/// Use case: list all documents, newest first by created_at then id.
pub async fn list_documents<R: DocumentRepository>(repo: &R) -> Result<Vec<Document>, AppError> {
    repo.list_all().await
}

/// Use case: fetch a single document by id, or `None` if absent.
pub async fn get_document<R: DocumentRepository>(
    repo: &R,
    id: &str,
) -> Result<Option<Document>, AppError> {
    repo.get(id).await
}

/// Use case: create a new document. Validates input, persists.
pub async fn create_document<R: DocumentRepository, N: DocumentNumberingRepository>(
    repo: &R,
    numbering_repo: &N,
    input: CreateDocumentInput,
) -> Result<Document, AppError> {
    input.validate()?;
    let today = Utc::now().format("%Y-%m-%d").to_string();
    let number =
        allocate_number(numbering_repo, "document", &today, input.number.as_deref()).await?;
    let now = Utc::now().to_rfc3339();
    let document = Document {
        id: Uuid::new_v4().to_string(),
        title: input.title,
        description: input.description,
        file_name: input.file_name,
        mime_type: input.mime_type,
        size_bytes: input.size_bytes,
        data_url: input.data_url,
        created_at: now.clone(),
        updated_at: now,
        number: Some(number),
    };
    repo.insert(&document).await?;
    Ok(document)
}

/// Use case: update an existing document. Only supplied fields are changed.
pub async fn update_document<R: DocumentRepository>(
    repo: &R,
    input: UpdateDocumentInput,
) -> Result<Document, AppError> {
    input.validate()?;
    let existing = repo
        .get(&input.id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown document id: {}", input.id)))?;
    let now = Utc::now().to_rfc3339();
    let document = Document {
        id: existing.id,
        title: input.title.unwrap_or(existing.title),
        description: input.description.or(existing.description),
        file_name: input.file_name.unwrap_or(existing.file_name),
        mime_type: input.mime_type.unwrap_or(existing.mime_type),
        size_bytes: input.size_bytes.unwrap_or(existing.size_bytes),
        data_url: input.data_url.unwrap_or(existing.data_url),
        created_at: existing.created_at,
        updated_at: now,
        number: existing.number,
    };
    repo.update(&document).await?;
    Ok(document)
}

/// Use case: delete a document by id.
pub async fn delete_document<R: DocumentRepository>(repo: &R, id: &str) -> Result<(), AppError> {
    repo.get(id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("unknown document id: {id}")))?;
    repo.delete(id).await
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::{Arc, Mutex};

    #[derive(Default, Clone)]
    struct FakeDocumentRepo {
        documents: Arc<Mutex<Vec<Document>>>,
    }

    impl FakeDocumentRepo {
        fn with(documents: Vec<Document>) -> Self {
            Self {
                documents: Arc::new(Mutex::new(documents)),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl DocumentRepository for FakeDocumentRepo {
        async fn list_all(&self) -> Result<Vec<Document>, AppError> {
            Ok(self.documents.lock().unwrap().clone())
        }
        async fn get(&self, id: &str) -> Result<Option<Document>, AppError> {
            Ok(self
                .documents
                .lock()
                .unwrap()
                .iter()
                .find(|d| d.id == id)
                .cloned())
        }
        async fn insert(&self, document: &Document) -> Result<(), AppError> {
            self.documents.lock().unwrap().push(document.clone());
            Ok(())
        }
        async fn update(&self, document: &Document) -> Result<(), AppError> {
            let mut guard = self.documents.lock().unwrap();
            match guard.iter_mut().find(|d| d.id == document.id) {
                Some(existing) => *existing = document.clone(),
                None => {
                    return Err(AppError::InvalidInput(format!(
                        "unknown document id: {}",
                        document.id
                    )))
                }
            }
            Ok(())
        }
        async fn delete(&self, id: &str) -> Result<(), AppError> {
            let mut guard = self.documents.lock().unwrap();
            if !guard.iter().any(|d| d.id == id) {
                return Err(AppError::InvalidInput(format!("unknown document id: {id}")));
            }
            guard.retain(|d| d.id != id);
            Ok(())
        }
    }

    #[derive(Default, Clone)]
    struct FakeDocumentNumberingRepo;

    #[allow(async_fn_in_trait)]
    impl DocumentNumberingRepository for FakeDocumentNumberingRepo {
        async fn upsert_sequence(
            &self,
            _s: &crate::domain::document_numbering::DocumentNumberingSequence,
        ) -> Result<(), AppError> {
            Ok(())
        }
        async fn get_sequence(
            &self,
            _dt: &str,
            _pk: &str,
        ) -> Result<Option<crate::domain::document_numbering::DocumentNumberingSequence>, AppError>
        {
            Ok(Some(
                crate::domain::document_numbering::DocumentNumberingSequence {
                    id: "s1".to_string(),
                    document_type: "document".to_string(),
                    period_key: "2026".to_string(),
                    pattern: "{prefix}{period}-{seq:06}".to_string(),
                    last_value: 0,
                    prefix: "DOC-".to_string(),
                    digits: 6,
                    reset_policy: "yearly".to_string(),
                    is_active: true,
                    manual_override_allowed: false,
                    created_at: "2026-01-01T00:00:00Z".to_string(),
                    updated_at: "2026-01-01T00:00:00Z".to_string(),
                },
            ))
        }
        async fn get_all_sequences(
            &self,
        ) -> Result<Vec<crate::domain::document_numbering::DocumentNumberingSequence>, AppError>
        {
            Ok(vec![
                crate::domain::document_numbering::DocumentNumberingSequence {
                    id: "s1".to_string(),
                    document_type: "document".to_string(),
                    period_key: "2026".to_string(),
                    pattern: "{prefix}{period}-{seq:06}".to_string(),
                    last_value: 0,
                    prefix: "DOC-".to_string(),
                    digits: 6,
                    reset_policy: "yearly".to_string(),
                    is_active: true,
                    manual_override_allowed: false,
                    created_at: "2026-01-01T00:00:00Z".to_string(),
                    updated_at: "2026-01-01T00:00:00Z".to_string(),
                },
            ])
        }
        async fn allocate_number(
            &self,
            _dt: &str,
            _pk: &str,
            _seq: &crate::domain::document_numbering::DocumentNumberingSequence,
        ) -> Result<i64, AppError> {
            Ok(1)
        }
        async fn validate_uniqueness(&self, _dt: &str, _n: &str) -> Result<bool, AppError> {
            Ok(true)
        }
    }

    fn input(title: &str) -> CreateDocumentInput {
        CreateDocumentInput {
            title: title.to_string(),
            description: None,
            file_name: "note.txt".to_string(),
            mime_type: "text/plain".to_string(),
            size_bytes: 2,
            data_url: "data:text/plain;base64,aGk=".to_string(),
            number: None,
        }
    }

    #[tokio::test]
    async fn create_validates_and_persists() {
        let repo = FakeDocumentRepo::default();
        let numbering_repo = FakeDocumentNumberingRepo::default();
        let created = create_document(&repo, &numbering_repo, input("Contract"))
            .await
            .expect("create");
        assert_eq!(created.title, "Contract");
        assert_eq!(created.size_bytes, 2);
        assert!(repo.get(&created.id).await.expect("get").is_some());
    }

    #[tokio::test]
    async fn create_rejects_bad_mime() {
        let repo = FakeDocumentRepo::default();
        let numbering_repo = FakeDocumentNumberingRepo::default();
        let mut bad = input("Bad");
        bad.mime_type = "application/x-msdownload".to_string();
        assert!(create_document(&repo, &numbering_repo, bad).await.is_err());
    }

    #[tokio::test]
    async fn update_merges_and_persists() {
        let repo = FakeDocumentRepo::default();
        let numbering_repo = FakeDocumentNumberingRepo::default();
        let created = create_document(&repo, &numbering_repo, input("Contract"))
            .await
            .expect("create");
        let updated = update_document(
            &repo,
            UpdateDocumentInput {
                id: created.id.clone(),
                title: Some("Amended".to_string()),
                ..Default::default()
            },
        )
        .await
        .expect("update");
        assert_eq!(updated.title, "Amended");
        assert_eq!(updated.file_name, "note.txt");
    }

    #[tokio::test]
    async fn update_metadata_only_preserves_file_and_description() {
        let repo = FakeDocumentRepo::default();
        let numbering_repo = FakeDocumentNumberingRepo::default();
        let created = create_document(&repo, &numbering_repo, input("Contract"))
            .await
            .expect("create");
        let with_description = update_document(
            &repo,
            UpdateDocumentInput {
                id: created.id.clone(),
                description: Some("initial".to_string()),
                ..Default::default()
            },
        )
        .await
        .expect("description update");
        assert_eq!(with_description.description.as_deref(), Some("initial"));

        let updated = update_document(
            &repo,
            UpdateDocumentInput {
                id: created.id.clone(),
                title: Some("Amended".to_string()),
                ..Default::default()
            },
        )
        .await
        .expect("update");
        assert_eq!(updated.title, "Amended");
        assert_eq!(updated.description.as_deref(), Some("initial"));
        assert_eq!(updated.file_name, "note.txt");
        assert_eq!(updated.mime_type, "text/plain");
        assert_eq!(updated.size_bytes, 2);
        assert_eq!(updated.data_url, "data:text/plain;base64,aGk=");
        assert_eq!(updated.created_at, created.created_at);
        assert!(updated.updated_at >= created.updated_at);
    }

    #[tokio::test]
    async fn update_full_file_replacement_persists_all_fields() {
        let repo = FakeDocumentRepo::default();
        let numbering_repo = FakeDocumentNumberingRepo::default();
        let created = create_document(&repo, &numbering_repo, input("Contract"))
            .await
            .expect("create");
        let updated = update_document(
            &repo,
            UpdateDocumentInput {
                id: created.id.clone(),
                title: Some("Replacement".to_string()),
                description: Some("replaced".to_string()),
                file_name: Some("replacement.pdf".to_string()),
                mime_type: Some("application/pdf".to_string()),
                size_bytes: Some(8),
                data_url: Some("data:application/pdf;base64,YWJjZGVmZ2g=".to_string()),
                ..Default::default()
            },
        )
        .await
        .expect("update");
        assert_eq!(updated.title, "Replacement");
        assert_eq!(updated.description.as_deref(), Some("replaced"));
        assert_eq!(updated.file_name, "replacement.pdf");
        assert_eq!(updated.mime_type, "application/pdf");
        assert_eq!(updated.size_bytes, 8);
        assert_eq!(updated.data_url, "data:application/pdf;base64,YWJjZGVmZ2g=");
        assert_eq!(updated.created_at, created.created_at);
        assert!(updated.updated_at >= created.updated_at);
    }

    #[tokio::test]
    async fn update_partial_file_fields_are_rejected() {
        let repo = FakeDocumentRepo::default();
        let numbering_repo = FakeDocumentNumberingRepo::default();
        let created = create_document(&repo, &numbering_repo, input("Contract"))
            .await
            .expect("create");
        let error = update_document(
            &repo,
            UpdateDocumentInput {
                id: created.id.clone(),
                file_name: Some("partial.txt".to_string()),
                ..Default::default()
            },
        )
        .await
        .expect_err("partial file fields must be rejected");
        assert!(matches!(error, crate::error::AppError::InvalidInput(_)));
    }

    #[tokio::test]
    async fn update_empty_description_clears_it() {
        let repo = FakeDocumentRepo::default();
        let numbering_repo = FakeDocumentNumberingRepo::default();
        let created = create_document(&repo, &numbering_repo, input("Contract"))
            .await
            .expect("create");
        let updated = update_document(
            &repo,
            UpdateDocumentInput {
                id: created.id.clone(),
                description: Some(String::new()),
                ..Default::default()
            },
        )
        .await
        .expect("update");
        assert_eq!(updated.description.as_deref(), Some(""));
    }

    #[tokio::test]
    async fn delete_unknown_errors() {
        let repo = FakeDocumentRepo::default();
        let numbering_repo = FakeDocumentNumberingRepo::default();
        assert!(delete_document(&repo, "missing").await.is_err());
    }
}
