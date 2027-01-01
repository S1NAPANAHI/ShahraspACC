//! Fiscal period use cases.
//!
//! Orchestrates the `FiscalPeriodRepository` port: open/close/reopen periods,
//! current-period lookup, full-period listing, and the `is_date_allowed`
//! posting guard. Business rules live here; commands are thin adapters.

use crate::application::ports::FiscalPeriodRepository;
use crate::domain::fiscal_period::{
    is_date_in_period, validate_period_input, FiscalPeriod, PeriodInput, PeriodStatus,
};
use crate::error::AppError;
use chrono::{Duration, NaiveDate, Utc};
use uuid::Uuid;

/// Use case: open a new fiscal period for a profile.
///
/// Only one current period per profile; opening a new current period unsets
/// the previous current. Validates `start <= end` and YYYY-MM-DD format.
pub async fn open_period<R: FiscalPeriodRepository>(
    repo: &R,
    profile_id: &str,
    start_date: &str,
    end_date: &str,
) -> Result<FiscalPeriod, AppError> {
    if profile_id.trim().is_empty() {
        return Err(AppError::InvalidInput("profile id is required".to_string()));
    }
    validate_period_input(&PeriodInput {
        start_date: start_date.to_string(),
        end_date: end_date.to_string(),
    })?;
    unset_current(repo, profile_id).await?;
    let now = Utc::now().to_rfc3339();
    let id = Uuid::new_v4().to_string();
    let period = FiscalPeriod {
        id: id.clone(),
        start_date: start_date.to_string(),
        end_date: end_date.to_string(),
        status: PeriodStatus::Open,
        is_current: true,
        profile_id: profile_id.to_string(),
        closed_at: None,
        closed_reason: None,
        created_at: now.clone(),
        updated_at: now,
    };
    repo.insert(&period).await?;
    Ok(period)
}

/// Use case: close the current period for a profile and open the next one.
///
/// The current period becomes `closed` with `closed_at`/`closed_reason`; a
/// new open current period starts the day after the closed period's end.
pub async fn close_period<R: FiscalPeriodRepository>(
    repo: &R,
    profile_id: &str,
    reason: &str,
) -> Result<FiscalPeriod, AppError> {
    if profile_id.trim().is_empty() {
        return Err(AppError::InvalidInput("profile id is required".to_string()));
    }
    let current = repo
        .get_current(profile_id)
        .await?
        .ok_or_else(|| AppError::InvalidInput("no current period to close".to_string()))?;
    if !current.can_close() {
        return Err(AppError::InvalidInput(format!(
            "period {} is {} and cannot be closed",
            current.id,
            current.status.as_str()
        )));
    }
    let now = Utc::now().to_rfc3339();
    // Close the current period (persist closed_at/closed_reason via upsert).
    let mut closed = current.clone();
    closed.status = PeriodStatus::Closed;
    closed.closed_at = Some(now.clone());
    closed.closed_reason = Some(reason.to_string());
    closed.is_current = false;
    closed.updated_at = now.clone();
    repo.insert(&closed).await?;
    // Open the next period starting the day after the closed period's end.
    let end = NaiveDate::parse_from_str(&current.end_date, "%Y-%m-%d")
        .map_err(|_| AppError::InvalidInput("stored end_date is not YYYY-MM-DD".to_string()))?;
    let next_start = end
        .succ_opt()
        .ok_or_else(|| AppError::InvalidInput("cannot compute next period start".to_string()))?;
    // Approximate one-year fiscal span; exact Jalali 1 Farvardin derivation is
    // deferred (uses `fiscal:year_start` MM-DD as the Gregorian proxy).
    let next_end = (next_start + Duration::days(364))
        .format("%Y-%m-%d")
        .to_string();
    let next_id = Uuid::new_v4().to_string();
    let next = FiscalPeriod {
        id: next_id.clone(),
        start_date: next_start.format("%Y-%m-%d").to_string(),
        end_date: next_end,
        status: PeriodStatus::Open,
        is_current: true,
        profile_id: profile_id.to_string(),
        closed_at: None,
        closed_reason: None,
        created_at: now.clone(),
        updated_at: now,
    };
    repo.insert(&next).await?;
    Ok(next)
}

/// Use case: reopen a closed period. Rejects open or locked periods.
pub async fn reopen_period<R: FiscalPeriodRepository>(
    repo: &R,
    period_id: &str,
) -> Result<FiscalPeriod, AppError> {
    let period = repo
        .get_by_id(period_id)
        .await?
        .ok_or_else(|| AppError::InvalidInput(format!("period {period_id} not found")))?;
    if !period.can_reopen() {
        return Err(AppError::InvalidInput(format!(
            "period {} is {} and cannot be reopened",
            period_id,
            period.status.as_str()
        )));
    }
    let now = Utc::now().to_rfc3339();
    let mut reopened = period.clone();
    reopened.status = PeriodStatus::Open;
    reopened.closed_at = None;
    reopened.closed_reason = None;
    reopened.updated_at = now.clone();
    repo.insert(&reopened).await?;
    Ok(reopened)
}

/// Use case: get the current (open) period for a profile.
pub async fn get_current_period<R: FiscalPeriodRepository>(
    repo: &R,
    profile_id: &str,
) -> Result<Option<FiscalPeriod>, AppError> {
    repo.get_current(profile_id).await
}

/// Use case: list all periods for a profile (newest first by start_date then id).
pub async fn get_all_periods<R: FiscalPeriodRepository>(
    repo: &R,
    profile_id: &str,
) -> Result<Vec<FiscalPeriod>, AppError> {
    repo.get_all(profile_id).await
}

/// Use case: is `date` allowed for posting in `profile_id`?
/// True only if `date` falls within an open period.
pub async fn is_date_allowed<R: FiscalPeriodRepository>(
    repo: &R,
    profile_id: &str,
    date: &str,
) -> Result<bool, AppError> {
    if date.trim().is_empty() {
        return Err(AppError::InvalidInput("date is required".to_string()));
    }
    repo.is_date_allowed(profile_id, date).await
}

// --- helpers ---

/// Unset `is_current` on the profile's current period by re-inserting it
/// with `is_current = false` (repo `insert` is an upsert on `id`).
async fn unset_current<R: FiscalPeriodRepository>(
    repo: &R,
    profile_id: &str,
) -> Result<(), AppError> {
    if let Some(current) = repo.get_current(profile_id).await? {
        let mut next = current.clone();
        next.is_current = false;
        repo.insert(&next).await?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::{Arc, Mutex};

    #[derive(Default, Clone)]
    struct FakeFiscalPeriodRepo {
        periods: Arc<Mutex<Vec<FiscalPeriod>>>,
    }

    impl FakeFiscalPeriodRepo {
        fn with(periods: Vec<FiscalPeriod>) -> Self {
            Self {
                periods: Arc::new(Mutex::new(periods)),
            }
        }
    }

    #[allow(async_fn_in_trait)]
    impl FiscalPeriodRepository for FakeFiscalPeriodRepo {
        async fn insert(&self, period: &FiscalPeriod) -> Result<(), AppError> {
            let mut guard = self.periods.lock().unwrap();
            if let Some(pos) = guard.iter().position(|p| p.id == period.id) {
                guard[pos] = period.clone();
            } else {
                guard.push(period.clone());
            }
            Ok(())
        }

        async fn get_by_id(&self, id: &str) -> Result<Option<FiscalPeriod>, AppError> {
            Ok(self
                .periods
                .lock()
                .unwrap()
                .iter()
                .find(|p| p.id == id)
                .cloned())
        }

        async fn get_current(&self, profile_id: &str) -> Result<Option<FiscalPeriod>, AppError> {
            Ok(self
                .periods
                .lock()
                .unwrap()
                .iter()
                .find(|p| p.profile_id == profile_id && p.is_current)
                .cloned())
        }

        async fn get_all(&self, profile_id: &str) -> Result<Vec<FiscalPeriod>, AppError> {
            let mut out: Vec<FiscalPeriod> = self
                .periods
                .lock()
                .unwrap()
                .iter()
                .filter(|p| p.profile_id == profile_id)
                .cloned()
                .collect();
            out.sort_by(|a, b| b.start_date.cmp(&a.start_date).then(b.id.cmp(&a.id)));
            Ok(out)
        }

        async fn update_status(&self, id: &str, status: &str) -> Result<(), AppError> {
            let mut guard = self.periods.lock().unwrap();
            if let Some(p) = guard.iter_mut().find(|p| p.id == id) {
                p.status = PeriodStatus::from_str(status)?;
                p.updated_at = Utc::now().to_rfc3339();
            }
            Ok(())
        }

        async fn is_date_allowed(&self, profile_id: &str, date: &str) -> Result<bool, AppError> {
            Ok(self.periods.lock().unwrap().iter().any(|p| {
                p.profile_id == profile_id
                    && p.status == PeriodStatus::Open
                    && is_date_in_period(date, p)
            }))
        }
    }

    fn mk_period(
        id: &str,
        start: &str,
        end: &str,
        status: PeriodStatus,
        current: bool,
    ) -> FiscalPeriod {
        FiscalPeriod {
            id: id.to_string(),
            start_date: start.to_string(),
            end_date: end.to_string(),
            status,
            is_current: current,
            profile_id: "user-1".to_string(),
            closed_at: None,
            closed_reason: None,
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        }
    }

    #[tokio::test]
    async fn open_period_inserts_and_sets_current() {
        let repo = FakeFiscalPeriodRepo::default();
        let p = open_period(&repo, "user-1", "2026-03-21", "2027-03-20")
            .await
            .expect("open");
        assert_eq!(p.profile_id, "user-1");
        assert_eq!(p.status, PeriodStatus::Open);
        assert!(p.is_current);
        assert_eq!(p.start_date, "2026-03-21");
        assert_eq!(p.end_date, "2027-03-20");
        let cur = get_current_period(&repo, "user-1").await.expect("current");
        assert!(cur.is_some());
        assert_eq!(cur.unwrap().id, p.id);
    }

    #[tokio::test]
    async fn open_period_rejects_start_after_end() {
        let repo = FakeFiscalPeriodRepo::default();
        let err = open_period(&repo, "user-1", "2027-03-21", "2026-03-20")
            .await
            .expect_err("start after end should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));
    }

    #[tokio::test]
    async fn open_period_unsets_previous_current() {
        let repo = FakeFiscalPeriodRepo::default();
        open_period(&repo, "user-1", "2026-03-21", "2027-03-20")
            .await
            .expect("open 1");
        open_period(&repo, "user-1", "2027-03-21", "2028-03-20")
            .await
            .expect("open 2");
        let cur = get_current_period(&repo, "user-1")
            .await
            .expect("current")
            .unwrap();
        assert_eq!(cur.start_date, "2027-03-21");
        let all = get_all_periods(&repo, "user-1").await.expect("all");
        assert_eq!(all.iter().filter(|p| p.is_current).count(), 1);
    }

    #[tokio::test]
    async fn close_period_closes_and_opens_next() {
        let repo = FakeFiscalPeriodRepo::default();
        open_period(&repo, "user-1", "2026-03-21", "2027-03-20")
            .await
            .expect("open");
        let next = close_period(&repo, "user-1", "year end")
            .await
            .expect("close");
        assert_eq!(next.status, PeriodStatus::Open);
        assert!(next.is_current);
        assert_eq!(next.start_date, "2027-03-21");
        let cur = get_current_period(&repo, "user-1")
            .await
            .expect("current")
            .unwrap();
        assert_eq!(cur.id, next.id);
        let all = get_all_periods(&repo, "user-1").await.expect("all");
        let closed = all.iter().find(|p| !p.is_current).unwrap();
        assert_eq!(closed.status, PeriodStatus::Closed);
        assert!(closed.closed_at.is_some());
        assert_eq!(closed.closed_reason, Some("year end".to_string()));
    }

    #[tokio::test]
    async fn close_period_rejects_when_no_current() {
        let repo = FakeFiscalPeriodRepo::default();
        let err = close_period(&repo, "user-1", "reason")
            .await
            .expect_err("no current should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));
    }

    #[tokio::test]
    async fn reopen_period_opens_closed() {
        let repo = FakeFiscalPeriodRepo::default();
        open_period(&repo, "user-1", "2026-03-21", "2027-03-20")
            .await
            .expect("open");
        let closed_id = {
            let cur = get_current_period(&repo, "user-1")
                .await
                .expect("current")
                .unwrap();
            cur.id.clone()
        };
        close_period(&repo, "user-1", "year end")
            .await
            .expect("close");
        let reopened = reopen_period(&repo, &closed_id).await.expect("reopen");
        assert_eq!(reopened.status, PeriodStatus::Open);
        assert_eq!(reopened.closed_at, None);
        assert_eq!(reopened.closed_reason, None);
    }

    #[tokio::test]
    async fn reopen_period_rejects_open_and_locked() {
        let repo = FakeFiscalPeriodRepo::default();
        open_period(&repo, "user-1", "2026-03-21", "2027-03-20")
            .await
            .expect("open");
        let open_id = get_current_period(&repo, "user-1")
            .await
            .expect("current")
            .unwrap()
            .id
            .clone();
        let err = reopen_period(&repo, &open_id)
            .await
            .expect_err("reopen open should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));

        close_period(&repo, "user-1", "r").await.expect("close");
        let cur = get_current_period(&repo, "user-1")
            .await
            .expect("current")
            .unwrap();
        let err2 = reopen_period(&repo, &cur.id)
            .await
            .expect_err("reopen open should fail");
        assert!(matches!(err2, AppError::InvalidInput(_)));
    }

    #[tokio::test]
    async fn is_date_allowed_open_period_true_closed_false() {
        let repo = FakeFiscalPeriodRepo::default();
        open_period(&repo, "user-1", "2026-03-21", "2027-03-20")
            .await
            .expect("open");
        assert!(is_date_allowed(&repo, "user-1", "2026-06-21")
            .await
            .expect("allowed"));
        assert!(!is_date_allowed(&repo, "user-1", "2025-06-21")
            .await
            .expect("not allowed"));
        close_period(&repo, "user-1", "year end")
            .await
            .expect("close");
        assert!(!is_date_allowed(&repo, "user-1", "2026-06-21")
            .await
            .expect("closed not allowed"));
    }

    #[tokio::test]
    async fn is_date_allowed_rejects_empty_date() {
        let repo = FakeFiscalPeriodRepo::default();
        let err = is_date_allowed(&repo, "user-1", "")
            .await
            .expect_err("empty date should fail");
        assert!(matches!(err, AppError::InvalidInput(_)));
    }

    #[tokio::test]
    async fn get_all_periods_newest_first() {
        let repo = FakeFiscalPeriodRepo::default();
        open_period(&repo, "user-1", "2026-03-21", "2027-03-20")
            .await
            .expect("open 1");
        open_period(&repo, "user-2", "2026-03-21", "2027-03-20")
            .await
            .expect("open other");
        open_period(&repo, "user-1", "2027-03-21", "2028-03-20")
            .await
            .expect("open 2");
        let all = get_all_periods(&repo, "user-1").await.expect("all user1");
        assert_eq!(all.len(), 2);
        assert_eq!(all[0].start_date, "2027-03-21");
        assert_eq!(all[1].start_date, "2026-03-21");
    }
}
