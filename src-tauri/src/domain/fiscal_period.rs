//! Fiscal period domain model and validation.
//!
//! Pure domain logic — no I/O, no DB, no Tauri. Period state machine
//! `open`/`closed`/`locked` with half-open date ranges
//! (`start <= date <= end`, i.e. `[start, end + 1 day)` where the stored
//! `end_date` is the last day of the period).

use crate::error::AppError;
use chrono::NaiveDate;

/// Period status: open (postable), closed (not postable), locked (admin-locked).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, serde::Serialize, serde::Deserialize)]
pub enum PeriodStatus {
    #[default]
    Open,
    Closed,
    Locked,
}

impl PeriodStatus {
    pub fn as_str(&self) -> &'static str {
        match self {
            PeriodStatus::Open => "open",
            PeriodStatus::Closed => "closed",
            PeriodStatus::Locked => "locked",
        }
    }

    pub fn from_str(s: &str) -> Result<PeriodStatus, AppError> {
        match s {
            "open" => Ok(PeriodStatus::Open),
            "closed" => Ok(PeriodStatus::Closed),
            "locked" => Ok(PeriodStatus::Locked),
            _ => Err(AppError::InvalidInput(format!(
                "invalid period status: {s} (expected open/closed/locked)"
            ))),
        }
    }
}

/// A fiscal period with open/closed/locked state and a half-open date range.
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub struct FiscalPeriod {
    pub id: String,
    pub start_date: String,
    pub end_date: String,
    pub status: PeriodStatus,
    pub is_current: bool,
    pub profile_id: String,
    pub closed_at: Option<String>,
    pub closed_reason: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

/// Input for creating a fiscal period: start and end dates (`YYYY-MM-DD`).
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub struct PeriodInput {
    pub start_date: String,
    pub end_date: String,
}

impl FiscalPeriod {
    /// Return true only when the period is `open` and therefore can be closed.
    pub fn can_close(&self) -> bool {
        can_close(self.status)
    }

    /// Return true only when the period is `closed` and therefore can be reopened.
    pub fn can_reopen(&self) -> bool {
        can_reopen(self.status)
    }
}

/// Validate a candidate period's start/end dates.
///
/// Rules: both parse as `YYYY-MM-DD`, and `start <= end`.
pub fn validate_period(start_date: &str, end_date: &str) -> Result<(), AppError> {
    validate_period_input(&PeriodInput {
        start_date: start_date.to_string(),
        end_date: end_date.to_string(),
    })
}

/// Return true only when `status` is `open` and therefore can be closed.
pub fn can_close(status: PeriodStatus) -> bool {
    status == PeriodStatus::Open
}

/// Return true only when `status` is `closed` and therefore can be reopened.
pub fn can_reopen(status: PeriodStatus) -> bool {
    status == PeriodStatus::Closed
}

/// Validate a `PeriodInput`: both dates parse as `YYYY-MM-DD` and `start <= end`.
pub fn validate_period_input(input: &PeriodInput) -> Result<(), AppError> {
    let start = parse_date(&input.start_date, "start_date")?;
    let end = parse_date(&input.end_date, "end_date")?;
    if start > end {
        return Err(AppError::InvalidInput(format!(
            "period start {} is after end {}",
            input.start_date, input.end_date
        )));
    }
    Ok(())
}

/// Return true if `date` falls within the period's half-open range
/// `[start, end + 1 day)` — equivalently `start <= date <= end` using the
/// stored dates. The stored `end_date` is the last day of the period, so the
/// exclusive upper bound (the next period's start) is `end_date + 1 day`.
pub fn is_date_in_period(date: &str, period: &FiscalPeriod) -> bool {
    let Ok(d) = parse_date(date, "date") else {
        return false;
    };
    let Ok(start) = parse_date(&period.start_date, "start_date") else {
        return false;
    };
    let Ok(end) = parse_date(&period.end_date, "end_date") else {
        return false;
    };
    d >= start && d <= end
}

fn parse_date(s: &str, field: &str) -> Result<NaiveDate, AppError> {
    NaiveDate::parse_from_str(s, "%Y-%m-%d")
        .map_err(|_| AppError::InvalidInput(format!("{field} must be YYYY-MM-DD, got {s}")))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn period(start: &str, end: &str, status: PeriodStatus) -> FiscalPeriod {
        FiscalPeriod {
            id: "p-1".to_string(),
            start_date: start.to_string(),
            end_date: end.to_string(),
            status,
            is_current: true,
            profile_id: "user-1".to_string(),
            closed_at: None,
            closed_reason: None,
            created_at: "2026-12-25T00:00:00Z".to_string(),
            updated_at: "2026-12-25T00:00:00Z".to_string(),
        }
    }

    #[test]
    fn validate_period_accepts_start_before_end() {
        assert!(validate_period("2026-03-21", "2027-03-20").is_ok());
    }

    #[test]
    fn validate_period_accepts_equal_start_end() {
        assert!(validate_period("2026-03-21", "2026-03-21").is_ok());
    }

    #[test]
    fn validate_period_rejects_start_after_end() {
        assert!(validate_period("2027-03-21", "2026-03-20").is_err());
    }

    #[test]
    fn validate_period_rejects_bad_format() {
        assert!(validate_period("03-21-2026", "2027-03-20").is_err());
        assert!(validate_period("2026-03-21", "not-a-date").is_err());
    }

    #[test]
    fn can_close_only_open() {
        assert!(period("2026-03-21", "2027-03-20", PeriodStatus::Open).can_close());
        assert!(!period("2026-03-21", "2027-03-20", PeriodStatus::Closed).can_close());
        assert!(!period("2026-03-21", "2027-03-20", PeriodStatus::Locked).can_close());
    }

    #[test]
    fn can_reopen_only_closed() {
        assert!(!period("2026-03-21", "2027-03-20", PeriodStatus::Open).can_reopen());
        assert!(period("2026-03-21", "2027-03-20", PeriodStatus::Closed).can_reopen());
        assert!(!period("2026-03-21", "2027-03-20", PeriodStatus::Locked).can_reopen());
    }

    #[test]
    fn is_date_in_period_half_open_range() {
        let p = period("2026-03-21", "2027-03-20", PeriodStatus::Open);
        assert!(is_date_in_period("2026-03-21", &p));
        assert!(is_date_in_period("2026-06-21", &p));
        assert!(is_date_in_period("2027-03-20", &p));
        assert!(!is_date_in_period("2026-03-20", &p));
        assert!(!is_date_in_period("2027-03-21", &p));
        assert!(!is_date_in_period("not-a-date", &p));
    }

    #[test]
    fn period_status_as_str_round_trip() {
        assert_eq!(PeriodStatus::Open.as_str(), "open");
        assert_eq!(PeriodStatus::Closed.as_str(), "closed");
        assert_eq!(PeriodStatus::Locked.as_str(), "locked");
        assert_eq!(PeriodStatus::from_str("open").unwrap(), PeriodStatus::Open);
        assert_eq!(
            PeriodStatus::from_str("closed").unwrap(),
            PeriodStatus::Closed
        );
        assert_eq!(
            PeriodStatus::from_str("locked").unwrap(),
            PeriodStatus::Locked
        );
        assert!(PeriodStatus::from_str("posted").is_err());
    }

    #[test]
    fn default_status_is_open() {
        assert_eq!(PeriodStatus::default(), PeriodStatus::Open);
    }
}
