//! Document numbering use cases.
//!
//! Orchestrates the `DocumentNumberingRepository` port: configure sequences,
//! allocate the next gap-free number atomically, preview without allocating,
//! and validate manual overrides. Business rules live here; commands are thin
//! adapters. Pure rendering/validation is delegated to the domain layer.

use crate::application::ports::DocumentNumberingRepository;
use crate::domain::document_numbering::{
    compute_period_key, count_seq_tokens, parse_pattern, render_number, validate_manual_override,
    validate_reset_policy, DocumentNumberingSequence, PERIOD_NEVER,
};
use crate::error::AppError;
use chrono::Utc;
use uuid::Uuid;

/// Allocate the next gap-free document number for `document_type` and
/// `document_date`, inside the repository's atomic allocation.
///
/// The sequence for `(document_type, period_key)` is resolved from the
/// document date and the sequence's reset policy. If `manual_override` is
/// supplied, it is format-validated, uniqueness-checked, and the series is
/// moved forward to that value.
#[allow(clippy::too_many_arguments)]
pub async fn allocate_number<R: DocumentNumberingRepository>(
    repo: &R,
    document_type: &str,
    document_date: &str,
    manual_override: Option<&str>,
) -> Result<String, AppError> {
    if document_type.trim().is_empty() {
        return Err(AppError::InvalidInput(
            "document type is required".to_string(),
        ));
    }
    let sequence = resolve_sequence(repo, document_type, document_date).await?;

    if let Some(manual) = manual_override {
        validate_manual_override(manual, &sequence)?;
        let unique = repo.validate_uniqueness(document_type, manual).await?;
        if !unique {
            return Err(AppError::InvalidInput(format!(
                "document number {manual} is already in use"
            )));
        }
        let seq_value = extract_seq_value(manual, &sequence)?;
        let mut updated = sequence.clone();
        updated.last_value = seq_value;
        updated.updated_at = now();
        repo.upsert_sequence(&updated).await?;
        return Ok(manual.to_string());
    }

    let new_last = repo
        .allocate_number(document_type, &sequence.period_key, &sequence)
        .await?;
    Ok(render_number(
        &sequence.prefix,
        new_last,
        sequence.digits,
        &sequence.period_key,
        Some(&sequence.pattern),
    ))
}

/// Preview the next number without allocating it.
pub async fn get_next_preview<R: DocumentNumberingRepository>(
    repo: &R,
    document_type: &str,
    document_date: &str,
) -> Result<String, AppError> {
    if document_type.trim().is_empty() {
        return Err(AppError::InvalidInput(
            "document type is required".to_string(),
        ));
    }
    let sequence = resolve_sequence(repo, document_type, document_date).await?;
    let next = sequence.last_value + 1;
    Ok(render_number(
        &sequence.prefix,
        next,
        sequence.digits,
        &sequence.period_key,
        Some(&sequence.pattern),
    ))
}

/// Get the configured sequence for `(document_type, period_key)`.
pub async fn get_sequence<R: DocumentNumberingRepository>(
    repo: &R,
    document_type: &str,
    period_key: &str,
) -> Result<Option<DocumentNumberingSequence>, AppError> {
    repo.get_sequence(document_type, period_key).await
}

/// Create or update a numbering sequence config.
pub async fn upsert_sequence<R: DocumentNumberingRepository>(
    repo: &R,
    sequence: &DocumentNumberingSequence,
) -> Result<(), AppError> {
    if sequence.document_type.trim().is_empty() {
        return Err(AppError::InvalidInput(
            "document type is required".to_string(),
        ));
    }
    validate_reset_policy(&sequence.reset_policy)?;
    if sequence.digits == 0 {
        return Err(AppError::InvalidInput(
            "digits must be greater than 0".to_string(),
        ));
    }
    // The pattern template must contain exactly one {seq} / {seq:N} token.
    parse_pattern(&sequence.pattern)?;
    repo.upsert_sequence(sequence).await
}

/// List all configured numbering sequences.
pub async fn get_all_sequences<R: DocumentNumberingRepository>(
    repo: &R,
) -> Result<Vec<DocumentNumberingSequence>, AppError> {
    repo.get_all_sequences().await
}

/// Check whether `number` is already in use for `document_type`.
pub async fn validate_number_uniqueness<R: DocumentNumberingRepository>(
    repo: &R,
    document_type: &str,
    number: &str,
) -> Result<bool, AppError> {
    if number.trim().is_empty() {
        return Err(AppError::InvalidInput("number is required".to_string()));
    }
    repo.validate_uniqueness(document_type, number).await
}

// --- helpers ---

fn now() -> String {
    Utc::now().to_rfc3339()
}

/// Resolve the active sequence for `document_type` and `document_date` by
/// matching each configured sequence's reset policy against the date.
async fn resolve_sequence<R: DocumentNumberingRepository>(
    repo: &R,
    document_type: &str,
    document_date: &str,
) -> Result<DocumentNumberingSequence, AppError> {
    let sequences = repo.get_all_sequences().await?;
    let candidates: Vec<&DocumentNumberingSequence> = sequences
        .iter()
        .filter(|s| s.document_type == document_type)
        .collect();
    for seq in &candidates {
        let Ok(period) = compute_period_key(document_date, &seq.reset_policy) else {
            continue;
        };
        if period == seq.period_key {
            return Ok((*seq).clone());
        }
    }
    Err(AppError::InvalidInput(format!(
        "no active numbering sequence configured for document type '{document_type}' and date {document_date}"
    )))
}

/// Extract the numeric sequence value from a manually-supplied number.
fn extract_seq_value(number: &str, sequence: &DocumentNumberingSequence) -> Result<i64, AppError> {
    let rest = number.strip_prefix(&sequence.prefix).unwrap_or(number);
    let run: Option<&str> = rest
        .split(|c: char| !c.is_ascii_digit())
        .find(|run| run.len() == sequence.digits && run.parse::<i64>().is_ok());
    let run = run.ok_or_else(|| {
        AppError::InvalidInput(format!(
            "manual number must contain a {}-digit sequence",
            sequence.digits
        ))
    })?;
    run.parse::<i64>()
        .map_err(|_| AppError::InvalidInput("manual number sequence is not numeric".to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::{Arc, Mutex};

    use crate::domain::document_numbering::DocumentNumberingSequence;

    #[derive(Default, Clone)]
    struct FakeDocumentNumberingRepo {
        sequences: Arc<Mutex<Vec<DocumentNumberingSequence>>>,
    }

    impl FakeDocumentNumberingRepo {
        fn with(sequences: Vec<DocumentNumberingSequence>) -> Self {
            Self {
                sequences: Arc::new(Mutex::new(sequences)),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl DocumentNumberingRepository for FakeDocumentNumberingRepo {
        async fn upsert_sequence(
            &self,
            sequence: &DocumentNumberingSequence,
        ) -> Result<(), AppError> {
            let mut guard = self.sequences.lock().unwrap();
            if let Some(pos) = guard.iter().position(|s| {
                s.document_type == sequence.document_type && s.period_key == sequence.period_key
            }) {
                guard[pos] = sequence.clone();
            } else {
                guard.push(sequence.clone());
            }
            Ok(())
        }

        async fn get_sequence(
            &self,
            document_type: &str,
            period_key: &str,
        ) -> Result<Option<DocumentNumberingSequence>, AppError> {
            Ok(self
                .sequences
                .lock()
                .unwrap()
                .iter()
                .find(|s| s.document_type == document_type && s.period_key == period_key)
                .cloned())
        }

        async fn get_all_sequences(&self) -> Result<Vec<DocumentNumberingSequence>, AppError> {
            Ok(self.sequences.lock().unwrap().clone())
        }

        async fn allocate_number(
            &self,
            document_type: &str,
            period_key: &str,
            sequence: &DocumentNumberingSequence,
        ) -> Result<i64, AppError> {
            let mut guard = self.sequences.lock().unwrap();
            let pos = guard
                .iter()
                .position(|s| s.document_type == document_type && s.period_key == period_key)
                .ok_or_else(|| {
                    AppError::InvalidInput("sequence not found for allocation".to_string())
                })?;
            let next = guard[pos].last_value + 1;
            let mut updated = guard[pos].clone();
            updated.last_value = next;
            updated.updated_at = now();
            guard[pos] = updated;
            Ok(next)
        }

        async fn validate_uniqueness(
            &self,
            document_type: &str,
            number: &str,
        ) -> Result<bool, AppError> {
            let guard = self.sequences.lock().unwrap();
            let seq = guard.iter().find(|s| s.document_type == document_type);
            let Some(seq) = seq else {
                return Ok(true);
            };
            let rest = number.strip_prefix(&seq.prefix).unwrap_or(number);
            let already_used = rest.split(|c: char| !c.is_ascii_digit()).any(|run| {
                run.len() == seq.digits && run.parse::<i64>().map_or(false, |v| v <= seq.last_value)
            });
            Ok(!already_used)
        }
    }

    fn monthly_seq() -> DocumentNumberingSequence {
        DocumentNumberingSequence {
            id: Uuid::new_v4().to_string(),
            document_type: "invoice".to_string(),
            period_key: "2026-12".to_string(),
            pattern: "{YYYY}-{seq:06}".to_string(),
            last_value: 7,
            prefix: "INV-".to_string(),
            digits: 6,
            reset_policy: "monthly".to_string(),
            is_active: true,
            manual_override_allowed: true,
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        }
    }

    #[tokio::test]
    async fn allocate_number_increments_gap_free() {
        let repo = FakeDocumentNumberingRepo::with(vec![monthly_seq()]);
        let n1 = allocate_number(&repo, "invoice", "2026-12-15", None)
            .await
            .expect("alloc 1");
        assert_eq!(n1, "INV-2026-000008");
        let n2 = allocate_number(&repo, "invoice", "2026-12-16", None)
            .await
            .expect("alloc 2");
        assert_eq!(n2, "INV-2026-000009");
    }

    #[tokio::test]
    async fn preview_does_not_allocate() {
        let repo = FakeDocumentNumberingRepo::with(vec![monthly_seq()]);
        let p = get_next_preview(&repo, "invoice", "2026-12-15")
            .await
            .expect("preview");
        assert_eq!(p, "INV-2026-000008");
        // last_value unchanged
        let seq = get_sequence(&repo, "invoice", "2026-12")
            .await
            .expect("get")
            .unwrap();
        assert_eq!(seq.last_value, 7);
    }

    #[tokio::test]
    async fn manual_override_moves_series_forward() {
        let repo = FakeDocumentNumberingRepo::with(vec![monthly_seq()]);
        let n = allocate_number(&repo, "invoice", "2026-12-15", Some("INV-2026-000042"))
            .await
            .expect("manual");
        assert_eq!(n, "INV-2026-000042");
        let next = allocate_number(&repo, "invoice", "2026-12-16", None)
            .await
            .expect("alloc after manual");
        assert_eq!(next, "INV-2026-000043");
    }

    #[tokio::test]
    async fn manual_override_rejects_when_not_allowed() {
        let mut s = monthly_seq();
        s.manual_override_allowed = false;
        let repo = FakeDocumentNumberingRepo::with(vec![s]);
        let err = allocate_number(&repo, "invoice", "2026-12-15", Some("INV-2026-000042"))
            .await
            .expect_err("manual not allowed");
        assert!(matches!(err, AppError::InvalidInput(_)));
    }

    #[tokio::test]
    async fn manual_override_rejects_duplicate() {
        let repo = FakeDocumentNumberingRepo::with(vec![monthly_seq()]);
        // 000008 <= last_value 7? no, 8 > 7 so unique. Use 000007 (already allocated).
        let err = allocate_number(&repo, "invoice", "2026-12-15", Some("INV-2026-000007"))
            .await
            .expect_err("dup manual");
        assert!(matches!(err, AppError::InvalidInput(_)));
    }

    #[tokio::test]
    async fn upsert_sequence_validates_pattern() {
        let repo = FakeDocumentNumberingRepo::default();
        let mut bad = monthly_seq();
        bad.pattern = "NO-SEQ-HERE".to_string();
        let err = upsert_sequence(&repo, &bad).await.expect_err("bad pattern");
        assert!(matches!(err, AppError::InvalidInput(_)));
    }

    #[tokio::test]
    async fn upsert_sequence_validates_reset_policy() {
        let repo = FakeDocumentNumberingRepo::default();
        let mut bad = monthly_seq();
        bad.reset_policy = "daily".to_string();
        let err = upsert_sequence(&repo, &bad).await.expect_err("bad policy");
        assert!(matches!(err, AppError::InvalidInput(_)));
    }

    #[tokio::test]
    async fn get_sequence_returns_none_when_missing() {
        let repo = FakeDocumentNumberingRepo::default();
        let got = get_sequence(&repo, "invoice", "2026-12")
            .await
            .expect("get");
        assert!(got.is_none());
    }

    #[tokio::test]
    async fn allocate_number_errors_when_no_sequence() {
        let repo = FakeDocumentNumberingRepo::default();
        let err = allocate_number(&repo, "invoice", "2026-12-15", None)
            .await
            .expect_err("no sequence");
        assert!(matches!(err, AppError::InvalidInput(_)));
    }

    #[tokio::test]
    async fn validate_number_uniqueness_check() {
        let repo = FakeDocumentNumberingRepo::with(vec![monthly_seq()]);
        assert!(
            validate_number_uniqueness(&repo, "invoice", "INV-2026-000009")
                .await
                .expect("unique")
        );
        assert!(
            !validate_number_uniqueness(&repo, "invoice", "INV-2026-000007")
                .await
                .expect("not unique")
        );
    }

    #[test]
    fn domain_count_seq_tokens_used() {
        // exercise the domain helper used by upsert validation
        assert_eq!(count_seq_tokens("{seq}"), 1);
        assert_eq!(count_seq_tokens("{seq:06}"), 1);
        assert_eq!(count_seq_tokens("{seq}-{seq}"), 2);
        assert_eq!(count_seq_tokens("no tokens"), 0);
    }

    #[test]
    fn domain_parse_pattern_validates() {
        assert!(parse_pattern("{seq}").is_ok());
        assert!(parse_pattern("{seq}-{seq}").is_err());
        assert!(parse_pattern("").is_err());
    }

    #[test]
    fn domain_validate_reset_policy() {
        assert!(validate_reset_policy("never").is_ok());
        assert!(validate_reset_policy("yearly").is_ok());
        assert!(validate_reset_policy("monthly").is_ok());
        assert!(validate_reset_policy("daily").is_err());
    }

    #[test]
    fn domain_render_number() {
        assert_eq!(
            render_number("INV-", 8, 6, "2026-12", Some("{YYYY}-{seq:06}")),
            "INV-2026-000008"
        );
        assert_eq!(render_number("", 5, 4, "never", None), "0005");
    }

    #[test]
    fn domain_compute_period_key() {
        assert_eq!(
            compute_period_key("2026-12-25", "monthly").unwrap(),
            "2026-12"
        );
        assert_eq!(compute_period_key("2026-12-25", "yearly").unwrap(), "2026");
        assert_eq!(
            compute_period_key("2026-12-25", "never").unwrap(),
            PERIOD_NEVER
        );
    }

    #[test]
    fn domain_validate_manual_override() {
        let s = monthly_seq();
        assert!(validate_manual_override("INV-2026-000042", &s).is_ok());
        let mut not_allowed = s.clone();
        not_allowed.manual_override_allowed = false;
        assert!(validate_manual_override("INV-2026-000042", &not_allowed).is_err());
    }
}
